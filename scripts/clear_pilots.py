
import asyncio
import os
import sys
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import sessionmaker

# Add project root to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from apps.backend.db.session import AsyncSessionLocal

async def clear_pilots():
    async with AsyncSessionLocal() as db:
        print("Clearing pilots data...")
        try:
            # Check if table exists first to avoid error if it's already gone/renamed (though here we expect it to exist)
            await db.execute(text("TRUNCATE TABLE pilot_applications, pilots CASCADE;"))
            await db.commit()
            print("✅ Successfully cleared pilots and pilot_applications tables.")
        except Exception as e:
            print(f"Error clearing tables: {e}")
            # Try clearing separately if cascade fails or one doesn't exist
            try:
                await db.execute(text("DELETE FROM pilot_applications;"))
                await db.execute(text("DELETE FROM pilots;"))
                await db.commit()
                print("✅ Successfully cleared pilots tables via DELETE.")
            except Exception as e2:
                print(f"Error executing DELETE: {e2}")

if __name__ == "__main__":
    asyncio.run(clear_pilots())
