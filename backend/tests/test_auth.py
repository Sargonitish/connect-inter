from tests.conftest import login_and_get_csrf


def test_client_login_success_and_me(client):
    login_and_get_csrf(client, "client", "client1@test.local", "Client123!")
    me_res = client.get("/api/auth/me")
    assert me_res.status_code == 200
    assert me_res.get_json()["user"]["role"] == "client"


def test_company_login_success(client):
    login_and_get_csrf(client, "company", "manager@test.local", "Manager123!")
    me_res = client.get("/api/auth/me")
    assert me_res.status_code == 200
    assert me_res.get_json()["user"]["role"] == "company_manager"


def test_cross_portal_login_rejected(client):
    res1 = client.post(
        "/api/auth/company/login",
        json={"email": "client1@test.local", "password": "Client123!"},
    )
    assert res1.status_code == 403

    res2 = client.post(
        "/api/auth/client/login",
        json={"email": "staff@test.local", "password": "Staff123!"},
    )
    assert res2.status_code == 403


def test_invalid_login_and_lockout(client):
    for _ in range(5):
        res = client.post(
            "/api/auth/client/login",
            json={"email": "client1@test.local", "password": "WrongPassword!"},
        )
        assert res.status_code == 401
        assert res.get_json()["error"]["message"] == "Invalid email or password."

    locked_res = client.post(
        "/api/auth/client/login",
        json={"email": "client1@test.local", "password": "Client123!"},
    )
    assert locked_res.status_code == 429
    assert locked_res.get_json()["error"]["code"] == "ACCOUNT_LOCKED"


def test_refresh_and_logout_revokes_token(client):
    tokens = login_and_get_csrf(client, "client", "client1@test.local", "Client123!")

    refresh_res = client.post(
        "/api/auth/refresh",
        headers={"X-CSRF-TOKEN": tokens["refresh_csrf"]},
    )
    assert refresh_res.status_code == 200
    assert refresh_res.get_json()["refreshed"] is True

    new_csrf = client.get_cookie("csrf_access_token").value
    logout_res = client.post(
        "/api/auth/logout",
        headers={"X-CSRF-TOKEN": new_csrf},
    )
    assert logout_res.status_code == 200

    after_logout = client.get("/api/auth/me")
    assert after_logout.status_code == 401
