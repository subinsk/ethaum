from datetime import datetime
from typing import Optional
from uuid import UUID
from pydantic import BaseModel
from apps.backend.models.buyer_intent import IntentUrgency, BudgetRange

class BuyerIntentCreate(BaseModel):
    problem_statement: str
    desired_category: str
    required_integrations: Optional[str] = None
    budget_range: Optional[BudgetRange] = None
    urgency_level: Optional[IntentUrgency] = IntentUrgency.MEDIUM

class BuyerIntentResponse(BaseModel):
    id: UUID
    company_id: UUID
    problem_statement: str
    desired_category: str
    required_integrations: Optional[str]
    budget_range: Optional[BudgetRange]
    urgency_level: IntentUrgency
    created_at: datetime

    class Config:
        from_attributes = True
