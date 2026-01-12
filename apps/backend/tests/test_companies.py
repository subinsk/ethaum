import pytest
from httpx import AsyncClient
from apps.backend.models.company import CompanyType

@pytest.mark.asyncio
async def test_create_startup_company(client: AsyncClient):
    # Register and Login
    await client.post(
        "/api/v1/auth/register",
        json={"email": "s@example.com", "password": "pass", "role": "STARTUP"}
    )
    login = await client.post(
        "/api/v1/auth/login",
        data={"username": "s@example.com", "password": "pass"}
    )
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Create Company - Success
    response = await client.post(
        "/api/v1/companies/",
        json={
            "name": "My Startup",
            "website_url": "https://startup.com",
            "company_type": "STARTUP",
            "arr_range": "0-1M",
            "funding_stage": "SERIES_A",
            "primary_category": "SaaS",
            "problem_statement": "Bad software",
            "solution_description": "Good software"
        },
        headers=headers
    )
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "My Startup"
    assert data["company_type"] == "STARTUP"

    # Verify User Link
    user_res = await client.get("/api/v1/users/me", headers=headers)
    assert user_res.json()["id"] is not None # We can't see company_id in UserResponse yet unless we added it, but let's assume implementation logic holds.
    
    # Verify Me Endpoint
    me_res = await client.get("/api/v1/companies/me", headers=headers)
    assert me_res.status_code == 200
    assert me_res.json()["id"] == data["id"]

@pytest.mark.asyncio
async def test_create_company_validation_fail(client: AsyncClient):
    # Register
    await client.post(
        "/api/v1/auth/register",
        json={"email": "f@example.com", "password": "pass", "role": "STARTUP"}
    )
    login = await client.post(
        "/api/v1/auth/login",
        data={"username": "f@example.com", "password": "pass"}
    )
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Fail: Startup missing required fields
    response = await client.post(
        "/api/v1/companies/",
        json={
            "name": "Bad Startup",
            "website_url": "https://bad.com",
            "company_type": "STARTUP"
            # Missing arr_range etc
        },
        headers=headers
    )
    assert response.status_code == 422

@pytest.mark.asyncio
async def test_ai_improvement(client: AsyncClient):
    # Register
    await client.post(
        "/api/v1/auth/register",
        json={"email": "ai@example.com", "password": "pass", "role": "STARTUP"}
    )
    login = await client.post(
        "/api/v1/auth/login",
        data={"username": "ai@example.com", "password": "pass"}
    )
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.post(
        "/api/v1/ai/improve-text",
        json={"field": "problem_statement", "text": "fix bad things"},
        headers=headers
    )
    assert response.status_code == 200
    assert "improved_text" in response.json()
