from flask import Blueprint, jsonify, request

from app.middleware.auth import get_current_user, require_roles
from app.models import UserRole
from app.schemas.client_schema import (
    ClientCreateSchema,
    ClientOutSchema,
    CompanyUpdateSchema,
    NotificationOutSchema,
)
from app.schemas.request_schema import RequestOutSchema
from app.services.portal_service import (
    create_client,
    get_client_dashboard,
    get_client_detail,
    get_company_dashboard,
    get_company_for_user,
    list_clients,
    list_notifications,
    mark_notification_read,
    update_company,
)

portal_bp = Blueprint("portal", __name__, url_prefix="/api")

client_create_schema = ClientCreateSchema()
client_out_schema = ClientOutSchema()
clients_out_schema = ClientOutSchema(many=True)
company_update_schema = CompanyUpdateSchema()
notification_out_schema = NotificationOutSchema()
notifications_out_schema = NotificationOutSchema(many=True)
requests_out_schema = RequestOutSchema(many=True)


@portal_bp.get("/clients")
@require_roles(UserRole.COMPANY_STAFF, UserRole.COMPANY_MANAGER, UserRole.SUPER_ADMIN)
def get_clients():
    user = get_current_user()
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 10, type=int)
    search = request.args.get("search")
    items, meta = list_clients(user, search=search, page=page, per_page=per_page)
    return jsonify({"items": clients_out_schema.dump(items), "meta": meta}), 200


@portal_bp.post("/clients")
@require_roles(UserRole.COMPANY_MANAGER, UserRole.SUPER_ADMIN)
def post_client():
    user = get_current_user()
    payload = client_create_schema.load(request.get_json(silent=True) or {})
    client = create_client(user, payload)
    return jsonify({"client": client_out_schema.dump(client)}), 201


@portal_bp.get("/clients/<int:client_id>")
@require_roles(UserRole.COMPANY_STAFF, UserRole.COMPANY_MANAGER, UserRole.SUPER_ADMIN)
def get_single_client(client_id: int):
    user = get_current_user()
    client = get_client_detail(user, client_id)
    return (
        jsonify(
            {
                "client": client_out_schema.dump(client),
                "requests": requests_out_schema.dump(client.service_requests),
            }
        ),
        200,
    )


@portal_bp.get("/companies/current")
@require_roles(UserRole.COMPANY_STAFF, UserRole.COMPANY_MANAGER, UserRole.SUPER_ADMIN)
def get_current_company():
    user = get_current_user()
    company = get_company_for_user(user)
    staff = [
        {
            "id": s.id,
            "user_id": s.user_id,
            "full_name": s.user.profile.full_name if s.user and s.user.profile else s.user.email,
            "email": s.user.email if s.user else None,
            "staff_role": s.staff_role.value,
            "job_title": s.job_title,
        }
        for s in company.staff_members
        if s.is_active
    ]
    return (
        jsonify(
            {
                "company": {
                    "id": company.id,
                    "name": company.name,
                    "slug": company.slug,
                    "email": company.email,
                    "phone": company.phone,
                    "address": company.address,
                    "website": company.website,
                },
                "staff": staff,
            }
        ),
        200,
    )


@portal_bp.patch("/companies/current")
@require_roles(UserRole.COMPANY_MANAGER, UserRole.SUPER_ADMIN)
def patch_current_company():
    user = get_current_user()
    payload = company_update_schema.load(request.get_json(silent=True) or {})
    company = update_company(user, payload)
    return (
        jsonify(
            {
                "company": {
                    "id": company.id,
                    "name": company.name,
                    "slug": company.slug,
                    "email": company.email,
                    "phone": company.phone,
                    "address": company.address,
                    "website": company.website,
                }
            }
        ),
        200,
    )


@portal_bp.get("/notifications")
@require_roles()
def get_notifications():
    user = get_current_user()
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 15, type=int)
    unread_only = request.args.get("unread_only", "false").lower() == "true"
    items, meta, unread_count = list_notifications(
        user, unread_only=unread_only, page=page, per_page=per_page
    )
    return (
        jsonify(
            {
                "items": notifications_out_schema.dump(items),
                "meta": meta,
                "unread_count": unread_count,
            }
        ),
        200,
    )


@portal_bp.patch("/notifications/<int:notification_id>/read")
@require_roles()
def patch_notification_read(notification_id: int):
    user = get_current_user()
    notif = mark_notification_read(user, notification_id)
    return jsonify({"notification": notification_out_schema.dump(notif)}), 200


@portal_bp.get("/dashboard/client")
@require_roles(UserRole.CLIENT)
def client_dashboard():
    user = get_current_user()
    data = get_client_dashboard(user)
    return (
        jsonify(
            {
                "counts": data["counts"],
                "total_requests": data["total_requests"],
                "recent_requests": requests_out_schema.dump(data["recent_requests"]),
                "unread_notifications": data["unread_notifications"],
            }
        ),
        200,
    )


@portal_bp.get("/dashboard/company")
@require_roles(UserRole.COMPANY_STAFF, UserRole.COMPANY_MANAGER, UserRole.SUPER_ADMIN)
def company_dashboard():
    user = get_current_user()
    data = get_company_dashboard(user)
    return (
        jsonify(
            {
                "kpis": data["kpis"],
                "by_status": data["by_status"],
                "by_priority": data["by_priority"],
                "recent_requests": requests_out_schema.dump(data["recent_requests"]),
            }
        ),
        200,
    )
