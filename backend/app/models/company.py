import enum

from sqlalchemy import Boolean, Enum, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.extensions import db
from app.models.mixins import SoftDeleteMixin, TimestampMixin


class StaffRole(str, enum.Enum):
    STAFF = "staff"
    MANAGER = "manager"


class Company(TimestampMixin, SoftDeleteMixin, db.Model):
    __tablename__ = "companies"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    slug: Mapped[str] = mapped_column(String(150), unique=True, index=True, nullable=False)
    email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    phone: Mapped[str | None] = mapped_column(String(30), nullable=True)
    address: Mapped[str | None] = mapped_column(String(255), nullable=True)
    website: Mapped[str | None] = mapped_column(String(255), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    staff_members: Mapped[list["CompanyStaff"]] = relationship(back_populates="company")
    clients: Mapped[list["Client"]] = relationship(back_populates="company")
    services: Mapped[list["Service"]] = relationship(back_populates="company")


class CompanyStaff(TimestampMixin, db.Model):
    __tablename__ = "company_staff"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    company_id: Mapped[int] = mapped_column(
        ForeignKey("companies.id", ondelete="CASCADE"), index=True, nullable=False
    )
    staff_role: Mapped[StaffRole] = mapped_column(
        Enum(StaffRole, values_callable=lambda e: [m.value for m in e]),
        default=StaffRole.STAFF,
        nullable=False,
    )
    job_title: Mapped[str | None] = mapped_column(String(100), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    user: Mapped["User"] = relationship(back_populates="staff_record")
    company: Mapped["Company"] = relationship(back_populates="staff_members")
    assigned_requests: Mapped[list["ServiceRequest"]] = relationship(
        back_populates="assigned_staff"
    )
