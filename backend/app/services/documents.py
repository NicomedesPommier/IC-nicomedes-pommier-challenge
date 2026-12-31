"""Consultas de documentos. Todas pasan por scope_filter: ahí vive la autorización."""
import asyncio
from datetime import datetime, timezone

from fastapi import HTTPException
from pymongo import ReturnDocument

from app import db

# REVIEWABLE: estados desde los que se puede aprobar o rechazar (un vencido no se revisa)
REVIEWABLE = ["pending", "approved", "rejected"]
# RISKY: estados que cuentan para el ranking de subcontratistas del resumen
RISKY = ["expired", "rejected"]
# STATUS_TEXT: estado -> texto en español para los mensajes de error
STATUS_TEXT = {"pending": "pendiente", "approved": "aprobado", "rejected": "rechazado", "expired": "vencido"}


def scope_filter(user: dict) -> dict:
    """Filtro Mongo con lo que el usuario puede ver: admin todo, revisor solo su cartera."""
    if user["role"] == "admin":
        return {}
    return {"subcontractor_id": {"$in": user["subcontractor_ids"]}}


def scoped(user: dict, **filters) -> dict:
    """Combina el alcance del usuario con filtros extra (ignora los que vienen en None)."""
    return {"$and": [scope_filter(user), {k: v for k, v in filters.items() if v is not None}]}


async def with_subcontractor(docs: list[dict]) -> list[dict]:
    """Agrega nombre y RUT del subcontratista a cada documento con UNA sola consulta
    (evita el N+1 de consultar un subcontratista por fila)."""
    ids = list({doc["subcontractor_id"] for doc in docs})
    subs = {sub["_id"]: sub async for sub in db.subcontractors.find({"_id": {"$in": ids}})}
    return [{**doc, "subcontractor": subs[doc["subcontractor_id"]]} for doc in docs]


async def list_documents(user: dict, status: str | None, subcontractor_id: str | None,
                         page: int, page_size: int) -> dict:
    """Página del listado. query: alcance + filtros | total: filas que cumplen el filtro."""
    query = scoped(user, status=status, subcontractor_id=subcontractor_id)
    cursor = db.documents.find(query).sort("folio", 1).skip((page - 1) * page_size).limit(page_size)
    total, docs = await asyncio.gather(db.documents.count_documents(query), cursor.to_list())
    return {"items": await with_subcontractor(docs), "total": total, "page": page, "page_size": page_size}


async def get_document(user: dict, folio: int) -> dict:
    """Detalle de un documento. Fuera del alcance responde 404 (no revela que existe)."""
    doc = await db.documents.find_one(scoped(user, folio=folio))
    if not doc:
        raise HTTPException(404, "Documento no encontrado")
    return (await with_subcontractor([doc]))[0]


async def get_neighbors(user: dict, folio: int, status: str | None, subcontractor_id: str | None) -> dict:
    """Folios anterior y siguiente al indicado, en el mismo orden y con los mismos filtros
    del listado. Permite recorrer documentos desde el detalle. También respeta el perfil."""
    filters = {"status": status, "subcontractor_id": subcontractor_id}
    previous, following = await asyncio.gather(
        db.documents.find_one(scoped(user, folio={"$lt": folio}, **filters), sort=[("folio", -1)]),
        db.documents.find_one(scoped(user, folio={"$gt": folio}, **filters), sort=[("folio", 1)]))
    return {"previous_folio": previous and previous["folio"], "next_folio": following and following["folio"]}


async def change_status(user: dict, folio: int, new_status: str, comment: str | None = None) -> dict:
    """Aprueba o rechaza de forma atómica: la condición de estado va en el mismo update,
    así dos revisores simultáneos no se pisan. Guarda quién revisó, cuándo y su motivo o comentario
    (cada revisión reemplaza el comentario anterior)."""
    allowed = {"$in": REVIEWABLE, "$ne": new_status}
    review = {"status": new_status, "reviewed_by": user["email"],
              "reviewed_at": datetime.now(timezone.utc), "review_comment": comment}
    doc = await db.documents.find_one_and_update(
        scoped(user, folio=folio, status=allowed), {"$set": review}, return_document=ReturnDocument.AFTER)
    if doc:
        return (await with_subcontractor([doc]))[0]
    # No se actualizó: o no existe/no es visible (404) o el estado no lo permite (409)
    current = await get_document(user, folio)
    raise HTTPException(409, f"El documento {folio} ya está {STATUS_TEXT[current['status']]} y no admite este cambio. "
                             "La pantalla se actualizó con su estado actual.")


async def get_summary(user: dict) -> dict:
    """Resumen de la Home: total, pendientes y top 5 de subcontratistas en riesgo."""
    total, pending, top = await asyncio.gather(
        db.documents.count_documents(scope_filter(user)),
        db.documents.count_documents(scoped(user, status="pending")),
        top_risky_subcontractors(user))
    return {"total": total, "pending": pending, "top_subcontractors": top}


async def top_risky_subcontractors(user: dict, limit: int = 5) -> list[dict]:
    """Los `limit` subcontratistas con más documentos vencidos o rechazados."""
    pipeline = [
        {"$match": scoped(user, status={"$in": RISKY})},
        {"$group": {"_id": "$subcontractor_id", "count": {"$sum": 1}}},
        {"$sort": {"count": -1, "_id": 1}},
        {"$limit": limit},
        {"$lookup": {"from": "subcontractors", "localField": "_id", "foreignField": "_id", "as": "sub"}},
        {"$unwind": "$sub"},
        {"$project": {"_id": 0, "id": "$_id", "name": "$sub.name", "rut": "$sub.rut", "count": 1}},
    ]
    cursor = await db.documents.aggregate(pipeline)
    return await cursor.to_list()


async def list_subcontractors(user: dict) -> list[dict]:
    """Subcontratistas para el filtro del listado (solo los que el usuario puede ver)."""
    query = {} if user["role"] == "admin" else {"_id": {"$in": user["subcontractor_ids"]}}
    return await db.subcontractors.find(query).sort("name", 1).to_list()


async def expire_overdue(today: str):
    """Marca como vencidos los pendientes cuya fecha ya pasó (se ejecuta al arrancar)."""
    await db.documents.update_many({"status": "pending", "due_date": {"$lt": today}}, {"$set": {"status": "expired"}})
