import os
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
TEST_DATABASE = ROOT / "test-aycms.db"
os.environ["ENVIRONMENT"] = "Development"
os.environ["DATABASE_URL"] = f"sqlite:///{TEST_DATABASE}"
os.environ["JWT_SECRET"] = "test-secret-with-at-least-32-bytes-length"


@pytest.fixture(autouse=True)
def reset_test_database():
    TEST_DATABASE.unlink(missing_ok=True)
    from app.services.database import Database

    Database().initialize()
    yield
