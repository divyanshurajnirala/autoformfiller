from __future__ import annotations

from datetime import datetime

from sqlalchemy import DateTime, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.types import JSON

from .database import Base


class InteractionSubmission(Base):
    __tablename__ = "interaction_submissions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    hcp_name: Mapped[str] = mapped_column(String(255), nullable=False)
    interaction_type: Mapped[str] = mapped_column(String(50), nullable=False)
    date: Mapped[str] = mapped_column(String(20), nullable=False)
    time: Mapped[str] = mapped_column(String(20), nullable=False)
    attendees: Mapped[str] = mapped_column(Text, default="", nullable=False)
    topics_discussed: Mapped[str] = mapped_column(Text, default="", nullable=False)
    materials_shared: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    samples_distributed: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    sentiment: Mapped[str] = mapped_column(String(20), nullable=False)
    outcomes: Mapped[str] = mapped_column(Text, default="", nullable=False)
    follow_up_actions: Mapped[str] = mapped_column(Text, default="", nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
