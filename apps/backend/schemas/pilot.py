from typing import List, Optional, Any
from uuid import UUID
from datetime import datetime
from pydantic import BaseModel, ConfigDict
from apps.backend.models.pilot import PilotStatus

class PilotBase(BaseModel):
    title: str
    description: Optional[str] = None
    amount: Optional[float] = None
    currency: str = "USD"
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None

class PilotCreate(PilotBase):
    target_company_id: UUID # The other party (if I am startup, this is enterprise, and vice versa)

class PilotUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    amount: Optional[float] = None
    status: Optional[PilotStatus] = None
    contract_url: Optional[str] = None

class PilotResponse(PilotBase):
    id: UUID
    startup_id: UUID
    enterprise_id: UUID
    status: PilotStatus
    contract_url: Optional[str]
    is_signed: bool
    is_paid: bool
    created_at: datetime
    updated_at: datetime
    
    # Enrichment
    startup_name: Optional[str] = None
    enterprise_name: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)
