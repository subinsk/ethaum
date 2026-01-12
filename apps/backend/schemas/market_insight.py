from datetime import datetime
from typing import List, Optional, Dict
from uuid import UUID
from pydantic import BaseModel
from apps.backend.models.market_insight import QuadrantType

class MarketInsightResponse(BaseModel):
    category: str
    traction_score: int
    maturity_score: int
    quadrant: QuadrantType
    explanation: List[str]
    computed_at: datetime
    company_id: UUID

    class Config:
        from_attributes = True

class TrendingProduct(BaseModel):
    id: UUID
    name: str
    description: str
    upvotes: int
    # growth: int # Simplified for now

class MomentumPoint(BaseModel):
    date: str
    count: int

class HiddenGem(BaseModel):
    id: UUID
    name: str
    description: str
    rating: float
    reviews: int

class SentimentPoint(BaseModel):
    topic: str
    sentiment: float
    intensity: float

class PersonaPoint(BaseModel):
    role: str
    count: int
    percentage: float

class FeatureGap(BaseModel):
    feature_name: str
    coverage_percentage: float
    top_products_with_feature: List[str]

class TechStackPoint(BaseModel):
    tech: str
    count: int

class ProductSimple(BaseModel):
    id: UUID
    name: str

class MarketSplit(BaseModel):
    startup_winners: List[ProductSimple]
    enterprise_winners: List[ProductSimple]

class MarketPulseResponse(BaseModel):
    category: str
    total_products: int
    total_reviews: int
    average_sentiment: float
    sentiment_breakdown: Dict[str, float] # percentage
    trending_products: List[TrendingProduct]
    
    # Advanced Insights
    momentum: List[MomentumPoint] = []
    hidden_gems: List[HiddenGem] = []
    sentiment_heatmap: List[SentimentPoint] = []
    personas: List[PersonaPoint] = []
    feature_gap: List[FeatureGap] = []
    tech_stack: List[TechStackPoint] = []
    market_split: Optional[MarketSplit] = None
