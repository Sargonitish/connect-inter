from tests.conftest import login_and_get_csrf


def test_unauthenticated_access_rejected(client):
    assert client.get("/api/requests").status_code == 401
    assert client.get("/api/dashboard/company").status_code == 401


def test_cross_client_isolation_and_role_guards(client):
    tokens = login_and_get_csrf(client, "client", "client1@test.local", "Client123!")
    headers = {"X-CSRF-TOKEN": tokens["access_csrf"]}

    # Client1 cannot access Client2's request (id=1)
    assert client.get("/api/requests/1").status_code == 403

    # Client cannot access company endpoints
    assert client.get("/api/clients").status_code == 403
    assert client.get("/api/dashboard/company").status_code == 403
    assert (
        client.post(
            "/api/services",
            json={"name": "Hack", "description": "Should be denied"},
            headers=headers,
        ).status_code
        == 403
    )


def test_request_lifecycle_history_and_notifications(client):
    # 1. Client1 creates a request
    c_tokens = login_and_get_csrf(client, "client", "client1@test.local", "Client123!")
    create_res = client.post(
        "/api/requests",
        json={
            "service_id": 1,
            "title": "New Company Website",
            "description": "Need a 5-page marketing website with contact form.",
            "priority": "high",
        },
        headers={"X-CSRF-TOKEN": c_tokens["access_csrf"]},
    )
    assert create_res.status_code == 201
    req_id = create_res.get_json()["request"]["id"]

    # Initial status history exists
    detail = client.get(f"/api/requests/{req_id}").get_json()
    assert len(detail["history"]) == 1
    assert detail["history"][0]["to_status"] == "pending"

    # 2. Company manager assigns staff & updates status
    m_tokens = login_and_get_csrf(client, "company", "manager@test.local", "Manager123!")
    m_headers = {"X-CSRF-TOKEN": m_tokens["access_csrf"]}

    assign_res = client.patch(
        f"/api/requests/{req_id}/assign",
        json={"assigned_staff_id": 2},
        headers=m_headers,
    )
    assert assign_res.status_code == 200
    assert assign_res.get_json()["request"]["assigned_staff_id"] == 2

    status_res = client.patch(
        f"/api/requests/{req_id}/status",
        json={"status": "in_progress", "note": "Kickoff started"},
        headers=m_headers,
    )
    assert status_res.status_code == 200
    assert len(status_res.get_json()["history"]) == 2
    assert status_res.get_json()["history"][1]["to_status"] == "in_progress"

    # 3. Client1 receives notification and marks it read
    c_tokens = login_and_get_csrf(client, "client", "client1@test.local", "Client123!")
    notif_res = client.get("/api/notifications")
    assert notif_res.status_code == 200
    items = notif_res.get_json()["items"]
    assert len(items) == 1
    assert items[0]["is_read"] is False

    read_res = client.patch(
        f"/api/notifications/{items[0]['id']}/read",
        headers={"X-CSRF-TOKEN": c_tokens["access_csrf"]},
    )
    assert read_res.status_code == 200
    assert read_res.get_json()["notification"]["is_read"] is True


def test_staff_cannot_assign_or_create_service(client):
    s_tokens = login_and_get_csrf(client, "company", "staff@test.local", "Staff123!")
    s_headers = {"X-CSRF-TOKEN": s_tokens["access_csrf"]}

    assert (
        client.patch(
            "/api/requests/1/assign",
            json={"assigned_staff_id": 2},
            headers=s_headers,
        ).status_code
        == 403
    )
    assert (
        client.post(
            "/api/services",
            json={"name": "Unauthorized Service", "description": "Staff cannot create services."},
            headers=s_headers,
        ).status_code
        == 403
    )
    # Staff CAN update request status
    res = client.patch(
        "/api/requests/1/status",
        json={"status": "in_progress", "note": "Staff working on it"},
        headers=s_headers,
    )
    assert res.status_code == 200


def test_validation_and_public_quote_submission(client):
    bad_quote = client.post("/api/public/quotes", json={"full_name": "A"})
    assert bad_quote.status_code == 422
    assert bad_quote.get_json()["error"]["code"] == "VALIDATION_ERROR"

    good_quote = client.post(
        "/api/public/quotes",
        json={
            "full_name": "Jamie Fox",
            "email": "jamie@example.com",
            "phone": "+1-555-222-3333",
            "company_name": "Fox Studio",
            "location": "Denver, CO",
            "website_type": "Portfolio",
            "main_purpose": "Showcase Work",
            "pages_needed": ["Home", "Portfolio", "Contact"],
            "features_needed": ["Contact Form", "Gallery"],
            "color_preference": "Purple & Slate",
            "design_style": "Minimalist",
            "has_logo": True,
            "has_content": True,
            "has_images": True,
            "needs_content_assistance": False,
            "has_domain": True,
            "has_hosting": False,
            "needs_setup_help": True,
            "expected_timeline": "2-4 weeks",
            "project_description": "Looking for a clean architecture portfolio website.",
        },
    )
    assert good_quote.status_code == 201
    assert good_quote.get_json()["quote"]["reference_code"].startswith("QTE-")

    stats_res = client.get("/api/public/stats")
    assert stats_res.status_code == 200
    assert stats_res.get_json()["projects_completed"] >= 120

    svc_res = client.get("/api/public/services")
    assert svc_res.status_code == 200
    assert len(svc_res.get_json()["items"]) == 1
