from datetime import datetime, timedelta
from collections import Counter
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, func, desc, and_
from sqlalchemy.ext.asyncio import AsyncSession
from apps.backend.api.deps import get_db
from apps.backend.models.market_insight import MarketInsight
from apps.backend.models.company import Company
from apps.backend.models.launch import Launch, LaunchUpvote
from apps.backend.models.review import Review, ReviewMetadata
from apps.backend.models.user import User, UserRole
from apps.backend.schemas.market_insight import (
    MarketInsightResponse, MarketPulseResponse, 
    MomentumPoint, HiddenGem, SentimentPoint, 
    PersonaPoint, FeatureGap, TechStackPoint, 
    MarketSplit, ProductSimple
)
from packages.market_insights.generator import update_market_insight
import json

router = APIRouter()

@router.get("/quadrant", response_model=list[MarketInsightResponse])
async def get_quadrant(
    category: str | None = None,
    db: AsyncSession = Depends(get_db)
):
    """
    Get all companies in a category projected onto the quadrant.
    If category is None, returns all companies across all categories.
    """
    if category:
        stmt = select(MarketInsight).where(MarketInsight.category == category)
    else:
        stmt = select(MarketInsight)
    
    result = await db.execute(stmt)
    return result.scalars().all()

@router.get("/pulse", response_model=MarketPulseResponse)
async def get_market_pulse(
    category: str | None = None,
    db: AsyncSession = Depends(get_db)
):
    """
    Get aggregated market intelligence for a category (Pulse).
    If category is None, returns global insights across all categories.
    """
    # 1. Get Companies (either in Category or All)
    if category:
        companies = await db.execute(select(Company.id).where(Company.primary_category == category))
    else:
        companies = await db.execute(select(Company.id))
    company_ids = companies.scalars().all()
    
    if not company_ids:
            return MarketPulseResponse(
                category=category or "All Categories", 
                total_products=0, 
                total_reviews=0, 
                average_sentiment=0, 
                sentiment_breakdown={"positive":0,"neutral":0,"negative":0}, 
                trending_products=[],
                momentum=[], hidden_gems=[], sentiment_heatmap=[], personas=[], feature_gap=[], tech_stack=[], market_split=MarketSplit(startup_winners=[], enterprise_winners=[])
            )

    # 2. Total Products
    products_res = await db.execute(
        select(Launch)
        .where(Launch.company_id.in_(company_ids), Launch.status == "LIVE")
    )
    products = products_res.scalars().all() # Keep all products for python processing
    total_products = len(products)
    
    # 3. Reviews & Sentiment Base Data
    # Fetch all reviews for this category to process in memory (efficient enough for <10k records)
    r_stmt = (
        select(Review, ReviewMetadata)
        .join(ReviewMetadata, Review.id == ReviewMetadata.review_id)
        .join(User, Review.reviewer_user_id == User.id)
        .where(Review.company_id.in_(company_ids))
    )
    r_result = await db.execute(r_stmt)
    # List of (Review, ReviewMetadata)
    reviews_data = r_result.all() 
    
    scores = [rm.sentiment_score for r, rm in reviews_data]
    total_reviews = len(scores)
    avg_sentiment = sum(scores) / total_reviews if total_reviews > 0 else 0
    
    # 3b. Breakdown
    pos = len([s for s in scores if s >= 0.7])
    neu = len([s for s in scores if 0.4 <= s < 0.7])
    neg = len([s for s in scores if s < 0.4])
    
    breakdown = {
        "positive": round((pos/total_reviews)*100, 1) if total_reviews else 0,
        "neutral": round((neu/total_reviews)*100, 1) if total_reviews else 0,
        "negative": round((neg/total_reviews)*100, 1) if total_reviews else 0
    }

    # 4. Trending Products (Top 5)
    t_stmt = (
        select(Launch, func.count(LaunchUpvote.launch_id).label("upvotes"))
        .outerjoin(LaunchUpvote, Launch.id == LaunchUpvote.launch_id)
        .where(Launch.company_id.in_(company_ids), Launch.status == "LIVE")
        .group_by(Launch.id)
        .order_by(desc("upvotes"))
        .limit(5)
    )
    trending_res = await db.execute(t_stmt)
    trending = trending_res.all() # [(Launch, upvotes), ...]
    
    trending_list = [
        {"id": t[0].id, "name": t[0].title, "description": t[0].tagline, "upvotes": t[1]} 
        for t in trending[:3]
    ]

    # --- ADVANCED INSIGHTS ---

    # 5. Momentum (Upvotes over last 30 days)
    # Simplified: Get all upvotes for category in last 30 days
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    
    m_stmt = (
        select(func.date(LaunchUpvote.created_at).label("day"), func.count(LaunchUpvote.id))
        .join(Launch, Launch.id == LaunchUpvote.launch_id)
        .where(Launch.company_id.in_(company_ids))
        .where(LaunchUpvote.created_at >= thirty_days_ago)
        .group_by("day")
        .order_by("day")
    )
    m_res = await db.execute(m_stmt)
    momentum_data = [
        MomentumPoint(date=str(row[0]), count=row[1]) 
        for row in m_res.all()
    ]

    # 6. Hidden Gems: High Rating (>0.8 score), Low Reviews (<15)
    # Using python filtering on pre-fetched product/review data could be complex
    # Let's do a tailored query
    h_stmt = (
        select(Launch, func.count(Review.id).label("rc"), func.avg(ReviewMetadata.sentiment_score).label("sc"))
        .join(Company, Company.id == Launch.company_id)
        .join(Review, Review.company_id == Company.id)
        .join(ReviewMetadata, Review.id == ReviewMetadata.review_id)
        .where(Company.primary_category == category)
        .where(Launch.status == "LIVE")
        .group_by(Launch.id)
        .having(func.count(Review.id) < 15)
        .having(func.avg(ReviewMetadata.sentiment_score) > 0.8)
        .limit(4)
    )
    h_res = await db.execute(h_stmt)
    hidden_gems = [
        HiddenGem(
            id=row[0].id, 
            name=row[0].title, 
            description=row[0].tagline, 
            rating=round(row[2] * 5, 1), # map 0-1 to 0-5
            reviews=row[1]
        ) for row in h_res.all()
    ]

    # 7. Sentiment Heatmap (Topics)
    # Analyze fetched reviews_data in memory
    topics = {
        "Pricing": ["price", "cost", "expensive", "cheap", "value", "subscription"],
        "UX/UI": ["ui", "ux", "interface", "design", "easy", "clean", "intuitive"],
        "Support": ["support", "service", "team", "help", "response"],
        "Features": ["feature", "function", "bug", "missing", "powerful"],
        "Performance": ["fast", "slow", "speed", "performance", "lag"]
    }
    
    heatmap = []
    for topic, keywords in topics.items():
        relevant_scores = []
        for r, rm in reviews_data:
            txt = (r.review_text or "").lower()
            if any(k in txt for k in keywords):
                relevant_scores.append(rm.sentiment_score)
        
        if relevant_scores:
            avg_s = sum(relevant_scores) / len(relevant_scores)
            heatmap.append(SentimentPoint(
                topic=topic, 
                sentiment=round(avg_s * 100, 1), # 0-100
                intensity=len(relevant_scores)/total_reviews if total_reviews else 0
            ))
            
    # 8. Personas (Role breakdown)
    p_stmt = (
        select(User.role, func.count(User.id))
        .join(Review, Review.reviewer_user_id == User.id)
        .where(Review.company_id.in_(company_ids))
        .group_by(User.role)
    )
    p_res = await db.execute(p_stmt)
    persona_rows = p_res.all()
    total_personas = sum(r[1] for r in persona_rows)
    
    personas = [
        PersonaPoint(
            role=str(row[0]).replace("UserRole.", "").capitalize(), 
            count=row[1], 
            percentage=round(row[1]/total_personas*100, 1) if total_personas else 0
        ) for row in persona_rows
    ]

    # 9. Feature Gap & 10. Tech Stack
    # Analyze 'tags' and 'description' of ALL products
    all_tags = []
    
    # Common features map to check presence
    feature_keywords = ["analytics", "ai", "dashboard", "api", "mobile", "automation", "integration"]
    feature_counts = {k: 0 for k in feature_keywords}
    
    for p in products:
        # Tech Stack from tags
        try:
            t_list = json.loads(p.tags) if isinstance(p.tags, str) else p.tags
            if t_list: all_tags.extend(t_list)
        except: pass
        
        # Feature presence
        desc_lower = (p.description + " " + p.tagline).lower()
        for k in feature_keywords:
            if k in desc_lower:
                feature_counts[k] += 1

    # Tech Stack Result
    tech_counts = Counter(all_tags).most_common(10)
    tech_stack = [TechStackPoint(tech=t[0], count=t[1]) for t in tech_counts]
    
    # Feature Gap Result (Top 5 features)
    feature_gap = [
        FeatureGap(
            feature_name=k.capitalize(), 
            coverage_percentage=round((v/total_products)*100, 1),
            top_products_with_feature=[] # Simplified for now
        ) for k, v in feature_counts.items() if v > 0
    ]
    feature_gap.sort(key=lambda x: x.coverage_percentage, reverse=True)

    # 11. Market Split (Enterprise vs Startup)
    # Find top rated product for Enterprise users and Startup users
    split_res = MarketSplit(startup_winners=[], enterprise_winners=[])
    
    for role in [UserRole.STARTUP, UserRole.ENTERPRISE]:
        w_stmt = (
            select(Launch)
            .join(Company, Company.id == Launch.company_id)
            .join(Review, Review.company_id == Company.id)
            .join(User, User.id == Review.reviewer_user_id)
            .join(ReviewMetadata, ReviewMetadata.review_id == Review.id)
            .where(Company.primary_category == category)
            .where(User.role == role)
            .group_by(Launch.id)
            .order_by(desc(func.avg(ReviewMetadata.sentiment_score)))
            .limit(3)
        )
        w_exec = await db.execute(w_stmt)
        winners = [ProductSimple(id=w.id, name=w.title) for w in w_exec.scalars().all()]
        
        if role == UserRole.STARTUP:
            split_res.startup_winners = winners
        else:
            split_res.enterprise_winners = winners

    return MarketPulseResponse(
        category=category or "All Categories",
        total_products=total_products,
        total_reviews=total_reviews,
        average_sentiment=round(avg_sentiment * 100, 1),
        sentiment_breakdown=breakdown,
        trending_products=trending_list,
        # New
        momentum=momentum_data,
        hidden_gems=hidden_gems,
        sentiment_heatmap=heatmap,
        personas=personas,
        feature_gap=feature_gap,
        tech_stack=tech_stack,
        market_split=split_res
    )

@router.get("/companies/{company_id}/market-insight", response_model=MarketInsightResponse)
async def get_company_insight(
    company_id: UUID,
    db: AsyncSession = Depends(get_db)
):
    stmt = select(MarketInsight).where(MarketInsight.company_id == company_id)
    result = await db.execute(stmt)
    insight = result.scalars().first()
    
    if not insight:
        # Compute on demand
        await update_market_insight(company_id, db)
        result = await db.execute(stmt)
        insight = result.scalars().first()
        
    if not insight:
        raise HTTPException(status_code=404, detail="Insight not found")
        
    return insight
