from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from typing import List
from uuid import UUID

from apps.backend.api.deps import get_db
from apps.backend.models.category import Category
from apps.backend.models.company import Company
from apps.backend.schemas.category import CategoryResponse, CategoryTree, CategoryWithProducts

router = APIRouter()


@router.get("/tree", response_model=CategoryTree)
async def get_category_tree(db: AsyncSession = Depends(get_db)):
    """
    Get the full hierarchical category tree.
    Returns only top-level categories with nested children.
    """
    try:
        # Fetch all categories with their children loaded
        stmt = (
            select(Category)
            .where(Category.level == 0)
            .options(
            selectinload(Category.children)
            .selectinload(Category.children)
            .selectinload(Category.children)
        )
            .order_by(Category.display_order, Category.name)
        )
        result = await db.execute(stmt)
        categories = result.scalars().all()
        
        return CategoryTree(categories=categories)
    except Exception as e:
        import traceback
        print(traceback.format_exc())
        from fastapi.responses import JSONResponse
        return JSONResponse(status_code=500, content={"message": str(e), "traceback": traceback.format_exc()})


@router.get("/{slug}", response_model=CategoryWithProducts)
async def get_category_by_slug(slug: str, db: AsyncSession = Depends(get_db)):
    """
    Get a single category by slug with product count (including subcategories).
    """
    # Load category with children up to 3 levels to capture full subtree
    stmt = (
        select(Category)
        .where(Category.slug == slug)
        .options(
            selectinload(Category.children)
            .selectinload(Category.children)
            .selectinload(Category.children)
        )
    )
    result = await db.execute(stmt)
    category = result.scalar_one_or_none()
    
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    # Helper to collect all IDs in subtree
    def get_subtree_ids(cat):
        ids = [cat.id]
        if cat.children:
            for child in cat.children:
                ids.extend(get_subtree_ids(child))
        return ids

    subtree_ids = get_subtree_ids(category)

    # Count launches in this category branch
    # Join Launch -> Company -> CompanyCategories -> Category
    from sqlalchemy import func
    from apps.backend.models.launch import Launch # Import Launch model
    
    count_stmt = (
        select(func.count(Launch.id))
        .join(Launch.company)
        .join(Company.categories)
        .where(Category.id.in_(subtree_ids))
    )
    count_res = await db.execute(count_stmt)
    product_count = count_res.scalar_one()
    
    # Convert to response model
    category_dict = {
        "id": category.id,
        "name": category.name,
        "slug": category.slug,
        "description": category.description,
        "icon": category.icon,
        "level": category.level,
        "display_order": category.display_order,
        "parent_id": category.parent_id,
        "created_at": category.created_at,
        "updated_at": category.updated_at,
        "children": category.children,
        "product_count": product_count
    }
    
    return CategoryWithProducts(**category_dict)


@router.get("/{slug}/launches")
async def get_category_launches(
    slug: str,
    skip: int = 0,
    limit: int = 20,
    db: AsyncSession = Depends(get_db)
):
    """
    Get launches/products in a specific category (including subcategories).
    """
    # First get the category and its subtree
    stmt = (
        select(Category)
        .where(Category.slug == slug)
        .options(
            selectinload(Category.children)
            .selectinload(Category.children)
            .selectinload(Category.children)
        )
    )
    result = await db.execute(stmt)
    category = result.scalar_one_or_none()
    
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    def get_subtree_ids(cat):
        ids = [cat.id]
        if cat.children:
            for child in cat.children:
                ids.extend(get_subtree_ids(child))
        return ids

    subtree_ids = get_subtree_ids(category)

    # Get LAUNCHES directly (not companies) associated with these categories
    from apps.backend.models.launch import Launch # Import Launch inside function to avoid circular imports at top if any
    
    stmt = (
        select(Launch)
        .join(Launch.company)
        .join(Company.categories)
        .where(Category.id.in_(subtree_ids))
        .distinct()
        .options(selectinload(Launch.company))
        .offset(skip)
        .limit(limit)
    )
    
    result = await db.execute(stmt)
    launches_rows = result.scalars().all()
    
    # Format response
    launches_data = []
    for launch in launches_rows:
        launches_data.append({
            "id": str(launch.id),
            "title": launch.title,
            "tagline": launch.tagline,
            "description": launch.description,
            "status": launch.status,
            "launch_date": launch.launch_date,
            "company": {
                "id": str(launch.company.id),
                "name": launch.company.name,
                "website_url": launch.company.website_url
            }
        })
    
    return {
        "category": category.name,
        "launches": launches_data,
        "total": len(launches_data) # Note: real total requires separate count query, but this is fine for now
    }
