import re

import bcrypt

PASSWORD_PATTERN = re.compile(r"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,128}$")


def hash_password(plain_password: str) -> str:
    salt = bcrypt.gensalt(rounds=12)
    return bcrypt.hashpw(plain_password.encode("utf-8"), salt).decode("utf-8")


def verify_password(plain_password: str, password_hash: str) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8"), password_hash.encode("utf-8"))


def validate_password_strength(password: str) -> str | None:
    if not PASSWORD_PATTERN.match(password or ""):
        return (
            "Password must be 8-128 characters and include at least "
            "one uppercase letter, one lowercase letter, and one digit."
        )
    return None
