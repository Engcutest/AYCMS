import secrets
import sqlite3
from datetime import datetime, timedelta, timezone
from typing import Optional

try:
    import psycopg
except ImportError:
    psycopg = None

from app.services.database import Database
from app.services.security import hash_secret, verify_secret

INTEGRITY_ERRORS = (sqlite3.IntegrityError, psycopg.IntegrityError) if psycopg is not None else (sqlite3.IntegrityError,)


class IdentifierConflictError(Exception):
    pass


class RegistrationRepository:
    def __init__(self, database: Database) -> None:
        self.database = database

    def create(self, data) -> int:
        with self.database.connect() as connection:
            returning = " RETURNING id" if not self.database.is_sqlite else ""
            sql = (
                """
                INSERT INTO registrations (
                    first_name, last_name, participation_plan, gender, date_of_birth, email, phone, whatsapp,
                    nationality, region, city, motivation, heard_from, terms_accepted,
                    payment_status, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
                """ + returning
            )
            cursor = connection.execute(
                sql,
                (
                    data.firstName, data.lastName, data.participationPlan, data.gender, data.dateOfBirth.isoformat(),
                    str(data.email) if data.email else None, data.phone, data.whatsapp,
                    data.nationality, data.region, data.city, data.motivation,
                    data.heardFrom, True, datetime.now(timezone.utc).isoformat(),
                ),
            )
            if self.database.is_sqlite:
                return int(cursor.lastrowid)
            return int(cursor.fetchone()["id"])

    def get(self, registration_id: int):
        with self.database.connect() as connection:
            cursor = connection.execute(
                "SELECT * FROM registrations WHERE id = ?", (registration_id,)
            )
            row = cursor.fetchone()
            return row

    def payment_status(self, payment_id: str):
        with self.database.connect() as connection:
            cursor = connection.execute(
                "SELECT status, provider_payment_id, provider, amount, currency FROM payments WHERE provider_payment_id = ?",
                (payment_id,),
            )
            return cursor.fetchone()


class AccountRepository:
    def __init__(self, database: Database) -> None:
        self.database = database

    def provision_from_payment(self, registration_id: int, provider: str) -> tuple[str, str]:
        with self.database.connect() as connection:
            row = connection.execute(
                "SELECT email, phone, first_name, last_name FROM registrations WHERE id = ?",
                (registration_id,),
            ).fetchone()
            if row is None:
                raise KeyError("registration")
            identifier = str(row["email"] or row["phone"]).strip()
            if not identifier:
                raise KeyError("identifier")
            otp = secrets.token_urlsafe(9)
            expires = (datetime.now(timezone.utc) + timedelta(hours=24)).isoformat()
            try:
                connection.execute(
                    """
                    INSERT INTO accounts (
                        registration_id, identifier, one_time_hash, one_time_expires, one_time_used
                    ) VALUES (?, ?, ?, ?, 0)
                    ON CONFLICT(registration_id) DO UPDATE SET
                        identifier = excluded.identifier,
                        one_time_hash = excluded.one_time_hash,
                        one_time_expires = excluded.one_time_expires,
                        one_time_used = 0
                    """,
                    (registration_id, identifier, hash_secret(otp), expires),
                )
            except INTEGRITY_ERRORS as exc:
                raise IdentifierConflictError(
                    f"An attendee account already exists for {identifier}"
                ) from exc
            connection.execute(
                "UPDATE registrations SET payment_status = 'paid', payment_provider = ? WHERE id = ?",
                (provider, registration_id),
            )
            return identifier, otp

    def record_payment(self, registration_id: int, payment_id: str, provider: str,
                       amount: int, currency: str, status: str, signature: str) -> bool:
        with self.database.connect() as connection:
            try:
                connection.execute(
                    """
                    INSERT INTO payments (
                        registration_id, provider_payment_id, provider, amount, currency,
                        status, callback_signature, created_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (registration_id, payment_id, provider, amount, currency, status,
                     signature, datetime.now(timezone.utc).isoformat()),
                )
                return True
            except INTEGRITY_ERRORS:
                return False

    def request_otp(self, identifier: str) -> Optional[tuple[str, str]]:
        with self.database.connect() as connection:
            account = connection.execute(
                "SELECT * FROM accounts WHERE identifier = ?", (identifier,)
            ).fetchone()
            if account is None:
                return None
            otp = secrets.token_urlsafe(9)
            expires = (datetime.now(timezone.utc) + timedelta(hours=24)).isoformat()
            connection.execute(
                "UPDATE accounts SET one_time_hash = ?, one_time_expires = ?, one_time_used = 0 WHERE id = ?",
                (hash_secret(otp), expires, account["id"]),
            )
            return str(account["identifier"]), otp

    def login(self, identifier: str, password: str) -> Optional[dict]:
        with self.database.connect() as connection:
            account = connection.execute(
                "SELECT * FROM accounts WHERE identifier = ?", (identifier,)
            ).fetchone()
            if account is None:
                return None

            if account["one_time_hash"] and account["one_time_used"] == 0:
                try:
                    expires = datetime.fromisoformat(account["one_time_expires"])
                except (TypeError, ValueError):
                    expires = datetime.now(timezone.utc) - timedelta(seconds=1)
                if expires.tzinfo is None:
                    expires = expires.replace(tzinfo=timezone.utc)
                if datetime.now(timezone.utc) <= expires and verify_secret(password, account["one_time_hash"]):
                    connection.execute(
                        "UPDATE accounts SET one_time_used = 1 WHERE id = ?", (account["id"],)
                    )
                    return {"status": "password_change_required", "identifier": identifier}
            if account["password_hash"] and verify_secret(password, account["password_hash"]):
                return {"status": "authenticated", "identifier": identifier}
            return None

    def change_password(self, identifier: str, current_password: str, new_password: str) -> str:
        with self.database.connect() as connection:
            account = connection.execute(
                "SELECT * FROM accounts WHERE identifier = ?", (identifier,)
            ).fetchone()
            if account is None:
                return "not_found"
            can_change_with_otp = (
                account["one_time_used"] == 1
                and account["one_time_hash"]
                and verify_secret(current_password, account["one_time_hash"])
            )
            can_change_with_password = (
                account["password_hash"]
                and verify_secret(current_password, account["password_hash"])
            )
            if not (can_change_with_otp or can_change_with_password):
                return "forbidden"
            connection.execute(
                "UPDATE accounts SET password_hash = ?, one_time_hash = NULL, one_time_used = 2 WHERE id = ?",
                (hash_secret(new_password), account["id"]),
            )
            return "updated"

    def get_attendee(self, identifier: str):
        with self.database.connect() as connection:
            account = connection.execute(
                "SELECT * FROM accounts WHERE identifier = ?", (identifier,)
            ).fetchone()
            if account is None:
                return None
            return connection.execute(
                "SELECT * FROM registrations WHERE id = ?", (account["registration_id"],)
            ).fetchone()
