import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DocumentUploader from "../components/DocumentUploader";
import ProjectCreator from "../components/ProjectCreator";
import RelationsManager from "../components/RelationsManager";
import { Projects } from "../services/api";
import { useAdminStore } from "../store/useAdminStore";
import { useProjectStore } from "../store/useProjectStore";
import { extractError } from "../store/useSessionStore";

export default function AdminPanelPage(): JSX.Element | null {
  const adminSession = useAdminStore((s) => s.sessionId);
  const projects = useProjectStore((s) => s.projects);
  const refresh = useProjectStore((s) => s.refresh);
  const nav = useNavigate();
  const [confirm, setConfirm] = useState<string | null>(null);

  useEffect(() => {
    if (!adminSession) nav("/login");
  }, [adminSession, nav]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const onDelete = async (pid: string) => {
    try {
      await Projects.remove(pid);
      await refresh();
    } catch (e: unknown) {
      alert(`Delete failed: ${extractError(e)}`);
    } finally {
      setConfirm(null);
    }
  };

  if (!adminSession) return null;

  return (
    <div className="space-y-5">
      <section className="bg-ink-800/40 border border-ink-700 rounded-lg p-4">
        <h2 className="text-sm font-semibold mb-2">Create a new project</h2>
        <ProjectCreator />
      </section>

      <section className="bg-ink-800/40 border border-ink-700 rounded-lg p-4 space-y-3">
        <h2 className="text-sm font-semibold">Projects</h2>
        {projects.length === 0 ? (
          <div className="text-sm text-slate-500">No projects yet.</div>
        ) : (
          <div className="grid md:grid-cols-2 gap-3">
            {projects.map((p) => (
              <div key={p.project_id} className="border border-ink-700 rounded-lg p-3 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-medium">{p.name}</div>
                    <div className="text-[11px] text-slate-400">
                      id: {p.project_id} · {p.document_count} chunks ·{" "}
                      {p.embedding_model || "default"}
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      confirm === p.project_id ? void onDelete(p.project_id) : setConfirm(p.project_id)
                    }
                    className={`text-[11px] px-2 py-1 rounded-md border ${
                      confirm === p.project_id
                        ? "border-red-500 bg-red-500/20"
                        : "border-ink-700 hover:bg-ink-700"
                    }`}
                  >
                    {confirm === p.project_id ? "Confirm" : "Delete"}
                  </button>
                </div>
                <DocumentUploader projectId={p.project_id} />
                <RelationsManager projectId={p.project_id} allProjects={projects} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
