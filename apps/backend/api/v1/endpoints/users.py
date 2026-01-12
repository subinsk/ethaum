from fastapi import APIRouter, Depends
from apps.backend.api.deps import get_current_user
from apps.backend.models.user import User, UserProfile
from apps.backend.schemas.user import UserResponse, UserUpdate
from sqlalchemy.ext.asyncio import AsyncSession
from apps.backend.api.deps import get_db

router = APIRouter()

@router.get("/me", response_model=UserResponse)
def read_user_me(current_user: User = Depends(get_current_user)):
    return current_user

@router.put("/me", response_model=UserResponse)
async def update_user_me(
    user_in: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if user_in.email:
        current_user.email = user_in.email
    if user_in.role:
        current_user.role = user_in.role
    
    # Profile updates
    if user_in.display_name is not None or user_in.organization_name is not None:
        if not current_user.profile:
            current_user.profile = UserProfile(user_id=current_user.id)
            db.add(current_user.profile) # Add new profile to session
        
        if user_in.display_name is not None:
            current_user.profile.display_name = user_in.display_name
        if user_in.organization_name is not None:
            current_user.profile.organization_name = user_in.organization_name
    
    db.add(current_user)
    await db.commit()
    await db.refresh(current_user)
    return current_user
