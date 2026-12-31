"""Dependencias de FastAPI: obtienen la sesión y el usuario de cada request."""
from fastapi import Depends, HTTPException, Request

from app import config
from app.services.sessions import get_session

# CLEAR_COOKIE: cabecera que borra la cookie; va en cada 401 para que el navegador
# no se quede con un token muerto (evita un bucle de redirecciones en el frontend)
CLEAR_COOKIE = {"Set-Cookie": f"{config.COOKIE_NAME}=; Max-Age=0; Path=/; HttpOnly; SameSite=lax"}


async def current_session(request: Request) -> dict:
    """Lee el JWT de la cookie y exige una sesión viva. Si no, responde 401."""
    token = request.cookies.get(config.COOKIE_NAME)
    session = token and await get_session(token)
    if not session:
        raise HTTPException(401, "No autenticado", headers=CLEAR_COOKIE)
    return session


async def current_user(session: dict = Depends(current_session)) -> dict:
    """Usuario dueño de la sesión (se lee de Mongo en cada request: permisos siempre al día)."""
    return session["user"]
