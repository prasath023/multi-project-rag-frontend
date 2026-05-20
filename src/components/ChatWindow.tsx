import { useEffect, useRef } from "react";
import { useSessionStore } from "../store/useSessionStore";

export default function ChatWindow(): JSX.Element {
  const activeProject = useSessionStore((s) => s.activeProject);
  const messages = useSessionStore((s) => s.messages);
  const loading = useSessionStore((s) => s.loading);

  const list = activeProject ? messages[activeProject] || [] : [];
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: "smooth" });
  }, [list.length, loading]);

  if (!activeProject) {
    return (
      <div className="flex-1 flex items-center justify-center text-slate-500">
        Select a project to start chatting.
      </div>
    );
  }
  return (
    <div ref={ref} className="flex-1 overflow-y-auto scrollbar-thin space-y-3 pr-1">
      {list.length === 0 && (
        <div className="text-slate-500 text-sm">No messages yet — ask a question to begin.</div>
      )}
      {list.map((m, i) => (
        <div
          key={i}
          className={`max-w-[85%] px-3 py-2 rounded-lg text-sm whitespace-pre-wrap ${
            m.role === "user"
              ? "ml-auto bg-accent-600/30 border border-accent-600/50"
              : "bg-ink-800 border border-ink-700"
          }`}
        >
          <div>{m.content}</div>
          {m.citations && m.citations.length > 0 && (
            <div className="mt-2 text-[11px] text-slate-400">
              {m.citations.map((c, k) => (
                <div key={k}>
                  · {c.document_name} <span className="opacity-60">({c.project_id})</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
      {loading && <div className="text-slate-500 text-sm">Thinking…</div>}
    </div>
  );
}
