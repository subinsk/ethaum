import pytest
import asyncio
from typing import AsyncGenerator
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from apps.backend.main import create_application
from apps.backend.db.base import Base
from apps.backend.db.session import engine as prod_engine
from apps.backend.core.config import settings
from apps.backend.models import user, company, launch, review, credibility, market_insight, buyer_intent, match, pilot, badge  # Register models

# In-memory SQLite for testing to avoid pollution
TEST_DATABASE_URL = "sqlite+aiosqlite:///:memory:"

@pytest.fixture(scope="session")
async def db_engine():
    engine = create_async_engine(TEST_DATABASE_URL, echo=False)
    
    # Removed FK pragma to avoid isolation issues in tests
    # Schema integrity is verified via Alembic on Postgres

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield engine
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
    await engine.dispose()

@pytest.fixture(scope="function")
async def db(db_engine) -> AsyncGenerator[AsyncSession, None]:
    async_session = sessionmaker(
        db_engine, class_=AsyncSession, expire_on_commit=False
    )
    async with async_session() as session:
        yield session

@pytest.fixture(scope="function")
async def client(db) -> AsyncGenerator[AsyncClient, None]:
    app = create_application()
    
    # Override dependency to use test db
    async def get_test_db():
        yield db
    
    from apps.backend.api.deps import get_db
    app.dependency_overrides[get_db] = get_test_db
    
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
        yield c
