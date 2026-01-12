from fastapi import APIRouter
from apps.backend.api.v1.endpoints import auth, users, companies, ai, launches, reviews, credibility, market_insights, buyer_intents, matchmaking, pilots, public_badges, public_companies, categories

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(companies.router, prefix="/companies", tags=["companies"])
api_router.include_router(launches.router, prefix="/launches", tags=["launches"])
api_router.include_router(reviews.router, prefix="/reviews", tags=["reviews"])
api_router.include_router(credibility.router, prefix="/credibility", tags=["credibility"])
api_router.include_router(market_insights.router, prefix="/insights", tags=["insights"])
api_router.include_router(buyer_intents.router, prefix="/buyer-intents", tags=["buyer_intents"])
api_router.include_router(matchmaking.router, prefix="/matchmaking", tags=["matchmaking"])
api_router.include_router(pilots.router, prefix="/pilots", tags=["pilots"])
api_router.include_router(public_badges.router, prefix="/public", tags=["public_badges"])
api_router.include_router(public_companies.router, prefix="/public/companies", tags=["public_companies"])
api_router.include_router(ai.router, prefix="/ai", tags=["ai"])
api_router.include_router(categories.router, prefix="/categories", tags=["categories"])
