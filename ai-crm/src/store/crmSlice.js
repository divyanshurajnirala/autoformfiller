import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

function formatDate(date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatTime(date) {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

function createFormState() {
  const now = new Date();

  return {
    hcp_name: "",
    interaction_type: "Meeting",
    date: formatDate(now),
    time: formatTime(now),
    attendees: "",
    topics: [],
    sentiment: "Neutral",
    follow_ups: [],
    outcomes: "",
  };
}

export const submitInteraction = createAsyncThunk(
  "crm/submitInteraction",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE}/interactions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorPayload = await response.json().catch(() => ({}));
        return rejectWithValue(errorPayload.detail || "Unable to save interaction.");
      }

      return response.json();
    } catch (error) {
      return rejectWithValue(error.message || "Backend is not reachable.");
    }
  }
);

const initialState = {
  ...createFormState(),
  chat: {
    input: "",
    messages: [
      {
        id: "assistant-seed",
        role: "assistant",
        content:
          "Describe the HCP interaction in natural language. I will extract the structured fields, highlight anything missing, and keep the form editable.",
      },
    ],
  },
  agent: {
    status: "Ready to capture a field interaction.",
    confidence: 0,
    missingFields: ["hcpName", "topicsDiscussed", "outcomes"],
    toolsUsed: [],
    suggestedFollowUps: [
      "Schedule a clinical follow-up within 2 weeks.",
      "Share the efficacy leave-behind after approval.",
      "Confirm whether samples are required in the next visit.",
    ],
  },
  submission: {
    status: "idle",
    error: "",
    lastSavedId: null,
  },
};

const editableFields = {
  hcp_name: true,
  interaction_type: true,
  date: true,
  time: true,
  attendees: true,
  topics: true,
  sentiment: true,
  follow_ups: true,
  outcomes: true,
};

function setFieldValue(state, field, value) {
  if (field === "topics") {
    state.topics = value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    return;
  }

  if (field === "follow_ups") {
    state.follow_ups = value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    return;
  }

  state[field] = value;
}

const crmSlice = createSlice({
  name: "crm",
  initialState,
  reducers: {
    setChatInput: (state, action) => {
      state.chat.input = action.payload;
    },
    appendMessage: (state, action) => {
      state.chat.messages.push(action.payload);
    },
    updateFormField: (state, action) => {
      const { field, value } = action.payload;

      if (!editableFields[field]) {
        return;
      }

      setFieldValue(state, field, value);
      state.submission.status = "idle";
      state.submission.error = "";
    },
    applyAgentExtraction: (state, action) => {
      const { extracted, summary, confidence, missingFields, toolsUsed, suggestedFollowUps } =
        action.payload;

      if (extracted.hcpName) {
        state.hcp_name = extracted.hcpName;
      }

      if (extracted.interactionType) {
        state.interaction_type = extracted.interactionType;
      }

      if (extracted.date) {
        state.date = extracted.date;
      }

      if (extracted.time) {
        state.time = extracted.time;
      }

      if (extracted.attendees) {
        state.attendees = extracted.attendees;
      }

      if (extracted.topicsDiscussed) {
        state.topics = [extracted.topicsDiscussed];
      }

      if (extracted.sentiment) {
        state.sentiment = extracted.sentiment;
      }

      if (extracted.followUpActions) {
        state.follow_ups = [extracted.followUpActions];
      }

      if (extracted.outcomes) {
        state.outcomes = extracted.outcomes;
      }

      state.agent.status = summary;
      state.agent.confidence = confidence;
      state.agent.missingFields = missingFields;
      state.agent.toolsUsed = toolsUsed;
      state.agent.suggestedFollowUps = suggestedFollowUps;
      state.submission.status = "idle";
      state.submission.error = "";
    },
    resetCRM: (state) => {
      Object.assign(state, {
        ...createFormState(),
        chat: state.chat,
        agent: {
          ...state.agent,
          status: "Ready to capture a field interaction.",
          confidence: 0,
          missingFields: ["hcpName", "topicsDiscussed", "outcomes"],
          toolsUsed: [],
        },
        submission: {
          status: "idle",
          error: "",
          lastSavedId: null,
        },
      });
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitInteraction.pending, (state) => {
        state.submission.status = "saving";
        state.submission.error = "";
      })
      .addCase(submitInteraction.fulfilled, (state, action) => {
        const freshForm = createFormState();
        Object.assign(state, freshForm);
        state.submission.status = "saved";
        state.submission.error = "";
        state.submission.lastSavedId = action.payload.id;
      })
      .addCase(submitInteraction.rejected, (state, action) => {
        state.submission.status = "error";
        state.submission.error = action.payload || "Unable to save interaction.";
      });
  },
});

export const {
  setChatInput,
  appendMessage,
  updateFormField,
  applyAgentExtraction,
  resetCRM,
} = crmSlice.actions;

export default crmSlice.reducer;
