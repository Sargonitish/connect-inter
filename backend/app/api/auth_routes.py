from flask import Blueprint, jsonify, request
from flask_jwt_extended import (
    create_access_token,
    create_refresh_token,
    get_jwt,
    get_jwt_identity,
    jwt_required,
    set_access_cookies,
    set_refresh_cookies,
    unset_jwt_cookies,
)

from app.extensions import limiter
from app.middleware.auth import get_current_user, require_roles
from app.schemas.auth_schema import LoginSchema, ProfileUpdateSchema, UserOutSchema
from app.services.auth_service import (
    authenticate_portal_user,
    revoke_token,
    update_user_profile,
)

auth_bp = Blueprint("auth", __name__, url_prefix="/api")

login_schema = LoginSchema()
profile_update_schema = ProfileUpdateSchema()
user_out_schema = UserOutSchema()


def _issue_login_response(user):
    identity = str(user.id)
    access_token = create_access_token(
        identity=identity, additional_claims={"role": user.role.value}
    )
    refresh_token = create_refresh_token(identity=identity)
    response = jsonify({"user": user_out_schema.dump(user)})
    set_access_cookies(response, access_token)
    set_refresh_cookies(response, refresh_token)
    return response, 200


@auth_bp.post("/auth/client/login")
@limiter.limit("5 per minute")
def client_login():
    payload = login_schema.load(request.get_json(silent=True) or {})
    user = authenticate_portal_user(
        email=payload["email"],
        password=payload["password"],
        portal="client",
        ip_address=request.remote_addr,
        user_agent=request.headers.get("User-Agent"),
    )
    return _issue_login_response(user)


@auth_bp.post("/auth/company/login")
@limiter.limit("5 per minute")
def company_login():
    payload = login_schema.load(request.get_json(silent=True) or {})
    user = authenticate_portal_user(
        email=payload["email"],
        password=payload["password"],
        portal="company",
        ip_address=request.remote_addr,
        user_agent=request.headers.get("User-Agent"),
    )
    return _issue_login_response(user)


@auth_bp.post("/auth/refresh")
@jwt_required(refresh=True)
def refresh_access_token():
    user = get_current_user()
    access_token = create_access_token(
        identity=str(user.id), additional_claims={"role": user.role.value}
    )
    response = jsonify({"refreshed": True})
    set_access_cookies(response, access_token)
    return response, 200


@auth_bp.post("/auth/logout")
@jwt_required(verify_type=False)
def logout():
    jwt_data = get_jwt()
    user_id = int(get_jwt_identity())
    revoke_token(
        jti=jwt_data["jti"],
        token_type=jwt_data.get("type", "access"),
        user_id=user_id,
        exp_timestamp=jwt_data["exp"],
    )
    response = jsonify({"logged_out": True})
    unset_jwt_cookies(response)
    return response, 200


@auth_bp.get("/auth/me")
@require_roles()
def me():
    user = get_current_user()
    return jsonify({"user": user_out_schema.dump(user)}), 200


@auth_bp.get("/profile")
@require_roles()
def get_profile():
    user = get_current_user()
    return jsonify({"user": user_out_schema.dump(user)}), 200


@auth_bp.patch("/profile")
@require_roles()
def patch_profile():
    user = get_current_user()
    payload = profile_update_schema.load(request.get_json(silent=True) or {})
    updated = update_user_profile(user, payload)
    return jsonify({"user": user_out_schema.dump(updated)}), 200
