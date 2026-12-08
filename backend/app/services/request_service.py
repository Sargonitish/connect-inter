import uuid

from sqlalchemy import or_, select

from app.extensions import db
from app.middleware.errors import ApiError
from app.models import (
    Client,
    CompanyStaff,
    Notification,
    RequestPriority,
    RequestStatus,
    RequestStatusHistory,
    Service,
    ServiceRequest,
    User,
    UserRole,
)
from app.utils.pagination import paginate_query


def _generate_request_number() -> str:
    return f"REQ-{uuid.uuid4().hex[:8].upper()}"


def list_requests_for_user(user: User, filters: dict) -> tuple[list[ServiceRequest], dict[str, int]]:
    stmt = select(ServiceRequest).where(ServiceRequest.deleted_at.is_(None))

    if user.role == UserRole.CLIENT:
        if not user.client_record:
            return [], {"page": 1, "per_page": 10, "total": 0, "total_pages": 1}
        stmt = stmt.where(ServiceRequest.client_id == user.client_record.id)
    elif user.role in {UserRole.COMPANY_STAFF, UserRole.COMPANY_MANAGER}:
        if not user.staff_record:
            return [], {"page": 1, "per_page": 10, "total": 0, "total_pages": 1}
        stmt = stmt.join(Client).where(Client.company_id == user.staff_record.company_id)

    if status := filters.get("status"):
        stmt = stmt.where(ServiceRequest.status == RequestStatus(status))
    if priority := filters.get("priority"):
        stmt = stmt.where(ServiceRequest.priority == RequestPriority(priority))
    if search := filters.get("search"):
        pattern = f"%{search.strip()}%"
        stmt = stmt.where(
            or_(
                ServiceRequest.title.ilike(pattern),
                ServiceRequest.request_number.ilike(pattern),
            )
        )

    return paginate_query(
        stmt,
        ServiceRequest,
        page=filters.get("page", 1),
        per_page=filters.get("per_page", 10),
        sort_by=filters.get("sort_by"),
        sort_dir=filters.get("sort_dir", "desc"),
        allowed_sorts={"created_at", "updated_at", "due_date", "priority", "status"},
    )


def get_request_for_user(user: User, request_id: int) -> ServiceRequest:
    req = db.session.scalar(
        select(ServiceRequest).where(
            ServiceRequest.id == request_id, ServiceRequest.deleted_at.is_(None)
        )
    )
    if not req:
        raise ApiError("NOT_FOUND", "Service request not found.", 404)

    if user.role == UserRole.CLIENT:
        if not user.client_record or req.client_id != user.client_record.id:
            raise ApiError("FORBIDDEN", "You do not have access to this service request.", 403)
    elif (
        user.role in {UserRole.COMPANY_STAFF, UserRole.COMPANY_MANAGER}
        and (not user.staff_record or req.client.company_id != user.staff_record.company_id)
    ):
        raise ApiError("FORBIDDEN", "You do not have access to this service request.", 403)

    return req


def create_service_request(user: User, data: dict) -> ServiceRequest:
    service = db.session.scalar(
        select(Service).where(
            Service.id == data["service_id"],
            Service.deleted_at.is_(None),
            Service.is_active.is_(True),
        )
    )
    if not service:
        raise ApiError("NOT_FOUND", "Selected service was not found or is inactive.", 404)

    if user.role == UserRole.CLIENT:
        if not user.client_record:
            raise ApiError("FORBIDDEN", "Client profile is missing.", 403)
        client_id = user.client_record.id
    else:
        client_id = data.get("client_id")
        if not client_id:
            raise ApiError("VALIDATION_ERROR", "client_id is required.", 422)
        client = db.session.get(Client, client_id)
        if not client or client.deleted_at is not None:
            raise ApiError("NOT_FOUND", "Client not found.", 404)

    req = ServiceRequest(
        request_number=_generate_request_number(),
        client_id=client_id,
        service_id=service.id,
        title=data["title"].strip(),
        description=data["description"].strip(),
        priority=RequestPriority(data.get("priority", "medium")),
        status=RequestStatus.PENDING,
        due_date=data.get("due_date"),
    )
    db.session.add(req)
    db.session.flush()

    history = RequestStatusHistory(
        request_id=req.id,
        changed_by_user_id=user.id,
        from_status=None,
        to_status=RequestStatus.PENDING.value,
        note="Request submitted",
    )
    db.session.add(history)
    db.session.commit()
    return req


def update_request_status(user: User, request_id: int, new_status: str, note: str | None) -> ServiceRequest:
    req = get_request_for_user(user, request_id)
    old_status = req.status.value
    if old_status == new_status:
        return req

    req.status = RequestStatus(new_status)
    history = RequestStatusHistory(
        request_id=req.id,
        changed_by_user_id=user.id,
        from_status=old_status,
        to_status=new_status,
        note=note,
    )
    db.session.add(history)

    notification = Notification(
        recipient_user_id=req.client.user_id,
        type="request_status_updated",
        title=f"Request {req.request_number} updated",
        message=f"Status changed from {old_status} to {new_status}.",
        link=f"/client/requests/{req.id}",
    )
    db.session.add(notification)
    db.session.commit()
    return req


def assign_request_staff(user: User, request_id: int, staff_id: int | None) -> ServiceRequest:
    req = get_request_for_user(user, request_id)
    if staff_id is None:
        req.assigned_staff_id = None
        db.session.commit()
        return req

    staff = db.session.get(CompanyStaff, staff_id)
    if not staff or not staff.is_active or staff.company_id != req.client.company_id:
        raise ApiError("NOT_FOUND", "Company staff member not found.", 404)

    req.assigned_staff_id = staff.id
    notification = Notification(
        recipient_user_id=staff.user_id,
        type="request_assigned",
        title=f"Assigned to {req.request_number}",
        message=f"You have been assigned to '{req.title}'.",
        link=f"/company/requests/{req.id}",
    )
    db.session.add(notification)
    db.session.commit()
    return req
