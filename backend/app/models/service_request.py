import enum
from datetime import date, datetime

from sqlalchemy import Date, DateTime, Enum, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.extensions import db
from app.models.mixins import SoftDeleteMixin, TimestampMixin, utc_now


class RequestPriority(str, enum.Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    URGENT = "urgent"


class RequestStatus(str, enum.Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    IN_REVIEW = "in_review"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class ServiceRequest(TimestampMixin, SoftDeleteMixin, db.Model):
    __tablename__ = "service_requests"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    request_number: Mapped[str] = mapped_column(String(30), unique=True, index=True, nullable=False)
    client_id: Mapped[int] = mapped_column(
        ForeignKey("clients.id", ondelete="CASCADE"), index=True, nullable=False
    )
    service_id: Mapped[int] = mapped_column(
        ForeignKey("services.id", ondelete="RESTRICT"), index=True, nullable=False
    )
    assigned_staff_id: Mapped[int | None] = mapped_column(
        ForeignKey("company_staff.id", ondelete="SET NULL"), index=True, nullable=True
    )
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    priority: Mapped[RequestPriority] = mapped_column(
        Enum(RequestPriority, values_callable=lambda e: [m.value for m in e]),
        default=RequestPriority.MEDIUM,
        index=True,
        nullable=False,
    )
    status: Mapped[RequestStatus] = mapped_column(
        Enum(RequestStatus, values_callable=lambda e: [m.value for m in e]),
        default=RequestStatus.PENDING,
        index=True,
        nullable=False,
    )
    due_date: Mapped[date | None] = mapped_column(Date, index=True, nullable=True)

    client: Mapped["Client"] = relationship(back_populates="service_requests")
    service: Mapped["Service"] = relationship(back_populates="service_requests")
    assigned_staff: Mapped["CompanyStaff | None"] = relationship(
        back_populates="assigned_requests"
    )
    status_history: Mapped[list["RequestStatusHistory"]] = relationship(
        back_populates="request",
        order_by="RequestStatusHistory.created_at.asc()",
        cascade="all, delete-orphan",
    )


class RequestStatusHistory(db.Model):
    __tablename__ = "request_status_history"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    request_id: Mapped[int] = mapped_column(
        ForeignKey("service_requests.id", ondelete="CASCADE"), index=True, nullable=False
    )
    changed_by_user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="RESTRICT"), nullable=False
    )
    from_status: Mapped[str | None] = mapped_column(String(30), nullable=True)
    to_status: Mapped[str] = mapped_column(String(30), nullable=False)
    note: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, nullable=False
    )

    request: Mapped["ServiceRequest"] = relationship(back_populates="status_history")
    changed_by: Mapped["User"] = relationship()
