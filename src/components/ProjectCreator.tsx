import { FormEvent, useState } from "react";
import { Projects } from "../services/api";
import { useProjectStore } from "../store/useProjectStore";
import { extractError } from "../store/useSessionStore";

export default function ProjectCreator(): JSX.Element {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const refresh = useProjectStore((s) => s.refresh);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    try {
      await Projects.create(name.trim());
      setName("");
      await refresh();
    } catch (err: unknown) {
      alert(`Create failed: ${extractError(err)}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex gap-2">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Project name"
        className="flex-1 bg-ink-800 border border-ink-700 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-accent-500"
      />
      <button
        type="submit"
        disabled={busy || !name.trim()}
        className="px-3 py-2 rounded-md bg-accent-600 hover:bg-accent-500 text-sm disabled:opacity-50"
      >
        Create
      </button>
    </form>
  );
}
