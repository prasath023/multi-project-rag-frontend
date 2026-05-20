import { FormEvent, useState } from "react";
import { useSessionStore } from "../store/useSessionStore";

export default function ChatInput(): JSX.Element {
  const [text, setText] = useState("");
  const send = useSessionStore((s) => s.send);
  const loading = useSessionStore((s) => s.loading);
  const activeProject = useSessionStore((s) => s.activeProject);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t || loading || !activeProject) return;
    setText("");
    await send(t);
  };

  return (
    <form onSubmit={submit} className="mt-2 flex gap-2">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={activeProject ? "Ask a question…" : "Select a project first"}
        disabled={!activeProject || loading}
        className="flex-1 bg-ink-800 border border-ink-700 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-accent-500"
      />
      <button
        type="submit"
        disabled={!activeProject || loading || !text.trim()}
        className="px-4 py-2 rounded-md bg-accent-600 hover:bg-accent-500 text-sm disabled:opacity-50"
      >
        Send
      </button>
    </form>
  );
}
