from typing import List, Optional, Dict, Any
from uuid import UUID
from datetime import datetime
from pydantic import BaseModel, ConfigDict

class IntentBase(BaseModel):
    title: str
    description: str
    filters: Optional[Dict[str, Any]] = {}

class IntentCreate(IntentBase):
    pass

class IntentUpdate(IntentBase):
    title: Optional[str] = None
    description: Optional[str] = None

class IntentResponse(IntentBase):
    id: UUID
    user_id: UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class MatchResponse(BaseModel):
    company_id: UUID
    company_name: str
    score: float
    reasons: List[str]
    tags: List[str] # Funding, Location, etc.
