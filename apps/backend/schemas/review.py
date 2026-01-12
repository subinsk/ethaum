from typing import Optional
from uuid import UUID
from datetime import datetime
from pydantic import BaseModel
from apps.backend.models.review import ReviewType, IntegrationComplexity

class ReviewBase(BaseModel):
    review_text: str
    review_type: ReviewType = ReviewType.TEXT
    related_launch_id: Optional[UUID] = None

class ReviewCreate(ReviewBase):
    company_id: UUID

class ReviewMetadataResponse(BaseModel):
    roi_signal: bool
    time_to_value_signal: bool
    integration_complexity: Optional[IntegrationComplexity]
    sentiment_score: Optional[float]
    ai_summary: Optional[str]
    
    class Config:
        from_attributes = True

class ReviewResponse(ReviewBase):
    id: UUID
    company_id: UUID
    reviewer_user_id: UUID
    is_verified: bool
    created_at: datetime
    metadata_info: Optional[ReviewMetadataResponse] = None

    class Config:
        from_attributes = True
