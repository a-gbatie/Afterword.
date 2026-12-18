from app.extensions import db
from app.models import User


def test_register_success(client):
    response = client.post(
        "/api/auth/register",
        json={
            "username": "testreader",
            "email": "reader@example.com",
            "password": "secure-password-123",
        },
    )

    assert response.status_code == 201

    data = response.get_json()

    assert data["user"]["username"] == "testreader"
    assert data["user"]["email"] == "reader@example.com"
    assert "password" not in data["user"]
    assert "password_hash" not in data["user"]


def test_register_duplicate_email(client):
    account = {
        "username": "testreader",
        "email": "reader@example.com",
        "password": "secure-password-123",
    }

    client.post("/api/auth/register", json=account)

    response = client.post(
        "/api/auth/register",
        json={
            "username": "anotherreader",
            "email": "reader@example.com",
            "password": "another-password-123",
        },
    )

    assert response.status_code == 409


def test_password_is_hashed(client, app):
    client.post(
        "/api/auth/register",
        json={
            "username": "testreader",
            "email": "reader@example.com",
            "password": "secure-password-123",
        },
    )

    with app.app_context():
        user = db.session.execute(
            db.select(User).filter_by(email="reader@example.com")
        ).scalar_one()

        assert user.password_hash != "secure-password-123"
        assert user.check_password("secure-password-123")


def test_login_success(client):
    client.post(
        "/api/auth/register",
        json={
            "username": "testreader",
            "email": "reader@example.com",
            "password": "secure-password-123",
        },
    )

    response = client.post(
        "/api/auth/login",
        json={"email": "reader@example.com", "password": "secure-password-123"},
    )

    assert response.status_code == 200
    assert "access_token" in response.get_json()


def test_protected_route_requires_token(client):
    response = client.get("/api/auth/me")

    assert response.status_code == 401


def test_current_user_with_valid_token(client):
    client.post(
        "/api/auth/register",
        json={
            "username": "testreader",
            "email": "reader@example.com",
            "password": "secure-password-123",
        },
    )

    login_response = client.post(
        "/api/auth/login",
        json={"email": "reader@example.com", "password": "secure-password-123"},
    )

    token = login_response.get_json()["access_token"]

    response = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})

    assert response.status_code == 200
    assert response.get_json()["user"]["username"] == "testreader"
