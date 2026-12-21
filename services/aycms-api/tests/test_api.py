from datetime import date

import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture
def client():
    return TestClient(app)


def test_health(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_registration_payment_callback_login_flow(client):
    registration = client.post("/api/registrations", json={
        "firstName": "Amina",
        "lastName": "Nakato",
        "gender": "Female",
        "dateOfBirth": "2000-01-01",
        "email": "amina@example.org",
        "phone": "+256700000000",
        "nationality": "Ugandan",
        "termsAccepted": True,
        "motivation": "I want to lead community climate action.",
    })
    assert registration.status_code == 201
    registration_id = registration.json()["id"]

    callback = client.post("/api/payments/provider-callback", json={
        "registrationId": registration_id,
        "paymentId": f"PAY-{registration_id}",
        "status": "paid",
        "provider": "MTN",
        "amount": 30000,
        "currency": "UGX",
        "signature": "development",
    })
    assert callback.status_code == 200

    status = client.get(f"/api/payments/PAY-{registration_id}/status")
    assert status.status_code == 200
    assert status.json()["status"] == "paid"

    otp_request = client.post("/api/auth/one-time/request", json={
        "identifier": "amina@example.org",
    })
    assert otp_request.status_code == 202


def test_attendee_me_requires_token(client):
    response = client.get("/api/attendee/me")
    assert response.status_code == 401
    assert "error" in response.json()


def test_standard_validation_error(client):
    response = client.post("/api/registrations", json={"firstName": ""})
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"
