from pydantic import BaseModel, Field
from typing import Optional, List
from uuid import UUID
from datetime import datetime


class CategoryBase(BaseModel):
    name: str
    slug: str
    description: Optional[str] = None
    icon: Optional[str] = None
    level: int = Field(ge=0, le=2)
    display_order: int = 0


class CategoryCreate(CategoryBase):
    parent_id: Optional[UUID] = None


class CategoryResponse(CategoryBase):
    id: UUID
    parent_id: Optional[UUID] = None
    created_at: datetime
    updated_at: datetime
    children: List["CategoryResponse"] = []

    class Config:
        from_attributes = True


class CategoryTree(BaseModel):
    """Full hierarchical category tree"""
    categories: List[CategoryResponse]


class CategoryWithProducts(CategoryResponse):
    """Category with associated product count"""
    product_count: int = 0


# Update forward references
CategoryResponse.model_rebuild()
