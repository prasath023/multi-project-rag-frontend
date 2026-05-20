import { useEffect, useState } from "react";
import { ProjectInfo, Projects } from "../services/api";
import { extractError } from "../store/useSessionStore";

type Props = {
  projectId: string;
  allProjects: ProjectInfo[];
};

export default function RelationsManager({ projectId, allProjects }: Props): JSX.Element {
  const [related, setRelated] = useState<string[]>([]);
  const [selected, setSelected] = useState("");

  useEffect(() => {
    let cancelled = false;
    Projects.get(projectId)
      .then((data) => {
        if (!cancelled) setRelated(data.related_projects || []);
      })
      .catch(() => {
        /* ignore */
      });
    return () => {
      cancelled = true;
    };
  }, [projectId]);

  const candidates = allProjects.filter(
    (p) => p.project_id !== projectId && !related.includes(p.project_id)
  );

  const add = async () => {
    if (!selected) return;
    try {
      const out = await Projects.addRelation(projectId, selected);
      setRelated(out.related_projects);
      setSelected("");
    } catch (e: unknown) {
      alert(`Add failed: ${extractError(e)}`);
    }
  };

  const remove = async (rid: string) => {
    try {
      const out = await Projects.removeRelation(projectId, rid);
      setRelated(out.related_projects);
    } catch (e: unknown) {
      alert(`Remove failed: ${extractError(e)}`);
    }
  };

  return (
    <div className="space-y-2">
      <div className="text-xs text-slate-400">Related projects (shared retrieval)</div>
      <div className="flex flex-wrap gap-1">
        {related.length === 0 && <div className="text-[11px] text-slate-500">None</div>}
        {related.map((r) => (
          <span
            key={r}
            className="text-[11px] px-2 py-0.5 rounded-md bg-ink-700 border border-ink-700 flex items-center gap-1"
          >
            {r}
            <button onClick={() => void remove(r)} className="text-slate-400 hover:text-red-400">
              ×
            </button>
          </span>
        ))}
      </div>
      {candidates.length > 0 && (
        <div className="flex gap-1">
          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            className="text-xs bg-ink-800 border border-ink-700 rounded-md px-2 py-1"
          >
            <option value="">Add related…</option>
            {candidates.map((p) => (
              <option key={p.project_id} value={p.project_id}>
                {p.name}
              </option>
            ))}
          </select>
          <button
            onClick={add}
            disabled={!selected}
            className="text-xs px-2 py-1 rounded-md bg-accent-600 hover:bg-accent-500 disabled:opacity-50"
          >
            Add
          </button>
        </div>
      )}
    </div>
  );
}
