from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from uuid import UUID
from apps.backend.api.deps import get_db, get_current_user
from apps.backend.models.user import User
from apps.backend.models.company import Company
from apps.backend.schemas.company import CompanyCreate, CompanyResponse, CompanyUpdate

router = APIRouter()

@router.get("/search", response_model=List[CompanyResponse])
async def search_companies(
    q: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = select(Company).where(Company.name.ilike(f"%{q}%"))
    result = await db.execute(query)
    return result.scalars().all()

@router.post("/{company_id}/join", response_model=CompanyResponse)
async def join_company(
    company_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.company_id:
        raise HTTPException(
            status_code=400,
            detail="User already belongs to a company"
        )
    
    company = await db.get(Company, company_id)
    if not company:
        raise HTTPException(
            status_code=404,
            detail="Company not found"
        )
        
    current_user.company_id = company.id
    db.add(current_user)
    await db.commit()
    await db.refresh(current_user)
    
    return company

@router.post("/", response_model=CompanyResponse)
async def create_company(
    company_in: CompanyCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if current_user.company_id:
        raise HTTPException(
            status_code=400,
            detail="User already owns a company"
        )
    
    data = company_in.model_dump()
    if data.get('website_url'):
        data['website_url'] = str(data['website_url'])
    company = Company(**data)
    db.add(company)
    await db.commit()
    await db.refresh(company)

    # Link user to company
    current_user.company_id = company.id
    db.add(current_user)
    await db.commit()
    
    return company

@router.get("/me", response_model=CompanyResponse)
async def get_my_company(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if not current_user.company_id:
        raise HTTPException(
            status_code=404,
            detail="User does not have a company profile"
        )
    
    company = await db.get(Company, current_user.company_id)
    return company

@router.put("/me", response_model=CompanyResponse)
async def update_my_company(
    company_in: CompanyUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if not current_user.company_id:
        raise HTTPException(
            status_code=404,
            detail="User does not have a company profile"
        )
    
    company = await db.get(Company, current_user.company_id)
    
    update_data = company_in.model_dump(exclude_unset=True)
    if 'website_url' in update_data and update_data['website_url']:
         update_data['website_url'] = str(update_data['website_url'])
         
    for field, value in update_data.items():
        setattr(company, field, value)
    
    db.add(company)
    await db.commit()
    await db.refresh(company)
    return company
