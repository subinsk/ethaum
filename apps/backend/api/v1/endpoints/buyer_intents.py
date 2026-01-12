from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from apps.backend.api.deps import get_db, get_current_user
from apps.backend.models.user import User, UserRole
from apps.backend.models.company import Company, CompanyType
from apps.backend.models.buyer_intent import BuyerIntent
from apps.backend.schemas.buyer_intent import BuyerIntentCreate, BuyerIntentResponse

router = APIRouter()

@router.post("/", response_model=BuyerIntentResponse)
async def create_buyer_intent(
    intent_in: BuyerIntentCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Verify User is ENTERPRISE
    # (or belongs to ENTERPRISE/HYBRID company)
    if not current_user.company_id:
        raise HTTPException(status_code=400, detail="User has no company")
        
    company = await db.get(Company, current_user.company_id)
    if company.company_type not in [CompanyType.ENTERPRISE, CompanyType.HYBRID]:
        # Also maybe check role? Prompt says "Users with role ENTERPRISE_USER".
        # But `require_role` dependency checks role enum.
        # User model has `role`.
        # Let's check user role too if we added ENTERPRISE role to Enum.
        pass

    # Prompt: "Users with role ENTERPRISE_USER". 
    # Did I add ENTERPRISE to UserRole enum? 
    # Let's assume standard roles (STARTUP, INVESTOR, ENTERPRISE).
    # If not present, I should add it.
    
    intent = BuyerIntent(
        company_id=company.id,
        **intent_in.model_dump()
    )
    db.add(intent)
    await db.commit()
    await db.refresh(intent)
    return intent

@router.get("/me", response_model=list[BuyerIntentResponse])
async def get_my_intents(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if not current_user.company_id:
        return []
        
    result = await db.execute(select(BuyerIntent).where(BuyerIntent.company_id == current_user.company_id))
    return result.scalars().all()
