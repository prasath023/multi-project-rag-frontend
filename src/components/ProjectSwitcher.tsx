import { useEffect } from "react";
import { useProjectStore } from "../store/useProjectStore";
import { useSessionStore } from "../store/useSessionStore";

export default function ProjectSwitcher(): JSX.Element {
  const projects = useProjectStore((s) => s.projects);
  const refresh = useProjectStore((s) => s.refresh);
  const active = useSessionStore((s) => s.activeProject);
  const switchProject = useSessionStore((s) => s.switchProject);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (!projects.length) {
    return (
      <div className="text-sm text-slate-400">
        No projects yet. An admin must create projects before chatting.
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {projects.map((p) => (
        <button
          key={p.project_id}
          onClick={() => void switchProject(p.project_id)}
          className={`text-sm px-3 py-1.5 rounded-md border ${
            active === p.project_id
              ? "border-accent-500 bg-accent-600/30"
              : "border-ink-700 hover:bg-ink-700"
          }`}
          title={`${p.document_count} chunks`}
        >
          {p.name}
        </button>
      ))}
    </div>
  );
}
