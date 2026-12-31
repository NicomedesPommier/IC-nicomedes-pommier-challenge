"""Conexión a MongoDB, colecciones e índices."""
from pymongo import AsyncMongoClient

from app import config

# client: conexión única reutilizada por toda la app (tz_aware: fechas siempre en UTC)
client = AsyncMongoClient(config.MONGO_URL, tz_aware=True)
db = client[config.MONGO_DB]

# Colecciones: usuarios, sesiones activas, intentos de login, documentos y subcontratistas
users = db.users
sessions = db.sessions
login_attempts = db.login_attempts
documents = db.documents
subcontractors = db.subcontractors


async def ensure_indexes():
    """Crea los índices (es idempotente: se puede llamar en cada arranque)."""
    await users.create_index("email", unique=True)
    # Índices TTL: Mongo borra solo las sesiones y bloqueos cuando pasa expires_at
    await sessions.create_index("expires_at", expireAfterSeconds=0)
    await login_attempts.create_index("expires_at", expireAfterSeconds=0)
    # Índices del listado: cubren los filtros (estado, subcontratista) y el orden por folio
    await documents.create_index("folio", unique=True)
    await documents.create_index([("status", 1), ("folio", 1)])
    await documents.create_index([("subcontractor_id", 1), ("status", 1), ("folio", 1)])
