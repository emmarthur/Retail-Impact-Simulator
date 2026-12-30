"""In-memory analysis jobs (single Render instance)."""
from __future__ import annotations

import threading
import uuid
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any, Literal, Optional

JobStatus = Literal["queued", "running", "completed", "failed"]


@dataclass
class JobRecord:
    job_id: str
    status: JobStatus
    created_at: str
    description: str
    report: str = ""
    sections: list[dict[str, str]] = field(default_factory=list)
    error: Optional[str] = None


_lock = threading.Lock()
_jobs: dict[str, JobRecord] = {}


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def create_job(description: str) -> JobRecord:
    job_id = str(uuid.uuid4())
    record = JobRecord(
        job_id=job_id,
        status="queued",
        created_at=_now_iso(),
        description=description,
    )
    with _lock:
        _jobs[job_id] = record
    return record


def get_job(job_id: str) -> Optional[JobRecord]:
    with _lock:
        return _jobs.get(job_id)


def update_job(job_id: str, **fields: Any) -> None:
    with _lock:
        record = _jobs.get(job_id)
        if not record:
            return
        for key, value in fields.items():
            setattr(record, key, value)
