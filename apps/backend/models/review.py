import uuid
import enum
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Enum, ForeignKey, Text, Uuid, Boolean, Float, UniqueConstraint
from sqlalchemy.orm import relationship
from apps.backend.db.base import Base

class ReviewType(str, enum.Enum):
    TEXT = "TEXT"
    VIDEO = "VIDEO"
    CASE_STUDY = "CASE_STUDY"

class IntegrationComplexity(str, enum.Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"

class Review(Base):
    __tablename__ = "reviews"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    company_id = Column(Uuid(as_uuid=True), ForeignKey("companies.id"), nullable=False)
    reviewer_user_id = Column(Uuid(as_uuid=True), ForeignKey("users.id"), nullable=False)
    related_launch_id = Column(Uuid(as_uuid=True), ForeignKey("launches.id"), nullable=True)
    
    review_text = Column(Text, nullable=False)
    review_type = Column(Enum(ReviewType), default=ReviewType.TEXT, nullable=False)
    is_verified = Column(Boolean, default=False)
    
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    company = relationship("Company", backref="reviews")
    reviewer = relationship("User", foreign_keys=[reviewer_user_id])
    metadata_info = relationship("ReviewMetadata", back_populates="review", uselist=False, cascade="all, delete-orphan")

    __table_args__ = (UniqueConstraint('company_id', 'reviewer_user_id', name='uq_company_reviewer'),)

class ReviewMetadata(Base):
    __tablename__ = "review_metadata"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    review_id = Column(Uuid(as_uuid=True), ForeignKey("reviews.id"), nullable=False, unique=True)
    
    roi_signal = Column(Boolean, default=False)
    time_to_value_signal = Column(Boolean, default=False)
    integration_complexity = Column(Enum(IntegrationComplexity), nullable=True)
    sentiment_score = Column(Float, nullable=True) # -1.0 to 1.0
    ai_summary = Column(Text, nullable=True)

    review = relationship("Review", back_populates="metadata_info")
