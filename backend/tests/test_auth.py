def test_register_user(client):
    response = client.post(
        "/api/v1/auth/register",
        json={
            "name": "Jane Doe",
            "email": "jane@dataforge.ai",
            "password": "Password123!"
        }
    )
    assert response.status_code == 201
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["email"] == "jane@dataforge.ai"
    assert data["user"]["name"] == "Jane Doe"
    assert data["user"]["role"] == "user"

def test_duplicate_registration_fails(client):
    payload = {
        "name": "Duplicate User",
        "email": "dup@dataforge.ai",
        "password": "Password123!"
    }
    res1 = client.post("/api/v1/auth/register", json=payload)
    assert res1.status_code == 201
    res2 = client.post("/api/v1/auth/register", json=payload)
    assert res2.status_code == 400
    assert "already registered" in res2.json()["detail"]

def test_login_success_and_me_endpoint(client):
    reg = client.post(
        "/api/v1/auth/register",
        json={"name": "Alex Smith", "email": "alex@dataforge.ai", "password": "AlexSecret123!"}
    )
    assert reg.status_code == 201

    login = client.post(
        "/api/v1/auth/login",
        json={"email": "alex@dataforge.ai", "password": "AlexSecret123!"}
    )
    assert login.status_code == 200
    token = login.json()["access_token"]

    # Access /auth/me with Bearer token
    me = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert me.status_code == 200
    assert me.json()["email"] == "alex@dataforge.ai"

def test_login_invalid_password(client):
    res = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@dataforge.ai", "password": "WrongPassword!"}
    )
    assert res.status_code == 401
