"""Configuración de la app: todo se lee desde variables de entorno."""
import os

# MONGO_URL: dirección de MongoDB | MONGO_DB: nombre de la base de datos
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
MONGO_DB = os.getenv("MONGO_DB", "challenge")

# JWT_SECRET: clave para firmar los JWT. Sin valor por defecto: si falta, la app no arranca.
JWT_SECRET = os.environ["JWT_SECRET"]
JWT_ALGORITHM = "HS256"

# SESSION_MINUTES: duración de la sesión | COOKIE_NAME: cookie que guarda el JWT
# COOKIE_SECURE: True en producción (HTTPS), False en local (HTTP)
SESSION_MINUTES = int(os.getenv("SESSION_MINUTES", "480"))
COOKIE_NAME = "session_token"
COOKIE_SECURE = os.getenv("COOKIE_SECURE", "false").lower() == "true"

# LOGIN_MAX_ATTEMPTS: intentos fallidos permitidos | LOGIN_BLOCK_MINUTES: duración del bloqueo
LOGIN_MAX_ATTEMPTS = int(os.getenv("LOGIN_MAX_ATTEMPTS", "5"))
LOGIN_BLOCK_MINUTES = int(os.getenv("LOGIN_BLOCK_MINUTES", "15"))

# SEED_PASSWORD: contraseña de los dos usuarios del seed (la define el enunciado)
SEED_PASSWORD = os.getenv("SEED_PASSWORD", "MyChallenge2026$1")
