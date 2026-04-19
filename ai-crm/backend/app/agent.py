from __future__ import annotations

from datetime import datetime

from .schemas import AgentResponse, ChatLogRequest, InteractionRecord, ToolEvent
from .tools import (
    compliance_guard_tool,
    content_matcher_tool,
    edit_interaction_tool,
    hcp_lookup_tool,
    log_interaction_tool,
    next_best_action_tool,
)


SYSTEM_ROLE = """
You are the LangGraph CRM orchestration agent for HCP interaction logging.

Responsibilities:
1. Convert free-text field updates into a structured interaction record.
2. Decide which tool to call next based on missing fields and rep intent.
3. Preserve editability, auditability, and compliance-safe data capture.
4. Return only structured JSON compatible with the InteractionRecord schema.

Preferred model:
- Groq gemma2-9b-it for fast extraction
- Groq llama-3.3-70b-versatile for longer interaction context if needed
""".strip()


def _simple_extract(request: ChatLogRequest) -> InteractionRecord:
    draft = request.draft_record or InteractionRecord()
    text = request.user_input.lower()
    now = datetime.now()

    hcp_name = draft.hcp_name
    if "dr." in text or "doctor" in text:
        token = request.user_input.replace("Doctor", "Dr.").split("Dr.")[-1].split(",")[0].strip()
        if token:
            hcp_name = f"Dr. {token}"

    interaction_type = draft.interaction_type
    for option in ["Meeting", "Call", "Email", "Conference", "WhatsApp"]:
        if option.lower() in text:
            interaction_type = option
            break

    sentiment = draft.sentiment
    if "positive" in text or "interested" in text or "supportive" in text:
        sentiment = "Positive"
    elif "negative" in text or "skeptical" in text or "concerned" in text:
        sentiment = "Negative"
    else:
        sentiment = "Neutral"

    topics_discussed = draft.topics_discussed
    if "discussed" in text:
        topics_discussed = request.user_input.split("discussed", 1)[-1].split(".")[0].strip()

    outcomes = draft.outcomes
    if "requested" in text:
        outcomes = request.user_input.split("requested", 1)[-1].split(".")[0].strip()

    follow_up_actions = draft.follow_up_actions
    if "follow up" in text:
        follow_up_actions = request.user_input.split("follow up", 1)[-1].strip(" .:-")

    materials_shared = draft.materials_shared
    if any(term in text for term in ["brochure", "pdf", "deck"]):
        materials_shared = ["Product efficacy brochure"]

    samples_distributed = draft.samples_distributed
    if "sample" in text:
        samples_distributed = ["Starter sample kit"]

    return InteractionRecord(
        hcp_name=hcp_name,
        interaction_type=interaction_type,
        date=draft.date or now.strftime("%Y-%m-%d"),
        time=draft.time or now.strftime("%H:%M"),
        attendees=draft.attendees,
        topics_discussed=topics_discussed,
        materials_shared=materials_shared,
        samples_distributed=samples_distributed,
        sentiment=sentiment,
        outcomes=outcomes,
        follow_up_actions=follow_up_actions,
    )


def run_langgraph_agent(request: ChatLogRequest) -> AgentResponse:
    extracted = _simple_extract(request)

    tools = [
        ToolEvent(name="Log Interaction", purpose=log_interaction_tool(request.model_dump())["purpose"]),
        ToolEvent(name="HCP Lookup", purpose=hcp_lookup_tool(extracted.hcp_name)["purpose"]),
        ToolEvent(
            name="Compliance Guard",
            purpose=compliance_guard_tool(extracted.model_dump())["purpose"],
        ),
        ToolEvent(
            name="Next Best Action",
            purpose=next_best_action_tool(extracted.model_dump())["purpose"],
        ),
    ]

    if request.draft_record:
        tools.insert(
            1,
            ToolEvent(
                name="Edit Interaction",
                purpose=edit_interaction_tool(request.model_dump())["purpose"],
            ),
        )

    if extracted.materials_shared or extracted.samples_distributed:
        tools.append(
            ToolEvent(
                name="Content Matcher",
                purpose=content_matcher_tool(extracted.model_dump())["purpose"],
            )
        )

    missing_fields = [
        field_name
        for field_name, value in extracted.model_dump().items()
        if field_name not in {"date", "time", "interaction_type", "sentiment"} and not value
    ]

    confidence = max(0.48, 0.94 - (len(missing_fields) * 0.08))
    summary = (
        "LangGraph orchestrated extraction, validation, and follow-up planning for the HCP interaction."
    )

    return AgentResponse(
        summary=summary,
        confidence=round(confidence, 2),
        extracted_record=extracted,
        missing_fields=missing_fields,
        tools_used=tools,
        suggested_follow_ups=[
            "Schedule a follow-up interaction within 2 weeks.",
            "Send approved efficacy material after medical/legal review.",
            "Capture any sample response in the next visit.",
        ],
    )
