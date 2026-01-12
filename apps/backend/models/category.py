import uuid
from datetime import datetime
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, Text, Table, Uuid
from sqlalchemy.orm import relationship
from apps.backend.db.base import Base

# Association table for many-to-many relationship between companies and categories
company_categories = Table(
    'company_categories',
    Base.metadata,
    Column('company_id', Uuid(as_uuid=True), ForeignKey('companies.id', ondelete='CASCADE'), primary_key=True),
    Column('category_id', Uuid(as_uuid=True), ForeignKey('categories.id', ondelete='CASCADE'), primary_key=True),
    Column('created_at', DateTime, default=datetime.utcnow)
)

class Category(Base):
    __tablename__ = "categories"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String, nullable=False)
    slug = Column(String, nullable=False, unique=True, index=True)
    description = Column(Text, nullable=True)
    icon = Column(String, nullable=True)  # Icon name (e.g., "Cpu", "Shield", "Database")
    
    # Hierarchical structure
    parent_id = Column(Uuid(as_uuid=True), ForeignKey('categories.id', ondelete='CASCADE'), nullable=True)
    level = Column(Integer, nullable=False, default=0)  # 0=category, 1=subcategory, 2=sub-subcategory
    display_order = Column(Integer, nullable=False, default=0)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    parent = relationship("Category", remote_side=[id], back_populates="children")
    children = relationship("Category", back_populates="parent", cascade="all, delete-orphan")
    companies = relationship("Company", secondary=company_categories, back_populates="categories")

    def __repr__(self):
        return f"<Category(name='{self.name}', slug='{self.slug}', level={self.level})>"
