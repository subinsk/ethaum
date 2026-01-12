import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_matchmaking_flow(client: AsyncClient):
    # 1. Setup: Enterprise User
    await client.post("/api/v1/auth/register", json={"email": "ent@example.com", "password": "pass", "role": "ENTERPRISE"})
    token_e = (await client.post("/api/v1/auth/login", data={"username": "ent@example.com", "password": "pass"})).json()["access_token"]
    h_e = {"Authorization": f"Bearer {token_e}"}

    # Enterprise Company
    c_ent = await client.post("/api/v1/companies/", json={
        "name": "Big Corp", "website_url": "https://big.com", "company_type": "ENTERPRISE",
        "company_size": "1000+", "industry": "Finance"
    }, headers=h_e)
    assert c_ent.status_code == 200
    
    # 2. Setup: Startups
    # Startup A: Match (DevTools, high cred setup via endpoint)
    # Register User A for Startup A
    await client.post("/api/v1/auth/register", json={"email": "startupA@example.com", "password": "pass", "role": "STARTUP"})
    token_a = (await client.post("/api/v1/auth/login", data={"username": "startupA@example.com", "password": "pass"})).json()["access_token"]
    h_a = {"Authorization": f"Bearer {token_a}"}

    c_a_res = await client.post("/api/v1/companies/", json={
        "name": "Startup A", "website_url": "https://a.co", "company_type": "STARTUP",
        "primary_category": "DevTools",
        "problem_statement": "We solve slow builds.", "solution_description": "Our AI accelerates CI/CD pipelines.",
        "arr_range": "1-5M", "funding_stage": "SERIES_A"
    }, headers=h_a)
    assert c_a_res.status_code == 200
    id_a = c_a_res.json()["id"]
    
    # Startup B: No Match (Wrong Category)
    await client.post("/api/v1/auth/register", json={"email": "startupB@example.com", "password": "pass", "role": "STARTUP"})
    token_b = (await client.post("/api/v1/auth/login", data={"username": "startupB@example.com", "password": "pass"})).json()["access_token"]
    h_b = {"Authorization": f"Bearer {token_b}"}
    
    c_b_res = await client.post("/api/v1/companies/", json={
        "name": "Startup B", "website_url": "https://b.co", "company_type": "STARTUP",
        "primary_category": "FinTech", # Wrong
        "problem_statement": "Cheap loans.", "solution_description": "We give loans."
    }, headers=h_b)
    id_b = c_b_res.json()["id"]
    
    # Startup C: Correct Category, Low Credibility (default 0)
    # If using engine default filter >= 10, then 0 will fail hard filter.
    await client.post("/api/v1/auth/register", json={"email": "startupC@example.com", "password": "pass", "role": "STARTUP"})
    token_c = (await client.post("/api/v1/auth/login", data={"username": "startupC@example.com", "password": "pass"})).json()["access_token"]
    h_c = {"Authorization": f"Bearer {token_c}"}
    
    c_c_res = await client.post("/api/v1/companies/", json={
        "name": "Startup C", "website_url": "https://c.co", "company_type": "STARTUP",
        "primary_category": "DevTools",
        "problem_statement": "We solve slow builds too.", "solution_description": "Bad AI."
    }, headers=h_c)
    id_c = c_c_res.json()["id"]
    
    # 3. Increase Credibility for A
    # Create valid credibility via review triggered
    # Need reviewer
    await client.post("/api/v1/auth/register", json={"email": "rev@example.com", "password": "pass", "role": "STARTUP"})
    token_r = (await client.post("/api/v1/auth/login", data={"username": "rev@example.com", "password": "pass"})).json()["access_token"]
    h_r = {"Authorization": f"Bearer {token_r}"}
    # Reviewer needs company
    await client.post("/api/v1/companies/", json={
        "name": "Rev Co", "website_url": "r.co", "company_type": "STARTUP", "primary_category": "O"
    }, headers=h_r)
    
    # Add Review to A
    await client.post("/api/v1/reviews/", json={"company_id": id_a, "review_text": "Amazing tool, high ROI, works fast."}, headers=h_r)
    # Check A credibility > 10 (Review ~16 pts)
    # Check C credibility ~ 0.
    
    # 4. Create Buyer Intent
    intent_res = await client.post("/api/v1/buyer-intents/", json={
        "problem_statement": "We need faster CI/CD pipelines.",
        "desired_category": "DevTools",
        "urgency_level": "HIGH"
    }, headers=h_e)
    assert intent_res.status_code == 200
    intent_id = intent_res.json()["id"]
    
    # 5. Run Matchmaking
    run_res = await client.post(f"/api/v1/matchmaking/run?intent_id={intent_id}", headers=h_e)
    assert run_res.status_code == 200
    assert run_res.json()["matches_found"] >= 1
    
    # 6. Verify Results
    results_res = await client.get(f"/api/v1/matchmaking/results?intent_id={intent_id}", headers=h_e)
    results = results_res.json()
    
    # Expect: A is matched. B (wrong category) not matched. C (credibility 0 < 10) not matched.
    assert len(results) == 1
    assert results[0]["startup_company_id"] == id_a
    assert results[0]["match_score"] > 0
    assert "Problem-Solution Similarity" in results[0]["explanation"][0]
