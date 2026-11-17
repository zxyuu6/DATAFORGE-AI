# DATAFORGE AI — SYSTEM ARCHITECTURE SPECIFICATION

## 1. Overview & Architectural Vision
DATAFORGE AI is a universal AI-powered Data Intelligence and Business Intelligence (BI) platform architected around:
- **Tenant-Scoped Data Isolation:** Every dataset, semantic profile, conversation, and dashboard is strictly bound to an authenticated workspace.
- **DuckDB Read-Only Analytics:** Analytical queries from dashboards and the AI Analyst execute within an embedded, high-performance DuckDB columnar query engine.
- **Context-Aware Universal Dashboards:** Dynamic visualization generation driven by statistical distribution, cardinality, and natural language intent.
- **Evidence-Based AI:** All answers from the AI Analyst are grounded in actual executed queries with verifiable evidence traceability.

---

## 2. Monorepo Topology
```
dataforge-ai/
├── frontend/                     # Next.js 14 App Router, TypeScript, Tailwind CSS, Lucide
│   ├── app/
│   │   ├── (auth)/               # Login & Register with instant 1-click demo accounts
│   │   └── (app)/                # Protected App Shell (Overview, Workspace, Insights, etc.)
│   ├── components/layout/        # Enterprise Data Intelligence Sidebar & Header
│   ├── lib/                      # ApiService & AuthContext (JWT bearer management)
│   └── package.json
│
├── backend/                      # Python 3.13, FastAPI, SQLAlchemy 2.0, DuckDB 1.0, Pydantic v2
│   ├── app/
│   │   ├── api/v1/endpoints/     # Auth, Workspaces, Datasets, Dashboards, AI, Analytics
│   │   ├── core/                 # Config (BaseSettings), Security (Bcrypt, JWT)
│   │   ├── database/             # SQLAlchemy Session, Engine, init_db seed scripts
│   │   ├── models/               # Relational data schema across 14 tables
│   │   ├── schemas/              # Pydantic request/response data contracts
│   │   ├── services/             # Modular service layers (Ingestion, Profiling, Semantic, etc.)
│   │   └── main.py               # FastAPI application with CORS & Lifespan triggers
│   ├── tests/                    # Pytest test suites (Auth & strict workspace isolation)
│   └── requirements.txt
│
├── database/                     # Migrations & schema definitions
├── docs/                         # PRD, ARCHITECTURE, DATABASE, API
├── docker-compose.yml            # Multi-container orchestration (FastAPI + Next.js + Postgres)
└── README.md                     # Quickstart and execution guide
```

---

## 3. Technology Stack & Component Responsibilities

| Layer | Technology | Primary Role |
|---|---|---|
| **Frontend Framework** | Next.js 14 (App Router) + React 18 | High-density enterprise UI, server & client components |
| **Styling & Theme** | Tailwind CSS | Graphite, Warm White, Emerald Green visual identity |
| **Visualization** | Apache ECharts | High-performance canvas/SVG multidomain data charts |
| **Backend API** | FastAPI + Python 3.13 | Async REST API, OpenAPI docs, dependency injection |
| **Metadata Database** | SQLAlchemy 2.0 (SQLite / PostgreSQL) | Workspace metadata, user accounts, audit logs |
| **Analytical Query Engine** | DuckDB | In-process OLAP execution on Parquet / Arrow / tabular files |
| **Machine Learning** | Scikit-learn & Statsmodels | Forecasting (ARIMA, Exponential Smoothing) & Outliers (IQR, Isolation Forest) |
| **Authentication & AuthZ** | PyJWT + Bcrypt | Cryptographic password hashing & Bearer JWT validation |
| **Object Storage** | Local File Storage / S3-compatible | Private, raw file ingestion vault |

---

## 4. Multi-Tenant Workspace Isolation (FR-006 & Section 12.1)
Access to resources in DATAFORGE AI is guarded at the API dependency level:
1. `get_current_user`: Decodes JWT Bearer token and resolves user identity.
2. `get_user_workspace`: Validates that the requested workspace ID belongs to the calling user (`workspace.user_id == current_user.id`).
3. If an unauthorized user attempts to view, update, query, or delete another user's workspace or dataset, the system immediately halts execution and returns an HTTP 403 Forbidden.
4. Comprehensive audit entries (`audit_logs`) record access attempts, registrations, logins, deletions, and publications.

---

## 5. Security & Safety Boundaries
- **No Client Secrets:** All LLM API keys and database credentials reside strictly on the backend.
- **Read-Only Analytical SQL:** LLM-generated SQL queries are restricted to non-destructive `SELECT` operations.
- **User-Approved Data Cleaning:** Original raw files are stored in an immutable state; cleaned variations are saved distinctly upon user confirmation.
- **Publication Isolation:** Community dashboard duplication copies only layout blueprints and query schemas, never raw private tenant records.
