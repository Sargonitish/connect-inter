from sqlalchemy import select

from app.extensions import db
from app.models import User
from tests.conftest import login_and_get_csrf


def test_passwords_are_bcrypt_hashed_in_db(app):
    with app.app_context():
        users = db.session.scalars(select(User)).all()
        assert len(users) >= 4
        for user in users:
            assert user.password_hash.startswith("$2b$")
            assert "123!" not in user.password_hash


def test_tampered_and_missing_jwt_rejected(client):
    assert client.get("/api/auth/me").status_code == 401
    client.set_cookie("access_token_cookie", "tampered.jwt.token")
    res = client.get("/api/auth/me")
    assert res.status_code == 401


def test_sql_injection_payload_in_search_is_safe(client):
    login_and_get_csrf(client, "company", "manager@test.local", "Manager123!")
    res = client.get("/api/requests", query_string={"search": "' OR '1'='1; DROP TABLE users; --"})
    assert res.status_code == 200
    assert res.get_json()["items"] == []
