import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_pilot_deal_flow(client: AsyncClient):
    # 1. Setup: Enterprise & Startup
    await client.post("/api/v1/auth/register", json={"email": "ent2@example.com", "password": "pass", "role": "ENTERPRISE"})
    token_e = (await client.post("/api/v1/auth/login", data={"username": "ent2@example.com", "password": "pass"})).json()["access_token"]
    h_e = {"Authorization": f"Bearer {token_e}"}
    
    await client.post("/api/v1/auth/register", json={"email": "start2@example.com", "password": "pass", "role": "STARTUP"})
    token_s = (await client.post("/api/v1/auth/login", data={"username": "start2@example.com", "password": "pass"})).json()["access_token"]
    h_s = {"Authorization": f"Bearer {token_s}"}
    
    # Create Companies
    c_ent = await client.post("/api/v1/companies/", json={
        "name": "Big Corp 2", "website_url": "big2.com", "company_type": "ENTERPRISE"
    }, headers=h_e)
    id_ent = c_ent.json()["id"]
    
    c_start = await client.post("/api/v1/companies/", json={
        "name": "Startup 2", "website_url": "start2.com", "company_type": "STARTUP"
    }, headers=h_s)
    id_start = c_start.json()["id"]
    
    # 2. Startup Proposes Pilot
    pilot_res = await client.post("/api/v1/pilots/", json={
        "title": "POC for Cloud Migration",
        "description": "3 month pilot.",
        "amount": 15000,
        "target_company_id": id_ent
    }, headers=h_s)
    assert pilot_res.status_code == 200, pilot_res.text
    pilot_id = pilot_res.json()["id"]
    
    # 3. Enterprise Views & Negotiates (Optional: Updates status)
    status_res = await client.put(f"/api/v1/pilots/{pilot_id}/status", json={"status": "NEGOTIATING"}, headers=h_e)
    assert status_res.status_code == 200
    
    # 4. Generate Contract (Either party)
    pdf_res = await client.post(f"/api/v1/pilots/{pilot_id}/generate-contract", headers=h_s)
    assert pdf_res.status_code == 200
    assert "url" in pdf_res.json()
    
    # 5. Enterprise Pays
    pay_res = await client.post(f"/api/v1/pilots/{pilot_id}/pay", headers=h_e)
    assert pay_res.status_code == 200
    
    # 6. Verify Status Active
    final_res = await client.get(f"/api/v1/pilots/{pilot_id}", headers=h_e)
    assert final_res.json()["status"] == "ACTIVE"
    assert final_res.json()["is_paid"] is True
