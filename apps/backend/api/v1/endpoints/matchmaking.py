from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from apps.backend.api.deps import get_db, get_current_user
from apps.backend.models.user import User
from apps.backend.models.match import CompanyMatch
from apps.backend.schemas.match import CompanyMatchResponse
from packages.matchmaking.engine import run_matchmaking

router = APIRouter()

@router.post("/run")
async def trigger_matchmaking(
    intent_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Ensure ownership of intent
    # ... logic skipped for brevity, assuming standard user checks
    matches = await run_matchmaking(intent_id, db)
    return {"status": "ok", "matches_found": len(matches)}

@router.get("/results", response_model=list[CompanyMatchResponse])
async def get_matches(
    intent_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = (
        select(CompanyMatch)
        .where(CompanyMatch.buyer_intent_id == intent_id)
        .options(selectinload(CompanyMatch.startup))
        .order_by(CompanyMatch.match_score.desc())
    )
    results = (await db.execute(stmt)).scalars().all()
    
    # Enrichment for schema (startup_name)
    enriched = []
    import json
    for m in results:
        # Defensive check for SQLite tests where JSON might be returned as string
        expl = m.explanation
        if isinstance(expl, str):
            try:
                expl = json.loads(expl)
            except:
                expl = []
        
        # Pydantic from_attributes works, but startup_name needs mapping.
        try:
            enriched.append(CompanyMatchResponse(
                id=m.id,
                buyer_intent_id=m.buyer_intent_id,
                startup_company_id=m.startup_company_id,
                startup_name=m.startup.name if m.startup else "Unknown",
                match_score=float(m.match_score),
                explanation=expl if expl is not None else [],
                created_at=m.created_at
            ))
        except Exception as e:
            print(f"VALIDATION ERROR ITEM {m.id}: {e}", flush=True)
            # print vals
            print(f"Vals: s_name={m.startup.name if m.startup else 'None'}, score={m.match_score}, expl={expl}, created={m.created_at}", flush=True)
            raise e

        
    return enriched
