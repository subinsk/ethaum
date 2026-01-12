import pytest
from httpx import AsyncClient
from uuid import uuid4

@pytest.mark.asyncio
async def test_badges_public_access(client: AsyncClient):
    # 1. Setup: Startup User
    await client.post("/api/v1/auth/register", json={"email": "badge@example.com", "password": "pass", "role": "STARTUP"})
    token = (await client.post("/api/v1/auth/login", data={"username": "badge@example.com", "password": "pass"})).json()["access_token"]
    h = {"Authorization": f"Bearer {token}"}
    
    # Startup Company
    c_res = await client.post("/api/v1/companies/", json={
        "name": "Badge Corp", "website_url": "badge.co", "company_type": "STARTUP",
        "primary_category": "DevTools"
    }, headers=h)
    comp_id = c_res.json()["id"]

    # 2. Add Credibility (Via Review)
    # Need reviewer
    await client.post("/api/v1/auth/register", json={"email": "rev_b@example.com", "password": "pass", "role": "STARTUP"})
    token_r = (await client.post("/api/v1/auth/login", data={"username": "rev_b@example.com", "password": "pass"})).json()["access_token"]
    h_r = {"Authorization": f"Bearer {token_r}"}
    await client.post("/api/v1/companies/", json={"name":"R","website_url":"r.co","company_type":"STARTUP","primary_category":"X"}, headers=h_r)
    
    await client.post("/api/v1/reviews/", json={"company_id": comp_id, "review_text": "Great product!"}, headers=h_r)
    # Score should be > 0 (Review ~ 20 pts)
    
    # 3. Access Public Badge API (No Auth Header)
    res = await client.get(f"/api/v1/public/companies/{comp_id}/badges")
    assert res.status_code == 200
    badges = res.json()
    # Should have SCORE badge
    assert any(b["badge_type"] == "SCORE" for b in badges)
    
    # 4. Access Embed Script
    embed_res = await client.get(f"/api/v1/public/embed/company/{comp_id}.js")
    assert embed_res.status_code == 200
    assert "document.write" in embed_res.text
    assert "EthAum Trust Signal" in embed_res.text
