import uuid
import enum
from datetime import datetime
from sqlalchemy import Column, DateTime, ForeignKey, Uuid, Enum, UniqueConstraint
from sqlalchemy.orm import relationship
from apps.backend.db.base import Base

class BadgeType(str, enum.Enum):
    SCORE = "SCORE"
    TOP_EMERGING = "TOP_EMERGING"
    ENTERPRISE_READY = "ENTERPRISE_READY"

class CredibilityBadge(Base):
    __tablename__ = "credibility_badges"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    company_id = Column(Uuid(as_uuid=True), ForeignKey("companies.id"), nullable=False)
    
    badge_type = Column(Enum(BadgeType), nullable=False)
    issued_at = Column(DateTime, default=datetime.utcnow)

    company = relationship("Company", backref="badges")
    
    __table_args__ = (
        UniqueConstraint("company_id", "badge_type", name="uq_badge_company_type"),
    )
