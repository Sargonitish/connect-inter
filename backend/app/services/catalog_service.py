import re
import uuid

from sqlalchemy import func, select

from app.extensions import db
from app.middleware.errors import ApiError
from app.models import (
    Client,
    Company,
    QuoteEnquiry,
    QuoteStatus,
    Service,
    ServiceRequest,
    User,
)
from app.utils.pagination import paginate_query


def _slugify(text: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return f"{base}-{uuid.uuid4().hex[:6]}"


def get_public_stats() -> dict:
    projects_completed = db.session.scalar(
        select(func.count(ServiceRequest.id)).where(ServiceRequest.deleted_at.is_(None))
    ) or 0
    happy_clients = db.session.scalar(
        select(func.count(Client.id)).where(Client.deleted_at.is_(None))
    ) or 0
    return {
        "projects_completed": max(projects_completed, 120),
        "happy_clients": max(happy_clients, 85),
        "avg_rating": 4.9,
        "years_experience": 5,
    }


def list_services(active_only: bool = True, page: int = 1, per_page: int = 20):
    stmt = select(Service).where(Service.deleted_at.is_(None))
    if active_only:
        stmt = stmt.where(Service.is_active.is_(True))
    return paginate_query(stmt, Service, page=page, per_page=per_page, sort_by="id", sort_dir="asc", allowed_sorts={"id", "name", "created_at"})


def create_service(user: User, data: dict) -> Service:
    company_id = user.staff_record.company_id if user.staff_record else None
    if not company_id:
        company = db.session.scalar(select(Company).limit(1))
        if not company:
            raise ApiError("NOT_FOUND", "No company found.", 404)
        company_id = company.id

    service = Service(
        company_id=company_id,
        name=data["name"].strip(),
        slug=_slugify(data["name"]),
        description=data["description"].strip(),
        icon_name=data.get("icon_name"),
        base_price=data.get("base_price"),
        estimated_timeline=data.get("estimated_timeline"),
        is_active=data.get("is_active", True),
    )
    db.session.add(service)
    db.session.commit()
    return service


def update_service(service_id: int, data: dict) -> Service:
    service = db.session.scalar(
        select(Service).where(Service.id == service_id, Service.deleted_at.is_(None))
    )
    if not service:
        raise ApiError("NOT_FOUND", "Service not found.", 404)
    for field in ("name", "description", "icon_name", "base_price", "estimated_timeline", "is_active"):
        if field in data:
            setattr(service, field, data[field])
    db.session.commit()
    return service


def create_quote_enquiry(data: dict) -> QuoteEnquiry:
    quote = QuoteEnquiry(
        reference_code=f"QTE-{uuid.uuid4().hex[:8].upper()}",
        **data,
    )
    db.session.add(quote)
    db.session.commit()
    return quote


def list_quotes(status: str | None = None, page: int = 1, per_page: int = 10):
    stmt = select(QuoteEnquiry)
    if status:
        stmt = stmt.where(QuoteEnquiry.status == QuoteStatus(status))
    return paginate_query(stmt, QuoteEnquiry, page=page, per_page=per_page)


def update_quote_status(quote_id: int, status: str) -> QuoteEnquiry:
    quote = db.session.get(QuoteEnquiry, quote_id)
    if not quote:
        raise ApiError("NOT_FOUND", "Quote enquiry not found.", 404)
    quote.status = QuoteStatus(status)
    db.session.commit()
    return quote
