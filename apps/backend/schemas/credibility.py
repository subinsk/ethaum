from datetime import datetime
from uuid import UUID
from typing import List
from pydantic import BaseModel

class CredibilitySignalBreakdown(BaseModel):
    launch_signal: int
    review_signal: int
    diversity_signal: int

class CredibilityScoreResponse(BaseModel):
    credibility_score: int
    breakdown: CredibilitySignalBreakdown
    explanations: List[str]
    last_updated: datetime

    class Config:
        from_attributes = True
        
    @staticmethod
    def from_orm_model(model):
        if not model:
            # Return zero state
            return CredibilityScoreResponse(
                credibility_score=0,
                breakdown=CredibilitySignalBreakdown(launch_signal=0, review_signal=0, diversity_signal=0),
                explanations=[],
                last_updated=datetime.utcnow()
            )
        return CredibilityScoreResponse(
            credibility_score=model.total_score,
            breakdown=CredibilitySignalBreakdown(
                launch_signal=model.launch_signal_score,
                review_signal=model.review_signal_score,
                diversity_signal=model.diversity_signal_score
            ),
            explanations=model.explanation or [],
            last_updated=model.last_computed_at
        )
