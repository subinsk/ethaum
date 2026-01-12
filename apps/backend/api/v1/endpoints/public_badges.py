from uuid import UUID
from fastapi import APIRouter, Depends, Response
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from apps.backend.api.deps import get_db
from apps.backend.models.badge import CredibilityBadge, BadgeType
from apps.backend.models.credibility import CredibilityScore
from apps.backend.schemas.badge import BadgeResponse
# from packages.badges.generator import update_badges

router = APIRouter()

@router.get("/companies/{id}/badges", response_model=list[BadgeResponse])
async def get_company_badges(id: UUID, db: AsyncSession = Depends(get_db)):
    # Trigger generation on view to ensure freshness for MVP?
    # Or assume background. Let's trigger fast.
    # await update_badges(id, db)
    
    stmt = select(CredibilityBadge).where(CredibilityBadge.company_id == id)
    result = (await db.execute(stmt)).scalars().all()
    return result

@router.get("/embed/company/{id}.js")
async def get_badge_embed(id: UUID, db: AsyncSession = Depends(get_db)):
    # 1. Fetch data
    stmt = select(CredibilityScore).where(CredibilityScore.company_id == id)
    cred = (await db.execute(stmt)).scalars().first()
    score = cred.total_score if cred else 0
    
    # Fetch Badges
    stmt_b = select(CredibilityBadge).where(CredibilityBadge.company_id == id)
    badges = (await db.execute(stmt_b)).scalars().all()
    
    # 2. Render JS
    # Secure, no external dependencies, document.write or DOM manipulation.
    # Simple HTML structure.
    
    badge_html = f"""
    <div style='font-family: sans-serif; border: 1px solid #ddd; padding: 10px; border-radius: 8px; display: inline-block; background: #fff;'>
        <div style='font-size: 12px; color: #666;'>EthAum Trust Signal</div>
        <div style='font-size: 24px; font-weight: bold; color: #2563eb;'>{score}/100</div>
    """
    
    for b in badges:
        name = b.badge_type.value.replace("_", " ").title()
        badge_html += f"<div style='margin-top:4px; font-size:10px; background:#e0f2fe; color:#0369a1; padding:2px 6px; border-radius:4px; display:inline-block;'>{name}</div>"
        
    badge_html += "</div>"
    
    # Sanitize inputs in real world! UUID is safe.
    
    js_content = f"document.write(\"{badge_html.replace('"', '\\"')}\");"
    
    return Response(content=js_content, media_type="application/javascript")
