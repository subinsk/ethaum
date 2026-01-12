import uuid
import enum
from datetime import datetime
from sqlalchemy import Column, DateTime, ForeignKey, Integer, Uuid, Enum, String, JSON
from sqlalchemy.orm import relationship
from apps.backend.db.base import Base

class QuadrantType(str, enum.Enum):
    EMERGING = "EMERGING"
    MOMENTUM = "MOMENTUM"
    CONTENDER = "CONTENDER"
    LEADER = "LEADER"

class MarketInsight(Base):
    __tablename__ = "market_insights"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    company_id = Column(Uuid(as_uuid=True), ForeignKey("companies.id"), nullable=False, unique=True)
    
    category = Column(String, nullable=False)
    
    traction_score = Column(Integer, default=0) # 0-100 X-Axis
    maturity_score = Column(Integer, default=0) # 0-100 Y-Axis
    
    quadrant = Column(Enum(QuadrantType), nullable=False)
    explanation = Column(JSON, default=list) # AI generated insights
    
    computed_at = Column(DateTime, default=datetime.utcnow)

    company = relationship("Company", backref="market_insight")
