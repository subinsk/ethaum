import asyncio
import asyncpg
from sqlalchemy.engine.url import make_url

# Config
DB_USER = "postgres"
DB_PASS = "admin"
DB_HOST = "localhost"
DB_PORT = "5432"
Target_DB = "ethaum"

async def create_database():
    # Connect to default 'postgres' db to create new db
    try:
        sys_conn = await asyncpg.connect(
            user=DB_USER,
            password=DB_PASS,
            host=DB_HOST,
            port=DB_PORT,
            database="postgres"
        )
        print("Connected to system DB.")
        
        # Check if db exists
        exists = await sys_conn.fetchval(f"SELECT 1 FROM pg_database WHERE datname='{Target_DB}'")
        if not exists:
            print(f"Creating database {Target_DB}...")
            await sys_conn.execute(f'CREATE DATABASE "{Target_DB}"')
            print(f"Database {Target_DB} created!")
        else:
            print(f"Database {Target_DB} already exists.")
            
        await sys_conn.close()
    except Exception as e:
        print(f"Error creating database: {e}")

if __name__ == "__main__":
    asyncio.run(create_database())
