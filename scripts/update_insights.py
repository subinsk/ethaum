import asyncio
from sqlalchemy import select
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker

from apps.backend.models.company import Company
from apps.backend.models.market_insight import MarketInsight
# Need imports for relationship resolution to avoid "Mapper failed" errors
from apps.backend.models.user import User 
from apps.backend.models.review import Review
from apps.backend.models.launch import Launch 
from apps.backend.models.category import Category
from apps.backend.models.buyer_intent import BuyerIntent

from apps.backend.core.config import settings
from packages.market_insights.generator import update_market_insight

# Database setup
engine = create_async_engine(settings.DATABASE_URL)
AsyncSessionLocal = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

async def update_all_insights():
    async with AsyncSessionLocal() as db:
        print("Updating Market Insights for all companies...")
        
        # Get all companies
        stmt = select(Company.id, Company.name)
        result = await db.execute(stmt)
        companies = result.all()
        
        print(f"Found {len(companies)} companies. Starting update...")
        
        for i, (company_id, name) in enumerate(companies):
            try:
                print(f"[{i+1}/{len(companies)}] Updating insight for: {name}")
                await update_market_insight(company_id, db)
                await db.commit()
            except Exception as e:
                print(f"Error updating {name}: {e}")
                await db.rollback()

        print("Insights update complete.")

if __name__ == "__main__":
    asyncio.run(update_all_insights())
