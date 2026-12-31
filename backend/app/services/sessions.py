"""Sesiones guardadas en Mongo: el JWT solo vale mientras su sesión exista."""
import secrets
from datetime import datetime, timedelta, timezone

from app import config, db
from app.security import create_token, decode_token


async def create_session(user: dict) -> str:
    """Crea la sesión en Mongo y devuelve el JWT que apunta a ella.
    session_id: id aleatorio de la sesión | expires_at: vencimiento (igual en JWT y Mongo)."""
    session_id = secrets.token_urlsafe(32)
    now = datetime.now(timezone.utc)
    expires_at = now + timedelta(minutes=config.SESSION_MINUTES)
    await db.sessions.insert_one(
        {"_id": session_id, "user_id": user["_id"], "created_at": now, "expires_at": expires_at})
    return create_token(str(user["_id"]), session_id, expires_at)


async def get_session(token: str) -> dict | None:
    """Valida el JWT y busca su sesión. Devuelve {"id", "user"} o None si fue revocada."""
    payload = decode_token(token)
    session = payload and await db.sessions.find_one({"_id": payload["sid"]})
    user = session and await db.users.find_one({"_id": session["user_id"]})
    return {"id": session["_id"], "user": user} if user else None


async def revoke_session(session_id: str):
    """Logout real: al borrar la sesión, el JWT deja de servir aunque no haya vencido."""
    await db.sessions.delete_one({"_id": session_id})
