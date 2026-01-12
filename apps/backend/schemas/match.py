from datetime import datetime
from typing import List
from uuid import UUID
from pydantic import BaseModel

class CompanyMatchResponse(BaseModel):
    id: UUID
    buyer_intent_id: UUID
    startup_company_id: UUID
    startup_name: str # Enriched in response construction
    match_score: float
    explanation: List[str]
    created_at: datetime

    class Config:
        from_attributes = True
