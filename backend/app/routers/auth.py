"""Rutas de autenticación: login, logout y usuario actual."""
from fastapi import APIRouter, Depends, HTTPException, Response

from app import config, db
from app.deps import current_session, current_user
from app.schemas import LoginIn, UserOut
from app.security import verify_password
from app.services import sessions, throttle

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login", response_model=UserOut)
async def login(body: LoginIn, response: Response):
    """Valida credenciales, crea la sesión y deja el JWT en una cookie httpOnly."""
    email = body.email.strip().lower()
    if await throttle.is_blocked(email):
        raise HTTPException(429, f"Demasiados intentos fallidos. Intenta de nuevo en {config.LOGIN_BLOCK_MINUTES} minutos.")

    # Mismo error para email inexistente y contraseña incorrecta: no revela qué falló
    user = await db.users.find_one({"email": email})
    if not verify_password(body.password, user and user["password_hash"]):
        await throttle.register_failure(email)
        raise HTTPException(401, "Usuario o contraseña incorrectos. Revísalos e intenta de nuevo.")

    await throttle.clear_failures(email)
    token = await sessions.create_session(user)
    # httponly: JavaScript no puede leerla (XSS) | samesite=lax: no viaja en POST de otros sitios (CSRF)
    response.set_cookie(config.COOKIE_NAME, token, max_age=config.SESSION_MINUTES * 60,
                        httponly=True, samesite="lax", secure=config.COOKIE_SECURE, path="/")
    return user


@router.post("/logout", status_code=204)
async def logout(response: Response, session: dict = Depends(current_session)):
    """Revoca la sesión en el servidor y borra la cookie."""
    await sessions.revoke_session(session["id"])
    response.delete_cookie(config.COOKIE_NAME, path="/")


@router.get("/me", response_model=UserOut)
async def me(user: dict = Depends(current_user)):
    """Datos del usuario autenticado."""
    return user
