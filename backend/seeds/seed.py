"""Idempotent demo seed script for ServiceHub (dev/demo use only)."""

from datetime import date, timedelta
from decimal import Decimal

from sqlalchemy import select

from app import create_app
from app.extensions import db
from app.models import (
    Client,
    Company,
    CompanyStaff,
    Notification,
    QuoteEnquiry,
    QuoteStatus,
    RequestPriority,
    RequestStatus,
    RequestStatusHistory,
    Service,
    ServiceRequest,
    StaffRole,
    User,
    UserProfile,
    UserRole,
)
from app.utils.passwords import hash_password


def _get_or_create_user(email: str, password: str, role: UserRole, full_name: str, phone: str, location: str) -> User:
    user = db.session.scalar(select(User).where(User.email == email))
    if user:
        return user
    user = User(
        email=email,
        password_hash=hash_password(password),
        role=role,
        is_active=True,
    )
    db.session.add(user)
    db.session.flush()
    db.session.add(
        UserProfile(user_id=user.id, full_name=full_name, phone=phone, location=location)
    )
    return user


def seed_database() -> None:
    company = db.session.scalar(select(Company).where(Company.slug == "servicehub"))
    if not company:
        company = Company(
            name="ServiceHub Digital Agency",
            slug="servicehub",
            email="info@servicehub.com",
            phone="+1 (555) 123-4567",
            address="123 Business St, City",
            website="https://servicehub.example.com",
        )
        db.session.add(company)
        db.session.flush()

    _get_or_create_user(
        "superadmin@servicehub.local",
        "SuperAdmin123!",
        UserRole.SUPER_ADMIN,
        "System Super Admin",
        "+1-555-000-0001",
        "Remote",
    )

    manager_user = _get_or_create_user(
        "manager@servicehub.local",
        "Manager123!",
        UserRole.COMPANY_MANAGER,
        "Avery Morgan",
        "+1-555-010-1000",
        "New York, NY",
    )
    if not db.session.scalar(select(CompanyStaff).where(CompanyStaff.user_id == manager_user.id)):
        db.session.add(
            CompanyStaff(
                user_id=manager_user.id,
                company_id=company.id,
                staff_role=StaffRole.MANAGER,
                job_title="Operations Manager",
            )
        )

    staff_specs = [
        ("staff1@servicehub.local", "Staff123!", "Jordan Lee", "Senior Web Developer"),
        ("staff2@servicehub.local", "Staff123!", "Samira Patel", "UI/UX Engineer"),
    ]
    staff_records: list[CompanyStaff] = []
    for email, pw, name, title in staff_specs:
        u = _get_or_create_user(email, pw, UserRole.COMPANY_STAFF, name, "+1-555-010-2000", "Austin, TX")
        rec = db.session.scalar(select(CompanyStaff).where(CompanyStaff.user_id == u.id))
        if not rec:
            rec = CompanyStaff(
                user_id=u.id,
                company_id=company.id,
                staff_role=StaffRole.STAFF,
                job_title=title,
            )
            db.session.add(rec)
            db.session.flush()
        staff_records.append(rec)

    client_specs = [
        ("client1@acme.local", "Client123!", "Elena Vance", "Acme Retail Co", "E-commerce"),
        ("client2@brightedu.local", "Client123!", "Marcus Chen", "BrightEdu Academy", "Education"),
        ("client3@northstar.local", "Client123!", "Priya Nair", "NorthStar Consulting", "Consulting"),
        ("client4@urbanbite.local", "Client123!", "Lucas Silva", "UrbanBite Foods", "Hospitality"),
        ("client5@zenhealth.local", "Client123!", "Hannah Brooks", "ZenHealth Clinic", "Healthcare"),
        ("client6@studio9.local", "Client123!", "David Kim", "Studio9 Architecture", "Design"),
    ]
    client_records: list[Client] = []
    for email, pw, name, biz, industry in client_specs:
        u = _get_or_create_user(email, pw, UserRole.CLIENT, name, "+1-555-020-3000", "Chicago, IL")
        rec = db.session.scalar(select(Client).where(Client.user_id == u.id))
        if not rec:
            rec = Client(
                user_id=u.id,
                company_id=company.id,
                company_name=biz,
                industry=industry,
            )
            db.session.add(rec)
            db.session.flush()
        client_records.append(rec)

    service_specs = [
        ("Business Websites", "business-websites", "Custom corporate websites built for brand credibility and lead generation.", "globe", Decimal("2500.00"), "2-4 weeks"),
        ("E-commerce Stores", "e-commerce-stores", "High-converting online storefronts with secure checkout and inventory sync.", "shopping-cart", Decimal("4500.00"), "1-2 months"),
        ("Web Applications", "web-applications", "Full-stack interactive web applications tailored to your workflows.", "code", Decimal("6500.00"), "2-3 months"),
        ("Portfolio Sites", "portfolio-sites", "Sleek visual showcases designed for creatives, studios, and agencies.", "briefcase", Decimal("1800.00"), "2 weeks"),
        ("Educational Platforms", "educational-platforms", "Course portals, student dashboards, and learning management systems.", "graduation-cap", Decimal("5200.00"), "1-2 months"),
        ("Landing Pages", "landing-pages", "Fast, conversion-focused campaign pages with analytics integration.", "rocket", Decimal("950.00"), "1 week"),
    ]
    service_records: list[Service] = []
    for name, slug, desc, icon, price, timeline in service_specs:
        svc = db.session.scalar(select(Service).where(Service.slug == slug))
        if not svc:
            svc = Service(
                company_id=company.id,
                name=name,
                slug=slug,
                description=desc,
                icon_name=icon,
                base_price=price,
                estimated_timeline=timeline,
                is_active=True,
            )
            db.session.add(svc)
            db.session.flush()
        service_records.append(svc)

    existing_requests = db.session.query(ServiceRequest).count()
    if existing_requests == 0:
        statuses = [
            RequestStatus.PENDING,
            RequestStatus.IN_PROGRESS,
            RequestStatus.IN_REVIEW,
            RequestStatus.COMPLETED,
            RequestStatus.CANCELLED,
        ]
        priorities = [
            RequestPriority.LOW,
            RequestPriority.MEDIUM,
            RequestPriority.HIGH,
            RequestPriority.URGENT,
        ]
        for idx in range(1, 33):
            client = client_records[(idx - 1) % len(client_records)]
            service = service_records[(idx - 1) % len(service_records)]
            status = statuses[(idx - 1) % len(statuses)]
            priority = priorities[(idx - 1) % len(priorities)]
            staff = staff_records[(idx - 1) % len(staff_records)] if status != RequestStatus.PENDING else None

            req = ServiceRequest(
                request_number=f"REQ-2026-{idx:03d}",
                client_id=client.id,
                service_id=service.id,
                assigned_staff_id=staff.id if staff else None,
                title=f"{service.name} Build #{idx} for {client.company_name}",
                description=f"Deliver {service.name.lower()} tailored to {client.company_name} requirements.",
                priority=priority,
                status=status,
                due_date=date.today() + timedelta(days=(idx % 28) + 3),
            )
            db.session.add(req)
            db.session.flush()

            db.session.add(
                RequestStatusHistory(
                    request_id=req.id,
                    changed_by_user_id=client.user_id,
                    from_status=None,
                    to_status=RequestStatus.PENDING.value,
                    note="Initial request submitted by client",
                )
            )
            if status != RequestStatus.PENDING:
                db.session.add(
                    RequestStatusHistory(
                        request_id=req.id,
                        changed_by_user_id=manager_user.id,
                        from_status=RequestStatus.PENDING.value,
                        to_status=status.value,
                        note=f"Updated to {status.value} during sprint planning",
                    )
                )
            if idx <= 6:
                db.session.add(
                    Notification(
                        recipient_user_id=client.user_id,
                        type="request_status_updated",
                        title=f"Update on {req.request_number}",
                        message=f"Your request '{req.title}' is currently {status.value}.",
                        link=f"/client/requests/{req.id}",
                        is_read=(idx % 2 == 0),
                    )
                )

    if db.session.query(QuoteEnquiry).count() == 0:
        db.session.add(
            QuoteEnquiry(
                reference_code="QTE-2026-001",
                full_name="Taylor Reed",
                email="taylor@reedventures.com",
                phone="+1-555-333-4444",
                company_name="Reed Ventures",
                location="Seattle, WA",
                website_type="Business Website",
                main_purpose="Lead Generation",
                pages_needed=["Home", "About", "Services", "Contact"],
                features_needed=["Contact Form", "SEO Optimization", "Analytics"],
                color_preference="Purple & White",
                design_style="Modern Minimalist",
                has_logo=True,
                has_content=True,
                has_images=False,
                has_product_details=False,
                needs_content_assistance=False,
                has_domain=True,
                has_hosting=False,
                needs_setup_help=True,
                expected_timeline="2-4 weeks",
                project_description="Need a clean corporate website to showcase our advisory services.",
                status=QuoteStatus.NEW,
            )
        )

    db.session.commit()


if __name__ == "__main__":
    app = create_app()
    with app.app_context():
        seed_database()
        print("Database seeded successfully.")
