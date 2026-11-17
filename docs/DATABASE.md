# DATAFORGE AI — DATABASE SPECIFICATION

## 1. Database Philosophy & Storage Separation
DATAFORGE AI avoids the anti-pattern of storing full raw datasets directly in database rows. Instead:
- **Relational Metadata (PostgreSQL / SQLite):** Stores user identities, workspace associations, column semantic types, profile statistics, dashboard widgets, and audit logs.
- **Raw Object Storage (Local / S3):** Holds original CSV, XLSX, and JSON files in an isolated, private directory (`backend/storage/uploads/`).
- **In-Memory / Parquet OLAP (DuckDB):** Performs high-performance analytical aggregates directly on structured datasets without exhausting relational database memory.

---

## 2. Table Specifications

### 2.1 Core Tenant & Security Tables

#### `users`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | VARCHAR(36) | PRIMARY KEY | Unique UUID identifier |
| `name` | VARCHAR(255) | NOT NULL | User's full name |
| `email` | VARCHAR(255) | UNIQUE, INDEX, NOT NULL | Account login email |
| `password_hash` | VARCHAR(255) | NOT NULL | Salted Bcrypt cryptographic hash |
| `role` | VARCHAR(20) | NOT NULL, DEFAULT 'user' | Access role: `user` or `admin` |
| `created_at` | TIMESTAMP | NOT NULL | Account creation timestamp (UTC) |
| `updated_at` | TIMESTAMP | NOT NULL | Last modification timestamp (UTC) |

#### `workspaces`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | VARCHAR(36) | PRIMARY KEY | Unique UUID identifier |
| `user_id` | VARCHAR(36) | FOREIGN KEY (users.id, CASCADE) | Owner user ID |
| `name` | VARCHAR(255) | NOT NULL | Name of workspace |
| `description` | TEXT | NULLABLE | Workspace description |
| `created_at` | TIMESTAMP | NOT NULL | Creation timestamp |
| `updated_at` | TIMESTAMP | NOT NULL | Modification timestamp |

#### `audit_logs`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | VARCHAR(36) | PRIMARY KEY | Unique UUID identifier |
| `user_id` | VARCHAR(36) | FOREIGN KEY (users.id, SET NULL) | Actor user ID |
| `action` | VARCHAR(100) | NOT NULL | Action (e.g. `user_login`, `workspace_created`) |
| `resource_type` | VARCHAR(100) | NOT NULL | Target entity type |
| `resource_id` | VARCHAR(100) | NULLABLE | Target entity ID |
| `metadata_json` | TEXT | NOT NULL, DEFAULT '{}' | Contextual action payload |
| `created_at` | TIMESTAMP | NOT NULL | Timestamp |

---

### 2.2 Datasets & Semantic Profiling Tables

#### `datasets`
- `id`: UUID (PK)
- `workspace_id`: FK (`workspaces.id`, CASCADE)
- `name`: VARCHAR(255)
- `original_filename`: VARCHAR(255)
- `storage_path`: VARCHAR(1024)
- `format`: VARCHAR(10) (`csv`, `xlsx`, `json`)
- `file_size`: BIGINT
- `row_count`: INTEGER
- `column_count`: INTEGER
- `status`: VARCHAR(20) (`pending`, `processing`, `ready`, `failed`)
- `created_at`, `updated_at`: TIMESTAMP

#### `dataset_columns`
- `id`: UUID (PK)
- `dataset_id`: FK (`datasets.id`, CASCADE)
- `column_name`: VARCHAR(255)
- `physical_type`: VARCHAR(50) (e.g. `int64`, `float64`, `object`, `datetime64`)
- `semantic_type`: VARCHAR(50) (`Date`, `Category`, `Geography`, `Quantity`, `Currency`, `Percentage`, `Identifier`, `Text`, `Boolean`, `Measurement`)
- `description`: TEXT
- `nullable`: BOOLEAN
- `metadata_json`: TEXT (min, max, mean, unique values, cardinality)

#### `data_profiles`
- `id`: UUID (PK)
- `dataset_id`: FK (`datasets.id`, CASCADE)
- `profile_json`: TEXT (summary distributions, missing counts, duplicate metrics)
- `quality_score`: FLOAT (0.0 to 100.0)
- `created_at`: TIMESTAMP

#### `data_transformations`
- `id`: UUID (PK)
- `dataset_id`: FK (`datasets.id`, CASCADE)
- `transformation_config`: TEXT (JSON recipe of applied deduplication, imputations)
- `result_path`: VARCHAR(1024)
- `status`: VARCHAR(50)
- `created_at`: TIMESTAMP

---

### 2.3 Dashboards & Visualizations Tables

#### `dashboards`
- `id`: UUID (PK)
- `workspace_id`: FK (`workspaces.id`, CASCADE)
- `dataset_id`: FK (`datasets.id`, SET NULL)
- `title`: VARCHAR(255)
- `description`: TEXT
- `layout_json`: TEXT (Widget arrangement & grid coordinates)
- `visibility`: VARCHAR(20) (`private`, `unlisted`, `public`)
- `created_at`, `updated_at`: TIMESTAMP

#### `dashboard_widgets`
- `id`: UUID (PK)
- `dashboard_id`: FK (`dashboards.id`, CASCADE)
- `widget_type`: VARCHAR(50) (`kpi`, `bar`, `line`, `pie`, `donut`, `table`)
- `widget_config`: TEXT (metric, dimension, aggregation, filter conditions)
- `position_json`: TEXT (x, y, w, h)
- `created_at`: TIMESTAMP

---

### 2.4 AI Analyst & Analytics Tables

#### `conversations` & `messages`
- Track multi-turn natural language dialogues, generated SQL queries, and evidence payloads.

#### `analytics_jobs` & `reports`
- Manage background tasks for time-series forecasting (ARIMA, Exponential Smoothing), anomaly detection, and PDF/Excel generation.

---

### 2.5 Public Insights & Community Gallery Tables
- `public_sources`: Curated open data sources (BPS, Satu Data Indonesia, UCI).
- `public_datasets`: Curated publicly accessible datasets with license attributions.
- `gallery_categories`: Taxonomy categories for community-shared dashboard templates.
- `dashboard_publications`: Published dashboard metadata, visibility, and view telemetry.
- `dashboard_views`: Telemetry tracking dashboard visits without leaking raw datasets.
