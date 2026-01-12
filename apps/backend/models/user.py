import uuid
import enum
from datetime import datetime
from sqlalchemy import Column, String, Boolean, DateTime, Enum, ForeignKey, Uuid
from sqlalchemy.orm import relationship
from apps.backend.db.base import Base

class UserRole(str, enum.Enum):
    STARTUP = "STARTUP"
    ENTERPRISE = "ENTERPRISE"
    ADMIN = "ADMIN"

class User(Base):
    __tablename__ = "users"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(Enum(UserRole), nullable=False, default=UserRole.STARTUP)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    company_id = Column(Uuid(as_uuid=True), ForeignKey("companies.id"), nullable=True)
    company = relationship("Company", back_populates="users", foreign_keys=[company_id])

    profile = relationship("UserProfile", back_populates="user", uselist=False)
    intents = relationship("BuyerIntent", back_populates="user")

    @property
    def display_name(self) -> str | None:
        return self.profile.display_name if self.profile else None

    @property
    def organization_name(self) -> str | None:
        return self.profile.organization_name if self.profile else None


class UserProfile(Base):
    __tablename__ = "user_profiles"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(Uuid(as_uuid=True), ForeignKey("users.id"), nullable=False)
    display_name = Column(String)
    organization_name = Column(String)
    profile_completed = Column(Boolean, default=False)

    user = relationship("User", back_populates="profile")
