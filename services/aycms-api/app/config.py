import os
from pathlib import Path


class Settings:
    def __init__(self) -> None:
        self.environment = os.getenv("ENVIRONMENT", "Production")
        self.is_development = self.environment == "Development"
        supplied_database_url = os.getenv("DATABASE_URL")

        if self.is_development:
            self.database_url = supplied_database_url or f"sqlite:///{Path(__file__).resolve().parents[3] / 'aycms.db'}"
        else:
            if not supplied_database_url:
                raise RuntimeError("DATABASE_URL is required outside Development")
            self.database_url = supplied_database_url

        jwt_secret = os.getenv("JWT_SECRET")
        if not jwt_secret:
            if not self.is_development:
                raise RuntimeError("JWT_SECRET is required outside Development")
            jwt_secret = "local-development-only-secret-change-me"
        self.jwt_secret = jwt_secret
        self.jwt_algorithm = os.getenv("JWT_ALGORITHM", "HS256")
        self.jwt_expiry_minutes = int(os.getenv("JWT_EXPIRY_MINUTES", "60"))
        self.payment_callback_secret = os.getenv("PAYMENT_CALLBACK_SECRET")


settings = Settings()
