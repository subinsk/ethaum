import httpx
import json
import time

BASE_URL = "http://localhost:8000/api/v1"

def log(msg):
    print(f"[SEED-API] {msg}")

def register_and_login(email, password, role):
    # Register
    try:
        res = httpx.post(f"{BASE_URL}/auth/register", json={
            "email": email, "password": password, "role": role
        })
        if res.status_code == 400 and "already exists" in res.text:
            log(f"User {email} already exists")
        elif res.status_code != 200:
            log(f"Failed to register {email}: {res.text}")
            return None
    except Exception as e:
        log(f"Error registering {email}: {e}")
        return None

    # Login
    res = httpx.post(f"{BASE_URL}/auth/login", data={
        "username": email, "password": password
    })
    if res.status_code != 200:
        log(f"Failed to login {email}: {res.text}")
        return None
    return res.json()["access_token"]

def create_company(token, payload):
    headers = {"Authorization": f"Bearer {token}"}
    # Check if exists
    res = httpx.get(f"{BASE_URL}/companies/me", headers=headers)
    if res.status_code == 200:
        log(f"Company already exists for token user")
        return res.json()
    
    res = httpx.post(f"{BASE_URL}/companies/", headers=headers, json=payload)
    if res.status_code != 200:
        log(f"Failed to create company {payload['name']}: {res.text}")
        return None
    return res.json()

def create_launch(token, payload):
    headers = {"Authorization": f"Bearer {token}"}
    res = httpx.post(f"{BASE_URL}/launches/", headers=headers, json=payload)
    if res.status_code == 400 and "active launch" in res.text:
         log(f"Active launch already exists for company")
         # Fetch live launches to find it? No, just list my launches? Endpoints missing for list my launches.
         # Assume it's fine.
         return None
    if res.status_code != 200:
        log(f"Failed to create launch {payload['title']}: {res.text}")
        return None
    launch = res.json()
    # Publish it
    lid = launch['id']
    httpx.post(f"{BASE_URL}/launches/{lid}/publish", headers=headers)
    return launch

def upvote(token, launch_id):
    headers = {"Authorization": f"Bearer {token}"}
    httpx.post(f"{BASE_URL}/launches/{launch_id}/upvote", headers=headers)

def create_review(token, payload):
    headers = {"Authorization": f"Bearer {token}"}
    res = httpx.post(f"{BASE_URL}/reviews/", headers=headers, json=payload)
    if res.status_code != 200 and "already reviewed" not in res.text:
        log(f"Failed review: {res.text}")

def create_buyer_intent(token, payload):
    headers = {"Authorization": f"Bearer {token}"}
    res = httpx.post(f"{BASE_URL}/buyer-intents/", headers=headers, json=payload)
    if res.status_code != 200:
         # Maybe already exists? Idempotency check via API?
         # Assuming endpoint allows multiple or we ignore.
         log(f"Failed intent: {res.text}")
         return None
    return res.json()

def trigger_matchmaking(token, intent_id):
    headers = {"Authorization": f"Bearer {token}"}
    httpx.post(f"{BASE_URL}/matchmaking/run", headers=headers, params={"intent_id": intent_id})

def create_pilot(token, payload):
    headers = {"Authorization": f"Bearer {token}"}
    res = httpx.post(f"{BASE_URL}/pilots/", headers=headers, json=payload)
    if res.status_code != 200:
         log(f"Failed pilot: {res.text}")
         return None
    return res.json()

def apply_pilot(token, pilot_id, payload):
    headers = {"Authorization": f"Bearer {token}"}
    res = httpx.post(f"{BASE_URL}/pilots/{pilot_id}/apply", headers=headers, json=payload)

def main():
    log("Starting API Seed...")
    
    # 1. Users & Tokens
    t_flux = register_and_login("alex@fluxai.com", "pass", "STARTUP")
    t_data = register_and_login("sarah@dataflow.com", "pass", "STARTUP")
    t_tiny = register_and_login("jim@tinytools.com", "pass", "STARTUP")
    t_ent = register_and_login("kate@globalcorp.com", "pass", "ENTERPRISE")
    t_rev = register_and_login("reviewer@tech.com", "pass", "STARTUP")
    
    if not all([t_flux, t_data, t_tiny, t_ent, t_rev]):
        log("Failed to get tokens. Is server running?")
        return

    # 2. Companies
    c_flux = create_company(t_flux, {
        "name": "FluxAI", "website_url": "https://fluxai.com", "company_type": "STARTUP",
        "primary_category": "DevTools", "problem_statement": "Slow CI/CD", 
        "solution_description": "AI Predictive CI", "funding_stage": "SERIES_B",
        "arr_range": "5-10M", "company_size": "51-200"
    })
    c_data = create_company(t_data, {
        "name": "DataFlow", "website_url": "https://dataflow.io", "company_type": "STARTUP",
        "primary_category": "Data", "problem_statement": "Bad Data", 
        "solution_description": "Data Observability", "funding_stage": "SERIES_A",
        "arr_range": "1-5M"
    })
    c_tiny = create_company(t_tiny, {
        "name": "TinyTools", "website_url": "https://tiny.co", "company_type": "STARTUP",
        "primary_category": "Productivity", "problem_statement": "Too many meetings", 
        "solution_description": "Meeting Timer", "funding_stage": "SEED",
        "arr_range": "0-1M"
    })
    c_ent = create_company(t_ent, {
        "name": "Global Corp", "website_url": "https://global.com", "company_type": "ENTERPRISE",
        "primary_category": "Finance", "company_size": "1000+"
    })
    c_rev = create_company(t_rev, {
        "name": "Tech Reviewers", "website_url": "https://techrev.com", "company_type": "STARTUP",
        "primary_category": "Media"
    })

    # 3. Launches
    l_flux = create_launch(t_flux, {
        "title": "Flux 2.0", "tagline": "Predictive CI", "description": "AI for CI/CD"
    })
    l_data = create_launch(t_data, {
        "title": "DataFlow Observer", "tagline": "Stop Bad Data", "description": "Observability"
    })
    l_tiny = create_launch(t_tiny, {
        "title": "TinyTimer", "tagline": "Time Meetings", "description": "Simple timer"
    })
    
    # 4. Upvotes
    if l_flux:
        for t in [t_data, t_tiny, t_ent, t_rev]: upvote(t, l_flux['id'])
    if l_data:
        for t in [t_flux, t_rev]: upvote(t, l_data['id'])
        
    # 5. Reviews
    # Reviewer -> Flux
    create_review(t_rev, {
        "company_id": c_flux['id'], "review_text": "Saved us 20 hours a week. ROI confirmed.",
        "rating": 5
    })
    # Data -> Flux
    create_review(t_data, {
        "company_id": c_flux['id'], "review_text": "Good tool, easy integration.",
        "rating": 4
    })
    # Reviewer -> Data
    create_review(t_rev, { 
         "company_id": c_data['id'], "review_text": "A bit noisy but good.",
         "rating": 3
    })

    # 6. Intent & Match
    intent = create_buyer_intent(t_ent, {
        "problem_statement": "Optimize CI/CD", "desired_category": "DevTools",
        "urgency_level": "HIGH", "budget_range": "50K-100K"
    })
    if intent:
         trigger_matchmaking(t_ent, intent['id'])
         
    # 7. Pilots
    pilot = create_pilot(t_flux, {
        "title": "POC Program", "description": "4 weeks POC", "duration_weeks": 4
    })
    if pilot:
        apply_pilot(t_ent, pilot['id'], {"application_note": "Let's do this."})
        
    log("✅ API Seed Complete")

if __name__ == "__main__":
    main()
