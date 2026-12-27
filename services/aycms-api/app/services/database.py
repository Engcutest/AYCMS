import sqlite3
from pathlib import Path
from typing import Any, Optional

try:
    import psycopg
    from psycopg.rows import dict_row
except ImportError:
    psycopg = None

from app.config import settings


class ClosingSQLiteConnection(sqlite3.Connection):
    def __exit__(self, exc_type, exc_value, traceback):
        try:
            return super().__exit__(exc_type, exc_value, traceback)
        finally:
            self.close()


class PostgreSQLConnection:
    def __init__(self, connection) -> None:
        self.connection = connection

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        if exc_type is None:
            self.connection.commit()
        else:
            self.connection.rollback()
        self.connection.close()

    def execute(self, sql: str, params: tuple = ()) :
        cursor = self.connection.execute(sql.replace("?", "%s"), params)
        return cursor


class Database:
    def __init__(self, url: Optional[str] = None) -> None:
        self.url = url or settings.database_url
        self.is_sqlite = self.url.startswith("sqlite")

    def connect(self):
        if self.is_sqlite:
            path = self.url.split("sqlite:///", 1)[1]
            if not path:
                path = "aycms.db"
            connection = sqlite3.connect(path, factory=ClosingSQLiteConnection)
            connection.row_factory = sqlite3.Row
            return connection
        if psycopg is None:
            raise RuntimeError("psycopg is required for PostgreSQL")
        connection = psycopg.connect(self.url, row_factory=dict_row)
        return PostgreSQLConnection(connection)

    def initialize(self) -> None:
        if not self.is_sqlite:
            return
        with self.connect() as connection:
            connection.executescript(
                """
                CREATE TABLE IF NOT EXISTS registrations (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    first_name TEXT NOT NULL,
                    last_name TEXT NOT NULL,
                    participation_plan TEXT NOT NULL DEFAULT 'fully_funded',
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
                CREATE TABLE IF NOT EXISTS payments (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    registration_id INTEGER NOT NULL,
                    provider_payment_id TEXT UNIQUE NOT NULL,
                    provider TEXT,
                    amount INTEGER NOT NULL,
                    currency TEXT NOT NULL,
                    status TEXT NOT NULL,
                    callback_signature TEXT,
                    created_at TEXT NOT NULL,
                    FOREIGN KEY(registration_id) REFERENCES registrations(id)
                );
                """
            )

    def execute(self, sql: str, params: tuple = ()) -> Any:
        sql = sql if self.is_sqlite else sql.replace("?", "%s")
        with self.connect() as connection:
            cursor = connection.cursor()
            cursor.execute(sql, params)
            if getattr(cursor, "description", None):
                return cursor.fetchall()
            return cursor.rowcount
