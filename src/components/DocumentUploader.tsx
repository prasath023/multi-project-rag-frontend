import { ChangeEvent, useRef, useState } from "react";
import { Projects } from "../services/api";
import { useProjectStore } from "../store/useProjectStore";
import { extractError } from "../store/useSessionStore";

type Props = { projectId: string };

export default function DocumentUploader({ projectId }: Props): JSX.Element {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const ref = useRef<HTMLInputElement | null>(null);
  const refresh = useProjectStore((s) => s.refresh);

  const onPick = () => ref.current?.click();

  const onChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setBusy(true);
    setStatus(null);
    try {
      const out = await Projects.upload(projectId, f);
      setStatus(`Ingested ${out.chunks_ingested} chunks from ${out.document_name}`);
      await refresh();
    } catch (err: unknown) {
      setStatus(`Failed: ${extractError(err)}`);
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-1">
      <button
        onClick={onPick}
        disabled={busy}
        className="text-xs px-3 py-1.5 rounded-md border border-ink-700 hover:bg-ink-700 disabled:opacity-50"
      >
        {busy ? "Uploading…" : "Upload document"}
      </button>
      <input
        ref={ref}
        type="file"
        accept=".pdf,.docx,.txt,.csv"
        onChange={onChange}
        className="hidden"
      />
      {status && <div className="text-[11px] text-slate-400">{status}</div>}
    </div>
  );
}
