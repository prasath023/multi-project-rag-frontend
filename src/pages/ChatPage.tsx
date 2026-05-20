import { useEffect } from "react";
import ChatInput from "../components/ChatInput";
import ChatWindow from "../components/ChatWindow";
import ProjectSwitcher from "../components/ProjectSwitcher";
import SessionExportImport from "../components/SessionExportImport";
import { useSessionStore } from "../store/useSessionStore";

export default function ChatPage(): JSX.Element {
  const init = useSessionStore((s) => s.init);
  useEffect(() => {
    void init();
  }, [init]);

  return (
    <div className="h-[calc(100vh-7rem)] flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <ProjectSwitcher />
        <SessionExportImport />
      </div>
      <div className="flex-1 min-h-0 flex flex-col bg-ink-800/40 border border-ink-700 rounded-lg p-3">
        <ChatWindow />
        <ChatInput />
      </div>
      <div className="text-[11px] text-slate-500">
        Sessions are RAM-only and expire on server restart or inactivity. Export to keep history.
      </div>
    </div>
  );
}
