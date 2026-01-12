from datetime import date
from uuid import UUID
import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, and_
from sqlalchemy.ext.asyncio import AsyncSession
from apps.backend.api.deps import get_db, get_current_user, require_role, get_current_user_optional
from apps.backend.models.user import User, UserRole
from apps.backend.models.company import Company, CompanyType
from apps.backend.models.launch import Launch, LaunchStatus, LaunchUpvote, LaunchFeedback
from apps.backend.schemas.launch import (
    LaunchCreate, LaunchUpdate, LaunchResponse, PaginatedLaunchResponse,
    FeedbackCreate, FeedbackResponse, 
    AIGenLaunchRequest, AIGenLaunchResponse
)
from packages.ai_services.generation.launch_content import generate_launch_content

router = APIRouter()

async def get_my_valid_company(current_user: User, db: AsyncSession) -> Company:
    if not current_user.company_id:
        raise HTTPException(status_code=400, detail="User has no company")
    
    company = await db.get(Company, current_user.company_id)
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
        
    if company.company_type not in [CompanyType.STARTUP, CompanyType.HYBRID]:
        raise HTTPException(status_code=403, detail="Only Startups/Hybrids can launch products")
        
    return company

@router.post("/", response_model=LaunchResponse)
async def create_launch(
    launch_in: LaunchCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if current_user.role != UserRole.STARTUP: # As per access rules prompt
        raise HTTPException(status_code=403, detail="Only Startup users can create launches")

    company = await get_my_valid_company(current_user, db)

    # Check for existing active launch
    result = await db.execute(
        select(Launch).where(
            Launch.company_id == company.id,
            Launch.status.in_([LaunchStatus.LIVE, LaunchStatus.SCHEDULED])
        )
    )
    existing = result.scalars().first()
    if existing:
        raise HTTPException(status_code=400, detail="Company already has an active launch")

    launch_data = launch_in.model_dump()
    if 'tags' in launch_data:
        launch_data['tags'] = json.dumps(launch_data['tags'])

    launch = Launch(
        company_id=company.id,
        **launch_data,
        status=LaunchStatus.DRAFT
    )
    db.add(launch)
    await db.commit()
    await db.refresh(launch)
    return launch

@router.put("/{id}", response_model=LaunchResponse)
async def update_launch(
    id: UUID,
    launch_in: LaunchUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    launch = await db.get(Launch, id)
    if not launch:
        raise HTTPException(status_code=404, detail="Launch not found")
    
    if launch.company_id != current_user.company_id:
        raise HTTPException(status_code=403, detail="Not owner")
        
    if launch.status != LaunchStatus.DRAFT:
        raise HTTPException(status_code=400, detail="Can only edit DRAFT launches")

    update_data = launch_in.model_dump(exclude_unset=True)
    if 'tags' in update_data:
        update_data['tags'] = json.dumps(update_data['tags'])

    for field, value in update_data.items():
        setattr(launch, field, value)
        
    db.add(launch)
    await db.commit()
    await db.refresh(launch)
    return launch

@router.post("/{id}/schedule")
async def schedule_launch(
    id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    launch = await db.get(Launch, id)
    if not launch or launch.company_id != current_user.company_id:
        raise HTTPException(status_code=404, detail="Launch not found")
        
    if launch.status != LaunchStatus.DRAFT:
        raise HTTPException(status_code=400, detail="Run invalid transition")
        
    if not launch.launch_date:
        raise HTTPException(status_code=400, detail="Launch date required")

    launch.status = LaunchStatus.SCHEDULED
    db.add(launch)
    await db.commit()
    return {"status": "SCHEDULED"}

@router.post("/{id}/publish")
async def publish_launch(
    id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    launch = await db.get(Launch, id)
    if not launch or launch.company_id != current_user.company_id:
        raise HTTPException(status_code=404, detail="Launch not found")
    
    if launch.status not in [LaunchStatus.DRAFT, LaunchStatus.SCHEDULED]:
        raise HTTPException(status_code=400, detail="Invalid transition")

    launch.status = LaunchStatus.LIVE
    launch.launch_date = date.today() # Force today if publishing now
    db.add(launch)
    await db.commit()
    return {"status": "LIVE"}

@router.post("/{id}/end")
async def end_launch(
    id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    launch = await db.get(Launch, id)
    if not launch or launch.company_id != current_user.company_id:
        raise HTTPException(status_code=404, detail="Launch not found")
    
    if launch.status != LaunchStatus.LIVE:
        raise HTTPException(status_code=400, detail="Only LIVE launches can end")

    launch.status = LaunchStatus.ENDED
    db.add(launch)
    await db.commit()
    await db.refresh(launch)

    # Custom Hook: Update Credibility
    from packages.scoring.calculator import calculate_credibility_score
    await calculate_credibility_score(launch.company_id, db)

    return {"status": "ENDED"}

# Interaction
@router.post("/{id}/upvote")
async def upvote_launch(
    id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    launch = await db.get(Launch, id)
    if not launch or launch.status != LaunchStatus.LIVE:
         raise HTTPException(status_code=400, detail="Launch must be LIVE to upvote")

    # Check existence
    result = await db.execute(
        select(LaunchUpvote).where(
            LaunchUpvote.launch_id == id,
            LaunchUpvote.user_id == current_user.id
        )
    )
    existing_vote = result.scalars().first()
    if existing_vote:
        # Already voted -> Toggle OFF (delete)
        await db.delete(existing_vote)
        await db.commit()
        return {"msg": "Upvote removed"}

    vote = LaunchUpvote(launch_id=id, user_id=current_user.id)
    db.add(vote)
    await db.commit()
    return {"msg": "Upvoted"}

@router.post("/{id}/feedback", response_model=FeedbackResponse)
async def submit_feedback(
    id: UUID,
    feedback_in: FeedbackCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    launch = await db.get(Launch, id)
    if not launch:
         raise HTTPException(status_code=404, detail="Launch not found")

    feedback = LaunchFeedback(
        launch_id=id,
        user_id=current_user.id,
        **feedback_in.model_dump()
    )
    db.add(feedback)
    await db.commit()
    await db.refresh(feedback)
    return feedback

# Reads
@router.get("/live", response_model=PaginatedLaunchResponse)
async def list_launches(
    page: int = 1,
    size: int = 10,
    search: str | None = None,
    sort: str = "newest", # newest, popular
    tags: str | None = None,  # Comma-separated tags
    date_from: str | None = None,  # YYYY-MM-DD
    date_to: str | None = None,  # YYYY-MM-DD
    min_upvotes: int | None = None,
    max_upvotes: int | None = None,
    company_type: str | None = None,  # Comma-separated: STARTUP,ENTERPRISE,HYBRID
    funding_stage: str | None = None,  # Comma-separated
    company_size: str | None = None,  # Comma-separated
    company_id: UUID | None = None,
    db: AsyncSession = Depends(get_db),
    current_user: User | None = Depends(get_current_user_optional)
):
    from sqlalchemy import func, desc, or_
    from datetime import datetime as dt
    
    # Base query with company join for filtering
    query = select(Launch).join(Company, Launch.company_id == Company.id).where(Launch.status == LaunchStatus.LIVE)

    if company_id:
        query = query.where(Launch.company_id == company_id)

    # Search
    if search:
        query = query.where(
            or_(
                Launch.title.ilike(f"%{search}%"),
                Launch.tagline.ilike(f"%{search}%"),
                Launch.description.ilike(f"%{search}%")
            )
        )
    
    # Tag filtering
    if tags:
        tag_list = [t.strip() for t in tags.split(",") if t.strip()]
        if tag_list:
            tag_conditions = []
            for tag in tag_list:
                tag_conditions.append(Launch.tags.ilike(f'%"{tag}"%'))
            query = query.where(or_(*tag_conditions))
    
    # Date range filtering
    if date_from:
        try:
            from_date = dt.strptime(date_from, "%Y-%m-%d").date()
            query = query.where(Launch.launch_date >= from_date)
        except ValueError:
            pass
    
    if date_to:
        try:
            to_date = dt.strptime(date_to, "%Y-%m-%d").date()
            query = query.where(Launch.launch_date <= to_date)
        except ValueError:
            pass
    
    # Company type filtering
    if company_type:
        types = [t.strip() for t in company_type.split(",") if t.strip()]
        if types:
            query = query.where(Company.company_type.in_(types))
    
    # Funding stage filtering
    if funding_stage:
        stages = [s.strip() for s in funding_stage.split(",") if s.strip()]
        if stages:
            query = query.where(Company.funding_stage.in_(stages))
    
    # Company size filtering
    if company_size:
        sizes = [s.strip() for s in company_size.split(",") if s.strip()]
        if sizes:
            query = query.where(Company.company_size.in_(sizes))

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total = (await db.execute(count_query)).scalar_one()

    # Sorting
    if sort == "popular":
        # Join with UPVOTES to count
        # This is a bit complex for simple sort, let's do subquery count if possible or left join
        # For simplicity in this iteration: sort by created_at then handle popularity if needed more efficiently
        # A better way for popularity is a computed column or materialized view, but here we can do:
        sq_upvotes = select(LaunchUpvote.launch_id, func.count("*").label("count")).group_by(LaunchUpvote.launch_id).subquery()
        query = query.outerjoin(sq_upvotes, Launch.id == sq_upvotes.c.launch_id).order_by(desc(sq_upvotes.c.count).nulls_last())
    else:
        query = query.order_by(desc(Launch.launch_date), desc(Launch.created_at))

    # Pagination
    query = query.offset((page - 1) * size).limit(size)
    
    result = await db.execute(query)
    launches = result.scalars().all()

    # Enrich with counts and user status
    # This acts as a serialization step
    items = []
    for launch in launches:
        # Get upvote count
        upvote_count_query = select(func.count()).where(LaunchUpvote.launch_id == launch.id)
        upvotes = (await db.execute(upvote_count_query)).scalar_one()
        
        # Apply upvote filtering
        if min_upvotes is not None and upvotes < min_upvotes:
            continue
        if max_upvotes is not None and upvotes > max_upvotes:
            continue

        # Get feedback count
        feedback_count_query = select(func.count()).where(LaunchFeedback.launch_id == launch.id)
        feedback_count = (await db.execute(feedback_count_query)).scalar_one()

        # Check if user upvoted
        is_upvoted = False
        if current_user:
            is_upvoted_query = select(LaunchUpvote).where(
                and_(LaunchUpvote.launch_id == launch.id, LaunchUpvote.user_id == current_user.id)
            )
            is_upvoted = (await db.execute(is_upvoted_query)).scalars().first() is not None

        # Manually create dict to avoid Pydantic validation error on 'tags' string
        launch_dict = {c.name: getattr(launch, c.name) for c in launch.__table__.columns}
        
        # Deserialize tags if they are a string
        if isinstance(launch_dict.get('tags'), str):
             try:
                 launch_dict['tags'] = json.loads(launch_dict['tags'])
             except:
                 launch_dict['tags'] = []
                 
        launch_dict['upvotes_count'] = upvotes
        launch_dict['feedback_count'] = feedback_count
        launch_dict['is_upvoted'] = is_upvoted
        
        items.append(LaunchResponse(**launch_dict))
    
    # Recalculate total after upvote filtering
    actual_total = len(items) if (min_upvotes is not None or max_upvotes is not None) else total

    return PaginatedLaunchResponse(
        items=items,
        total=actual_total,
        page=page,
        size=size,
        pages=(actual_total + size - 1) // size
    )

@router.get("/{id}", response_model=LaunchResponse)
async def get_launch(id: UUID, db: AsyncSession = Depends(get_db)):
    launch = await db.get(Launch, id)
    if not launch:
        raise HTTPException(status_code=404, detail="Not found")
    launch_dict = {c.name: getattr(launch, c.name) for c in launch.__table__.columns}
    if isinstance(launch_dict.get('tags'), str):
         try:
             launch_dict['tags'] = json.loads(launch_dict['tags'])
         except:
             launch_dict['tags'] = []
             
    return launch_dict

# AI
@router.post("/ai/generate", response_model=AIGenLaunchResponse)
async def generate_launch_ai(
    req: AIGenLaunchRequest,
    current_user: User = Depends(get_current_user)
):
    text = await generate_launch_content(req.field, req.company_context)
    return AIGenLaunchResponse(generated_text=text)
