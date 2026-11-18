import json
import os
from sqlalchemy.orm import Session
from app.database.session import engine, Base, SessionLocal
from app.core.security import get_password_hash
from app.models import (
    User, UserRole, Workspace, GalleryCategory, PublicSource
)

def init_db():
    # Create all tables
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        # 1. Create Default Admin
        admin_email = os.getenv("ADMIN_EMAIL", "admin@dataforge.ai")
        admin_password = os.getenv("ADMIN_PASSWORD")
        admin = db.query(User).filter(User.email == admin_email).first()
        if not admin and admin_password:
            admin = User(
                name="DATAFORGE System Admin",
                email=admin_email,
                password_hash=get_password_hash(admin_password),
                role=UserRole.ADMIN
            )
            db.add(admin)
            db.flush()

            admin_ws = Workspace(
                user_id=admin.id,
                name="Admin Central Operations",
                description="Workspace for platform administration, public datasets, and moderation."
            )
            db.add(admin_ws)
            print(f"Configured admin created: {admin_email}")

        # 2. Create Default Demo Analyst User
        demo_email = os.getenv("DEMO_ANALYST_EMAIL", "analyst@dataforge.ai")
        demo_password = os.getenv("DEMO_ANALYST_PASSWORD")
        demo_user = db.query(User).filter(User.email == demo_email).first()
        if not demo_user and demo_password:
            demo_user = User(
                name="Arya Data Analyst",
                email=demo_email,
                password_hash=get_password_hash(demo_password),
                role=UserRole.USER
            )
            db.add(demo_user)
            db.flush()

            analyst_ws = Workspace(
                user_id=demo_user.id,
                name="Arya's Intelligence Workspace",
                description="Primary workspace for sales, revenue forecasting, and inventory analytics."
            )
            db.add(analyst_ws)
            print(f"Configured demo analyst created: {demo_email}")

        # 3. Seed Gallery Categories
        categories = [
            ("Sales & Revenue", "Dashboards tracking retail, e-commerce, B2B sales pipelines and churn."),
            ("Finance & Budgeting", "Cashflow, P&L, expense tracking, and financial performance dashboards."),
            ("Operations & Supply Chain", "Inventory optimization, logistics transit, and warehouse telemetry."),
            ("Education & Academia", "Student performance, graduation rates, and academic curriculum analytics."),
            ("Public Health & Demographics", "Aggregated healthcare metrics, regional population, and census trends."),
            ("Commodities & Agriculture", "Market pricing, harvest yields, and commodity trade flows.")
        ]
        for cat_name, cat_desc in categories:
            cat = db.query(GalleryCategory).filter(GalleryCategory.name == cat_name).first()
            if not cat:
                db.add(GalleryCategory(name=cat_name, description=cat_desc))

        # 4. Seed Public Data Sources
        sources = [
            (
                "Badan Pusat Statistik (BPS)",
                "Official statistical agency of Indonesia delivering census, socioeconomic, and inflation data.",
                "https://bps.go.id",
                "Open Government Data License Indonesia",
                "Attribution to BPS required"
            ),
            (
                "Portal Satu Data Indonesia",
                "Official open data portal of the Government of Indonesia (data.go.id).",
                "https://data.go.id",
                "Creative Commons Attribution (CC-BY 4.0)",
                "Direct link to portal dataset"
            ),
            (
                "UCI Machine Learning Repository",
                "Curated benchmark datasets for empirical machine learning and statistical research.",
                "https://archive.ics.uci.edu",
                "CC-BY 4.0 / Public Domain",
                "Academic citation required"
            )
        ]
        for s_name, s_desc, s_url, s_lic, s_attr in sources:
            source = db.query(PublicSource).filter(PublicSource.name == s_name).first()
            if not source:
                db.add(PublicSource(
                    name=s_name,
                    description=s_desc,
                    source_url=s_url,
                    license_name=s_lic,
                    attribution_requirements=s_attr
                ))

        db.commit()
        print("Database schema verified and initial seed applied successfully.")
    except Exception as e:
        db.rollback()
        print(f"Error initializing database: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    init_db()
