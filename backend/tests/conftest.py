import pytest

from app import create_app
from app.extensions import db
from app.models import (
    Client,
    Company,
    CompanyStaff,
    RequestPriority,
    RequestStatus,
    Service,
    ServiceRequest,
    StaffRole,
    User,
    UserProfile,
    UserRole,
)
from app.utils.passwords import hash_password


@pytest.fixture()
def app():
    app = create_app("testing")
    with app.app_context():
        db.create_all()
        _seed_test_data()
        yield app
        db.session.remove()
        db.drop_all()


@pytest.fixture()
def client(app):
    return app.test_client()


def _seed_test_data():
    company = Company(name="Test Agency", slug="test-agency", email="info@test.local")
    db.session.add(company)
    db.session.flush()

    manager = User(
        email="manager@test.local",
        password_hash=hash_password("Manager123!"),
        role=UserRole.COMPANY_MANAGER,
    )
    staff = User(
        email="staff@test.local",
        password_hash=hash_password("Staff123!"),
        role=UserRole.COMPANY_STAFF,
    )
    client1_u = User(
        email="client1@test.local",
        password_hash=hash_password("Client123!"),
        role=UserRole.CLIENT,
    )
    client2_u = User(
        email="client2@test.local",
        password_hash=hash_password("Client123!"),
        role=UserRole.CLIENT,
    )
    db.session.add_all([manager, staff, client1_u, client2_u])
    db.session.flush()

    db.session.add_all(
        [
            UserProfile(user_id=manager.id, full_name="Manager One"),
            UserProfile(user_id=staff.id, full_name="Staff One"),
            UserProfile(user_id=client1_u.id, full_name="Client One"),
            UserProfile(user_id=client2_u.id, full_name="Client Two"),
            CompanyStaff(user_id=manager.id, company_id=company.id, staff_role=StaffRole.MANAGER),
            CompanyStaff(user_id=staff.id, company_id=company.id, staff_role=StaffRole.STAFF),
        ]
    )
    c1 = Client(user_id=client1_u.id, company_id=company.id, company_name="C1 Corp")
    c2 = Client(user_id=client2_u.id, company_id=company.id, company_name="C2 Corp")
    svc = Service(
        company_id=company.id,
        name="Business Websites",
        slug="business-websites",
        description="Professional corporate website development.",
        is_active=True,
    )
    db.session.add_all([c1, c2, svc])
    db.session.flush()

    req2 = ServiceRequest(
        request_number="REQ-TEST-002",
        client_id=c2.id,
        service_id=svc.id,
        title="Client 2 Website",
        description="Build website for client 2",
        priority=RequestPriority.HIGH,
        status=RequestStatus.PENDING,
    )
    db.session.add(req2)
    db.session.commit()


def login_and_get_csrf(test_client, portal: str, email: str, password: str) -> dict:
    res = test_client.post(
        f"/api/auth/{portal}/login",
        json={"email": email, "password": password},
    )
    assert res.status_code == 200, res.get_json()
    csrf_access = test_client.get_cookie("csrf_access_token")
    csrf_refresh = test_client.get_cookie("csrf_refresh_token")
    return {
        "access_csrf": csrf_access.value if csrf_access else "",
        "refresh_csrf": csrf_refresh.value if csrf_refresh else "",
    }
