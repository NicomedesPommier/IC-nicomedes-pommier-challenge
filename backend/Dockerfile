# Imagen del backend: FastAPI servido con uvicorn
FROM python:3.12-slim
WORKDIR /app

# Primero las dependencias: así Docker reutiliza esta capa si solo cambia el código
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Usuario sin privilegios para ejecutar la app
RUN useradd --create-home appuser
USER appuser

EXPOSE 8000
# Al arrancar: carga el seed (se omite si ya hay datos) y levanta la API
CMD ["sh", "-c", "python -m app.seed && uvicorn app.main:app --host 0.0.0.0 --port 8000"]
