import { useDispatch, useSelector } from "react-redux";
import { submitInteraction, updateFormField } from "../store/crmSlice";

function TextInput({ label, value, onChange, placeholder }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input className="field-control" value={value} onChange={onChange} placeholder={placeholder} />
    </label>
  );
}

function TextAreaInput({ label, value, onChange, placeholder }) {
  return (
    <label className="field">
      <span>{label}</span>
      <textarea
        className="field-control field-control--textarea"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
    </label>
  );
}

export default function FormView() {
  const dispatch = useDispatch();
  const crm = useSelector((state) => state.crm);
  const topics = crm?.topics?.join(", ");
  const followUps = crm?.follow_ups?.join(", ");

  const updateField = (field) => (event) =>
    dispatch(updateFormField({ field, value: event.target.value }));

  const handleSubmit = () => {
    dispatch(
      submitInteraction({
        hcp_name: crm.hcp_name,
        interaction_type: crm.interaction_type,
        date: crm.date,
        time: crm.time,
        attendees: crm.attendees,
        topics_discussed: topics,
        materials_shared: [],
        samples_distributed: [],
        sentiment: crm.sentiment,
        outcomes: crm.outcomes,
        follow_up_actions: followUps,
      })
    );
  };

  return (
    <section className="panel panel--form">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Interaction Details</p>
          <h1>Log HCP Interaction</h1>
        </div>
        <div className="confidence-pill">
          <span>Agent confidence</span>
          <strong>{Math.round((crm?.agent?.confidence || 0) * 100)}%</strong>
        </div>
      </div>

      <div className="form-grid">
        <TextInput
          label="HCP Name"
          value={crm.hcp_name}
          onChange={updateField("hcp_name")}
          placeholder="Search or select HCP..."
        />
        <label className="field">
          <span>Interaction Type</span>
          <select
            className="field-control"
            value={crm.interaction_type}
            onChange={updateField("interaction_type")}
          >
            {["Meeting", "Call", "Email", "Conference", "WhatsApp"].map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        <TextInput label="Date" value={crm.date} onChange={updateField("date")} placeholder="19-Apr-2026" />
        <TextInput label="Time" value={crm.time} onChange={updateField("time")} placeholder="06:30 PM" />
      </div>

      <TextInput
        label="Attendees"
        value={crm.attendees}
        onChange={updateField("attendees")}
        placeholder="Enter names or search..."
      />

      <TextAreaInput
        label="Topics Discussed"
        value={topics}
        onChange={updateField("topics")}
        placeholder="Enter discussion topics, comma separated"
      />

      <section className="stack">
        <span className="field-label">Observed / Inferred Sentiment</span>
        <div className="sentiment-group">
          {["Positive", "Neutral", "Negative"].map((sentiment) => (
            <button
              key={sentiment}
              type="button"
              className={`sentiment-pill${
                crm?.sentiment === sentiment ? " sentiment-pill--active" : ""
              }`}
              onClick={() => dispatch(updateFormField({ field: "sentiment", value: sentiment }))}
            >
              {sentiment}
            </button>
          ))}
        </div>
      </section>

      <TextAreaInput
        label="Outcomes"
        value={crm.outcomes}
        onChange={updateField("outcomes")}
        placeholder="Key outcomes or agreements..."
      />

      <TextAreaInput
        label="Follow-up Actions"
        value={followUps}
        onChange={updateField("follow_ups")}
        placeholder="Enter follow-up items, comma separated"
      />

      <section className="submit-row">
        <div className="submit-status">
          {crm?.submission?.status === "saved" ? (
            <p className="success-text">
              Saved to PostgreSQL with submission ID #{crm?.submission?.lastSavedId}.
            </p>
          ) : null}
          {crm?.submission?.status === "error" ? (
            <p className="warning-text">{crm?.submission?.error}</p>
          ) : null}
        </div>
        <button
          type="button"
          className="primary-button"
          onClick={handleSubmit}
          disabled={crm?.submission?.status === "saving"}
        >
          {crm?.submission?.status === "saving" ? "Submitting..." : "Submit"}
        </button>
      </section>
    </section>
  );
}
