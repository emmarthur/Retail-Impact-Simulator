"""HTTP API for the Retail Impact Simulator web UI."""
import asyncio
import os
import threading
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from analysis_service import run_analysis
from job_store import create_job, get_job, update_job

app = FastAPI(
    title="Retail Impact Simulator API",
    description="Runs CrewAI specialist agents against the MCP data server.",
    version="1.0.0",
)

allowed_origins = os.getenv("CORS_ORIGINS", "*").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in allowed_origins if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AnalyzeRequest(BaseModel):
    description: str = Field(
        ...,
        min_length=40,
        max_length=8000,
        description="Retail business or project description to analyze.",
    )


class Section(BaseModel):
    id: str
    title: str
    content: str


class AnalyzeResponse(BaseModel):
    report: str
    sections: list[Section]
    success: bool


class JobStartResponse(BaseModel):
    job_id: str
    status: str


class JobStatusResponse(BaseModel):
    job_id: str
    status: str
    report: str = ""
    sections: list[Section] = []
    error: Optional[str] = None


def _run_job(job_id: str, description: str) -> None:
    update_job(job_id, status="running")
    try:
        result = run_analysis(description)
        if not result.get("success", True):
            update_job(
                job_id,
                status="failed",
                error=result.get("report", "Analysis failed."),
            )
            return
        update_job(
            job_id,
            status="completed",
            report=result.get("report", ""),
            sections=result.get("sections", []),
        )
    except Exception as exc:
        update_job(job_id, status="failed", error=str(exc))


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "service": "retail-impact-simulator-api"}


@app.post("/api/jobs", response_model=JobStartResponse)
async def start_job(request: AnalyzeRequest) -> JobStartResponse:
    if not os.getenv("OPENAI_API_KEY"):
        raise HTTPException(
            status_code=503,
            detail="OPENAI_API_KEY is not configured on the API server.",
        )
    record = create_job(request.description)
    thread = threading.Thread(
        target=_run_job,
        args=(record.job_id, request.description),
        daemon=True,
    )
    thread.start()
    return JobStartResponse(job_id=record.job_id, status=record.status)


@app.get("/api/jobs/{job_id}", response_model=JobStatusResponse)
def job_status(job_id: str) -> JobStatusResponse:
    record = get_job(job_id)
    if not record:
        raise HTTPException(status_code=404, detail="Job not found.")
    return JobStatusResponse(
        job_id=record.job_id,
        status=record.status,
        report=record.report,
        sections=record.sections,
        error=record.error,
    )


@app.post("/api/analyze", response_model=AnalyzeResponse)
async def analyze(request: AnalyzeRequest) -> AnalyzeResponse:
    if not os.getenv("OPENAI_API_KEY"):
        raise HTTPException(
            status_code=503,
            detail="OPENAI_API_KEY is not configured on the API server.",
        )

    try:
        result = await asyncio.to_thread(run_analysis, request.description)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    if not result.get("success", True):
        raise HTTPException(
            status_code=502,
            detail=result.get("report", "Analysis failed."),
        )

    return AnalyzeResponse(
        report=result.get("report", ""),
        sections=result.get("sections", []),
        success=bool(result.get("success", True)),
    )


@app.get("/api/config")
def public_config() -> dict:
    mcp_url: Optional[str] = os.getenv("MCP_URL")
    return {
        "mcp_url": mcp_url,
        "requires_openai": True,
    }
