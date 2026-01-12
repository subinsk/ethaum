from typing import Optional, List
from uuid import UUID
from datetime import datetime
from pydantic import BaseModel, HttpUrl, field_validator, ValidationInfo
from apps.backend.models.company import CompanyType, CompanySize, ARRRange, FundingStage

class CompanyBase(BaseModel):
    name: str
    website_url: HttpUrl
    company_type: CompanyType
    industry: Optional[str] = None
    company_size: Optional[CompanySize] = None
    
    # Startup fields
    arr_range: Optional[ARRRange] = None
    funding_stage: Optional[FundingStage] = None
    primary_category: Optional[str] = None
    secondary_category: Optional[str] = None
    problem_statement: Optional[str] = None
    solution_description: Optional[str] = None
    key_features: Optional[List[str]] = None
    target_customers: Optional[str] = None
    integrations: Optional[str] = None

class CompanyCreate(CompanyBase):
    @field_validator('*', mode='after')
    @classmethod
    def check_startup_requirements(cls, v, info: ValidationInfo):
        values = info.data
        if values.get('company_type') == CompanyType.STARTUP:
            required_fields = [
                'arr_range', 'funding_stage', 'primary_category',
                'problem_statement', 'solution_description'
            ]
            field_name = info.field_name
            if field_name in required_fields and v is None:
                raise ValueError(f'{field_name} is required for Startups')
        return v

class CompanyUpdate(BaseModel):
    name: Optional[str] = None
    website_url: Optional[HttpUrl] = None
    industry: Optional[str] = None
    company_size: Optional[CompanySize] = None
    arr_range: Optional[ARRRange] = None
    funding_stage: Optional[FundingStage] = None
    primary_category: Optional[str] = None
    secondary_category: Optional[str] = None
    problem_statement: Optional[str] = None
    solution_description: Optional[str] = None
    key_features: Optional[List[str]] = None
    target_customers: Optional[str] = None
    integrations: Optional[str] = None

class CompanyResponse(CompanyBase):
    id: UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class AIRequest(BaseModel):
    field: str
    text: str

class AIResponse(BaseModel):
    improved_text: str
