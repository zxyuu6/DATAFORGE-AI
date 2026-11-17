# DATAFORGE AI
## Universal AI-Powered Data Intelligence & Business Intelligence Platform

DATAFORGE AI is an AI-powered Business Intelligence platform designed to ingest, comprehend, prepare, analyze, visualize, forecast, and share insights from multidomain structured datasets (Sales, Finance, Healthcare, Demographics, Education, Commodities).

---

## 🚀 Quickstart

### 1. Backend Setup
```bash
cd backend
# Create virtual environment (optional)
python -m venv venv
venv\Scripts\activate   # Windows

# Install dependencies
pip install -r requirements.txt

# Run initial database migration & seeds
python app/database/init_db.py

# Start FastAPI server
python app/main.py
```
Backend API will be running at `http://localhost:8000`.  
Interactive Swagger API documentation is available at `http://localhost:8000/api/v1/docs`.

### 2. Frontend Setup
```bash
cd frontend
# Install dependencies
npm install

# Start Next.js development server
npm run dev
```
Frontend interface will be live at `http://localhost:3000`.

---

## 🔑 Default Seeded Accounts (1-Click Demo Login)
| Role | Email | Password | Access Level |
|---|---|---|---|
| **System Admin** | `admin@dataforge.ai` | `Admin@DataForge2026!` | Admin Central Operations, Public Dataset Curation, Moderation |
| **Data Analyst** | `analyst@dataforge.ai` | `Analyst@DataForge2026!` | Personal Workspace, Upload Ingestion, AI Queries, Dashboards |

---

## 🧭 Monorepo Structure
- `frontend/`: Next.js 14 (App Router), TypeScript, Tailwind CSS, Lucide icons, Apache ECharts.
- `backend/`: FastAPI, SQLAlchemy 2.0, DuckDB 1.0, Pydantic v2, PyJWT, Bcrypt, Scikit-learn, Statsmodels.
- `docs/`: PRD, Architecture, Database schema, and API documentation.
- `docker-compose.yml`: Multi-container containerization setup.

---

## 📋 Implementation Roadmap & Progress Checklist

### ✅ Phase 1: Project Foundation (Completed)
- [x] Monorepo directory topology setup (`frontend`, `backend`, `docs`, `database`).
- [x] Backend FastAPI core setup with CORS, lifespan events, and error handling.
- [x] PostgreSQL & SQLite dual-compatible SQLAlchemy 2.0 schema (14 tables).
- [x] Cryptographic password hashing (Bcrypt) and JWT token generator.
- [x] Strict workspace tenant data isolation (`FR-006` and `Section 12.1`).
- [x] Seed scripts for default Admin, Analyst User, Gallery Categories, and Public Sources.
- [x] Backend test suite with 100% pass rate (`pytest` testing auth & workspace isolation).
- [x] Frontend Next.js 14 App Router with TypeScript and customized Tailwind theme.
- [x] Enterprise Data Intelligence visual identity (Graphite, Warm White, Emerald Green).
- [x] Sidebar navigation with 10 platform modules.
- [x] Authentication pages (`/login` and `/register`) with 1-click demo credential toggles.
- [x] Executive Overview page with KPI telemetry, activity grid, and quick action bento.
- [x] My Workspace management page with workspace CRUD and tenant isolation indicators.
- [x] Full production build verification (`next build` compiled with 0 errors).
- [x] Architecture, Database, API, and PRD documentation.

### ⏳ Phase 2: Universal Data Engine (Next Step)
- [ ] Universal File Ingestion (CSV, XLSX, JSON) with format and mime validation.
- [ ] Automated profiling service (missing values, cardinality, distribution, skewness).
- [ ] Semantic classification engine (Currency, Date, Geography, Quantity, Percentage, etc.).
- [ ] Data cleaning preview & approval workflow (deduplication, imputation, normalization).
- [ ] Embedded DuckDB analytical engine integration for high-speed queries.

### ⏳ Phase 3: AI & Context-Aware Dashboard Builder
### ⏳ Phase 4: Natural Language AI Data Analyst
### ⏳ Phase 5: Predictive Analytics & Anomaly Detection
### ⏳ Phase 6: Public Insights & Community Gallery Ecosystem
### ⏳ Phase 7: Testing, AI Evaluation & Production Deployment
