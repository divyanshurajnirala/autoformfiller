import FormView from "../components/FormView";
import ChatBox from "../components/ChatBox";

export default function Home() {
  return (
    <main className="workspace">
      <section className="screen-layout">
        <FormView />
        <ChatBox />
      </section>
    </main>
  );
}
