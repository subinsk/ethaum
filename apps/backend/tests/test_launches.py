import pytest
from httpx import AsyncClient
from apps.backend.models.launch import LaunchStatus

@pytest.mark.asyncio
async def test_launch_lifecycle(client: AsyncClient):
    # 1. Register & Login as Startup
    await client.post("/api/v1/auth/register", json={"email": "s_launch@example.com", "password": "pass", "role": "STARTUP"})
    login = await client.post("/api/v1/auth/login", data={"username": "s_launch@example.com", "password": "pass"})
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 2. Create Company
    await client.post("/api/v1/companies/", json={
        "name": "Launch Co", "website_url": "https://launch.co", "company_type": "STARTUP",
        "arr_range": "0-1M", "funding_stage": "SERIES_A", "primary_category": "SaaS",
        "problem_statement": "ps", "solution_description": "sd"
    }, headers=headers)

    # 3. Create Draft Launch
    res = await client.post("/api/v1/launches/", json={"title": "V1", "tagline": "Best thing", "description": "desc"}, headers=headers)
    assert res.status_code == 200
    launch_id = res.json()["id"]
    assert res.json()["status"] == "DRAFT"

    # 4. Schedule
    res = await client.post(f"/api/v1/launches/{launch_id}/schedule", headers=headers)
    assert res.status_code == 400 # Fail: no date

    # Update date
    await client.put(f"/api/v1/launches/{launch_id}", json={"launch_date": "2026-02-01"}, headers=headers)
    
    # Schedule again
    res = await client.post(f"/api/v1/launches/{launch_id}/schedule", headers=headers)
    assert res.status_code == 200
    assert res.json()["status"] == "SCHEDULED"

    # 5. Publish
    res = await client.post(f"/api/v1/launches/{launch_id}/publish", headers=headers)
    assert res.status_code == 200
    assert res.json()["status"] == "LIVE"

    # 6. End
    res = await client.post(f"/api/v1/launches/{launch_id}/end", headers=headers)
    assert res.status_code == 200
    assert res.json()["status"] == "ENDED"

@pytest.mark.asyncio
async def test_launch_upvote_unique(client: AsyncClient):
    # Setup: Startup User creates launch
    await client.post("/api/v1/auth/register", json={"email": "voter1@example.com", "password": "pass", "role": "STARTUP"})
    token1 = (await client.post("/api/v1/auth/login", data={"username": "voter1@example.com", "password": "pass"})).json()["access_token"]
    h1 = {"Authorization": f"Bearer {token1}"}
    
    await client.post("/api/v1/companies/", json={
        "name": "Vote Co", "website_url": "https://vote.co", "company_type": "STARTUP",
        "arr_range": "0-1M", "funding_stage": "SERIES_A", "primary_category": "SaaS",
        "problem_statement": "ps", "solution_description": "sd"
    }, headers=h1)

    # Live Launch
    l = await client.post("/api/v1/launches/", json={"title": "V", "tagline": "T", "description": "D", "launch_date": "2026-01-01"}, headers=h1)
    lid = l.json()["id"]
    await client.post(f"/api/v1/launches/{lid}/schedule", headers=h1)
    await client.post(f"/api/v1/launches/{lid}/publish", headers=h1)

    # Vote
    res = await client.post(f"/api/v1/launches/{lid}/upvote", headers=h1)
    assert res.status_code == 200
    assert res.json()["msg"] == "Upvoted"

    # Vote again
    res = await client.post(f"/api/v1/launches/{lid}/upvote", headers=h1)
    assert res.status_code == 200
    assert res.json()["msg"] == "Already upvoted" # API handled uniqueness gracefully
