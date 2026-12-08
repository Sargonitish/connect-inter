from sqlalchemy import func, or_, select

from app.extensions import db
from app.middleware.errors import ApiError
from app.models import (
    Client,
    Company,
    Notification,
    RequestPriority,
    RequestStatus,
    Service,
    ServiceRequest,
    User,
    UserProfile,
    UserRole,
)
from app.utils.pagination import paginate_query
from app.utils.passwords import hash_password, validate_password_strength


def list_clients(user: User, search: str | None = None, page: int = 1, per_page: int = 10):
    stmt = select(Client).where(Client.deleted_at.is_(None))
    if user.staff_record:
        stmt = stmt.where(Client.company_id == user.staff_record.company_id)
    if search:
        pattern = f"%{search.strip()}%"
        stmt = stmt.join(User).join(UserProfile).where(
            or_(
                UserProfile.full_name.ilike(pattern),
                User.email.ilike(pattern),
                Client.company_name.ilike(pattern),
            )
        )
    return paginate_query(stmt, Client, page=page, per_page=per_page)


def create_client(user: User, data: dict) -> Client:
    if err := validate_password_strength(data["password"]):
        raise ApiError("WEAK_PASSWORD", err, 422)

    email = data["email"].strip().lower()
    if db.session.scalar(select(User).where(User.email == email)):
        raise ApiError("CONFLICT", "A user with this email already exists.", 409)

    company_id = user.staff_record.company_id if user.staff_record else None
    if not company_id:
        company = db.session.scalar(select(Company).limit(1))
        if not company:
            raise ApiError("NOT_FOUND", "Company not found.", 404)
        company_id = company.id

    new_user = User(
        email=email,
        password_hash=hash_password(data["password"]),
        role=UserRole.CLIENT,
        is_active=True,
    )
    db.session.add(new_user)
    db.session.flush()

    profile = UserProfile(
        user_id=new_user.id,
        full_name=data["full_name"].strip(),
        phone=data.get("phone"),
        location=data.get("location"),
    )
    client = Client(
        user_id=new_user.id,
        company_id=company_id,
        company_name=data.get("company_name"),
        industry=data.get("industry"),
    )
    db.session.add_all([profile, client])
    db.session.commit()
    return client


def get_client_detail(user: User, client_id: int) -> Client:
    client = db.session.scalar(
        select(Client).where(Client.id == client_id, Client.deleted_at.is_(None))
    )
    if not client:
        raise ApiError("NOT_FOUND", "Client not found.", 404)
    if user.staff_record and client.company_id != user.staff_record.company_id:
        raise ApiError("FORBIDDEN", "Access denied.", 403)
    return client


def get_company_for_user(user: User) -> Company:
    if user.staff_record:
        return user.staff_record.company
    company = db.session.scalar(select(Company).limit(1))
    if not company:
        raise ApiError("NOT_FOUND", "Company not found.", 404)
    return company


def update_company(user: User, data: dict) -> Company:
    company = get_company_for_user(user)
    for field in ("name", "email", "phone", "address", "website"):
        if field in data:
            setattr(company, field, data[field])
    db.session.commit()
    return company


def list_notifications(user: User, unread_only: bool = False, page: int = 1, per_page: int = 15):
    stmt = select(Notification).where(Notification.recipient_user_id == user.id)
    if unread_only:
        stmt = stmt.where(Notification.is_read.is_(False))
    items, meta = paginate_query(stmt, Notification, page=page, per_page=per_page)
    unread_count = db.session.scalar(
        select(func.count(Notification.id)).where(
            Notification.recipient_user_id == user.id, Notification.is_read.is_(False)
        )
    ) or 0
    return items, meta, unread_count


def mark_notification_read(user: User, notification_id: int) -> Notification:
    notif = db.session.get(Notification, notification_id)
    if not notif:
        raise ApiError("NOT_FOUND", "Notification not found.", 404)
    if notif.recipient_user_id != user.id:
        raise ApiError("FORBIDDEN", "Cannot modify another user's notification.", 403)
    notif.is_read = True
    db.session.commit()
    return notif


def get_client_dashboard(user: User) -> dict:
    if not user.client_record:
        raise ApiError("FORBIDDEN", "Client profile missing.", 403)
    cid = user.client_record.id
    rows = db.session.execute(
        select(ServiceRequest.status, func.count(ServiceRequest.id))
        .where(ServiceRequest.client_id == cid, ServiceRequest.deleted_at.is_(None))
        .group_by(ServiceRequest.status)
    ).all()
    counts = {s.value: 0 for s in RequestStatus}
    for status_enum, count in rows:
        counts[status_enum.value] = count

    recent_requests = db.session.scalars(
        select(ServiceRequest)
        .where(ServiceRequest.client_id == cid, ServiceRequest.deleted_at.is_(None))
        .order_by(ServiceRequest.created_at.desc())
        .limit(5)
    ).all()
    unread_notifications = db.session.scalar(
        select(func.count(Notification.id)).where(
            Notification.recipient_user_id == user.id, Notification.is_read.is_(False)
        )
    ) or 0
    return {
        "counts": counts,
        "total_requests": sum(counts.values()),
        "recent_requests": list(recent_requests),
        "unread_notifications": unread_notifications,
    }


def get_company_dashboard(user: User) -> dict:
    company = get_company_for_user(user)
    status_rows = db.session.execute(
        select(ServiceRequest.status, func.count(ServiceRequest.id))
        .join(Client)
        .where(Client.company_id == company.id, ServiceRequest.deleted_at.is_(None))
        .group_by(ServiceRequest.status)
    ).all()
    by_status = {s.value: 0 for s in RequestStatus}
    for status_enum, count in status_rows:
        by_status[status_enum.value] = count

    priority_rows = db.session.execute(
        select(ServiceRequest.priority, func.count(ServiceRequest.id))
        .join(Client)
        .where(Client.company_id == company.id, ServiceRequest.deleted_at.is_(None))
        .group_by(ServiceRequest.priority)
    ).all()
    by_priority = {p.value: 0 for p in RequestPriority}
    for prio_enum, count in priority_rows:
        by_priority[prio_enum.value] = count

    total_clients = db.session.scalar(
        select(func.count(Client.id)).where(
            Client.company_id == company.id, Client.deleted_at.is_(None)
        )
    ) or 0
    active_services = db.session.scalar(
        select(func.count(Service.id)).where(
            Service.company_id == company.id,
            Service.is_active.is_(True),
            Service.deleted_at.is_(None),
        )
    ) or 0
    recent_requests = db.session.scalars(
        select(ServiceRequest)
        .join(Client)
        .where(Client.company_id == company.id, ServiceRequest.deleted_at.is_(None))
        .order_by(ServiceRequest.created_at.desc())
        .limit(8)
    ).all()
    return {
        "kpis": {
            "total_requests": sum(by_status.values()),
            "pending_requests": by_status["pending"],
            "in_progress_requests": by_status["in_progress"],
            "completed_requests": by_status["completed"],
            "total_clients": total_clients,
            "active_services": active_services,
        },
        "by_status": by_status,
        "by_priority": by_priority,
        "recent_requests": list(recent_requests),
    }
