"""Freno a la fuerza bruta: bloquea el login de un email tras varios intentos fallidos."""
from datetime import datetime, timedelta, timezone

from app import config, db


async def is_blocked(email: str) -> bool:
    """True si el email superó el máximo de intentos y el bloqueo sigue vigente."""
    attempt = await db.login_attempts.find_one({"_id": email})
    if attempt and attempt["expires_at"] <= datetime.now(timezone.utc):
        # El índice TTL puede tardar hasta un minuto en borrar: se limpia aquí
        await clear_failures(email)
        return False
    return bool(attempt) and attempt["count"] >= config.LOGIN_MAX_ATTEMPTS


async def register_failure(email: str):
    """Suma un intento fallido. El primero fija cuándo vence la ventana de bloqueo."""
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=config.LOGIN_BLOCK_MINUTES)
    await db.login_attempts.update_one(
        {"_id": email}, {"$inc": {"count": 1}, "$setOnInsert": {"expires_at": expires_at}}, upsert=True)


async def clear_failures(email: str):
    """Borra el contador (login correcto o ventana vencida)."""
    await db.login_attempts.delete_one({"_id": email})
