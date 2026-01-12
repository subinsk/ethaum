from datetime import datetime
from uuid import UUID
from pydantic import BaseModel, EmailStr
from apps.backend.models.user import UserRole

class UserBase(BaseModel):
    email: EmailStr

class UserCreate(UserBase):
    password: str
    role: UserRole = UserRole.STARTUP

class UserUpdate(BaseModel):
    email: EmailStr | None = None
    role: UserRole | None = None
    display_name: str | None = None
    organization_name: str | None = None


class UserResponse(UserBase):
    id: UUID
    role: UserRole
    is_active: bool
    created_at: datetime
    display_name: str | None = None
    organization_name: str | None = None
    company_id: UUID | None = None

    class Config:
        from_attributes = True

class UserLogin(BaseModel):
    email: EmailStr
    password: str
