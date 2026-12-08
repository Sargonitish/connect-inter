from flask import Blueprint, jsonify, request

from app.middleware.auth import get_current_user, require_roles
from app.models import UserRole
from app.schemas.quote_schema import QuoteOutSchema, QuoteStatusUpdateSchema
from app.schemas.service_schema import (
    ServiceCreateSchema,
    ServiceOutSchema,
    ServiceUpdateSchema,
)
from app.services.catalog_service import (
    create_service,
    list_quotes,
    list_services,
    update_quote_status,
    update_service,
)

services_bp = Blueprint("services", __name__, url_prefix="/api")

service_create_schema = ServiceCreateSchema()
service_update_schema = ServiceUpdateSchema()
service_out_schema = ServiceOutSchema()
services_out_schema = ServiceOutSchema(many=True)
quote_out_schema = QuoteOutSchema()
quotes_out_schema = QuoteOutSchema(many=True)
quote_status_schema = QuoteStatusUpdateSchema()


@services_bp.get("/services")
@require_roles()
def get_services():
    user = get_current_user()
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 20, type=int)
    active_param = request.args.get("is_active")
    if user.role == UserRole.CLIENT:
        active_only = True
    elif active_param is not None:
        active_only = active_param.lower() == "true"
    else:
        active_only = False

    items, meta = list_services(active_only=active_only, page=page, per_page=per_page)
    return jsonify({"items": services_out_schema.dump(items), "meta": meta}), 200


@services_bp.post("/services")
@require_roles(UserRole.COMPANY_MANAGER, UserRole.SUPER_ADMIN)
def post_service():
    user = get_current_user()
    payload = service_create_schema.load(request.get_json(silent=True) or {})
    service = create_service(user, payload)
    return jsonify({"service": service_out_schema.dump(service)}), 201


@services_bp.patch("/services/<int:service_id>")
@require_roles(UserRole.COMPANY_MANAGER, UserRole.SUPER_ADMIN)
def patch_service(service_id: int):
    payload = service_update_schema.load(request.get_json(silent=True) or {})
    service = update_service(service_id, payload)
    return jsonify({"service": service_out_schema.dump(service)}), 200


@services_bp.get("/quotes")
@require_roles(UserRole.COMPANY_STAFF, UserRole.COMPANY_MANAGER, UserRole.SUPER_ADMIN)
def get_quotes():
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 10, type=int)
    status = request.args.get("status")
    items, meta = list_quotes(status=status, page=page, per_page=per_page)
    return jsonify({"items": quotes_out_schema.dump(items), "meta": meta}), 200


@services_bp.patch("/quotes/<int:quote_id>")
@require_roles(UserRole.COMPANY_MANAGER, UserRole.SUPER_ADMIN)
def patch_quote(quote_id: int):
    payload = quote_status_schema.load(request.get_json(silent=True) or {})
    quote = update_quote_status(quote_id, payload["status"])
    return jsonify({"quote": quote_out_schema.dump(quote)}), 200
