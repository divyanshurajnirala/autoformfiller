import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  appendMessage,
  applyAgentExtraction,
  setChatInput,
} from "../store/crmSlice";
import { runMockAgent } from "../lib/mockAgent";

export default function ChatBox() {
  const dispatch = useDispatch();
  const { chat, agent } = useSelector((state) => state.crm);
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const feedRef = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = isDarkTheme ? "dark" : "light";
  }, [isDarkTheme]);

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [chat.messages]);

  const handleLog = () => {
    const input = chat.input.trim();

    if (!input) {
      return;
    }

    dispatch(
      appendMessage({
        id: `user-${Date.now()}`,
        role: "user",
        content: input,
      })
    );

    const result = runMockAgent(input);
    dispatch(applyAgentExtraction(result));
    dispatch(
      appendMessage({
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: result.summary,
      })
    );
    dispatch(setChatInput(""));
  };

  return (
    <aside className="panel panel--chat">
      <div className="panel-heading panel-heading--compact">
        <div>
          <p className="eyebrow">AI Assistant</p>
          <h2>Log interaction via chat</h2>
        </div>
        <div className="chatbox-actions">
          <button
            type="button"
            className="theme-switcher"
            onClick={() => setIsDarkTheme((value) => !value)}
          >
            {isDarkTheme ? "Light" : "Dark"}
          </button>
          <div className="status-dot" title={agent.status} />
        </div>
      </div>

      <div className="chat-feed" ref={feedRef}>
        {chat.messages.map((message) => (
          <article
            key={message.id}
            className={`chat-bubble chat-bubble--${message.role}`}
          >
            <span className="chat-role">{message.role === "assistant" ? "AI" : "You"}</span>
            <p>{message.content}</p>
          </article>
        ))}
      </div>

      <div className="chat-compose">
        <textarea
          value={chat.input}
          onChange={(event) => dispatch(setChatInput(event.target.value))}
          placeholder='Example: "Met Dr. Sharma, discussed OnceBoost efficacy, shared brochure, doctor was positive, follow up in 2 weeks."'
          rows={4}
        />
        <button type="button" onClick={handleLog}>
          Log
        </button>
      </div>
    </aside>
  );
}
