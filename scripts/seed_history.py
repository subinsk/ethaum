import asyncio
import random
from datetime import datetime, timedelta
from sqlalchemy import select
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker

from apps.backend.models.launch import LaunchUpvote, Launch
from apps.backend.models.review import Review
from apps.backend.models.company import Company # Relationship resolution
from apps.backend.models.user import User # Relationship resolution
from apps.backend.models.category import Category # Relationship resolution
from apps.backend.models.buyer_intent import BuyerIntent # Relationship resolution
from apps.backend.core.config import settings

# Database setup
engine = create_async_engine(settings.DATABASE_URL)
AsyncSessionLocal = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

async def seed_historical_dates():
    async with AsyncSessionLocal() as db:
        print("Distributing data over history...")
        
        # 1. Distribute Upvotes (Momentum)
        # Get all upvotes
        stmt = select(LaunchUpvote)
        result = await db.execute(stmt)
        upvotes = result.scalars().all()
        
        print(f"Updating {len(upvotes)} upvotes...")
        
        for upvote in upvotes:
            # Random date within last 45 days
            days_ago = random.randint(0, 45)
            # Add some randomness to time of day
            hours = random.randint(0, 23)
            minutes = random.randint(0, 59)
            
            new_date = datetime.utcnow() - timedelta(days=days_ago, hours=hours, minutes=minutes)
            upvote.created_at = new_date
            
        # 2. Distribute Reviews (History/Consistency)
        stmt_r = select(Review)
        result_r = await db.execute(stmt_r)
        reviews = result_r.scalars().all()
        
        print(f"Updating {len(reviews)} reviews...")
        
        for review in reviews:
            # Random date within last 60 days
            days_ago = random.randint(0, 60)
            hours = random.randint(0, 23)
            new_date = datetime.utcnow() - timedelta(days=days_ago, hours=hours)
            review.created_at = new_date
            
        await db.commit()
        print("Data dates randomized successfully.")

if __name__ == "__main__":
    asyncio.run(seed_historical_dates())
