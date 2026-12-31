"""Primitivas de seguridad: hash de contraseñas (argon2) y firma/verificación de JWT."""
import secrets
from datetime import datetime, timezone

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import Argon2Error, InvalidHashError

from app import config

# hasher: argon2id con los parámetros recomendados por la librería
hasher = PasswordHasher()
# DUMMY_HASH: hash falso para gastar el mismo tiempo cuando el email no existe
DUMMY_HASH = hasher.hash(secrets.token_hex(16))


def hash_password(password: str) -> str:
    """Devuelve el hash argon2 de la contraseña."""
    return hasher.hash(password)


def verify_password(password: str, password_hash: str | None) -> bool:
    """Compara contraseña y hash. Sin hash (usuario inexistente) verifica igual contra
    DUMMY_HASH para que la respuesta tarde lo mismo y no revele si el email existe."""
    try:
        hasher.verify(password_hash or DUMMY_HASH, password)
        return password_hash is not None
    except (Argon2Error, InvalidHashError):
        return False


def create_token(user_id: str, session_id: str, expires_at: datetime) -> str:
    """Firma un JWT. sub: id del usuario | sid: id de la sesión en Mongo | exp: vencimiento."""
    payload = {"sub": user_id, "sid": session_id, "iat": datetime.now(timezone.utc), "exp": expires_at}
    return jwt.encode(payload, config.JWT_SECRET, algorithm=config.JWT_ALGORITHM)


def decode_token(token: str) -> dict | None:
    """Devuelve el payload si la firma y el vencimiento son válidos; si no, None.
    Se fija el algoritmo para que nadie pueda cambiarlo (p. ej. a "none")."""
    try:
        return jwt.decode(token, config.JWT_SECRET, algorithms=[config.JWT_ALGORITHM],
                          options={"require": ["exp", "sub", "sid"]})
    except jwt.InvalidTokenError:
        return None
