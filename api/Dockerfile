FROM python:3.11-slim

WORKDIR /app

COPY api/requirements.txt /app/api/requirements.txt
COPY client/requirements.txt /app/client/requirements.txt
RUN pip install --no-cache-dir -r /app/api/requirements.txt -r /app/client/requirements.txt

COPY api /app/api
COPY client /app/client

ENV PYTHONUNBUFFERED=1
WORKDIR /app/api

EXPOSE 8080
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8080"]
