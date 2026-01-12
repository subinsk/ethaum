import asyncio
import os
import sys
import random
from uuid import uuid4
import json

# Add project root to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import logging
logging.basicConfig(level=logging.WARNING)
logging.getLogger("sqlalchemy").setLevel(logging.WARNING)

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from apps.backend.db.session import AsyncSessionLocal
from apps.backend.core.security import get_password_hash
from apps.backend.models.user import User, UserRole
from apps.backend.models.company import Company, CompanyType, FundingStage, CompanySize, ARRRange
from apps.backend.models.launch import Launch, LaunchStatus, LaunchUpvote, LaunchFeedback
from apps.backend.models.review import Review, ReviewMetadata
from apps.backend.models.market_insight import MarketInsight
from apps.backend.models.badge import CredibilityBadge, BadgeType
from apps.backend.models.credibility import CredibilityScore
from apps.backend.models.user import User, UserRole, UserProfile
from apps.backend.models.buyer_intent import BuyerIntent
from apps.backend.models.pilot import Pilot
from apps.backend.models.category import Category
from datetime import datetime, timedelta

def get_random_date(start_date=datetime(2023, 1, 1), end_date=datetime.now()):
    time_between = end_date - start_date
    days_between = time_between.days
    random_number_of_days = random.randrange(days_between)
    return start_date + timedelta(days=random_number_of_days)

# Mock Data Lists
TITLES = ["Streamline", "Automate", "Nexus", "Synthetix", "Pulse", "Vertex", "Quantum", "Hyper", "Cyber", "Logic", "Orbital", "Vortex", "Aether", "Zenith", "Apex"]
SUFFIXES = ["AI", "Flow", "Ops", "Hub", "Lab", "Works", "Systems", "Dynamics", "Intelligence", "Mind", "Cloud", "Stack", "Engine", "Core", "Base"]
PRODUCT_SUFFIXES = ["Pro", "Enterprise", "Lite", "X", "One", "Studio", "Connect", "Guard", "Analytics", "Pilot"]
CATEGORIES = ["DevTools", "Data", "Cybersecurity", "Productivity", "Marketing", "Sales", "Finance", "HR", "Healthcare", "EdTech"]
PROBLEMS = [
    "Inefficient processes slowing down teams.",
    "Data silos preventing actionable insights.",
    "Security vulnerabilities in legacy code.",
    "Customer churn due to poor support.",
    "High infrastructure costs.",
    "Lack of visibility into production systems.",
    "Slow onboarding for new employees.",
    "Complex compliance requirements.",
]
SOLUTIONS = [
    "AI-powered automation platform.",
    "Unified data mesh for real-time analytics.",
    "Zero-trust security framework.",
    "Predictive customer retention engine.",
    "Serverless cost optimization tool.",
    "Automated compliance reporting system.",
    "Intelligent employee onboarding portal.",
    "Real-time observability dashboard.",
]
from seed_data import POSITIVE_REVIEWS as REVIEWS_POSITIVE, MIXED_REVIEWS as REVIEWS_MIXED, CRITICAL_REVIEWS as REVIEWS_CRITICAL

async def seed_categories(db):
    """Seed comprehensive 3-level category hierarchy"""
    print("🌱 Seeding Categories...")
    
    # Define category structure: {name: {slug, icon, subcategories: {name: {slug, icon, sub-subcategories}}}}
    category_structure = {
        "AI & Machine Learning": {
            "slug": "ai-ml",
            "icon": "Brain",
            "description": "Artificial Intelligence and Machine Learning solutions",
            "subcategories": {
                "Natural Language Processing": {
                    "slug": "nlp",
                    "icon": "MessageSquare",
                    "sub_subcategories": ["Chatbots", "Sentiment Analysis", "Translation", "Text Generation"]
                },
                "Computer Vision": {
                    "slug": "computer-vision",
                    "icon": "Eye",
                    "sub_subcategories": ["Image Recognition", "Video Analysis", "OCR", "Face Detection"]
                },
                "Predictive Analytics": {
                    "slug": "predictive-analytics",
                    "icon": "TrendingUp",
                    "sub_subcategories": ["Forecasting", "Anomaly Detection", "Risk Assessment", "Demand Planning"]
                },
                "ML Operations": {
                    "slug": "mlops",
                    "icon": "Cog",
                    "sub_subcategories": ["Model Training", "Model Deployment", "Model Monitoring", "Feature Stores"]
                }
            }
        },
        "Developer Tools": {
            "slug": "devtools",
            "icon": "Code",
            "description": "Tools for software development and engineering",
            "subcategories": {
                "Code Quality": {
                    "slug": "code-quality",
                    "icon": "CheckCircle",
                    "sub_subcategories": ["Linting", "Code Review", "Testing", "Static Analysis"]
                },
                "CI/CD": {
                    "slug": "cicd",
                    "icon": "GitBranch",
                    "sub_subcategories": ["Build Automation", "Deployment", "Release Management", "Pipeline Tools"]
                },
                "API Development": {
                    "slug": "api-development",
                    "icon": "Webhook",
                    "sub_subcategories": ["API Design", "API Testing", "API Documentation", "API Gateways"]
                },
                "Low-Code/No-Code": {
                    "slug": "low-code",
                    "icon": "Layers",
                    "sub_subcategories": ["App Builders", "Workflow Automation", "Form Builders", "Database Tools"]
                }
            }
        },
        "Cybersecurity": {
            "slug": "cybersecurity",
            "icon": "Shield",
            "description": "Security and compliance solutions",
            "subcategories": {
                "Application Security": {
                    "slug": "appsec",
                    "icon": "Lock",
                    "sub_subcategories": ["SAST", "DAST", "Dependency Scanning", "Container Security"]
                },
                "Identity & Access": {
                    "slug": "identity-access",
                    "icon": "Key",
                    "sub_subcategories": ["SSO", "MFA", "IAM", "Privileged Access"]
                },
                "Threat Detection": {
                    "slug": "threat-detection",
                    "icon": "AlertTriangle",
                    "sub_subcategories": ["SIEM", "EDR", "Network Security", "Threat Intelligence"]
                },
                "Compliance": {
                    "slug": "compliance",
                    "icon": "FileCheck",
                    "sub_subcategories": ["GRC", "Audit Management", "Policy Management", "Risk Management"]
                }
            }
        },
        "Data & Analytics": {
            "slug": "data-analytics",
            "icon": "Database",
            "description": "Data management and analytics platforms",
            "subcategories": {
                "Data Warehousing": {
                    "slug": "data-warehousing",
                    "icon": "Server",
                    "sub_subcategories": ["Cloud Data Warehouses", "Data Lakes", "ETL Tools", "Data Integration"]
                },
                "Business Intelligence": {
                    "slug": "business-intelligence",
                    "icon": "BarChart",
                    "sub_subcategories": ["Dashboards", "Reporting", "Data Visualization", "Self-Service BI"]
                },
                "Data Governance": {
                    "slug": "data-governance",
                    "icon": "Shield",
                    "sub_subcategories": ["Data Catalogs", "Data Quality", "Master Data Management", "Metadata Management"]
                },
                "Real-time Analytics": {
                    "slug": "realtime-analytics",
                    "icon": "Zap",
                    "sub_subcategories": ["Stream Processing", "Event Analytics", "Time Series", "Operational Analytics"]
                }
            }
        },
        "Productivity": {
            "slug": "productivity",
            "icon": "Briefcase",
            "description": "Tools to enhance workplace productivity",
            "subcategories": {
                "Project Management": {
                    "slug": "project-management",
                    "icon": "Trello",
                    "sub_subcategories": ["Task Management", "Agile Tools", "Resource Planning", "Portfolio Management"]
                },
                "Collaboration": {
                    "slug": "collaboration",
                    "icon": "Users",
                    "sub_subcategories": ["Team Chat", "Video Conferencing", "Document Collaboration", "Whiteboarding"]
                },
                "Knowledge Management": {
                    "slug": "knowledge-management",
                    "icon": "BookOpen",
                    "sub_subcategories": ["Wikis", "Documentation", "Note-taking", "Knowledge Bases"]
                },
                "Time Management": {
                    "slug": "time-management",
                    "icon": "Clock",
                    "sub_subcategories": ["Time Tracking", "Scheduling", "Calendar Tools", "Focus Tools"]
                }
            }
        },
        "Sales & Marketing": {
            "slug": "sales-marketing",
            "icon": "TrendingUp",
            "description": "Sales and marketing automation tools",
            "subcategories": {
                "CRM": {
                    "slug": "crm",
                    "icon": "Users",
                    "sub_subcategories": ["Sales CRM", "Customer Service", "Contact Management", "Pipeline Management"]
                },
                "Marketing Automation": {
                    "slug": "marketing-automation",
                    "icon": "Mail",
                    "sub_subcategories": ["Email Marketing", "Lead Nurturing", "Campaign Management", "Marketing Analytics"]
                },
                "Sales Enablement": {
                    "slug": "sales-enablement",
                    "icon": "Presentation",
                    "sub_subcategories": ["Sales Content", "Sales Training", "Proposal Software", "CPQ"]
                },
                "Customer Analytics": {
                    "slug": "customer-analytics",
                    "icon": "PieChart",
                    "sub_subcategories": ["Customer Insights", "Churn Prediction", "Segmentation", "Attribution"]
                }
            }
        },
        "Infrastructure & Cloud": {
            "slug": "infrastructure-cloud",
            "icon": "Cloud",
            "description": "Cloud infrastructure and DevOps tools",
            "subcategories": {
                "Cloud Platforms": {
                    "slug": "cloud-platforms",
                    "icon": "CloudLightning",
                    "sub_subcategories": ["IaaS", "PaaS", "Serverless", "Container Platforms"]
                },
                "Observability": {
                    "slug": "observability",
                    "icon": "Activity",
                    "sub_subcategories": ["Monitoring", "Logging", "Tracing", "APM"]
                },
                "Infrastructure as Code": {
                    "slug": "iac",
                    "icon": "FileCode",
                    "sub_subcategories": ["Provisioning", "Configuration Management", "Policy as Code", "GitOps"]
                },
                "Cost Optimization": {
                    "slug": "cost-optimization",
                    "icon": "DollarSign",
                    "sub_subcategories": ["Cloud Cost Management", "FinOps", "Resource Optimization", "Billing Analytics"]
                }
            }
        },
        "Customer Experience": {
            "slug": "customer-experience",
            "icon": "Heart",
            "description": "Tools for improving customer experience",
            "subcategories": {
                "Customer Support": {
                    "slug": "customer-support",
                    "icon": "Headphones",
                    "sub_subcategories": ["Help Desk", "Live Chat", "Ticketing", "Self-Service Portals"]
                },
                "Customer Feedback": {
                    "slug": "customer-feedback",
                    "icon": "MessageCircle",
                    "sub_subcategories": ["Surveys", "NPS Tools", "Feedback Management", "Voice of Customer"]
                },
                "Product Analytics": {
                    "slug": "product-analytics",
                    "icon": "BarChart2",
                    "sub_subcategories": ["User Analytics", "Feature Adoption", "Funnel Analysis", "Session Replay"]
                },
                "Personalization": {
                    "slug": "personalization",
                    "icon": "Target",
                    "sub_subcategories": ["Recommendation Engines", "A/B Testing", "Content Personalization", "Dynamic Pricing"]
                }
            }
        }
    }
    
    all_categories = []
    category_map = {}  # For quick lookup by slug
    
    display_order = 0
    for cat_name, cat_data in category_structure.items():
        # Check if category exists
        stmt = select(Category).where(Category.slug == cat_data["slug"])
        result = await db.execute(stmt)
        category = result.scalar_one_or_none()
        
        if not category:
            category = Category(
                name=cat_name,
                slug=cat_data["slug"],
                description=cat_data.get("description"),
                icon=cat_data.get("icon"),
                level=0,
                display_order=display_order
            )
            db.add(category)
            await db.flush()  # Flush instead of commit to get ID
            print(f"  ✅ Created category: {cat_name}")
        
        all_categories.append(category)
        category_map[cat_data["slug"]] = category
        display_order += 1
        
        # Create subcategories
        sub_order = 0
        for sub_name, sub_data in cat_data["subcategories"].items():
            stmt = select(Category).where(Category.slug == sub_data["slug"])
            result = await db.execute(stmt)
            subcategory = result.scalar_one_or_none()
            
            if not subcategory:
                subcategory = Category(
                    name=sub_name,
                    slug=sub_data["slug"],
                    icon=sub_data.get("icon"),
                    parent_id=category.id,
                    level=1,
                    display_order=sub_order
                )
                db.add(subcategory)
                await db.flush()  # Flush instead of commit
                print(f"    ✅ Created subcategory: {sub_name}")
            
            category_map[sub_data["slug"]] = subcategory
            sub_order += 1
            
            # Create sub-subcategories
            subsub_order = 0
            for subsub_name in sub_data.get("sub_subcategories", []):
                subsub_slug = subsub_name.lower().replace(" ", "-").replace("/", "-")
                stmt = select(Category).where(Category.slug == subsub_slug)
                result = await db.execute(stmt)
                subsubcategory = result.scalar_one_or_none()
                
                if not subsubcategory:
                    subsubcategory = Category(
                        name=subsub_name,
                        slug=subsub_slug,
                        parent_id=subcategory.id,
                        level=2,
                        display_order=subsub_order
                    )
                    db.add(subsubcategory)
                    await db.flush()  # Flush instead of commit
                
                category_map[subsub_slug] = subsubcategory
                subsub_order += 1
    
    # Commit all categories at once
    await db.commit()
    print(f"✅ Created {len(all_categories)} top-level categories")
    return category_map


async def seed():
    async with AsyncSessionLocal() as db:
        db.expire_on_commit = False
        # Seed categories first
        category_map = await seed_categories(db)
        
        print("🌱 Seeding Users (200+)...")
        pwd = get_password_hash("pass")
        
        # Hardcoded Key Users
        key_users = [
            ("alex@fluxai.com", UserRole.STARTUP),
            ("sarah@dataflow.com", UserRole.STARTUP),
            ("jim@tinytools.com", UserRole.STARTUP),
            ("kate@globalcorp.com", UserRole.ENTERPRISE),
            ("reviewer@tech.com", UserRole.STARTUP),
        ]
        
        all_users = []

        # Create Key Users
        for email, role in key_users:
            stmt = select(User).where(User.email == email)
            existing = (await db.execute(stmt)).scalars().first()
            if not existing:
                u = User(email=email, hashed_password=pwd, role=role, is_active=True)
                db.add(u)
                all_users.append(u)
            else:
                all_users.append(existing)
        
        # Create Random Users
        # Optimization: Bulk insert using pure SQL might be faster but for 200, ORM loop is fine.
        existing_emails = set()
        result = await db.execute(select(User.email))
        for r in result.scalars().all():
             existing_emails.add(r)
             
        for i in range(200):
            email = f"user{i}@example.com"
            if email in existing_emails:
                # If we assume they exist, we should fetch them if we need them in `all_users` list for foreign keys.
                # Ideally, just re-fetch all users after creation.
                continue
            
            print(f"DEBUG: Adding User {email}")
            u = User(email=email, hashed_password=pwd, role=UserRole.STARTUP, is_active=True)
            db.add(u)
        
        print("DEBUG: Committing Users...")
        try:
            await db.commit()
            print("DEBUG: Users Committed.")
        except Exception as e:
            print(f"WARN: User commit failed (maybe duplicates): {e}")
            await db.rollback()
        
        # Reload all users to have a full list for random sampling
        print("🔄 Loading all users...")
        res = await db.execute(select(User))
        all_users = res.scalars().all()
        print(f"✅ Loaded {len(all_users)} users.")

        print("🌱 Seeding Companies & Mulitple Launches...")
        
        companies = []
        launches = []
        
        # Generate Random Companies
        for _ in range(30):
            t = random.choice(TITLES)
            s = random.choice(SUFFIXES)
            name = f"{t}{s} {random.randint(1, 999)}"
            
            # Check existing
            res = await db.execute(select(Company).where(Company.name == name).options(selectinload(Company.categories)))
            company = res.scalars().first()
            
            if not company:
                print(f"DEBUG: Creating Company {name}")
                company = Company(
                    id=uuid4(),
                    name=name,
                    website_url=f"https://{name.lower().replace(' ', '')}.com",
                    company_type=CompanyType.STARTUP,
                    primary_category=random.choice(CATEGORIES),
                    problem_statement=random.choice(PROBLEMS),
                    solution_description=random.choice(SOLUTIONS),
                    funding_stage=random.choice([FundingStage.SERIES_A, FundingStage.SERIES_B, FundingStage.SERIES_C]),
                    arr_range=random.choice(list(ARRRange)),
                    company_size=random.choice(list(CompanySize)),
                )
                db.add(company)
                # await db.flush()  <-- Removed to avoid persistent state issues
                
                # Associate with 1-3 random categories
                if category_map:
                    # Get level-2 categories (most specific)
                    level_2_cats = [cat for cat in category_map.values() if cat.level == 2]
                    if level_2_cats:
                        num_cats = random.randint(1, 3)
                        selected_cats = random.sample(level_2_cats, min(num_cats, len(level_2_cats)))
                        for cat in selected_cats:
                            # For new companies, just append. For existing, we skip or try carefully.
                            # The check 'if cat not in company.categories' triggered lazy load errors.
                            company.categories.append(cat)
            else:
                 # Existing company - update categories if needed (skipping to avoid lazy load issues)
                 pass
            
            companies.append(company)

            # Create 1-3 Launches per company
            num_products = random.randint(1, 4)
            for i in range(num_products):
                prod_suffix = random.choice(PRODUCT_SUFFIXES)
                if i == 0:
                    prod_title = f"{company.name} {prod_suffix}"
                else:
                    prod_title = f"{company.name} {prod_suffix} {i+1}.0"
                
                # Check launch
                l_res = await db.execute(select(Launch).where(Launch.company_id == company.id, Launch.title == prod_title))
                launch = l_res.scalars().first()
                
                tags_pool = ["AI", "Cloud", "Security", "Ops", "Data", "Low-code", "SaaS", "B2B"]
                selected_tags = random.sample(tags_pool, k=random.randint(1, 3))
                tags_json = json.dumps(selected_tags)

                if not launch:
                    status = LaunchStatus.LIVE
                    # 10% chance of being draft/scheduled
                    if random.random() < 0.1:
                        status = random.choice([LaunchStatus.DRAFT, LaunchStatus.SCHEDULED])
                    
                    launch = Launch(
                        id=uuid4(),
                        company_id=company.id,
                        title=prod_title,
                        tagline=f"The {random.choice(['ultimate', 'smartest', 'fastest'])} {company.primary_category} tool.",
                        tags=tags_json,
                        description=f"{company.solution_description} Now with {random.choice(selected_tags)} support.",
                        status=status,
                        launch_date=get_random_date().date() if status == LaunchStatus.LIVE else None,
                        created_at=get_random_date()
                    )
                    db.add(launch)
                    # await db.flush()
                else:
                    # Update tags for existing launch
                    launch.tags = tags_json
                    db.add(launch)
                    
                launches.append(launch)
        
        # Commit all companies and launches
        await db.commit()
        print(f"✅ Created {len(companies)} companies and {len(launches)} launches")

        print("🌱 Seeding Upvotes & Reviews (Distributed)...")
        
        # Track added reviews to avoid unique constraint violations within the same transaction
        # (Since we aren't flushing, DB queries won't see newly added reviews)
        added_reviews = set() 

        for launch in launches:
            if launch.status != LaunchStatus.LIVE:
                continue
                
            # Random Upvotes (Higher variance: 5 to 150)
            # Make "Popular" launches stand out
            is_popular = random.random() < 0.2
            if is_popular:
                 num_upvotes = random.randint(80, 180)
            else:
                 num_upvotes = random.randint(5, 40)
                 
            voters = random.sample(all_users, k=min(len(all_users), num_upvotes))
            
            # Bulk add upvotes? ORM loop is safer for constraints
            # We can check existing count to allow re-running script without trying to add duplicates one by one
            existing_votes = await db.execute(select(LaunchUpvote.user_id).where(LaunchUpvote.launch_id == launch.id))
            existing_voter_ids = set(existing_votes.scalars().all())
            
            for voter in voters:
                if voter.id not in existing_voter_ids:
                    db.add(LaunchUpvote(launch_id=launch.id, user_id=voter.id))
            
            # Random Reviews (0 to 15)
            # More reviews for popular ones
            num_reviews = random.randint(5, 15) if is_popular else random.randint(0, 4)
            reviewers = random.sample(all_users, k=min(len(all_users), num_reviews))
            
            existing_reviews = await db.execute(select(Review.reviewer_user_id).where(Review.company_id == launch.company_id))
            existing_reviewer_ids = set(existing_reviews.scalars().all())

            for reviewer in reviewers:
                # Check DB
                if reviewer.id in existing_reviewer_ids:
                    continue
                
                # Check in-memory for this batch
                if (launch.company_id, reviewer.id) in added_reviews:
                    continue

                # Determine sentiment
                val = random.random()
                if val < 0.7:
                    text = random.choice(REVIEWS_POSITIVE)
                    score = random.uniform(0.7, 1.0)
                elif val < 0.9:
                    text = random.choice(REVIEWS_MIXED)
                    score = random.uniform(0.4, 0.7)
                else:
                    text = random.choice(REVIEWS_CRITICAL)
                    score = random.uniform(0.1, 0.4)
                
                # Vary text slightly
                text = f"{text} {random.choice(['Really.', 'Truly.', 'Honestly.', ''])}"
                
                review = Review(id=uuid4(), company_id=launch.company_id, reviewer_user_id=reviewer.id, review_text=text)
                db.add(review)
                added_reviews.add((launch.company_id, reviewer.id))
                
                # Metadata
                meta = ReviewMetadata(
                    review_id=review.id,
                    sentiment_score=score,
                    roi_signal=random.choice([True, False]) if score > 0.6 else False,
                    time_to_value_signal=random.choice([True, False]),
                    ai_summary="Seed Data"
                )
                db.add(meta)
        
        await db.commit()
        
        print("🌱 Finalizing Scores...")
        for company in companies:
             stmt = select(CredibilityScore).where(CredibilityScore.company_id == company.id)
             if not (await db.execute(stmt)).scalars().first():
                 db.add(CredibilityScore(
                     company_id=company.id, 
                     total_score=random.randint(40, 95),
                     launch_signal_score=random.randint(10, 100),
                     review_signal_score=random.randint(10, 100),
                     diversity_signal_score=random.randint(10, 100),
                     explanation=["Automated Score"],
                     last_computed_at=datetime.utcnow()
                 ))
        await db.commit()
        
        print("✅ Mega Seed Complete!")

import traceback

if __name__ == "__main__":
    try:
        asyncio.run(seed())
    except Exception as e:
        with open("seed_error.txt", "w") as f:
            f.write(f"CRITICAL ERROR: {e}\n")
            try:
                f.write(f"ORIG: {e.orig}\n")
            except:
                pass
            traceback.print_exc(file=f)
