import uuid
from datetime import datetime
from sqlalchemy import Column, DateTime, ForeignKey, Integer, Uuid, JSON
from sqlalchemy.orm import relationship
from apps.backend.db.base import Base

class CredibilityScore(Base):
    __tablename__ = "credibility_scores"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    company_id = Column(Uuid(as_uuid=True), ForeignKey("companies.id"), nullable=False, unique=True)
    
    launch_signal_score = Column(Integer, default=0) # 0-40
    review_signal_score = Column(Integer, default=0) # 0-40
    diversity_signal_score = Column(Integer, default=0) # 0-20
    total_score = Column(Integer, default=0) # 0-100
    
    explanation = Column(JSON, default=list) # List of strings
    
    last_computed_at = Column(DateTime, default=datetime.utcnow)

    # Relationship
    company = relationship("Company", backref="credibility")
