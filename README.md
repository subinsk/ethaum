# EthAum.AI - The Credibility Engine for Enterprise-Ready Startups

**Hackathon Submission 2026**

## 🚀 The Problem
In 2025, the SaaS market is saturated.
- **Enterprises** are drowning in sales spam and can't distinguish "AI wrappers" from genuine innovation.
- **Startups** with great tech die because they lack the "social proof" to close enterprise deals.
- **Existing platforms** like G2 are pay-to-play, and Product Hunt is B2C focused.

## 💡 The Solution: EthAum.AI
EthAum.AI is an algorithmic credibility engine. We turn scattered signals (GitHub activity, Launch traction, Verified Reviews) into a trusted **Credibility Score** and actionable **Market Insights**.

Stop selling. Start proving.

## 🛠️ How It Works
1.  **Launch**: Startups launch products to gather initial traction.
2.  **Validate**: AI analyzes reviews for "Enterprise Signals" (ROI, Time-to-Value).
3.  **Classify**: Algo places startups in "Emerging Quadrants" (like a real-time Gartner).
4.  **Match**: Enterprises post "Buyer Intents" and get matched to high-trust startups.

## 🎥 Demo Walkthrough (Judge Flow)

### 1. Landing Page
Clean value prop. No fluff.

### 2. Live Launches
See what's trending. Note the specific focus on B2B relevance.

### 3. Company Profile (The Core)
Visit **FluxAI** (Leader) or **DataFlow** (Momentum).
- **Credibility Score**: Computed from traction + reviews.
- **Badges**: "Top Emerging" & "Enterprise Ready" (earned via Pilots).
- **AI Review summaries**: Extracts ROI and Implementation Speed.

### 4. Interactive Insights
Navigate to **Insights -> DevTools**. See the dynamic **Emerging Quadrant** chart plotting Traction vs. Maturity.

### 5. Enterprise Matchmaking (Backend)
Enterprises define a problem ("Slow CI/CD"). Our engine matches them with **FluxAI** based on semantic similarity and credibility filters.

---

## 🏗️ Technical Stack
Built for scale and determinism.

-   **Backend**: Python (FastAPI), SQLAlchemy (Async), Pydantic V2
-   **Frontend**: Next.js 15 (App Router), Tailwind CSS, Recharts
-   **Database**: PostgreSQL (with Alembic migrations)
-   **AI Services**: 
    -   **Embeddings**: For semantic matchmaking.
    -   **NLP**: For extracting sentiment and ROI signals from reviews.
    -   (Mocked for hackathon determinism/speed).

## 🏆 Why This Wins
-   **Not just a wrapper**: Complex backend logic for scoring and quadrant math.
-   **Business Value**: Solves a real multi-billion dollar friction point (Enterprise Procurement).
-   **Complete Loop**: From Discovery -> Credibility -> Deal/Pilot.

---

### Running Locally
1.  **Install**: `pip install -r apps/backend/requirements.txt && npm install --prefix apps/frontend`
2.  **DB**: `docker-compose up -d`
3.  **Seed**: `python scripts/seed_db.py`
4.  **Run**: `uvicorn apps.backend.main:app --reload` & `npm run dev --prefix apps/frontend`
