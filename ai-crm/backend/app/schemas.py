from __future__ import annotations

from datetime import datetime
from typing import List, Literal

from pydantic import BaseModel, Field, ConfigDict


class InteractionRecord(BaseModel):
    hcp_name: str = ""
    interaction_type: Literal["Meeting", "Call", "Email", "Conference", "WhatsApp"] = "Meeting"
    date: str = ""
    time: str = ""
    attendees: str = ""
    topics_discussed: str = ""
    materials_shared: List[str] = Field(default_factory=list)
    samples_distributed: List[str] = Field(default_factory=list)
    sentiment: Literal["Positive", "Neutral", "Negative"] = "Neutral"
    outcomes: str = ""
    follow_up_actions: str = ""


class ChatLogRequest(BaseModel):
    user_input: str
    draft_record: InteractionRecord | None = None


class ToolEvent(BaseModel):
    name: str
    purpose: str


class AgentResponse(BaseModel):
    summary: str
    confidence: float
    extracted_record: InteractionRecord
    missing_fields: List[str]
    tools_used: List[ToolEvent]
    suggested_follow_ups: List[str]


class InteractionSubmissionCreate(InteractionRecord):
    pass


class InteractionSubmissionRead(InteractionRecord):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
