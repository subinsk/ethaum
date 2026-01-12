import asyncio
import os
import sys

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from sqlalchemy import text
from apps.backend.db.session import AsyncSessionLocal

async def ensure_schema():
    print("Checking schema...")
    async with AsyncSessionLocal() as db:
        try:
            # Check if column exists - Postgres specific or generic catch
            # Simple way: Try to selecting it.
            try:
                await db.execute(text("SELECT tags FROM launches LIMIT 1"))
                print("Column 'tags' already exists.")
            except Exception:
                print("Column 'tags' missing. Adding it...")
                await db.rollback() # Reset transaction from error
                # Add column
                await db.execute(text("ALTER TABLE launches ADD COLUMN tags VARCHAR DEFAULT '[]'"))
                await db.commit()
                print("Column 'tags' added.")
        except Exception as e:
            print(f"Error checking/updating schema: {e}")
            await db.rollback()

if __name__ == "__main__":
    asyncio.run(ensure_schema())
