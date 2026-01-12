from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.exc import IntegrityError
from apps.backend.api.deps import get_db, get_current_user
from apps.backend.models.user import User
from apps.backend.models.review import Review, ReviewMetadata
from apps.backend.schemas.review import ReviewCreate, ReviewResponse
from packages.ai_services.analysis.review_analysis import analyze_review

router = APIRouter()

@router.post("/", response_model=ReviewResponse)
async def create_review(
    review_in: ReviewCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # 1. Validation: Self-Review
    if current_user.company_id == review_in.company_id:
        raise HTTPException(status_code=400, detail="Cannot review your own company")

    # 2. Check for existing review
    existing = await db.execute(
        select(Review).where(
            Review.company_id == review_in.company_id,
            Review.reviewer_user_id == current_user.id
        )
    )
    if existing.scalars().first():
        raise HTTPException(status_code=400, detail="You have already reviewed this company")

    # 3. Create Review
    review = Review(
        reviewer_user_id=current_user.id,
        is_verified=False, # Default
        **review_in.model_dump()
    )
    db.add(review)
    
    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status_code=400, detail="Constraint violation")
        
    await db.refresh(review)

    # 4. AI Analysis (Sync for MVP)
    analysis = await analyze_review(review.review_text)
    
    metadata = ReviewMetadata(
        review_id=review.id,
        roi_signal=analysis.get("roi_signal", False),
        time_to_value_signal=analysis.get("time_to_value_signal", False),
        integration_complexity=analysis.get("integration_complexity"),
        sentiment_score=analysis.get("sentiment_score", 0.0),
        ai_summary=analysis.get("ai_summary", "")
    )
    db.add(metadata)
    await db.commit()
    await db.refresh(review) # Reload relationships

    # Custom Hook: Update Credibility
    from packages.scoring.calculator import calculate_credibility_score
    await calculate_credibility_score(review.company_id, db)

    return review

@router.get("/companies/{company_id}", response_model=list[ReviewResponse])
async def get_company_reviews(
    company_id: UUID, 
    db: AsyncSession = Depends(get_db)
):
    # Using relationship loading would be better with joinedload, but default lazy might work if schema mode is attributes
    # However in async, lazy load fails. We need select keys or joinedload.
    # For now, simplistic approach or explicit join? Pydantic 'from_attributes' handles ORM objects if loaded.
    # To ensure metadata_info is loaded, we usually use options.
    from sqlalchemy.orm import selectinload
    result = await db.execute(
        select(Review)
        .where(Review.company_id == company_id)
        .options(selectinload(Review.metadata_info))
    )
    return result.scalars().all()

@router.get("/me", response_model=list[ReviewResponse])
async def get_my_reviews(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    from sqlalchemy.orm import selectinload
    result = await db.execute(
        select(Review)
        .where(Review.reviewer_user_id == current_user.id)
        .options(selectinload(Review.metadata_info))
    )
    return result.scalars().all()
