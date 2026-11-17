# DATAFORGE AI — REST API SPECIFICATION

Base Prefix: `/api/v1`  
Interactive OpenAPI Documentation: `http://localhost:8000/api/v1/docs`  
ReDoc Documentation: `http://localhost:8000/api/v1/redoc`

---

## 1. Authentication Endpoints (`/api/v1/auth`)

### `POST /auth/register`
Create a new user account, issue an initial workspace, and generate an access token.
- **Request Body:**
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@dataforge.ai",
    "password": "Password123!",
    "role": "user"
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "access_token": "eyJhbGciOi...",
    "token_type": "bearer",
    "user": {
      "id": "1fae29...",
      "name": "Jane Doe",
      "email": "jane@dataforge.ai",
      "role": "user",
      "created_at": "2026-11-18T00:00:00Z",
      "updated_at": "2026-11-18T00:00:00Z"
    }
  }
  ```

### `POST /auth/login`
Authenticate email and password to receive JWT Bearer token.
- **Request Body:**
  ```json
  {
    "email": "admin@dataforge.ai",
    "password": "Admin@DataForge2026!"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "access_token": "eyJhbGciOi...",
    "token_type": "bearer",
    "user": { ... }
  }
  ```

### `GET /auth/me`
Retrieve currently authenticated user profile.
- **Header:** `Authorization: Bearer <access_token>`
- **Response (200 OK):** User object.

### `POST /auth/logout`
Log audit trail for session termination.

---

## 2. Workspace Endpoints (`/api/v1/workspaces`)

### `GET /workspaces`
List all workspaces owned by the user. Administrators can view platform-wide workspaces.
- **Header:** `Authorization: Bearer <access_token>`
- **Response (200 OK):**
  ```json
  [
    {
      "id": "c61b2b80-...",
      "user_id": "8bb7c...",
      "name": "Arya's Intelligence Workspace",
      "description": "Primary workspace for sales and revenue forecasting.",
      "created_at": "2026-11-18T00:00:00Z",
      "updated_at": "2026-11-18T00:00:00Z",
      "dataset_count": 0,
      "dashboard_count": 0
    }
  ]
  ```

### `POST /workspaces`
Create a new isolated workspace.
- **Header:** `Authorization: Bearer <access_token>`
- **Request Body:**
  ```json
  {
    "name": "Q4 Financial Operations",
    "description": "Quarterly balance sheet analytics"
  }
  ```
- **Response (201 Created):** Workspace object.

### `GET /workspaces/{workspace_id}`
Retrieve specific workspace by ID. Strictly validates ownership; returns HTTP 403 Forbidden if accessed by an unauthorized user.

### `PATCH /workspaces/{workspace_id}`
Update workspace name or description.
- **Request Body:**
  ```json
  {
    "name": "Renamed Workspace Title",
    "description": "Updated description"
  }
  ```

### `DELETE /workspaces/{workspace_id}`
Cascading deletion of workspace, associated datasets, and dashboards.

---

## 3. Health & System Status

### `GET /health`
Returns runtime subsystem health status:
```json
{
  "status": "healthy",
  "database": "connected",
  "storage": "ready"
}
```
