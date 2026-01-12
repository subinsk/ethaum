from typing import Optional
from uuid import UUID
from datetime import datetime, date
from pydantic import BaseModel, field_validator
from apps.backend.models.launch import LaunchStatus, FeedbackType

class LaunchBase(BaseModel):
    title: str
    tagline: str
    description: str
    tags: list[str] = []
    launch_date: Optional[date] = None

class LaunchCreate(LaunchBase):
    pass

class LaunchUpdate(BaseModel):
    title: Optional[str] = None
    tagline: Optional[str] = None
    description: Optional[str] = None
    tags: Optional[list[str]] = None
    launch_date: Optional[date] = None

class LaunchResponse(LaunchBase):
    id: UUID
    company_id: UUID
    status: LaunchStatus
    created_at: datetime
    updated_at: datetime
    
    upvotes_count: int = 0
    feedback_count: int = 0
    is_upvoted: bool = False

    class Config:
        from_attributes = True

class PaginatedLaunchResponse(BaseModel):
    items: list[LaunchResponse]
    total: int
    page: int
    size: int
    pages: int

class FeedbackCreate(BaseModel):
    feedback_text: str
    feedback_type: FeedbackType = FeedbackType.GENERAL

class FeedbackResponse(FeedbackCreate):
    id: UUID
    user_id: UUID
    created_at: datetime
    class Config:
        from_attributes = True

class AIGenLaunchRequest(BaseModel):
    field: str # tagline | description
    company_context: dict

class AIGenLaunchResponse(BaseModel):
    generated_text: str
