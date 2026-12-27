import hmac
import hashlib
import json
from datetime import timezone

from fastapi import APIRouter, Depends, Header, HTTPException, Request
from fastapi.responses import JSONResponse

from app.config import settings
from app.models.domain import PARTICIPATION_PLANS
from app.schemas.routes import (
    RegistrationCreate,
    ProviderCallback,
    OneTimeRequest,
    PasswordChange,
    Login,
)
from app.services.database import Database
from app.services.repository import (
    IdentifierConflictError,
    RegistrationRepository,
    AccountRepository,
)
from app.services.communication import CommunicationProvider
from app.services.security import create_access_token, decode_access_token

router = APIRouter(prefix="/api")
database = Database()
registrations = RegistrationRepository(database)
accounts = AccountRepository(database)
communication = CommunicationProvider()


@router.get("/summit/overview")
def summit_overview():
    return {
        "name": "African Youth Changemakers Summit",
        "location": "Kenya",
        "year": "2027",
        "status": "Registration open",
        "description": "A four-day African youth summit bringing changemakers together for leadership, partnership and practical community action.",
        "dates": "April 26-30, 2027",
        "registrationDeadline": "February 15, 2027",
        "participationPlans": [
            {
                "id": plan_id,
                "name": plan["name"],
                "amount": plan["amount"],
                "currency": "UGX",
                "slots": plan["slots"],
                "guaranteedPlace": plan["guaranteed_place"],
            }
            for plan_id, plan in PARTICIPATION_PLANS.items()
        ],
        "forum": {
            "name": "Self-Funded",
            "location": "Kenya",
            "year": "2027",
            "status": "Confirmed slot",
        },
    }


def error_response(status: int, code: str, message: str, details=None):
    return JSONResponse(
        status_code=status,
        content={"error": {"code": code, "message": message, "details": details}},
    )


@router.get("/health")
def health():
    try:
        with database.connect() as connection:
            connection.execute("SELECT 1")
        return {"status": "ok", "services": {"database": "ready", "communication": "logging-fallback"}}
    except Exception:
        return JSONResponse(
            status_code=503,
            content={"status": "degraded", "services": {"database": "unavailable", "communication": "logging-fallback"},
                     "error": {"code": "SERVICE_UNAVAILABLE", "message": "Health check failed", "details": None}},
        )


@router.post("/registrations", status_code=201)
def create_registration(body: RegistrationCreate):
    registration_id = registrations.create(body)
    plan = PARTICIPATION_PLANS[body.participationPlan]
    return {
        "id": registration_id,
        "paymentStatus": "pending",
        "amount": plan["amount"],
        "currency": "UGX",
        "participationPlan": body.participationPlan,
        "paymentSession": {"status": "pending"},
    }


@router.get("/registrations/{id}")
def get_registration(id: int):
    row = registrations.get(id)
    if row is None:
        return error_response(404, "REGISTRATION_NOT_FOUND", "Registration not found")
    plan = PARTICIPATION_PLANS[row["participation_plan"]]
    return {
        "id": row["id"],
        "name": f"{row['first_name']} {row['last_name']}",
        "paymentStatus": row["payment_status"],
        "paymentProvider": row["payment_provider"],
        "amount": plan["amount"],
        "currency": "UGX",
        "participationPlan": row["participation_plan"],
        "participationPlanName": plan["name"],
    }


@router.post("/payments/provider-callback")
def provider_callback(body: ProviderCallback):
    if settings.payment_callback_secret:
        canonical = json.dumps(
            {key: value for key, value in body.model_dump().items() if key != "signature"},
            sort_keys=True, separators=(",", ":"),
        )
        expected = hmac.new(
            settings.payment_callback_secret.encode(), canonical.encode(), hashlib.sha256
        ).hexdigest()
        if not hmac.compare_digest(body.signature, expected):
            return error_response(401, "INVALID_CALLBACK_SIGNATURE", "Invalid provider callback signature")
    elif not settings.is_development:
        return error_response(503, "CALLBACK_SECRET_REQUIRED", "Payment callback secret is not configured")

    row = registrations.get(body.registrationId)
    if row is None:
        return error_response(404, "REGISTRATION_NOT_FOUND", "Registration not found")
    expected_amount = PARTICIPATION_PLANS[row["participation_plan"]]["amount"]
    if body.amount != expected_amount or body.currency != "UGX":
        return error_response(400, "PAYMENT_AMOUNT_MISMATCH", "Payment amount does not match the selected participation plan")
    recorded = accounts.record_payment(
        body.registrationId, body.paymentId, body.provider, body.amount,
        body.currency, body.status, body.signature,
    )
    if not recorded:
        return error_response(409, "PAYMENT_ALREADY_RECORDED", "Payment callback already recorded")
    if body.status == "paid":
        try:
            identifier, otp = accounts.provision_from_payment(body.registrationId, body.provider)
        except IdentifierConflictError as exc:
            return error_response(409, "ACCOUNT_ALREADY_EXISTS", str(exc))
        communication.send_otp(identifier, otp)
        return {"status": "paid", "paymentId": body.paymentId, "identifier": identifier,
                "delivery": "logging-fallback"}
    with database.connect() as connection:
        connection.execute(
            "UPDATE registrations SET payment_status = 'failed', payment_provider = ? WHERE id = ?",
            (body.provider, body.registrationId),
        )
    return {"status": "failed", "paymentId": body.paymentId}


@router.get("/payments/{id}/status")
def payment_status(id: str):
    row = registrations.payment_status(id)
    if row is None:
        return error_response(404, "PAYMENT_NOT_FOUND", "Payment not found")
    return {
        "id": row["provider_payment_id"] if isinstance(row, dict) else row["provider_payment_id"],
        "status": row["status"],
        "provider": row["provider"],
        "amount": row["amount"],
        "currency": row["currency"],
    }


@router.post("/auth/one-time/request", status_code=202)
def request_one_time(body: OneTimeRequest):
    result = accounts.request_otp(body.identifier)
    if result:
        identifier, otp = result
        communication.send_otp(identifier, otp, str(body.email) if body.email else None, body.phone)
    return {"status": "accepted", "message": "If the account exists, an OTP has been sent."}


@router.post("/auth/password/change")
def password_change(body: PasswordChange):
    result = accounts.change_password(body.identifier, body.currentPassword, body.newPassword)
    if result == "not_found":
        return error_response(404, "ACCOUNT_NOT_FOUND", "Account not found")
    if result == "forbidden":
        return error_response(403, "INVALID_CURRENT_PASSWORD", "The current password is incorrect")
    return {"status": "password_updated"}


@router.post("/auth/login")
def login(body: Login):
    result = accounts.login(body.identifier, body.password)
    if result is None:
        return error_response(401, "INVALID_CREDENTIALS", "Invalid credentials")
    if result["status"] == "password_change_required":
        return {"status": "password_change_required", "identifier": result["identifier"]}
    token = create_access_token(
        result["identifier"], settings.jwt_secret, settings.jwt_algorithm, settings.jwt_expiry_minutes
    )
    return {"status": "authenticated", "accessToken": token, "tokenType": "bearer"}


def bearer_subject(authorization: str = Header(default="")) -> str:
    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer" or not token:
        raise HTTPException(status_code=401)
    try:
        return decode_access_token(token, settings.jwt_secret, settings.jwt_algorithm)
    except Exception:
        raise HTTPException(status_code=401)


@router.get("/attendee/me")
def attendee_me(subject: str = Depends(bearer_subject)):
    row = accounts.get_attendee(subject)
    if row is None:
        return error_response(404, "ACCOUNT_NOT_FOUND", "Account not found")
    return {
        "id": row["id"],
        "firstName": row["first_name"],
        "lastName": row["last_name"],
        "email": row["email"],
        "phone": row["phone"],
        "nationality": row["nationality"],
        "registrationId": row["id"],
        "paymentStatus": row["payment_status"],
        "summitStatus": "confirmed" if row["payment_status"] == "paid" else "pending",
    }
