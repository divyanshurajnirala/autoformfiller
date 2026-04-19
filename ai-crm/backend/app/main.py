from __future__ import annotations

from typing import List

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from .agent import SYSTEM_ROLE, run_langgraph_agent
from .database import Base, engine, get_db
from .models import InteractionSubmission
from .schemas import (
    ChatLogRequest,
    InteractionSubmissionCreate,
    InteractionSubmissionRead,
)
from .tools import required_tool_catalog

app = FastAPI(
    title="AI-First CRM HCP Module",
    description="FastAPI scaffold for a LangGraph-driven HCP interaction logging agent.",
    version="0.2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    Base.metadata.create_all(bind=engine)


@app.get("/health")
def healthcheck() -> dict:
    return {"status": "ok", "agent": "langgraph-hcp-logger", "database": "postgresql"}


@app.get("/agent/role")
def agent_role() -> dict:
    return {"system_role": SYSTEM_ROLE, "tool_catalog": required_tool_catalog()}


@app.post("/agent/log-interaction")
def log_interaction(request: ChatLogRequest):
    return run_langgraph_agent(request)


@app.post("/interactions", response_model=InteractionSubmissionRead)
def create_interaction(
    payload: InteractionSubmissionCreate,
    db: Session = Depends(get_db),
) -> InteractionSubmission:
    interaction = InteractionSubmission(**payload.model_dump())
    db.add(interaction)
    db.commit()
    db.refresh(interaction)
    return interaction


@app.get("/interactions", response_model=List[InteractionSubmissionRead])
def list_interactions(db: Session = Depends(get_db)) -> list[InteractionSubmission]:
    return (
        db.query(InteractionSubmission)
        .order_by(InteractionSubmission.created_at.desc(), InteractionSubmission.id.desc())
        .all()
    )
