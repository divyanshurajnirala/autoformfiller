from __future__ import annotations

from typing import Dict, List


def log_interaction_tool(payload: Dict) -> Dict:
    return {
        "tool": "Log Interaction",
        "purpose": (
            "Summarizes rep free text or voice notes, extracts HCP entities, and creates a "
            "structured interaction draft ready for validation."
        ),
        "payload": payload,
    }


def edit_interaction_tool(payload: Dict) -> Dict:
    return {
        "tool": "Edit Interaction",
        "purpose": (
            "Applies user-requested corrections to the draft interaction while preserving an "
            "audit history of the original and updated values."
        ),
        "payload": payload,
    }


def hcp_lookup_tool(query: str) -> Dict:
    return {
        "tool": "HCP Lookup",
        "purpose": "Finds the target healthcare professional and aligns the record with CRM master data.",
        "query": query,
    }


def compliance_guard_tool(payload: Dict) -> Dict:
    return {
        "tool": "Compliance Guard",
        "purpose": (
            "Flags missing consent, off-label language, or mandatory capture gaps before save "
            "or submit actions."
        ),
        "payload": payload,
    }


def next_best_action_tool(payload: Dict) -> Dict:
    return {
        "tool": "Next Best Action",
        "purpose": (
            "Generates recommended follow-ups, next meetings, and approved content actions based "
            "on interaction context and sentiment."
        ),
        "payload": payload,
    }


def content_matcher_tool(payload: Dict) -> Dict:
    return {
        "tool": "Content Matcher",
        "purpose": "Suggests approved brochures, PDFs, and sample kits aligned to discussed topics.",
        "payload": payload,
    }


def required_tool_catalog() -> List[Dict]:
    return [
        log_interaction_tool({}),
        edit_interaction_tool({}),
        hcp_lookup_tool(""),
        compliance_guard_tool({}),
        next_best_action_tool({}),
        content_matcher_tool({}),
    ]
