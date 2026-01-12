from datetime import datetime
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from apps.backend.models.market_insight import MarketInsight, QuadrantType
from apps.backend.models.company import Company, FundingStage, ARRRange
from apps.backend.models.credibility import CredibilityScore

async def update_market_insight(company_id: UUID, db: AsyncSession):
    """
    Computes X/Y scores, determines quadrant, generates AI insight, saves record.
    Idempotent.
    """
    # 1. Fetch Company & Credibility
    company = await db.get(Company, company_id)
    if not company:
        return
        
    stmt = select(CredibilityScore).where(CredibilityScore.company_id == company_id)
    credibility = (await db.execute(stmt)).scalars().first()
    
    # 2. X-Axis: Traction (0-100)
    # Direct Map from Credibility (already 0-100)
    traction_score = credibility.total_score if credibility else 0
    
    # 3. Y-Axis: Maturity (0-100)
    maturity_score = _calculate_maturity(company)
    
    # 4. Determine Quadrant
    quadrant = _determine_quadrant(traction_score, maturity_score)
    
    # 5. Generate Explanation (Mock AI for efficiency, or call LLM)
    explanation = _generate_explanation(quadrant, traction_score, maturity_score, company.name, company.solution_description or "")
    
    # 6. Save
    stmt = select(MarketInsight).where(MarketInsight.company_id == company_id)
    existing = (await db.execute(stmt)).scalars().first()
    
    category = company.primary_category or "Uncategorized"
    
    if existing:
        existing.category = category
        existing.traction_score = traction_score
        existing.maturity_score = maturity_score
        existing.quadrant = quadrant
        existing.explanation = explanation
        existing.computed_at = datetime.utcnow()
    else:
        new_insight = MarketInsight(
            company_id=company_id,
            category=category,
            traction_score=traction_score,
            maturity_score=maturity_score,
            quadrant=quadrant,
            explanation=explanation,
            computed_at=datetime.utcnow()
        )
        db.add(new_insight)
        
    await db.commit()
    return quadrant

def _calculate_maturity(c: Company) -> int:
    score = 0
    
    # Funding (Max 40)
    if c.funding_stage:
        mapping = {
            FundingStage.BOOTSTRAPPED: 10,
            FundingStage.PRE_SEED: 10,
            FundingStage.SEED: 20,
            FundingStage.SERIES_A: 40,
            FundingStage.SERIES_B: 60,
            FundingStage.SERIES_C: 80,
            FundingStage.SERIES_D: 80,
            FundingStage.SERIES_C_PLUS: 80,
            FundingStage.PUBLIC: 90
        }
        score += mapping.get(c.funding_stage, 0)
        
    # ARR (Max 40)
    if c.arr_range:
        mapping = {
            ARRRange.ARR_0_1M: 10,
            ARRRange.ARR_1_5M: 30,
            ARRRange.ARR_5_10M: 50,
            ARRRange.ARR_10_50M: 70,
            ARRRange.ARR_50M_PLUS: 90
        }
        score += mapping.get(c.arr_range, 0)
        
    # Content Depth (Max 20)
    if c.integrations and len(c.integrations) > 5:
        score += 10
    if c.solution_description and len(c.solution_description) > 100:
        score += 10
        
    return min(100, score)

def _determine_quadrant(traction: int, maturity: int) -> QuadrantType:
    if traction >= 50 and maturity >= 50:
        return QuadrantType.LEADER
    elif traction >= 50 and maturity < 50:
        return QuadrantType.MOMENTUM
    elif traction < 50 and maturity >= 50:
        return QuadrantType.CONTENDER
    else:
        return QuadrantType.EMERGING

def _generate_explanation(quadrant: QuadrantType, t: int, m: int, name: str, description: str = "") -> list[str]:
    """
    Generates insights using rule-based logic augmented by KeyBERT for content awareness.
    """
    reasons = []
    
    # Base Position Logic
    reasons.append(f"Placed in {quadrant.value} based on Market Traction ({t}/100) and Product Maturity ({m}/100).")
    
    # AI Content Analysis
    keywords = []
    if description:
        try:
            from keybert import KeyBERT
            # dynamic load to avoid heavy import if not needed/cached? 
            # ideally model is loaded at module level or singleton, but for this function scope:
            kw_model = KeyBERT() # Uses default embedding model usually, or can pass existing
            # Extract top 2 keywords
            kws = kw_model.extract_keywords(description, keyphrase_ngram_range=(1, 2), stop_words='english', top_n=2)
            keywords = [k[0] for k in kws]
        except Exception as e:
            # Fallback if model load fails or memory issue
            print(f"KeyBERT error: {e}")
            pass
            
    focus_str = f"focusing on {', '.join(keywords)}" if keywords else ""

    if quadrant == QuadrantType.LEADER:
        msg = f"{name} demonstrates both strong enterprise readiness and high market validation"
        if focus_str: msg += f", {focus_str}"
        reasons.append(msg + ".")
    elif quadrant == QuadrantType.MOMENTUM:
        reasons.append(f"{name} is growing fast with high social proof{f' in the {keywords[0]} space' if keywords else ''}, but is still maturing its enterprise capabilities.")
    elif quadrant == QuadrantType.CONTENDER:
        reasons.append(f"{name} has a robust, mature product{f' for {focus_str}' if focus_str else ''} but needs to build more market buzz and reviews.")
    else: # EMERGING
        reasons.append(f"{name} is an early-stage player{f' {focus_str}' if focus_str else ''} starting to build presence.")
        
    return reasons
