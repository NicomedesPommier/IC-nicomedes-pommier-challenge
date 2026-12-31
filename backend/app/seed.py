"""Seed: carga usuarios, subcontratistas y documentos.
Uso: python -m app.seed          (no hace nada si ya hay datos)
     python -m app.seed --reset  (borra todo y vuelve a cargar)"""
import asyncio
import random
import sys
from datetime import date, timedelta
from itertools import product

from app import config, db
from app.security import hash_password

# Piezas para armar nombres de empresas (10 x 30 = 300 combinaciones únicas)
KINDS = ["Constructora", "Montajes", "Ingeniería", "Servicios", "Obras Civiles",
         "Electricidad", "Transportes", "Maestranza", "Climatización", "Excavaciones"]
PLACES = ["Andes", "El Maestro", "Pacífico", "Los Robles", "Austral", "Cordillera", "Maipo", "Norte Grande",
          "Los Alerces", "Santa Rosa", "Del Sur", "Atacama", "Biobío", "Aconcagua", "El Roble", "Patagonia",
          "Los Aromos", "San Cristóbal", "Elqui", "Ñuble", "Araucanía", "Los Lagos", "Colchagua", "Maule",
          "Tarapacá", "La Reina", "El Litoral", "Cachapoal", "Limarí", "Magallanes"]
SUFFIXES = ["SpA", "Ltda.", "S.A."]

# Tipos de documento y estados con su peso (probabilidad relativa) en el seed
TYPES = ["F30", "F30-1", "employment_contract", "payslip", "mutual_certificate"]
STATUS_WEIGHTS = {"pending": 40, "approved": 35, "rejected": 10, "expired": 15}

# BASE_ADMIN: usuario y contraseña del admin base de demostración (admin / admin)
BASE_ADMIN = "admin"


def rut_with_check_digit(number: int) -> str:
    """Devuelve el RUT con su dígito verificador real (algoritmo módulo 11)."""
    total = sum(int(digit) * (2 + i % 6) for i, digit in enumerate(reversed(str(number))))
    return f"{number}-{'0123456789K'[(11 - total % 11) % 11]}"


def build_subcontractors(rng: random.Random, count: int) -> list[dict]:
    """Genera `count` subcontratistas con id correlativo (sub-001...), nombre y RUT únicos."""
    names = rng.sample(list(product(KINDS, PLACES)), count)
    ruts = rng.sample(range(76_000_000, 78_000_000), count)
    return [{"_id": f"sub-{i:03d}", "name": f"{kind} {place} {rng.choice(SUFFIXES)}", "rut": rut_with_check_digit(rut)}
            for i, ((kind, place), rut) in enumerate(zip(names, ruts), start=1)]


def build_documents(rng: random.Random, count: int, subcontractors: list[dict], today: date) -> list[dict]:
    """Genera `count` documentos con folio correlativo desde 1001.
    weights: reparto desigual entre subcontratistas, para que el ranking del resumen tenga sentido.
    La fecha es coherente con el estado: solo los vencidos tienen fecha pasada."""
    weights = [rng.uniform(0.2, 3) for _ in subcontractors]
    documents = []
    for folio in range(1001, 1001 + count):
        status = rng.choices(list(STATUS_WEIGHTS), weights=list(STATUS_WEIGHTS.values()))[0]
        days = -rng.randint(1, 365) if status == "expired" else rng.randint(1, 540)
        documents.append({
            "folio": folio, "type": rng.choice(TYPES), "status": status,
            "due_date": (today + timedelta(days=days)).isoformat(),
            "subcontractor_id": rng.choices(subcontractors, weights=weights)[0]["_id"],
        })
    return documents


def build_users(subcontractors: list[dict]) -> list[dict]:
    """Los dos usuarios del enunciado más un admin base de demostración.
    Criterio del revisor: su cartera es 1 de cada 4 subcontratistas (sub-004, sub-008...).
    Queda guardada en el usuario, así es siempre la misma."""
    password_hash = hash_password(config.SEED_PASSWORD)
    portfolio = [sub["_id"] for sub in subcontractors[3::4]]
    return [
        # Admin base: entra con usuario "admin" y contraseña "admin" (su identificador no es un correo)
        {"email": BASE_ADMIN, "name": "Admin base", "role": "admin",
         "password_hash": hash_password(BASE_ADMIN), "subcontractor_ids": []},
        {"email": "admin@challenge.ai", "name": "Administrador", "role": "admin",
         "password_hash": password_hash, "subcontractor_ids": []},
        {"email": "revisor@challenge.ai", "name": "Revisor", "role": "reviewer",
         "password_hash": password_hash, "subcontractor_ids": portfolio},
    ]


async def seed(subcontractor_count: int = 200, document_count: int = 5000, reset: bool = False):
    """Carga los datos. rng con semilla fija: el seed genera siempre los mismos datos."""
    if reset:
        await db.client.drop_database(config.MONGO_DB)
    await db.ensure_indexes()
    if await db.users.count_documents({}):
        return print("Seed omitido: la base ya tiene datos.")

    rng = random.Random(42)
    subcontractors = build_subcontractors(rng, subcontractor_count)
    await db.subcontractors.insert_many(subcontractors)
    await db.documents.insert_many(build_documents(rng, document_count, subcontractors, date.today()))
    users = build_users(subcontractors)
    await db.users.insert_many(users)
    print(f"Seed listo: {subcontractor_count} subcontratistas, {document_count} documentos, {len(users)} usuarios.")


if __name__ == "__main__":
    asyncio.run(seed(reset="--reset" in sys.argv))
