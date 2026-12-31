"""Base de los tests de integración: app real + MongoDB real, en una base aparte."""
import os
from contextlib import asynccontextmanager

# Se fuerza una base de pruebas ANTES de importar la app: los tests nunca tocan los datos reales
os.environ["MONGO_DB"] = "challenge_test"
os.environ.setdefault("JWT_SECRET", "secreto-solo-para-tests-de-al-menos-32-caracteres")

import pytest
from httpx import ASGITransport, AsyncClient

from app import config, db
from app.main import app
from app.seed import seed

# PASSWORD: contraseña de los usuarios del seed | ADMIN / REVIEWER: sus emails
PASSWORD = config.SEED_PASSWORD
ADMIN = "admin@challenge.ai"
REVIEWER = "revisor@challenge.ai"


def new_client() -> AsyncClient:
    """Cliente HTTP que llama a la app en memoria. Cada uno tiene sus propias cookies."""
    return AsyncClient(transport=ASGITransport(app=app), base_url="http://test")


@asynccontextmanager
async def login_as(email: str):
    """Abre un cliente con la sesión de `email` ya iniciada."""
    async with new_client() as client:
        response = await client.post("/api/auth/login", json={"email": email, "password": PASSWORD})
        assert response.status_code == 200
        yield client


@pytest.fixture(autouse=True)
async def clean_database():
    """Antes de cada test: base limpia con un seed chico (8 subcontratistas, 60 documentos)."""
    await seed(subcontractor_count=8, document_count=60, reset=True)


@pytest.fixture
async def anonymous():
    """Cliente sin sesión."""
    async with new_client() as client:
        yield client


@pytest.fixture
async def admin():
    """Cliente con sesión de admin."""
    async with login_as(ADMIN) as client:
        yield client


@pytest.fixture
async def reviewer():
    """Cliente con sesión de revisor."""
    async with login_as(REVIEWER) as client:
        yield client


@pytest.fixture
async def portfolio():
    """Ids de los subcontratistas asignados al revisor."""
    return (await db.users.find_one({"email": REVIEWER}))["subcontractor_ids"]
