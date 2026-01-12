from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, or_, desc
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from apps.backend.api.deps import get_db, get_current_user
from apps.backend.models.user import User
from apps.backend.models.company import Company, CompanyType
from apps.backend.models.pilot import Pilot, PilotStatus
from apps.backend.schemas.pilot import PilotCreate, PilotResponse, PilotUpdate
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
import os

router = APIRouter()

@router.post("/", response_model=PilotResponse)
async def create_pilot(
    pilot_in: PilotCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if not current_user.company_id:
        raise HTTPException(status_code=400, detail="User has no company")
    
    company = await db.get(Company, current_user.company_id)
    
    # Logic: Either Startup proposes to Enterprise, or Enterprise invites Startup.
    # Spec says: "Startup sends Pilot Proposal".
    # Assuming current_user is Startup.
    
    if company.company_type == CompanyType.STARTUP:
        startup_id = company.id
        enterprise_id = pilot_in.target_company_id
    elif company.company_type == CompanyType.ENTERPRISE:
        enterprise_id = company.id
        startup_id = pilot_in.target_company_id
    else:
        # Hybrid support
        if pilot_in.model_extra and pilot_in.model_extra.get('is_as_startup'):
             startup_id = company.id
             enterprise_id = pilot_in.target_company_id
        else:
             # Default fallback or error
             startup_id = company.id
             enterprise_id = pilot_in.target_company_id
             
    pilot = Pilot(
        startup_id=startup_id,
        enterprise_id=enterprise_id,
        title=pilot_in.title,
        description=pilot_in.description,
        amount=pilot_in.amount,
        currency=pilot_in.currency,
        start_date=pilot_in.start_date,
        end_date=pilot_in.end_date,
        status=PilotStatus.PROPOSED
    )
    db.add(pilot)
    await db.commit()
    await db.refresh(pilot)
    return pilot

@router.get("/", response_model=list[PilotResponse])
async def list_pilots(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if not current_user.company_id:
        return []

    # Fetch pilots where I am either Startup or Enterprise
    stmt = (
        select(Pilot)
        .where(
            or_(
                Pilot.startup_id == current_user.company_id,
                Pilot.enterprise_id == current_user.company_id
            )
        )
        .options(selectinload(Pilot.startup), selectinload(Pilot.enterprise))
        .order_by(Pilot.updated_at.desc())
    )
    results = (await db.execute(stmt)).scalars().all()
    
    # Enrich names
    enriched = []
    for p in results:
        resp = PilotResponse.model_validate(p)
        resp.startup_name = p.startup.name if p.startup else None
        resp.enterprise_name = p.enterprise.name if p.enterprise else None
        enriched.append(resp)
        
    return enriched

@router.put("/{id}/status", response_model=PilotResponse)
async def update_status(
    id: UUID,
    update_in: PilotUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    pilot = await db.get(Pilot, id)
    if not pilot:
        raise HTTPException(status_code=404, detail="Pilot not found")
        
    # Validation: Ensure user belongs to one of the companies
    if current_user.company_id not in [pilot.startup_id, pilot.enterprise_id]:
        raise HTTPException(status_code=403, detail="Not authorized")

    if update_in.status:
        pilot.status = update_in.status
    if update_in.contract_url:
        pilot.contract_url = update_in.contract_url
        pilot.is_signed = True # Auto mark signed if URL provided for now
        
    await db.commit()
    await db.refresh(pilot)
    return pilot

@router.post("/{id}/generate-contract")
async def generate_contract(
    id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    pilot = await db.get(Pilot, id)
    if not pilot:
        raise HTTPException(status_code=404, detail="Pilot not found")

    # Mock PDF generation
    filename = f"contract_{pilot.id}.pdf"
    filepath = os.path.join("public", "contracts", filename)
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    
    c = canvas.Canvas(filepath, pagesize=letter)
    c.drawString(100, 750, f"PILOT AGREEMENT")
    c.drawString(100, 730, f"Title: {pilot.title}")
    c.drawString(100, 710, f"Amount: {pilot.currency} {pilot.amount}")
    c.drawString(100, 690, f"Date: {datetime.utcnow().date()}")
    c.drawString(100, 650, "Terms:")
    c.drawString(100, 630, pilot.description or "No terms specified.")
    c.save()
    
    # Update DB
    fake_url = f"/public/contracts/{filename}" # In real app, upload to S3
    pilot.contract_url = fake_url
    await db.commit()
    
    return {"url": fake_url}

@router.post("/{id}/pay")
async def pay_pilot(
    id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    pilot = await db.get(Pilot, id)
    if not pilot:
        raise HTTPException(status_code=404, detail="Pilot not found")
        
    # Only Enterprise can pay
    if current_user.company_id != pilot.enterprise_id:
         raise HTTPException(status_code=403, detail="Only the Enterprise can pay")
         
    pilot.is_paid = True
    pilot.status = PilotStatus.ACTIVE
    await db.commit()
    
    return {"status": "paid"}
