"""Quick diagnostic script to check database state"""
import asyncio
import sys
import os

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from sqlalchemy import text
from apps.backend.db.session import AsyncSessionLocal

async def check_db():
    async with AsyncSessionLocal() as db:
        # Check if categories table exists
        result = await db.execute(text("SELECT table_name FROM information_schema.tables WHERE table_schema='public'"))
        tables = [row[0] for row in result]
        
        print("📊 Database Tables:")
        for table in sorted(tables):
            print(f"  - {table}")
        
        if 'categories' in tables:
            print("\n✅ Categories table exists")
            result = await db.execute(text("SELECT COUNT(*) FROM categories"))
            count = result.scalar()
            print(f"   Categories count: {count}")
        else:
            print("\n❌ Categories table does NOT exist - migration not applied")
        
        if 'companies' in tables:
            result = await db.execute(text("SELECT COUNT(*) FROM companies"))
            count = result.scalar()
            print(f"   Companies count: {count}")
        
        if 'launches' in tables:
            result = await db.execute(text("SELECT COUNT(*) FROM launches"))
            count = result.scalar()
            print(f"   Launches count: {count}")

if __name__ == "__main__":
    asyncio.run(check_db())
