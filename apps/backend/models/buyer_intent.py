import uuid
import enum
from datetime import datetime
from sqlalchemy import Column, DateTime, ForeignKey, Integer, Uuid, Enum, String, Text
from sqlalchemy.orm import relationship
from apps.backend.db.base import Base
from apps.backend.models.user import User

class IntentUrgency(str, enum.Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"

class BudgetRange(str, enum.Enum):
    UNDER_10K = "UNDER_10K"
    RANGE_10K_50K = "10K-50K"
    RANGE_50K_100K = "50K-100K"
    OVER_100K = "OVER_100K"

class BuyerIntent(Base):
    __tablename__ = "buyer_intents"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    company_id = Column(Uuid(as_uuid=True), ForeignKey("companies.id"), nullable=False)
    user_id = Column(Uuid(as_uuid=True), ForeignKey("users.id"), nullable=True)
    
    problem_statement = Column(Text, nullable=False)
    desired_category = Column(String, nullable=False)
    required_integrations = Column(String, nullable=True) # Check if list is better, but string for simple match
    
    budget_range = Column(Enum(BudgetRange), nullable=True)
    urgency_level = Column(Enum(IntentUrgency), default=IntentUrgency.MEDIUM)
    
    created_at = Column(DateTime, default=datetime.utcnow)

    company = relationship("Company", backref="intents")
    user = relationship("User", back_populates="intents")
