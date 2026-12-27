from datetime import date
from typing import Literal, Optional

from pydantic import BaseModel, EmailStr, Field, field_validator


class RegistrationCreate(BaseModel):
    firstName: str = Field(min_length=1)
    lastName: str = Field(min_length=1)
    gender: str = Field(min_length=1)
    dateOfBirth: date
    email: Optional[EmailStr] = None
    confirmEmail: Optional[EmailStr] = None
    phone: str = Field(min_length=6)
    whatsapp: Optional[str] = None
    nationality: str = Field(min_length=1)
    region: Optional[str] = None
    city: Optional[str] = None
    motivation: Optional[str] = Field(default=None, min_length=20)
    heardFrom: Optional[str] = None
    participationPlan: Literal["fully_funded", "partially_funded", "self_funded"] = "fully_funded"
    termsAccepted: bool

    @field_validator("firstName", "lastName", "gender", "phone", "nationality")
    @classmethod
    def not_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("must not be blank")
        return value.strip()

    @field_validator("termsAccepted")
    @classmethod
    def terms_must_be_accepted(cls, value: bool) -> bool:
        if not value:
            raise ValueError("terms must be accepted")
        return value

    @field_validator("confirmEmail")
    @classmethod
    def validate_confirm_email(cls, value: Optional[EmailStr], info) -> Optional[EmailStr]:
        email = info.data.get("email")
        if value and email and str(value).lower() != str(email).lower():
            raise ValueError("email addresses do not match")
        return value


class RegistrationIdPath(BaseModel):
    id: int = Field(gt=0)


class ProviderCallback(BaseModel):
    registrationId: int = Field(gt=0)
    paymentId: str = Field(min_length=1)
    status: str
    provider: str
    amount: int = Field(default=35000)
    currency: str = "UGX"
    signature: str = Field(min_length=1)

    @field_validator("status")
    @classmethod
    def status_allowed(cls, value: str) -> str:
        if value not in {"paid", "failed"}:
            raise ValueError("status must be paid or failed")
        return value


class PaymentIdPath(BaseModel):
    id: str = Field(min_length=1)


class OneTimeRequest(BaseModel):
    identifier: str = Field(min_length=1)
    email: Optional[EmailStr] = None
    phone: Optional[str] = None

    @field_validator("identifier")
    @classmethod
    def identifier_not_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("identifier must not be blank")
        return value


class PasswordChange(BaseModel):
    identifier: str = Field(min_length=1)
    currentPassword: str = Field(min_length=1)
    newPassword: str = Field(min_length=12)

    @field_validator("newPassword")
    @classmethod
    def password_strength(cls, value: str) -> str:
        if not any(c.isupper() for c in value):
            raise ValueError("password must contain an uppercase letter")
        if not any(c.islower() for c in value):
            raise ValueError("password must contain a lowercase letter")
        if not any(c.isdigit() for c in value):
            raise ValueError("password must contain a number")
        if not any(not c.isalnum() for c in value):
            raise ValueError("password must contain a symbol")
        return value


class Login(BaseModel):
    identifier: str = Field(min_length=1)
    password: str = Field(min_length=1)

    @field_validator("identifier")
    @classmethod
    def identifier_not_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("identifier must not be blank")
        return value
