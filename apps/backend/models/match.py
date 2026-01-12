import uuid
from datetime import datetime
from sqlalchemy import Column, DateTime, ForeignKey, Integer, Float, Uuid, JSON
from sqlalchemy.orm import relationship
from apps.backend.db.base import Base

class CompanyMatch(Base):
    __tablename__ = "company_matches"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    buyer_intent_id = Column(Uuid(as_uuid=True), ForeignKey("buyer_intents.id"), nullable=False)
    startup_company_id = Column(Uuid(as_uuid=True), ForeignKey("companies.id"), nullable=False)
    
    match_score = Column(Float, nullable=False) # 0.0 to 1.0 (or higher if weighted)
    explanation = Column(JSON, default=list)
    
    created_at = Column(DateTime, default=datetime.utcnow)

    intent = relationship("BuyerIntent", backref="matches")
    startup = relationship("Company")
