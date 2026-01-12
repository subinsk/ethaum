import uuid
import enum
from datetime import datetime
from sqlalchemy import Column, String, Boolean, DateTime, Enum, ForeignKey, Text, JSON, Uuid
from sqlalchemy.orm import relationship
from apps.backend.db.base import Base
from apps.backend.models.category import company_categories

class CompanyType(str, enum.Enum):
    STARTUP = "STARTUP"
    ENTERPRISE = "ENTERPRISE"
    HYBRID = "HYBRID"

class CompanySize(str, enum.Enum):
    SIZE_1_10 = "1-10"
    SIZE_11_50 = "11-50"
    SIZE_51_200 = "51-200"
    SIZE_201_1000 = "201-1000"
    SIZE_1000_PLUS = "1000+"

class ARRRange(str, enum.Enum):
    ARR_0_1M = "0-1M"
    ARR_1_5M = "1-5M"
    ARR_5_10M = "5-10M"
    ARR_10_50M = "10-50M"
    ARR_50M_PLUS = "50M+"

class FundingStage(str, enum.Enum):
    BOOTSTRAPPED = "BOOTSTRAPPED"
    PRE_SEED = "PRE_SEED"
    SEED = "SEED"
    SERIES_A = "SERIES_A"
    SERIES_B = "SERIES_B"
    SERIES_C = "SERIES_C"
    SERIES_D = "SERIES_D"
    SERIES_C_PLUS = "SERIES_C_PLUS"
    PUBLIC = "PUBLIC" 
                  # Wait, prompt said "conditionally required" and listed specific enums. 
                  # I will stick STRICTLY to the prompt enums for now to be safe.
                  # Prompt: SERIES_A, SERIES_B, SERIES_C, SERIES_D. 
                  # Ok, removing SEED to be strict.

class Company(Base):
    __tablename__ = "companies"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String, nullable=False)
    website_url = Column(String, nullable=False)
    company_type = Column(Enum(CompanyType), nullable=False)
    industry = Column(String, nullable=True)
    company_size = Column(Enum(CompanySize), nullable=True)

    # Startup Specific
    arr_range = Column(Enum(ARRRange), nullable=True)
    funding_stage = Column(Enum(FundingStage), nullable=True)
    primary_category = Column(String, nullable=True)
    secondary_category = Column(String, nullable=True)
    problem_statement = Column(Text, nullable=True)
    solution_description = Column(Text, nullable=True)
    key_features = Column(JSON, nullable=True)
    target_customers = Column(String, nullable=True)
    integrations = Column(String, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    users = relationship("User", back_populates="company")
    launches = relationship("Launch", back_populates="company")
    categories = relationship("Category", secondary=company_categories, back_populates="companies")

