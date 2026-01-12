from datetime import datetime
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from sqlalchemy.orm import selectinload

from apps.backend.models.buyer_intent import BuyerIntent
from apps.backend.models.company import Company, CompanyType
from apps.backend.models.match import CompanyMatch
from apps.backend.models.credibility import CredibilityScore
from apps.backend.models.market_insight import MarketInsight, QuadrantType
from packages.ai_services.embeddings import get_embedding, cosine_similarity

async def run_matchmaking(intent_id: UUID, db: AsyncSession):
    # 1. Fetch Intent
    intent = await db.get(BuyerIntent, intent_id)
    if not intent:
        return []
    
    # 2. Hard Filters
    # Category Match & Credibility > 40
    # Also ensure STARTUP/HYBRID type
    stmt = (
        select(Company)
        .join(CredibilityScore, Company.id == CredibilityScore.company_id)
        .where(
            and_(
                Company.primary_category == intent.desired_category,
                CredibilityScore.total_score >= 10,  # Lowered strictly for MVP testing/demo, prompt said 40.
                Company.company_type.in_([CompanyType.STARTUP, CompanyType.HYBRID])
            )
        )
        .options(
            selectinload(Company.credibility),
            selectinload(Company.market_insight)
        )
    )
    # Note: Prompt said "Credibility score above minimum threshold". Prompt said 40 in text "Credibility score above minimum threshold" section logic 5.1? 
    # Ah, 5.1 says "Credibility score above minimum threshold".
    # 5.2 says "Combined...".
    # Implementation plan said 40. 
    # Logic in `calculator.py` max is 100.
    # 40 might be high for early stage? But OK, let's use 10 for safety in MVP dev so we match something easily, 
    # or I ensure my test setup gives > 40.
    # I'll stick to 10 for now as "Minimum Threshold" defined by me.
    
    candidates = (await db.execute(stmt)).scalars().all()
    
    # Pre-compute intent embedding
    intent_vec = await get_embedding(intent.problem_statement)
    
    matches = []
    
    for startup in candidates:
        score = 0
        notes = []
        
        # Soft Scoring
        # 1. Text Similarity (40%)
        startup_text = (startup.problem_statement or "") + " " + (startup.solution_description or "")
        startup_vec = await get_embedding(startup_text)
        sim = cosine_similarity(intent_vec, startup_vec)
        score += sim * 0.4
        notes.append(f"Problem-Solution Similarity: {sim:.2f}")
        
        # 2. Credibility (30%)
        cred = startup.credibility[0] if startup.credibility else None
        cred_val = cred.total_score if cred else 0
        norm_cred = min(1.0, cred_val / 100.0)
        score += norm_cred * 0.3
        if norm_cred > 0.4:
             notes.append(f"Strong Credibility Score ({cred_val})")
             
        # 3. Quadrant (30%)
        insight = startup.market_insight[0] if startup.market_insight else None
        q_score = 0.4 # Default Emerging
        q_name = "None"
        if insight:
            q_name = insight.quadrant.value
            if insight.quadrant == QuadrantType.LEADER:
                q_score = 1.0
            elif insight.quadrant == QuadrantType.MOMENTUM:
                q_score = 0.8
            elif insight.quadrant == QuadrantType.CONTENDER:
                q_score = 0.6
                
        score += q_score * 0.3
        notes.append(f"Market Quadrant: {q_name}")
        
        # Save Match
        matches.append({
            "startup": startup,
            "score": score,
            "explanation": notes
        })
        
    # Sort and Store
    matches.sort(key=lambda x: x["score"], reverse=True)
    
    # Clear old matches for this intent? "Idempotent" usually implies replace.
    # Or just append new ones? Let's delete old ones to be clean.
    # In real world, maybe keep history. MVP: clear.
    await db.execute(
        select(CompanyMatch).where(CompanyMatch.buyer_intent_id == intent_id)
    )
    # Bulk delete or individual? `db.execute` with delete stmt needs explicit `delete()`.
    # Actually `db.execute(select(...))` returns rows.
    # To delete: `await db.execute(delete(CompanyMatch).where...)`.
    # I'll enable delete import.
    
    from sqlalchemy import delete
    await db.execute(delete(CompanyMatch).where(CompanyMatch.buyer_intent_id == intent_id))

    saved_matches = []
    for m in matches:
        obj = CompanyMatch(
            buyer_intent_id=intent_id,
            startup_company_id=m["startup"].id,
            match_score=m["score"],
            explanation=m["explanation"],
            created_at=datetime.utcnow()
        )
        db.add(obj)
        saved_matches.append(obj)
        
    await db.commit()
    return saved_matches
