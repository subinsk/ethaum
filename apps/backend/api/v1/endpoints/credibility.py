from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from apps.backend.api.deps import get_db
from apps.backend.models.credibility import CredibilityScore
from apps.backend.schemas.credibility import CredibilityScoreResponse
from packages.scoring.calculator import calculate_credibility_score

router = APIRouter()

@router.get("/companies/{company_id}/credibility", response_model=CredibilityScoreResponse)
async def get_credibility_score(
    company_id: UUID,
    db: AsyncSession = Depends(get_db)
):
    # Try fetching existing
    result = await db.execute(select(CredibilityScore).where(CredibilityScore.company_id == company_id))
    score = result.scalars().first()
    
    if not score:
        # User might want to compute on fly if missing?
        # For strict performance, we usually compute async.
        # But for MVP, let's compute now if missing.
        await calculate_credibility_score(company_id, db)
        # Fetch again
        result = await db.execute(select(CredibilityScore).where(CredibilityScore.company_id == company_id))
        score = result.scalars().first()
        
    return CredibilityScoreResponse.from_orm_model(score)
