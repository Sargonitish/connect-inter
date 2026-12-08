from datetime import UTC, datetime, timedelta

from sqlalchemy import select

from app.extensions import db
from app.middleware.errors import ApiError
from app.models import AuditLog, TokenBlocklist, User, UserProfile, UserRole
from app.utils.passwords import verify_password

MAX_FAILED_ATTEMPTS = 5
LOCKOUT_MINUTES = 15

COMPANY_ROLES = {UserRole.COMPANY_STAFF, UserRole.COMPANY_MANAGER, UserRole.SUPER_ADMIN}


def _as_utc(dt: datetime | None) -> datetime | None:
    if dt is None:
        return None
    return dt if dt.tzinfo else dt.replace(tzinfo=UTC)


def record_audit_log(
    action: str,
    user_id: int | None = None,
    resource_type: str | None = None,
    resource_id: str | None = None,
    ip_address: str | None = None,
    user_agent: str | None = None,
    details: dict | None = None,
) -> None:
    log = AuditLog(
        user_id=user_id,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
        ip_address=ip_address,
        user_agent=user_agent[:255] if user_agent else None,
        details=details,
    )
    db.session.add(log)
    db.session.commit()


def authenticate_portal_user(
    email: str,
    password: str,
    portal: str,
    ip_address: str | None = None,
    user_agent: str | None = None,
) -> User:
    normalized_email = email.strip().lower()
    user = db.session.scalar(
        select(User).where(User.email == normalized_email, User.deleted_at.is_(None))
    )
    now = datetime.now(UTC)

    if not user or not user.is_active:
        record_audit_log("login_failed", None, "user", normalized_email, ip_address, user_agent)
        raise ApiError("INVALID_CREDENTIALS", "Invalid email or password.", 401)

    locked_until = _as_utc(user.locked_until)
    if locked_until and locked_until > now:
        raise ApiError(
            "ACCOUNT_LOCKED",
            "Account temporarily locked due to multiple failed login attempts. Try again later.",
            429,
        )

    if not verify_password(password, user.password_hash):
        user.failed_login_attempts += 1
        if user.failed_login_attempts >= MAX_FAILED_ATTEMPTS:
            user.locked_until = now + timedelta(minutes=LOCKOUT_MINUTES)
        db.session.commit()
        record_audit_log("login_failed", user.id, "user", str(user.id), ip_address, user_agent)
        raise ApiError("INVALID_CREDENTIALS", "Invalid email or password.", 401)

    if portal == "client" and user.role != UserRole.CLIENT:
        record_audit_log("portal_mismatch", user.id, "user", str(user.id), ip_address, user_agent)
        raise ApiError("FORBIDDEN", "Client portal access is restricted to client accounts.", 403)

    if portal == "company" and user.role not in COMPANY_ROLES:
        record_audit_log("portal_mismatch", user.id, "user", str(user.id), ip_address, user_agent)
        raise ApiError("FORBIDDEN", "Company portal access is restricted to company accounts.", 403)

    user.failed_login_attempts = 0
    user.locked_until = None
    user.last_login_at = now
    db.session.commit()
    record_audit_log("login_success", user.id, "user", str(user.id), ip_address, user_agent)
    return user


def revoke_token(jti: str, token_type: str, user_id: int, exp_timestamp: int) -> None:
    existing = db.session.scalar(select(TokenBlocklist).where(TokenBlocklist.jti == jti))
    if existing:
        return
    entry = TokenBlocklist(
        jti=jti,
        token_type=token_type,
        user_id=user_id,
        expires_at=datetime.fromtimestamp(exp_timestamp, tz=UTC),
    )
    db.session.add(entry)
    db.session.commit()


def update_user_profile(user: User, data: dict) -> User:
    profile = user.profile
    if not profile:
        profile = UserProfile(user_id=user.id, full_name=data.get("full_name", user.email))
        db.session.add(profile)
    for field in ("full_name", "phone", "location"):
        if field in data:
            setattr(profile, field, data[field])
    db.session.commit()
    return user
