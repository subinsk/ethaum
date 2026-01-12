import uuid
import enum
from datetime import datetime, date
from sqlalchemy import Column, String, Date, DateTime, Enum, ForeignKey, Text, Uuid, UniqueConstraint
from sqlalchemy.orm import relationship
from apps.backend.db.base import Base

class LaunchStatus(str, enum.Enum):
    DRAFT = "DRAFT"
    SCHEDULED = "SCHEDULED"
    LIVE = "LIVE"
    ENDED = "ENDED"

class FeedbackType(str, enum.Enum):
    GENERAL = "GENERAL"
    ENTERPRISE_FOCUS = "ENTERPRISE_FOCUS"

class Launch(Base):
    __tablename__ = "launches"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    company_id = Column(Uuid(as_uuid=True), ForeignKey("companies.id"), nullable=False)
    title = Column(String, nullable=False)
    tagline = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    tags = Column(String, default="[]") # Storing as JSON string for compatibility
    launch_date = Column(Date, nullable=True) # Optional in Draft, required for Schedule/Live
    status = Column(Enum(LaunchStatus), default=LaunchStatus.DRAFT, nullable=False)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationship
    company = relationship("Company", back_populates="launches")
    upvotes = relationship("LaunchUpvote", back_populates="launch")
    feedback = relationship("LaunchFeedback", back_populates="launch")

class LaunchUpvote(Base):
    __tablename__ = "launch_upvotes"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    launch_id = Column(Uuid(as_uuid=True), ForeignKey("launches.id"), nullable=False)
    user_id = Column(Uuid(as_uuid=True), ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    launch = relationship("Launch", back_populates="upvotes")
    user = relationship("User")

    __table_args__ = (UniqueConstraint('launch_id', 'user_id', name='uq_launch_user_vote'),)

class LaunchFeedback(Base):
    __tablename__ = "launch_feedback"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    launch_id = Column(Uuid(as_uuid=True), ForeignKey("launches.id"), nullable=False)
    user_id = Column(Uuid(as_uuid=True), ForeignKey("users.id"), nullable=False)
    feedback_text = Column(Text, nullable=False)
    feedback_type = Column(Enum(FeedbackType), default=FeedbackType.GENERAL)
    created_at = Column(DateTime, default=datetime.utcnow)

    launch = relationship("Launch", back_populates="feedback")
    user = relationship("User")
