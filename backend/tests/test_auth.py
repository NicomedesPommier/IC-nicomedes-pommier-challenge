"""Tests de autenticación. Cubren lo que más duele si falla: que alguien entre sin
permiso o que una sesión cerrada siga sirviendo."""
from datetime import datetime, timedelta, timezone

import jwt
import pytest

from app import config, db
from tests.conftest import ADMIN, PASSWORD, login_as, new_client

# PROTECTED: todas las rutas privadas (método, url). Solo el login es público.
PROTECTED = [
    ("GET", "/api/auth/me"), ("POST", "/api/auth/logout"), ("GET", "/api/documents"),
    ("GET", "/api/documents/summary"), ("GET", "/api/documents/1001"),
    ("PATCH", "/api/documents/1001/status"), ("GET", "/api/subcontractors"),
]


def forged_token(secret: str = config.JWT_SECRET, minutes: int = 60, **claims) -> str:
    """Arma un JWT a mano para probar tokens falsos o vencidos."""
    payload = {"sub": "x", "sid": "x", "exp": datetime.now(timezone.utc) + timedelta(minutes=minutes), **claims}
    return jwt.encode(payload, secret, algorithm="HS256")


async def test_login_sets_httponly_cookie_and_returns_user(anonymous):
    """Login correcto: cookie httpOnly y datos del usuario sin el hash de la contraseña."""
    response = await anonymous.post("/api/auth/login", json={"email": ADMIN, "password": PASSWORD})
    assert response.status_code == 200
    assert response.json() == {"email": ADMIN, "name": "Administrador", "role": "admin"}
    assert "httponly" in response.headers["set-cookie"].lower()
    assert (await anonymous.get("/api/auth/me")).json()["email"] == ADMIN


async def test_base_admin_logs_in_with_username(anonymous):
    """El admin base entra con usuario y contraseña "admin" y ve todos los documentos."""
    response = await anonymous.post("/api/auth/login", json={"email": "admin", "password": "admin"})
    assert response.status_code == 200 and response.json()["role"] == "admin"
    assert (await anonymous.get("/api/documents")).json()["total"] == 60


@pytest.mark.parametrize("email, password", [(ADMIN, "incorrecta"), ("nadie@challenge.ai", PASSWORD)])
async def test_login_fails_with_same_error(anonymous, email, password):
    """Contraseña mala y email inexistente responden igual: no se revela cuál falló."""
    response = await anonymous.post("/api/auth/login", json={"email": email, "password": password})
    assert response.status_code == 401
    assert response.json() == {"detail": "Usuario o contraseña incorrectos. Revísalos e intenta de nuevo."}
    assert "set-cookie" not in response.headers


@pytest.mark.parametrize("method, url", PROTECTED)
async def test_private_routes_require_session(anonymous, method, url):
    """Sin sesión, toda ruta privada responde 401."""
    assert (await anonymous.request(method, url)).status_code == 401


async def test_logout_revokes_token_on_server(admin):
    """El requisito central: tras el logout, el MISMO token (aún sin vencer) ya no sirve."""
    token = admin.cookies[config.COOKIE_NAME]
    assert (await admin.post("/api/auth/logout")).status_code == 204

    async with new_client() as attacker:
        attacker.cookies.set(config.COOKIE_NAME, token)
        assert (await attacker.get("/api/auth/me")).status_code == 401
    assert await db.sessions.count_documents({}) == 0


async def test_logout_only_closes_its_own_session(admin):
    """Cerrar sesión en un dispositivo no cierra la del otro."""
    async with login_as(ADMIN) as other_device:
        await admin.post("/api/auth/logout")
        assert (await other_device.get("/api/auth/me")).status_code == 200


@pytest.mark.parametrize("token", [
    "no-es-un-jwt",
    forged_token(secret="otro-secreto-distinto-de-al-menos-32-caracteres"),  # firma falsa
    forged_token(minutes=-5),                                                  # vencido
    forged_token(),                                                            # firma válida, sesión inexistente
    jwt.encode({"sub": "x", "sid": "x"}, None, algorithm="none"),             # sin firma
])
async def test_invalid_tokens_are_rejected(anonymous, token):
    """Tokens falsos, vencidos o sin sesión en el servidor: 401 y se borra la cookie."""
    anonymous.cookies.set(config.COOKIE_NAME, token)
    response = await anonymous.get("/api/auth/me")
    assert response.status_code == 401
    assert "max-age=0" in response.headers["set-cookie"].lower()


async def test_login_blocks_after_too_many_failures(anonymous):
    """Tras el máximo de fallos, se bloquea el login."""
    for _ in range(config.LOGIN_MAX_ATTEMPTS):
        await anonymous.post("/api/auth/login", json={"email": ADMIN, "password": "incorrecta"})
    response = await anonymous.post("/api/auth/login", json={"email": ADMIN, "password": PASSWORD})
    assert response.status_code == 429
