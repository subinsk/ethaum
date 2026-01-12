from datetime import datetime
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from sqlalchemy.orm import selectinload

from apps.backend.models.company import Company
from apps.backend.models.credibility import CredibilityScore
from apps.backend.models.market_insight import MarketInsight, QuadrantType
from apps.backend.models.pilot import PilotApplication, ApplicationStatus
from apps.backend.models.badge import CredibilityBadge, BadgeType

async def update_badges(company_id: UUID, db: AsyncSession):
    # Fetch all signals
    company = await db.get(Company, company_id)
    if not company:
        return
        
    stmt_c = select(CredibilityScore).where(CredibilityScore.company_id == company_id)
    credibility = (await db.execute(stmt_c)).scalars().first()
    
    stmt_m = select(MarketInsight).where(MarketInsight.company_id == company_id)
    insight = (await db.execute(stmt_m)).scalars().first()
    
    # Pilots completed
    stmt_p = select(func.count(PilotApplication.id)).filter(
        and_(
            PilotApplication.pilot_id.in_(
                select(PilotApplication.pilot_id).join(PilotApplication.pilot).where(PilotApplication.pilot.has(startup_company_id=company_id))
            ),
            PilotApplication.status == ApplicationStatus.COMPLETED
        )
    )
    # The above count is tricky with async ORM style. simpler way:
    # Fetch pilots from this startup, then applys.
    # Actually, simpler:
    # PilotApplication Join Pilot. where Pilot.startup_company_id == company_id AND status == COMPLETED
    from apps.backend.models.pilot import Pilot
    stmt_completed_pilots = select(func.count(PilotApplication.id)).join(Pilot).where(
        and_(
            Pilot.startup_company_id == company_id,
            PilotApplication.status == ApplicationStatus.COMPLETED
        )
    )
    completed_pilots = (await db.execute(stmt_completed_pilots)).scalar() or 0
    
    badges_to_issue = []
    current_score = credibility.total_score if credibility else 0
    
    # 1. SCORE Badge
    if credibility:
        badges_to_issue.append(BadgeType.SCORE)
        
    # 2. TOP_EMERGING
    # Rule: Quadrant in (EMERGING, MOMENTUM) AND Score > Threshold (say 50)
    # Prompt says "based on quadrant = EMERGING or MOMENTUM". Doesn't specify extra threshold, 
    # but "Credibility score above threshold" is listed as requirement.
    # Let's use 50.
    if insight and insight.quadrant in [QuadrantType.EMERGING, QuadrantType.MOMENTUM]:
        if current_score >= 50:
            badges_to_issue.append(BadgeType.TOP_EMERGING)
            
    # 3. ENTERPRISE_READY
    # Rule: >=1 completed pilot AND Credibility score >= Threshold (say 70)
    if completed_pilots >= 1 and current_score >= 70:
        badges_to_issue.append(BadgeType.ENTERPRISE_READY)
        
    # Upsert logic
    for badge_type in badges_to_issue:
        stmt_check = select(CredibilityBadge).where(
            and_(CredibilityBadge.company_id == company_id, CredibilityBadge.badge_type == badge_type)
        )
        existing = (await db.execute(stmt_check)).scalars().first()
        if not existing:
            new_badge = CredibilityBadge(
                company_id=company_id,
                badge_type=badge_type,
                issued_at=datetime.utcnow()
            )
            db.add(new_badge)
            
    await db.commit()
