from unittest.mock import patch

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


def test_summit_overview(client):
    response = client.get("/api/summit/overview")
    assert response.status_code == 200
    payload = response.json()
    assert payload["name"] == "African Youth Changemakers Summit"
    assert [(plan["id"], plan["amount"], plan["slots"]) for plan in payload["participationPlans"]] == [
        ("fully_funded", 35000, 37),
        ("partially_funded", 80000, 88),
        ("self_funded", 350000, None),
    ]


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

    with patch("app.api.routes.communication.send_otp") as send_otp:
        callback = client.post("/api/payments/provider-callback", json={
            "registrationId": registration_id,
            "paymentId": f"PAY-{registration_id}",
            "status": "paid",
            "provider": "MTN",
            "amount": 35000,
            "currency": "UGX",
            "signature": "development",
        })
        assert callback.status_code == 200
        send_otp.assert_called_once()
        identifier, otp = send_otp.call_args.args[:2]
        assert identifier == "amina@example.org"

    duplicate = client.post("/api/payments/provider-callback", json={
        "registrationId": registration_id,
        "paymentId": f"PAY-{registration_id}",
        "status": "paid",
        "provider": "MTN",
        "amount": 35000,
        "currency": "UGX",
        "signature": "development",
    })
    assert duplicate.status_code == 409

    status = client.get(f"/api/payments/PAY-{registration_id}/status")
    assert status.status_code == 200
    assert status.json()["status"] == "paid"

    first_login = client.post("/api/auth/login", json={
        "identifier": "amina@example.org",
        "password": otp,
    })
    assert first_login.status_code == 200
    assert first_login.json()["status"] == "password_change_required"

    # Consumed OTP cannot be used to log in again
    reuse = client.post("/api/auth/login", json={
        "identifier": "amina@example.org",
        "password": otp,
    })
    assert reuse.status_code == 401

    new_password = "Changemaker!2027"
    changed = client.post("/api/auth/password/change", json={
        "identifier": "amina@example.org",
        "currentPassword": otp,
        "newPassword": new_password,
    })
    assert changed.status_code == 200

    second_login = client.post("/api/auth/login", json={
        "identifier": "amina@example.org",
        "password": new_password,
    })
    assert second_login.status_code == 200
    assert second_login.json()["status"] == "authenticated"
    token = second_login.json()["accessToken"]

    me = client.get("/api/attendee/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["firstName"] == "Amina"
    assert me.json()["paymentStatus"] == "paid"
    assert me.json()["summitStatus"] == "confirmed"

    otp_request = client.post("/api/auth/one-time/request", json={
        "identifier": "amina@example.org",
    })
    assert otp_request.status_code == 202


def test_phone_only_registration_and_failed_payment(client):
    registration = client.post("/api/registrations", json={
        "firstName": "Samuel",
        "lastName": "Okello",
        "gender": "Male",
        "dateOfBirth": "1999-05-12",
        "phone": "+256771112233",
        "nationality": "Ugandan",
        "termsAccepted": True,
        "motivation": "Building youth civic education programs locally.",
    })
    assert registration.status_code == 201
    registration_id = registration.json()["id"]

    failed = client.post("/api/payments/provider-callback", json={
        "registrationId": registration_id,
        "paymentId": f"PAY-FAIL-{registration_id}",
        "status": "failed",
        "provider": "Airtel",
        "amount": 35000,
        "currency": "UGX",
        "signature": "development",
    })
    assert failed.status_code == 200
    assert failed.json()["status"] == "failed"

    status = client.get(f"/api/registrations/{registration_id}")
    assert status.status_code == 200
    assert status.json()["paymentStatus"] == "failed"


def test_attendee_me_requires_token(client):
    response = client.get("/api/attendee/me")
    assert response.status_code == 401
    assert "error" in response.json()


def test_standard_validation_error(client):
    response = client.post("/api/registrations", json={"firstName": ""})
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


@pytest.mark.parametrize(
    ("plan", "amount"),
    [("fully_funded", 35000), ("partially_funded", 80000), ("self_funded", 350000)],
)
def test_registration_persists_selected_plan_and_amount(client, plan, amount):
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
        "participationPlan": plan,
    })
    assert registration.status_code == 201
    assert registration.json()["participationPlan"] == plan
    assert registration.json()["amount"] == amount

    details = client.get(f"/api/registrations/{registration.json()['id']}")
    assert details.json()["participationPlan"] == plan
    assert details.json()["amount"] == amount
