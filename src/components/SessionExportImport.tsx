import { ChangeEvent, useRef } from "react";
import { Session } from "../services/api";
import { extractError, useSessionStore } from "../store/useSessionStore";
import { triggerDownload } from "../utils/download";

export default function SessionExportImport(): JSX.Element {
  const sessionId = useSessionStore((s) => s.sessionId);
  const init = useSessionStore((s) => s.init);
  const importSession = useSessionStore((s) => s.importSession);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const onExport = async () => {
    const sid = await init();
    triggerDownload(Session.exportUrl(sid), `session-${sid.slice(0, 8)}.json`);
  };

  const onImportClick = () => fileRef.current?.click();

  const onImportChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    await init();
    try {
      const result = await importSession(f);
      alert(
        `Restored ${result.restored_projects.length} project(s). Active: ${result.active_project ?? "—"}`
      );
    } catch (err: unknown) {
      alert(`Import failed: ${extractError(err)}`);
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div className="flex gap-2">
      <button
        onClick={onExport}
        disabled={!sessionId}
        className="text-xs px-3 py-1.5 rounded-md border border-ink-700 hover:bg-ink-700 disabled:opacity-50"
      >
        Export session
      </button>
      <button
        onClick={onImportClick}
        className="text-xs px-3 py-1.5 rounded-md border border-ink-700 hover:bg-ink-700"
      >
        Import session
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="application/json"
        onChange={onImportChange}
        className="hidden"
      />
    </div>
  );
}
