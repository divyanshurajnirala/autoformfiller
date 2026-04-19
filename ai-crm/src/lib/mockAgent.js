const interactionTypes = ["Meeting", "Call", "Email", "Conference", "WhatsApp"];
const sentiments = ["Positive", "Neutral", "Negative"];

function extractValue(pattern, text) {
  const match = text.match(pattern);
  return match?.[1]?.trim() || "";
}

function inferSentiment(text) {
  const lower = text.toLowerCase();

  if (/(excited|supportive|positive|interested|keen|happy)/.test(lower)) {
    return "Positive";
  }

  if (/(concerned|skeptical|negative|resistant|upset|declined)/.test(lower)) {
    return "Negative";
  }

  return "";
}

function inferToolsUsed(text) {
  const tools = ["Log Interaction", "Compliance Guard", "Next Best Action"];

  if (/edit|change|update|correct/i.test(text)) {
    tools.push("Edit Interaction");
  }

  if (/sample|brochure|pdf|material/i.test(text)) {
    tools.push("Content Matcher");
  }

  return tools;
}

export function runMockAgent(input) {
  const lower = input.toLowerCase();
  const explicitInteractionType = interactionTypes.find((type) => lower.includes(type.toLowerCase()));
  const explicitSentiment =
    sentiments.find((sentiment) => lower.includes(sentiment.toLowerCase())) || inferSentiment(input);

  const extracted = {
    hcpName: extractValue(/(?:dr\.?|doctor)\s+([a-z\s]+)/i, input)
      ? `Dr. ${extractValue(/(?:dr\.?|doctor)\s+([a-z\s]+)/i, input)
          .split(" ")
          .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
          .join(" ")}`
      : "",
    interactionType: explicitInteractionType || "",
    date: extractValue(/date:\s*([^.;\n]+)/i, input),
    time: extractValue(/time:\s*([^.;\n]+)/i, input),
    attendees: extractValue(/attendees?:\s*([^.;\n]+)/i, input),
    topicsDiscussed:
      extractValue(/discussed\s+([^.;\n]+)/i, input) ||
      extractValue(/topics?:\s*([^.;\n]+)/i, input),
    sentiment: explicitSentiment,
    outcomes:
      extractValue(/outcome[s]?:\s*([^.;\n]+)/i, input) ||
      extractValue(/(?:agreed|decided|requested)\s+([^.;\n]+)/i, input),
    followUpActions:
      extractValue(/follow[- ]?up(?: action)?s?:\s*([^.;\n]+)/i, input) ||
      extractValue(/next step[s]?:\s*([^.;\n]+)/i, input),
  };

  const missingFields = ["hcpName", "topicsDiscussed", "outcomes"].filter((field) => !extracted[field]);
  const confidence = Math.max(0.45, 0.95 - missingFields.length * 0.08);

  return {
    extracted,
    confidence: Number(confidence.toFixed(2)),
    missingFields,
    toolsUsed: inferToolsUsed(input),
    suggestedFollowUps: [
      "Schedule follow-up meeting in 2 weeks.",
      "Send approved efficacy PDF to the HCP.",
      "Capture any sample utilization feedback during the next visit.",
    ],
    summary:
      missingFields.length > 0
        ? "LangGraph agent updated the detected fields and preserved the rest of the form."
        : "LangGraph agent updated the form with the new interaction details.",
  };
}
