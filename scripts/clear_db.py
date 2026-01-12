import asyncio
import os
import sys

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from sqlalchemy import text
from apps.backend.db.session import AsyncSessionLocal

async def clear():
    async with AsyncSessionLocal() as db:
        print("Cleaning database...")
        # Truncate tables in order
        await db.execute(text("TRUNCATE TABLE reviews CASCADE"))
        await db.execute(text("TRUNCATE TABLE launch_upvotes CASCADE"))
        await db.execute(text("TRUNCATE TABLE launches CASCADE"))
        await db.execute(text("TRUNCATE TABLE company_categories CASCADE"))
        await db.execute(text("TRUNCATE TABLE companies CASCADE"))
        await db.execute(text("TRUNCATE TABLE users CASCADE"))
        # We might want to keep categories to avoid re-seeding if they are fine, but seed_categories handles checks.
        # But for clean slate:
        await db.execute(text("TRUNCATE TABLE categories CASCADE"))
        
        await db.commit()
        print("Database cleared.")

if __name__ == "__main__":
    asyncio.run(clear())
