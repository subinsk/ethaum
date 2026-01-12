import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_review_lifecycle(client: AsyncClient):
    # 1. Setup: User A (Startup) with Company A
    await client.post("/api/v1/auth/register", json={"email": "reviewer@example.com", "password": "pass", "role": "STARTUP"})
    token_a = (await client.post("/api/v1/auth/login", data={"username": "reviewer@example.com", "password": "pass"})).json()["access_token"]
    h_a = {"Authorization": f"Bearer {token_a}"}
    
    # User B (Target Company)
    await client.post("/api/v1/auth/register", json={"email": "target@example.com", "password": "pass", "role": "STARTUP"})
    token_b = (await client.post("/api/v1/auth/login", data={"username": "target@example.com", "password": "pass"})).json()["access_token"]
    h_b = {"Authorization": f"Bearer {token_b}"}
    
    comp_b_res = await client.post("/api/v1/companies/", json={
        "name": "Target Co", "website_url": "https://target.co", "company_type": "STARTUP",
        "arr_range": "0-1M", "funding_stage": "SERIES_A", "primary_category": "DevTools",
        "problem_statement": "ps", "solution_description": "sd"
    }, headers=h_b)
    comp_b_id = comp_b_res.json()["id"]

    # 2. Self Review Attempt (User B reviews Company B) - Should Fail
    res = await client.post("/api/v1/reviews/", json={
        "company_id": comp_b_id,
        "review_text": "I love my own company!"
    }, headers=h_b)
    assert res.status_code == 400
    assert "own company" in res.json()["detail"]

    # 3. Valid Review (User A reviews Company B)
    res = await client.post("/api/v1/reviews/", json={
        "company_id": comp_b_id,
        "review_text": "Great tool! ROI was immediate, very fast setup."
    }, headers=h_a)
    assert res.status_code == 200
    data = res.json()
    assert data["review_text"] == "Great tool! ROI was immediate, very fast setup."
    assert data["is_verified"] is False
    
    # 4. Check Metadata (AI Mock)
    # Note: AI Service mocks return True for ROI if "ROI" in text, and "fast" in text for time_to_value.
    # Our text has both.
    # But lazy loading might hide it in response if not joined. Endpoint implementation used explicit select?
    # Actually Endpoint used `await db.refresh(review)`. 
    # BUT `review.metadata_info` is relationship. 
    # Pydantic schema `ReviewResponse` has `metadata_info`. 
    # If using `await db.refresh(review)`, it might NOT load relationship unless eager loading is default or configured.
    # My endpoint didn't verify metadata loading in response explicitly, but let's check.
    # Or fetch explicitly.
    
    reviews_res = await client.get(f"/api/v1/companies/{comp_b_id}/reviews", headers=h_a)
    assert reviews_res.status_code == 200
    reviews = reviews_res.json()
    assert len(reviews) == 1
    assert reviews[0]["metadata_info"] is not None
    assert reviews[0]["metadata_info"]["roi_signal"] is True # Mock logic
    assert reviews[0]["metadata_info"]["time_to_value_signal"] is True # Mock logic

    # 5. Duplicate Review Attempt
    res = await client.post("/api/v1/reviews/", json={
        "company_id": comp_b_id,
        "review_text": "Another review?"
    }, headers=h_a)
    assert res.status_code == 400
    assert "already reviewed" in res.json()["detail"]
