from datetime import datetime, date
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload

from apps.backend.models.credibility import CredibilityScore
from apps.backend.models.launch import Launch, LaunchStatus, LaunchUpvote, LaunchFeedback
from apps.backend.models.review import Review, ReviewMetadata
from apps.backend.models.user import User

from sqlalchemy.orm import selectinload, joinedload

async def calculate_credibility_score(company_id: UUID, db: AsyncSession):
    """
    Computes scores idempotently and updates/creates CredibilityScore record.
    """
    # 1. Gather Data
    # Launches
    launches_res = await db.execute(
        select(Launch)
        .where(Launch.company_id == company_id)
        .options(joinedload(Launch.upvotes), joinedload(Launch.feedback))
    )
    launches = launches_res.scalars().unique().all()
    
    # Reviews
    reviews_res = await db.execute(
        select(Review)
        .where(Review.company_id == company_id)
        .options(joinedload(Review.metadata_info), joinedload(Review.reviewer).joinedload(User.company))
    )
    reviews = reviews_res.scalars().unique().all() # Unique needed for joinedload 1:N sometimes, but here it is root... safer.

    # 2. Calculate Signals
    launch_score, launch_reasons =  _calculate_launch_signal(launches)
    review_score, review_reasons = _calculate_review_signal(reviews)
    diversity_score, diversity_reasons = _calculate_diversity_signal(reviews)
    
    total = min(100, launch_score + review_score + diversity_score)
    all_reasons = launch_reasons + review_reasons + diversity_reasons

    # 3. Save
    stmt = select(CredibilityScore).where(CredibilityScore.company_id == company_id)
    existing = (await db.execute(stmt)).scalars().first()
    
    if existing:
        existing.launch_signal_score = launch_score
        existing.review_signal_score = review_score
        existing.diversity_signal_score = diversity_score
        existing.total_score = total
        existing.explanation = all_reasons
        existing.last_computed_at = datetime.utcnow()
    else:
        new_score = CredibilityScore(
            company_id=company_id,
            launch_signal_score=launch_score,
            review_signal_score=review_score,
            diversity_signal_score=diversity_score,
            total_score=total,
            explanation=all_reasons,
            last_computed_at=datetime.utcnow()
        )
        db.add(new_score)
    
    await db.commit()
    
    # Custom Hook: Update Market Insight
    from packages.market_insights.generator import update_market_insight
    await update_market_insight(company_id, db)
    
    return total

def _calculate_launch_signal(launches: list[Launch]):
    score = 0
    reasons = []
    
    # Only consider LIVE or ENDED launches for impact (Schedule/Draft don't count heavily)
    # Actually, user wants "Launch traction".
    active_launches = [l for l in launches if l.status in [LaunchStatus.LIVE, LaunchStatus.ENDED]]
    
    if not active_launches:
        return 0, []
        
    # Take most impactful launch (Product Hunt style usually focuses on latest big one)
    # Or aggregate? "Prevent single-day spikes dominating".
    # Let's aggregate but cap.
    
    total_upvotes = 0
    total_feedback = 0
    
    for l in active_launches:
        # Check recency
        days_diff = 0
        if l.launch_date:
            # approximate
            today = date.today()
            delta = today - l.launch_date
            days_diff = delta.days
            
        decay = 1.0
        if days_diff > 90:
            decay = 0.5
        elif days_diff > 30:
            decay = 0.8
            
        upvotes = len(l.upvotes)
        fb = len(l.feedback)
        
        # Formula: (U*1 + F*2) * Decay
        impact = (upvotes * 1.0 + fb * 2.0) * decay
        
        # Cap per launch to prevent one mega launch carrying forever? 
        # User said "Prevent single-day spikes".
        # We accumulate impact.
        score += impact
        total_upvotes += upvotes
        total_feedback += fb

    if score > 0:
        if score > 40:
            score = 40
            reasons.append("High sustained engagement on launches")
        else:
            reasons.append(f"Moderate launch traction ({total_upvotes} votes)")
            
    return int(score), reasons

def _calculate_review_signal(reviews: list[Review]):
    # Max 40
    score = 0
    reasons = []
    
    verified_count = 0
    roi_mentions = 0
    
    for r in reviews:
        item_score = 5 # Base
        
        if r.is_verified:
            item_score += 5
            verified_count += 1
            
        meta = r.metadata_info
        if meta:
            if meta.roi_signal:
                item_score += 3
                roi_mentions += 1
            if meta.time_to_value_signal:
                item_score += 3
            if meta.sentiment_score and meta.sentiment_score > 0.5:
                item_score += 2
        
        score += item_score
        
    if score > 40:
        score = 40
        
    if verified_count > 0:
        reasons.append(f"{verified_count} verified reviews found")
    if roi_mentions > 0:
        reasons.append("Reviews highlight clear ROI")
        
    if not reviews:
        return 0, []
        
    return int(score), reasons

def _calculate_diversity_signal(reviews: list[Review]):
    # Max 20
    # Inputs: Unique reviewer companies
    unique_companies = set()
    for r in reviews:
        # r.reviewer.company loaded?
        if r.reviewer and r.reviewer.company_id:
            unique_companies.add(r.reviewer.company_id)
            
    count = len(unique_companies)
    score = count * 5
    
    reasons = []
    if count > 0:
        reasons.append(f"Reviewers from {count} different companies")
    else:
        # If score is 0 but we have reviews w/o company? (Shouldn't happen due to constraints)
        pass
        
    if score > 20:
        score = 20
        reasons.append("High ecosystem diversity")
        
    return int(score), reasons
