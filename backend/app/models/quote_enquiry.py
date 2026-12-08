import enum

from sqlalchemy import JSON, Boolean, Enum, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.extensions import db
from app.models.mixins import TimestampMixin


class QuoteStatus(str, enum.Enum):
    NEW = "new"
    REVIEWED = "reviewed"
    CONVERTED = "converted"
    ARCHIVED = "archived"


class QuoteEnquiry(TimestampMixin, db.Model):
    __tablename__ = "quote_enquiries"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    reference_code: Mapped[str] = mapped_column(String(30), unique=True, index=True, nullable=False)

    # Step 1: Personal Details
    full_name: Mapped[str] = mapped_column(String(150), nullable=False)
    email: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    phone: Mapped[str] = mapped_column(String(30), nullable=False)
    company_name: Mapped[str | None] = mapped_column(String(150), nullable=True)
    location: Mapped[str] = mapped_column(String(150), nullable=False)

    # Step 2: Website Requirements
    website_type: Mapped[str] = mapped_column(String(100), nullable=False)
    main_purpose: Mapped[str] = mapped_column(String(100), nullable=False)
    pages_needed: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    features_needed: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)

    # Step 3: Design Preferences
    color_preference: Mapped[str] = mapped_column(String(150), nullable=False)
    design_style: Mapped[str] = mapped_column(String(100), nullable=False)
    reference_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    has_logo: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)

    # Step 4: Content Requirements
    has_content: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    has_images: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    has_product_details: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    needs_content_assistance: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)

    # Step 5: Domain & Hosting
    has_domain: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    has_hosting: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    needs_setup_help: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)

    # Step 6: Additional Requirements
    special_functionality: Mapped[str | None] = mapped_column(Text, nullable=True)
    integrations: Mapped[str | None] = mapped_column(Text, nullable=True)
    redesign_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    attachment_paths: Mapped[list[str] | None] = mapped_column(JSON, nullable=True)

    # Step 7: Project Planning
    expected_timeline: Mapped[str] = mapped_column(String(100), nullable=False)
    project_description: Mapped[str] = mapped_column(Text, nullable=False)

    status: Mapped[QuoteStatus] = mapped_column(
        Enum(QuoteStatus, values_callable=lambda e: [m.value for m in e]),
        default=QuoteStatus.NEW,
        index=True,
        nullable=False,
    )
    converted_request_id: Mapped[int | None] = mapped_column(
        ForeignKey("service_requests.id", ondelete="SET NULL"), nullable=True
    )
