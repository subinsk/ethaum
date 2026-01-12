import asyncio
import os
import sys
import json
import random

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from sqlalchemy import text
from apps.backend.db.session import AsyncSessionLocal

async def backfill_tags_raw():
    print("🚀 Starting Tag Backfill (Raw SQL)...")
    async with AsyncSessionLocal() as db:
        # Fetch all launches
        result = await db.execute(text("SELECT id, title, tags FROM launches"))
        rows = result.fetchall()
        
        tags_pool = ["AI", "Cloud", "Security", "Ops", "Data", "Low-code", "SaaS", "B2B", "Enterprise", "DevTools"]
        
        count = 0
        for row in rows:
            launch_id = row.id
            title = row.title
            current_tags = row.tags
            
            needs_update = False
            
            if current_tags is None:
                needs_update = True
            elif current_tags == '[]' or not current_tags:
                needs_update = True
            else:
                 try:
                     # If it's a string, try to parse
                     if isinstance(current_tags, str):
                        parsed = json.loads(current_tags)
                        if not parsed:
                            needs_update = True
                 except:
                     needs_update = True
                     
            if needs_update:
                selected_tags = random.sample(tags_pool, k=random.randint(2, 4))
                new_tags_json = json.dumps(selected_tags)
                
                # Update
                await db.execute(
                    text("UPDATE launches SET tags = :tags WHERE id = :id"),
                    {"tags": new_tags_json, "id": launch_id}
                )
                count += 1
                print(f"Updated {title} with tags: {selected_tags}")
        
        await db.commit()
        print(f"✅ Backfill complete. Updated {count} launches.")

if __name__ == "__main__":
    asyncio.run(backfill_tags_raw())
