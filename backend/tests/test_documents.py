"""Tests de documentos. El foco es la autorización: que el revisor nunca vea ni
modifique algo fuera de su cartera, por ninguna de las rutas."""
from app import db


async def folio_where(**query) -> int:
    """Folio de algún documento de la base que cumpla la condición."""
    return (await db.documents.find_one(query))["folio"]


async def test_admin_sees_all_documents(admin):
    """El admin ve los 60 documentos del seed de pruebas."""
    assert (await admin.get("/api/documents")).json()["total"] == 60


async def test_reviewer_sees_only_portfolio(reviewer, portfolio):
    """El revisor ve solo su cartera: el total coincide con la base y ninguna fila se escapa."""
    page = (await reviewer.get("/api/documents", params={"page_size": 100})).json()
    expected = await db.documents.count_documents({"subcontractor_id": {"$in": portfolio}})
    assert 0 < page["total"] == expected < 60
    assert all(doc["subcontractor"]["id"] in portfolio for doc in page["items"])


async def test_reviewer_cannot_reach_documents_outside_portfolio(reviewer, portfolio):
    """Fuera de cartera: el filtro no devuelve nada, y detalle y cambio de estado dan 404
    (404 y no 403, para no confirmar que el folio existe). El documento queda intacto."""
    outside = await db.documents.find_one({"subcontractor_id": {"$nin": portfolio}, "status": "pending"})
    folio, subcontractor_id = outside["folio"], outside["subcontractor_id"]

    assert (await reviewer.get("/api/documents", params={"subcontractor_id": subcontractor_id})).json()["total"] == 0
    assert (await reviewer.get(f"/api/documents/{folio}")).status_code == 404
    assert (await reviewer.patch(f"/api/documents/{folio}/status", json={"status": "approved"})).status_code == 404
    assert (await db.documents.find_one({"folio": folio}))["status"] == "pending"


async def test_summary_and_subcontractors_respect_profile(admin, reviewer, portfolio):
    """El resumen y el filtro de subcontratistas también se calculan dentro del perfil."""
    summary = (await reviewer.get("/api/documents/summary")).json()
    assert summary["total"] == await db.documents.count_documents({"subcontractor_id": {"$in": portfolio}})
    assert all(top["id"] in portfolio for top in summary["top_subcontractors"])

    assert len((await admin.get("/api/subcontractors")).json()) == 8
    assert {sub["id"] for sub in (await reviewer.get("/api/subcontractors")).json()} == set(portfolio)


async def test_summary_counts_match_database(admin):
    """Resumen del admin: total, pendientes y un top (máx. 5) ordenado de mayor a menor."""
    summary = (await admin.get("/api/documents/summary")).json()
    counts = [top["count"] for top in summary["top_subcontractors"]]
    worst = summary["top_subcontractors"][0]

    assert summary["total"] == 60
    assert summary["pending"] == await db.documents.count_documents({"status": "pending"})
    assert len(counts) <= 5 and counts == sorted(counts, reverse=True)
    assert worst["count"] == await db.documents.count_documents(
        {"subcontractor_id": worst["id"], "status": {"$in": ["expired", "rejected"]}})


async def test_filters_and_pagination(admin):
    """Filtros combinados + paginación: las páginas no se repiten y cada fila trae nombre y RUT."""
    params = {"status": "pending", "page_size": 5}
    first = (await admin.get("/api/documents", params={**params, "page": 1})).json()
    second = (await admin.get("/api/documents", params={**params, "page": 2})).json()
    folios = [doc["folio"] for doc in first["items"] + second["items"]]

    assert first["total"] == await db.documents.count_documents({"status": "pending"})
    assert len(folios) == len(set(folios)) == 10 and folios == sorted(folios)
    assert all(doc["status"] == "pending" for doc in first["items"])
    assert all(doc["subcontractor"]["name"] and doc["subcontractor"]["rut"] for doc in first["items"])

    subcontractor_id = first["items"][0]["subcontractor"]["id"]
    filtered = (await admin.get("/api/documents", params={**params, "subcontractor_id": subcontractor_id})).json()
    assert filtered["total"] == await db.documents.count_documents(
        {"status": "pending", "subcontractor_id": subcontractor_id})


async def test_invalid_filters_are_rejected(admin):
    """Parámetros inválidos responden 422 en vez de consultar la base con basura."""
    for params in ({"status": "inventado"}, {"page": 0}, {"page_size": 1000}):
        assert (await admin.get("/api/documents", params=params)).status_code == 422


async def test_approve_document_persists_and_records_reviewer(reviewer, portfolio):
    """Aprobar un pendiente de la cartera: cambia el estado y guarda quién lo revisó."""
    folio = await folio_where(status="pending", subcontractor_id={"$in": portfolio})
    response = await reviewer.patch(f"/api/documents/{folio}/status", json={"status": "approved"})

    assert response.status_code == 200
    detail = (await reviewer.get(f"/api/documents/{folio}")).json()
    assert detail["status"] == "approved" and detail["reviewed_by"] == "revisor@challenge.ai"


async def test_review_comment_is_saved_and_replaced(admin):
    """El motivo se guarda con la revisión; una revisión nueva sin motivo borra el anterior
    y uno demasiado largo se rechaza (422)."""
    folio = await folio_where(status="pending")
    url = f"/api/documents/{folio}/status"

    rejected = await admin.patch(url, json={"status": "rejected", "comment": "  Falta la firma  "})
    assert rejected.json()["review_comment"] == "Falta la firma"
    assert (await admin.get(f"/api/documents/{folio}")).json()["review_comment"] == "Falta la firma"

    assert (await admin.patch(url, json={"status": "approved"})).json()["review_comment"] is None
    assert (await admin.patch(url, json={"status": "rejected", "comment": "x" * 501})).status_code == 422


async def test_neighbors_follow_list_filters(admin):
    """Anterior y siguiente siguen el orden y los filtros del listado: con el filtro de
    pendientes, los vecinos son los folios pendientes más cercanos."""
    pending = [doc["folio"] async for doc in db.documents.find({"status": "pending"}).sort("folio", 1)]

    middle = (await admin.get(f"/api/documents/{pending[1]}", params={"status": "pending"})).json()
    assert (middle["previous_folio"], middle["next_folio"]) == (pending[0], pending[2])

    first = (await admin.get("/api/documents/1001")).json()
    assert (first["previous_folio"], first["next_folio"]) == (None, 1002)


async def test_neighbors_stay_inside_reviewer_portfolio(reviewer, portfolio):
    """Recorrer folios no puede sacar al revisor de su cartera: sus vecinos son siempre documentos suyos."""
    mine = [doc["folio"] async for doc in db.documents.find({"subcontractor_id": {"$in": portfolio}}).sort("folio", 1)]
    detail = (await reviewer.get(f"/api/documents/{mine[1]}")).json()
    assert (detail["previous_folio"], detail["next_folio"]) == (mine[0], mine[2])


async def test_status_change_rules(admin):
    """Reglas: un vencido no se revisa (409), repetir el estado es conflicto (409),
    y solo se puede pedir approved o rejected (422)."""
    expired, pending = await folio_where(status="expired"), await folio_where(status="pending")

    assert (await admin.patch(f"/api/documents/{expired}/status", json={"status": "approved"})).status_code == 409
    assert (await admin.patch(f"/api/documents/{pending}/status", json={"status": "rejected"})).status_code == 200
    assert (await admin.patch(f"/api/documents/{pending}/status", json={"status": "rejected"})).status_code == 409
    assert (await admin.patch(f"/api/documents/{pending}/status", json={"status": "pending"})).status_code == 422
    assert (await admin.patch("/api/documents/999999/status", json={"status": "approved"})).status_code == 404
