def test_workspace_crud_and_isolation(client):
    # Register User A
    user_a_res = client.post(
        "/api/v1/auth/register",
        json={"name": "User Alpha", "email": "alpha@dataforge.ai", "password": "PassAlpha123!"}
    )
    token_a = user_a_res.json()["access_token"]
    headers_a = {"Authorization": f"Bearer {token_a}"}

    # Register User B
    user_b_res = client.post(
        "/api/v1/auth/register",
        json={"name": "User Beta", "email": "beta@dataforge.ai", "password": "PassBeta123!"}
    )
    token_b = user_b_res.json()["access_token"]
    headers_b = {"Authorization": f"Bearer {token_b}"}

    # User A creates a private workspace
    create_ws = client.post(
        "/api/v1/workspaces",
        json={"name": "Alpha Private Financials", "description": "Strictly confidential Alpha metrics"},
        headers=headers_a
    )
    assert create_ws.status_code == 201
    ws_a_id = create_ws.json()["id"]

    # User A can get their workspace
    get_ws_a = client.get(f"/api/v1/workspaces/{ws_a_id}", headers=headers_a)
    assert get_ws_a.status_code == 200
    assert get_ws_a.json()["name"] == "Alpha Private Financials"

    # User B ATTEMPTS to access User A's workspace -> MUST BE REJECTED 403 Forbidden!
    unauthorized_get = client.get(f"/api/v1/workspaces/{ws_a_id}", headers=headers_b)
    assert unauthorized_get.status_code == 403
    assert "access to this workspace" in unauthorized_get.json()["detail"]

    # User B ATTEMPTS to update User A's workspace -> MUST BE REJECTED 403 Forbidden!
    unauthorized_patch = client.patch(
        f"/api/v1/workspaces/{ws_a_id}",
        json={"name": "Hacked Name"},
        headers=headers_b
    )
    assert unauthorized_patch.status_code == 403

    # User B ATTEMPTS to delete User A's workspace -> MUST BE REJECTED 403 Forbidden!
    unauthorized_delete = client.delete(f"/api/v1/workspaces/{ws_a_id}", headers=headers_b)
    assert unauthorized_delete.status_code == 403

    # User A can update their workspace
    update_ws = client.patch(
        f"/api/v1/workspaces/{ws_a_id}",
        json={"name": "Alpha Financials Q4 Updated"},
        headers=headers_a
    )
    assert update_ws.status_code == 200
    assert update_ws.json()["name"] == "Alpha Financials Q4 Updated"

    # User A can delete their workspace
    delete_ws = client.delete(f"/api/v1/workspaces/{ws_a_id}", headers=headers_a)
    assert delete_ws.status_code == 200
