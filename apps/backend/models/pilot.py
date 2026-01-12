import uuid
import enum
from datetime import datetime
from sqlalchemy import Column, DateTime, ForeignKey, Integer, Uuid, Enum, String, Text, Float, Boolean
from sqlalchemy.orm import relationship
from apps.backend.db.base import Base

class PilotStatus(str, enum.Enum):
    PROPOSED = "PROPOSED"
    NEGOTIATING = "NEGOTIATING"
    PENDING_PAYMENT = "PENDING_PAYMENT"
    ACTIVE = "ACTIVE"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"
    REJECTED = "REJECTED"

class Pilot(Base):
    __tablename__ = "pilots"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    startup_id = Column(Uuid(as_uuid=True), ForeignKey("companies.id"), nullable=False)
    enterprise_id = Column(Uuid(as_uuid=True), ForeignKey("companies.id"), nullable=False)
    
    title = Column(String, nullable=False)
    status = Column(Enum(PilotStatus), default=PilotStatus.PROPOSED)
    
    amount = Column(Float, nullable=True)
    currency = Column(String, default="USD")
    
    description = Column(Text, nullable=True) # Scope/Terms
    
    # Contract & Docs
    contract_url = Column(String, nullable=True)
    is_signed = Column(Boolean, default=False)
    
    # Payment
    is_paid = Column(Boolean, default=False)
    
    start_date = Column(DateTime, nullable=True)
    end_date = Column(DateTime, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    startup = relationship("Company", foreign_keys=[startup_id])
    enterprise = relationship("Company", foreign_keys=[enterprise_id])
