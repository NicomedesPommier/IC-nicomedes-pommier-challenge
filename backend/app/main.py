"""Punto de entrada: crea la app, prepara la base y conecta las rutas."""
from contextlib import asynccontextmanager
from datetime import date

from fastapi import FastAPI

from app.db import ensure_indexes
from app.routers import auth, documents
from app.services.documents import expire_overdue


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Al arrancar: crea índices y marca como vencidos los pendientes con fecha pasada."""
    await ensure_indexes()
    await expire_overdue(date.today().isoformat())
    yield


app = FastAPI(title="Control de documentos de cumplimiento", lifespan=lifespan)
app.include_router(auth.router)
app.include_router(documents.router)


@app.get("/api/health")
async def health():
    """Usado por docker compose para saber si el backend está listo."""
    return {"status": "ok"}
