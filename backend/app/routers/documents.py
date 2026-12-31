"""Rutas de documentos y subcontratistas. Todas exigen sesión y respetan el perfil."""
from fastapi import APIRouter, Depends, Query

from app.deps import current_user
from app.schemas import DocumentDetailOut, DocumentOut, DocumentPage, StatusChangeIn, Status, SubcontractorOut, SummaryOut
from app.services import documents

router = APIRouter(prefix="/api", tags=["documents"], dependencies=[Depends(current_user)])


@router.get("/documents", response_model=DocumentPage)
async def list_documents(status: Status | None = None, subcontractor_id: str | None = None,
                         page: int = Query(1, ge=1), page_size: int = Query(20, ge=1, le=100),
                         user: dict = Depends(current_user)):
    """Listado paginado con filtros opcionales por estado y subcontratista."""
    return await documents.list_documents(user, status, subcontractor_id, page, page_size)


@router.get("/documents/summary", response_model=SummaryOut)
async def get_summary(user: dict = Depends(current_user)):
    """Resumen de la Home."""
    return await documents.get_summary(user)


@router.get("/documents/{folio}", response_model=DocumentDetailOut)
async def get_document(folio: int, status: Status | None = None, subcontractor_id: str | None = None,
                       user: dict = Depends(current_user)):
    """Detalle de un documento por folio. status y subcontractor_id son los filtros del listado:
    con ellos se calculan los folios anterior y siguiente."""
    doc = await documents.get_document(user, folio)
    return {**doc, **await documents.get_neighbors(user, folio, status, subcontractor_id)}


@router.patch("/documents/{folio}/status", response_model=DocumentOut)
async def change_status(folio: int, body: StatusChangeIn, user: dict = Depends(current_user)):
    """Aprueba o rechaza un documento, con un motivo o comentario opcional."""
    return await documents.change_status(user, folio, body.status, body.comment)


@router.get("/subcontractors", response_model=list[SubcontractorOut])
async def list_subcontractors(user: dict = Depends(current_user)):
    """Subcontratistas visibles para el usuario (alimenta el filtro)."""
    return await documents.list_subcontractors(user)
