from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from apps.backend.api.deps import get_db
from apps.backend.models.company import Company
from pydantic import BaseModel

router = APIRouter()

class PublicCompanyResponse(BaseModel):
    id: UUID
    name: str
    website_url: str
    primary_category: str
    company_type: str
    
    class Config:
        from_attributes = True

@router.get("/{id}", response_model=PublicCompanyResponse)
async def get_public_company(id: UUID, db: AsyncSession = Depends(get_db)):
    company = await db.get(Company, id)
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    return company
