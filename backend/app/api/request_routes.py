from flask import Blueprint, jsonify, request

from app.middleware.auth import get_current_user, require_roles
from app.models import UserRole
from app.schemas.request_schema import (
    RequestAssignSchema,
    RequestCreateSchema,
    RequestOutSchema,
    RequestStatusSchema,
    StatusHistoryOutSchema,
)
from app.services.request_service import (
    assign_request_staff,
    create_service_request,
    get_request_for_user,
    list_requests_for_user,
    update_request_status,
)

requests_bp = Blueprint("requests", __name__, url_prefix="/api/requests")

req_create_schema = RequestCreateSchema()
req_status_schema = RequestStatusSchema()
req_assign_schema = RequestAssignSchema()
req_out_schema = RequestOutSchema()
reqs_out_schema = RequestOutSchema(many=True)
history_out_schema = StatusHistoryOutSchema(many=True)


@requests_bp.get("")
@require_roles()
def list_requests():
    user = get_current_user()
    filters = {
        "page": request.args.get("page", 1, type=int),
        "per_page": request.args.get("per_page", 10, type=int),
        "status": request.args.get("status"),
        "priority": request.args.get("priority"),
        "search": request.args.get("search"),
        "sort_by": request.args.get("sort_by"),
        "sort_dir": request.args.get("sort_dir", "desc"),
    }
    items, meta = list_requests_for_user(user, filters)
    return jsonify({"items": reqs_out_schema.dump(items), "meta": meta}), 200


@requests_bp.post("")
@require_roles()
def post_request():
    user = get_current_user()
    payload = req_create_schema.load(request.get_json(silent=True) or {})
    req = create_service_request(user, payload)
    return jsonify({"request": req_out_schema.dump(req)}), 201


@requests_bp.get("/<int:request_id>")
@require_roles()
def get_request_detail(request_id: int):
    user = get_current_user()
    req = get_request_for_user(user, request_id)
    return (
        jsonify(
            {
                "request": req_out_schema.dump(req),
                "history": history_out_schema.dump(req.status_history),
            }
        ),
        200,
    )


@requests_bp.patch("/<int:request_id>/status")
@require_roles(UserRole.COMPANY_STAFF, UserRole.COMPANY_MANAGER, UserRole.SUPER_ADMIN)
def patch_request_status(request_id: int):
    user = get_current_user()
    payload = req_status_schema.load(request.get_json(silent=True) or {})
    req = update_request_status(user, request_id, payload["status"], payload.get("note"))
    return (
        jsonify(
            {
                "request": req_out_schema.dump(req),
                "history": history_out_schema.dump(req.status_history),
            }
        ),
        200,
    )


@requests_bp.patch("/<int:request_id>/assign")
@require_roles(UserRole.COMPANY_MANAGER, UserRole.SUPER_ADMIN)
def patch_request_assign(request_id: int):
    user = get_current_user()
    payload = req_assign_schema.load(request.get_json(silent=True) or {})
    req = assign_request_staff(user, request_id, payload["assigned_staff_id"])
    return jsonify({"request": req_out_schema.dump(req)}), 200
