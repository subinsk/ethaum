import asyncio
from uuid import uuid4
from sqlalchemy import select, and_
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker

from apps.backend.models.user import User, UserRole, UserProfile # Need UserProfile
from apps.backend.models.company import Company, CompanyType
from apps.backend.models.review import Review, ReviewMetadata, ReviewType
from apps.backend.models.buyer_intent import BuyerIntent # Needed for User relationship resolution
from apps.backend.models.launch import Launch # Needed for Company relationship resolution
from apps.backend.models.category import Category # Needed for Company relationship resolution
from apps.backend.core.config import settings

# Database setup
engine = create_async_engine(settings.DATABASE_URL)
AsyncSessionLocal = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

async def seed_enterprise_data():
    async with AsyncSessionLocal() as db:
        print("Seeding Enterprise Data...")
        # 1. Ensure we have Enterprise Users
        stmt = select(User).where(User.role == UserRole.ENTERPRISE)
        result = await db.execute(stmt)
        enterprise_users = result.scalars().all()
        
        if len(enterprise_users) < 5:
            print("Creating more enterprise users...")
            for i in range(5):
                u = User(
                    email=f"enterprise_lead_{i}_{uuid4().hex[:4]}@corp.com",
                    hashed_password="hashed_secret",
                    role=UserRole.ENTERPRISE,
                    is_active=True
                )
                db.add(u)
                await db.flush() # Get ID
                
                profile = UserProfile(
                    user_id=u.id,
                    display_name=f"Enterprise Lead {i}",
                    organization_name="Big Corp Inc.",
                    profile_completed=True
                )
                db.add(profile)
            await db.commit()
            
            # Re-fetch
            result = await db.execute(stmt)
            enterprise_users = result.scalars().all()

        print(f"Found {len(enterprise_users)} enterprise users.")

        # 2. Get DevTools Companies
        c_stmt = select(Company).where(Company.primary_category == "DevTools")
        c_res = await db.execute(c_stmt)
        companies = c_res.scalars().all()
        
        if not companies:
            print("No DevTools companies found. Checking 'Developer Tools'...")
            c_stmt = select(Company).where(Company.primary_category == "Developer Tools")
            c_res = await db.execute(c_stmt)
            companies = c_res.scalars().all()

        if not companies:
            print("No companies found to review.")
            return

        print(f"Found {len(companies)} companies in category.")
        
        # 3. Add Reviews from Enterprise Users
        # Pick 2 companies to be "Enterprise Favorites"
        enterprise_favs = companies[:2]
        
        new_reviews = 0
        for company in enterprise_favs:
            for user in enterprise_users:
                # Check if review exists
                exists = await db.execute(
                    select(Review).where(
                        and_(Review.company_id == company.id, Review.reviewer_user_id == user.id)
                    )
                )
                if exists.scalars().first():
                    continue

                review_id = uuid4()
                review = Review(
                    id=review_id,
                    company_id=company.id,
                    reviewer_user_id=user.id,
                    review_text="Excellent security and compliance features for our large scale deployment.",
                    review_type=ReviewType.TEXT,
                    is_verified=True
                )
                
                meta = ReviewMetadata(
                    review_id=review_id,
                    roi_signal=True,
                    time_to_value_signal=True,
                    sentiment_score=0.95, # Very positive
                    ai_summary="Strong enterprise focus."
                )
                
                db.add(review)
                db.add(meta)
                new_reviews += 1
        
        await db.commit()
        print(f"Added {new_reviews} new Enterprise reviews.")

if __name__ == "__main__":
    asyncio.run(seed_enterprise_data())
