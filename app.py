import hashlib
import json
import os
import secrets
import sqlite3
from datetime import datetime, timedelta
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"
DB_PATH = BASE_DIR / "aycms.db"


def db():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def hash_secret(value):
    salt = os.urandom(16)
    digest = hashlib.scrypt(
        value.encode("utf-8"), salt=salt, n=2**14, r=8, p=1, dklen=32
    )
    return f"{salt.hex()}:{digest.hex()}"


def verify_secret(value, stored):
    try:
        salt_hex, digest_hex = stored.split(":", 1)
        candidate = hashlib.scrypt(
            value.encode("utf-8"),
            salt=bytes.fromhex(salt_hex),
            n=2**14,
            r=8,
            p=1,
            dklen=32,
        )
        return secrets.compare_digest(candidate.hex(), digest_hex)
    except (ValueError, TypeError):
        return False


def init_db():
    with db() as connection:
        connection.executescript(
            """
            CREATE TABLE IF NOT EXISTS registrations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                first_name TEXT NOT NULL,
                last_name TEXT NOT NULL,
                gender TEXT NOT NULL,
                date_of_birth TEXT NOT NULL,
                email TEXT,
                phone TEXT NOT NULL,
                whatsapp TEXT,
                nationality TEXT NOT NULL,
                region TEXT,
                city TEXT,
                motivation TEXT,
                heard_from TEXT,
                terms_accepted INTEGER NOT NULL,
                payment_status TEXT NOT NULL DEFAULT 'pending',
                payment_provider TEXT,
                payment_phone TEXT,
                created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS accounts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                registration_id INTEGER UNIQUE NOT NULL,
                identifier TEXT UNIQUE NOT NULL,
                password_hash TEXT,
                one_time_hash TEXT,
                one_time_expires TEXT,
                one_time_used INTEGER NOT NULL DEFAULT 0,
                FOREIGN KEY(registration_id) REFERENCES registrations(id)
            );
            """
        )


init_db()


class Handler(BaseHTTPRequestHandler):
    server_version = "AYCMS/1.0"

    def log_message(self, format, *args):
        print(f"{self.address_string()} - {format % args}")

    def send_json(self, status, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def read_json(self):
        length = int(self.headers.get("Content-Length", "0"))
        if not length:
            return {}
        return json.loads(self.rfile.read(length).decode("utf-8"))

    def serve_file(self, path):
        file_path = STATIC_DIR / path
        if not file_path.is_file():
            self.send_error(404)
            return
        content_types = {
            ".html": "text/html",
            ".css": "text/css",
            ".js": "application/javascript",
            ".jpeg": "image/jpeg",
            ".jpg": "image/jpeg",
            ".png": "image/png",
        }
        body = file_path.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", content_types.get(file_path.suffix.lower(), "application/octet-stream"))
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/":
            return self.serve_file("index.html")
        if path == "/portal":
            return self.serve_file("portal.html")
        if path.startswith("/static/"):
            return self.serve_file(path.removeprefix("/static/"))
        if path == "/api/health":
            return self.send_json(200, {"status": "ok", "database": "ready"})
        if path.startswith("/api/registrations/"):
            return self.get_registration(path.rsplit("/", 1)[1])
        self.send_error(404)

    def do_POST(self):
        path = urlparse(self.path).path
        try:
            data = self.read_json()
        except json.JSONDecodeError:
            return self.send_json(400, {"detail": "Invalid JSON."})

        if path == "/api/registrations":
            return self.create_registration(data)
        if path == "/api/payments/demo-request":
            return self.demo_payment_request(data)
        if path.startswith("/api/payments/demo-confirm/"):
            return self.demo_payment_confirm(path.rsplit("/", 1)[1])
        if path == "/api/auth/login":
            return self.login(data)
        if path == "/api/auth/password/change":
            return self.change_password(data)
        self.send_error(404)

    def get_registration(self, registration_id):
        try:
            id_value = int(registration_id)
        except ValueError:
            return self.send_json(404, {"detail": "Registration not found."})
        with db() as connection:
            row = connection.execute(
                "SELECT * FROM registrations WHERE id = ?", (id_value,)
            ).fetchone()
        if row is None:
            return self.send_json(404, {"detail": "Registration not found."})
        self.send_json(200, {
            "id": row["id"],
            "name": f"{row['first_name']} {row['last_name']}",
            "paymentStatus": row["payment_status"],
            "paymentProvider": row["payment_provider"],
        })

    def create_registration(self, data):
        required = ("firstName", "lastName", "gender", "dateOfBirth", "phone", "nationality")
        missing = [name for name in required if not str(data.get(name, "")).strip()]
        if missing or not data.get("termsAccepted"):
            return self.send_json(422, {
                "detail": "Complete all required fields and accept the terms."
            })

        email = str(data.get("email") or "").strip() or None
        confirm_email = str(data.get("confirmEmail") or "").strip()
        if email and confirm_email and email.lower() != confirm_email.lower():
            return self.send_json(422, {"detail": "Email addresses do not match."})

        with db() as connection:
            cursor = connection.execute(
                """
                INSERT INTO registrations (
                    first_name, last_name, gender, date_of_birth, email, phone, whatsapp,
                    nationality, region, city, motivation, heard_from, terms_accepted, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    str(data["firstName"]).strip(),
                    str(data["lastName"]).strip(),
                    str(data["gender"]).strip(),
                    str(data["dateOfBirth"]).strip(),
                    email,
                    str(data["phone"]).strip(),
                    str(data.get("whatsapp") or "").strip() or None,
                    str(data["nationality"]).strip(),
                    str(data.get("region") or "").strip() or None,
                    str(data.get("city") or "").strip() or None,
                    str(data.get("motivation") or "").strip() or None,
                    str(data.get("heardFrom") or "").strip() or None,
                    1,
                    datetime.utcnow().isoformat(),
                ),
            )
            registration_id = cursor.lastrowid
        self.send_json(201, {
            "id": registration_id,
            "paymentStatus": "pending",
            "amount": 30000,
            "currency": "UGX",
        })

    def demo_payment_request(self, data):
        provider = str(data.get("provider") or "")
        phone = str(data.get("phone") or "").strip()
        if provider not in {"MTN", "Airtel"}:
            return self.send_json(422, {"detail": "Choose MTN or Airtel."})
        if not phone:
            return self.send_json(422, {"detail": "Enter the payment phone number."})

        try:
            registration_id = int(data["registrationId"])
        except (KeyError, TypeError, ValueError):
            return self.send_json(404, {"detail": "Registration not found."})
        with db() as connection:
            row = connection.execute(
                "SELECT id FROM registrations WHERE id = ?", (registration_id,)
            ).fetchone()
            if row is None:
                return self.send_json(404, {"detail": "Registration not found."})
            connection.execute(
                """
                UPDATE registrations
                SET payment_status = 'pending', payment_provider = ?, payment_phone = ?
                WHERE id = ?
                """,
                (provider, phone, registration_id),
            )
        self.send_json(200, {
            "status": "pending",
            "message": "Demo mode only. The official provider prompt has not been configured.",
            "provider": provider,
        })

    def demo_payment_confirm(self, registration_id):
        try:
            id_value = int(registration_id)
        except ValueError:
            return self.send_json(404, {"detail": "Registration not found."})
        with db() as connection:
            row = connection.execute(
                "SELECT * FROM registrations WHERE id = ?", (id_value,)
            ).fetchone()
            if row is None:
                return self.send_json(404, {"detail": "Registration not found."})
            connection.execute(
                "UPDATE registrations SET payment_status = 'paid' WHERE id = ?", (id_value,)
            )
            identifier = (row["email"] or row["phone"]).strip()
            one_time_password = secrets.token_urlsafe(9)
            expires = (datetime.utcnow() + timedelta(hours=24)).isoformat()
            connection.execute(
                """
                INSERT INTO accounts (
                    registration_id, identifier, one_time_hash, one_time_expires
                ) VALUES (?, ?, ?, ?)
                ON CONFLICT(registration_id) DO UPDATE SET
                    identifier = excluded.identifier,
                    one_time_hash = excluded.one_time_hash,
                    one_time_expires = excluded.one_time_expires,
                    one_time_used = 0
                """,
                (id_value, identifier, hash_secret(one_time_password), expires),
            )
        self.send_json(200, {
            "status": "paid",
            "identifier": identifier,
            "oneTimePassword": one_time_password,
            "deliveryNotice": "Demo credential: send this by SMS and email in production.",
        })

    def login(self, data):
        identifier = str(data.get("identifier") or "").strip()
        password = str(data.get("password") or "")
        with db() as connection:
            account = connection.execute(
                "SELECT * FROM accounts WHERE identifier = ?", (identifier,)
            ).fetchone()
            if account is None:
                return self.send_json(401, {"detail": "Invalid credentials."})
            if account["one_time_hash"] and account["one_time_used"] == 0:
                expires = datetime.fromisoformat(account["one_time_expires"])
                if datetime.utcnow() <= expires and verify_secret(password, account["one_time_hash"]):
                    connection.execute(
                        "UPDATE accounts SET one_time_used = 1 WHERE id = ?", (account["id"],)
                    )
                    return self.send_json(200, {
                        "status": "password_change_required",
                        "identifier": account["identifier"],
                    })
            if account["password_hash"] and verify_secret(password, account["password_hash"]):
                return self.send_json(200, {
                    "status": "authenticated",
                    "identifier": account["identifier"],
                })
        self.send_json(401, {"detail": "Invalid or expired credentials."})

    def change_password(self, data):
        identifier = str(data.get("identifier") or "").strip()
        new_password = str(data.get("newPassword") or "")
        if len(new_password) < 12:
            return self.send_json(422, {"detail": "Use at least 12 characters."})
        with db() as connection:
            account = connection.execute(
                "SELECT * FROM accounts WHERE identifier = ?", (identifier,)
            ).fetchone()
            if account is None:
                return self.send_json(401, {"detail": "Invalid account."})
            if account["one_time_used"] != 1:
                return self.send_json(403, {"detail": "The one-time password is not active."})
            connection.execute(
                "UPDATE accounts SET password_hash = ?, one_time_hash = NULL WHERE id = ?",
                (hash_secret(new_password), account["id"]),
            )
        self.send_json(200, {"status": "password_updated"})


if __name__ == "__main__":
    init_db()
    server = ThreadingHTTPServer(("0.0.0.0", 8000), Handler)
    print("AYCMS running at http://localhost:8000")
    server.serve_forever()
