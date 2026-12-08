from functools import wraps

from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request

from app.extensions import db, jwt
from app.middleware.errors import ApiError, error_response
from app.models import TokenBlocklist, User, UserRole


def register_jwt_callbacks() -> None:
    @jwt.token_in_blocklist_loader
    def check_if_token_revoked(_jwt_header, jwt_payload: dict) -> bool:
        jti = jwt_payload.get("jti")
        if not jti:
            return True
        return db.session.query(TokenBlocklist.id).filter_by(jti=jti).first() is not None

    @jwt.expired_token_loader
    def expired_token_callback(_jwt_header, _jwt_payload):
        return error_response("TOKEN_EXPIRED", "Authentication token has expired.", 401)

    @jwt.invalid_token_loader
    def invalid_token_callback(_reason):
        return error_response("INVALID_TOKEN", "Invalid authentication token.", 401)

    @jwt.unauthorized_loader
    def missing_token_callback(_reason):
        return error_response("UNAUTHORIZED", "Authentication is required.", 401)

    @jwt.revoked_token_loader
    def revoked_token_callback(_jwt_header, _jwt_payload):
        return error_response("TOKEN_REVOKED", "Authentication token has been revoked.", 401)


def get_current_user() -> User:
    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id)) if user_id is not None else None
    if not user or not user.is_active or user.deleted_at is not None:
        raise ApiError("UNAUTHORIZED", "User account is inactive or not found.", 401)
    return user


def require_roles(*allowed_roles: UserRole):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            verify_jwt_in_request()
            user = get_current_user()
            if allowed_roles and user.role not in allowed_roles:
                raise ApiError(
                    "FORBIDDEN",
                    "You do not have permission to perform this action.",
                    403,
                )
            return fn(*args, **kwargs)

        return wrapper

    return decorator
