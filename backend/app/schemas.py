"""Formas de entrada y salida de la API. Lo que no está aquí no sale (p. ej. password_hash)."""
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, field_validator

# Status: estados posibles de un documento | ReviewStatus: los que puede fijar un usuario
Status = Literal["pending", "approved", "rejected", "expired"]
ReviewStatus = Literal["approved", "rejected"]


class LoginIn(BaseModel):
    """Credenciales del login. email: correo o nombre de usuario (p. ej. "admin")."""
    email: str = Field(max_length=254)
    password: str = Field(max_length=128)


class UserOut(BaseModel):
    """Datos del usuario que se muestran en la Home."""
    email: str
    name: str
    role: str


class SubcontractorOut(BaseModel):
    """Subcontratista. id se lee del _id de Mongo."""
    id: str = Field(validation_alias="_id")
    name: str
    rut: str


class DocumentOut(BaseModel):
    """Documento con su subcontratista. reviewed_*: quién y cuándo lo aprobó/rechazó.
    review_comment: motivo o comentario de esa revisión."""
    folio: int
    type: str
    due_date: str
    status: Status
    subcontractor: SubcontractorOut
    reviewed_by: str | None = None
    reviewed_at: datetime | None = None
    review_comment: str | None = None


class DocumentDetailOut(DocumentOut):
    """Detalle: el documento más los folios vecinos para recorrer el listado (None si no hay)."""
    previous_folio: int | None = None
    next_folio: int | None = None


class DocumentPage(BaseModel):
    """Página del listado. total: documentos que cumplen los filtros."""
    items: list[DocumentOut]
    total: int
    page: int
    page_size: int


class StatusChangeIn(BaseModel):
    """Nuevo estado pedido (solo aprobar o rechazar) y, opcional, el motivo o comentario."""
    status: ReviewStatus
    comment: str | None = Field(None, max_length=500)

    @field_validator("comment")
    @classmethod
    def clean_comment(cls, comment: str | None) -> str | None:
        """Quita espacios sobrantes; un comentario vacío se guarda como "sin comentario"."""
        return (comment or "").strip() or None


class TopSubcontractor(BaseModel):
    """Fila del ranking. count: documentos vencidos o rechazados."""
    id: str
    name: str
    rut: str
    count: int


class SummaryOut(BaseModel):
    """Resumen de la Home."""
    total: int
    pending: int
    top_subcontractors: list[TopSubcontractor]
