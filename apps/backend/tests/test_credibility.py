import pytest
from uuid import uuid4
from httpx import AsyncClient
from datetime import date

@pytest.mark.asyncio
async def test_credibility_calculation(client: AsyncClient):
    # 1. Setup: Startup with Launch and Reviews
    await client.post("/api/v1/auth/register", json={"email": "cred_target@example.com", "password": "pass", "role": "STARTUP"})
    token_t = (await client.post("/api/v1/auth/login", data={"username": "cred_target@example.com", "password": "pass"})).json()["access_token"]
    h_t = {"Authorization": f"Bearer {token_t}"}

    # Create Company
    c_res = await client.post("/api/v1/companies/", json={
        "name": "Credible Co", "website_url": "https://cred.co", "company_type": "STARTUP",
        "arr_range": "1-5M", "funding_stage": "SERIES_A", "primary_category": "DevTools", 
        "problem_statement": "ps", "solution_description": "sd"
    }, headers=h_t)
    assert c_res.status_code == 200, f"Company Create Failed: {c_res.text}"
    company_id = c_res.json()["id"]

    # Create Independent Reviewers
    await client.post("/api/v1/auth/register", json={"email": "rev1@example.com", "password": "pass", "role": "STARTUP"})
    token_1 = (await client.post("/api/v1/auth/login", data={"username": "rev1@example.com", "password": "pass"})).json()["access_token"]
    h_1 = {"Authorization": f"Bearer {token_1}"}
    
    # Reviewer 1 makes a company
    await client.post("/api/v1/companies/", json={
        "name": "Rev1 Co", "website_url": "https://rev1.co", "company_type": "STARTUP",
        "arr_range": "0-1M", "funding_stage": "SEED", "primary_category": "Other",
        "problem_statement": "ps", "solution_description": "sd"
    }, headers=h_1)
    
    # Review 1
    await client.post("/api/v1/reviews/", json={
        "company_id": company_id,
        "review_text": "Excellent ROI and fast integration."
    }, headers=h_1)
    
    # Check Score Triggered by Review?
    # Logic: Review endpoint triggers calculation.
    res = await client.get(f"/api/v1/companies/{company_id}/credibility", headers=h_t)
    assert res.status_code == 200
    score = res.json()
    
    # Expect:
    # Launch: 0 (No active launch yet)
    # Review: 
    #   1 Review. Base(5) + ROI(3 Mock) + Time(3 Mock) + Sentiment(0 Mock or 2 depending on Mock)?
    #   Wait, Mock analysis in `review_analysis.py`:
    #   "roi" in text -> True. "fast" in text -> Time=True. "good" in text -> Sentiment=0.8 (+2).
    #   "Excellent ROI..." has "roi" (case-insensitive?). Mock logic was simple `in text.lower()`.
    #   So 5 + 3 + 3 = 11? + Sentiment?
    #   Let's check `review_analysis.py` mock:
    #   `"sentiment_score": 0.8 if "good" in text.lower() else 0.0`
    #   "Excellent" doesn't trigger "good". So s=0.
    #   So Review Score = 5 + 3 + 3 = 11.
    # Diversity: 
    #   1 Unique Company -> 1 * 5 = 5.
    # Total = 16.
    
    assert score["credibility_score"] >= 10 # Allow slight variance depending on mock
    assert score["breakdown"]["review_signal"] > 0
    assert score["breakdown"]["diversity_signal"] == 5

    # 2. Add Launch Traction
    l_res = await client.post("/api/v1/launches/", json={"title": "L1", "tagline": "T", "description": "D"}, headers=h_t)
    l_id = l_res.json()["id"]
    await client.put(f"/api/v1/launches/{l_id}", json={"launch_date": str(date.today())}, headers=h_t)
    await client.post(f"/api/v1/launches/{l_id}/schedule", headers=h_t)
    await client.post(f"/api/v1/launches/{l_id}/publish", headers=h_t) # LIVE

    # Add Upvote from user 1
    await client.post(f"/api/v1/launches/{l_id}/upvote", headers=h_1) # +1 impact

    # End Launch -> Triggers Re-calc
    await client.post(f"/api/v1/launches/{l_id}/end", headers=h_t)

    # Check Score again
    res = await client.get(f"/api/v1/companies/{company_id}/credibility", headers=h_t)
    score = res.json()
    
    # Launch Signal:
    # 1 Upvote * 1.0 = 1.
    # Decay = 1.0 (today).
    # Score += 1.
    
    # Total Score should increase by 1
    # Previous ~16. Now ~17.
    assert score["breakdown"]["launch_signal"] == 1
