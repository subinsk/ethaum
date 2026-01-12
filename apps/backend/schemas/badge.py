from datetime import datetime
from uuid import UUID
from pydantic import BaseModel
from apps.backend.models.badge import BadgeType

class BadgeResponse(BaseModel):
    id: UUID
    company_id: UUID
    badge_type: BadgeType
    issued_at: datetime
    
    class Config:
        from_attributes = True

class EmbedResponse(BaseModel):
    snippet: str
