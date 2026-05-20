import { create } from "zustand";
import { persist } from "zustand/middleware";
import { ChatMessage, ImportResponse, Session } from "../services/api";

type SessionState = {
  sessionId: string | null;
  activeProject: string | null;
  messages: Record<string, ChatMessage[]>;
  loading: boolean;
};

type SessionActions = {
  init: () => Promise<string>;
  end: () => Promise<void>;
  switchProject: (project_id: string) => Promise<void>;
  send: (message: string) => Promise<void>;
  importSession: (file: File) => Promise<ImportResponse>;
  setActiveProjectLocal: (pid: string | null) => void;
};

function isSessionMissing(e: unknown): boolean {
  if (typeof e === "object" && e !== null) {
    const anyErr = e as { response?: { status?: number; data?: { detail?: string } } };
    const status = anyErr.response?.status;
    const detail = anyErr.response?.data?.detail ?? "";
    return status === 404 && /session/i.test(detail);
  }
  return false;
}

export const useSessionStore = create<SessionState & SessionActions>()(
  persist(
    (set, get) => ({
      sessionId: null,
      activeProject: null,
      messages: {},
      loading: false,

      init: async () => {
        const existing = get().sessionId;
        if (existing) return existing;
        const data = await Session.create();
        set({ sessionId: data.session_id });
        const active = get().activeProject;
        if (active) {
          try {
            await Session.switchProject(data.session_id, active);
          } catch {
            set({ activeProject: null });
          }
        }
        return data.session_id;
      },

      end: async () => {
        const sid = get().sessionId;
        if (sid) {
          try {
            await Session.end(sid);
          } catch {
            /* ignore */
          }
        }
        set({ sessionId: null, activeProject: null, messages: {} });
      },

      switchProject: async (project_id) => {
        let sid = await get().init();
        try {
          await Session.switchProject(sid, project_id);
        } catch (err: unknown) {
          if (!isSessionMissing(err)) throw err;
          // Persisted sessionId is stale (server restarted). Mint a new one and retry.
          set({ sessionId: null });
          sid = await get().init();
          await Session.switchProject(sid, project_id);
        }
        set((s) => ({
          activeProject: project_id,
          messages: { ...s.messages, [project_id]: s.messages[project_id] || [] },
        }));
      },

      send: async (message) => {
        const { activeProject } = get();
        if (!activeProject) throw new Error("Select a project first.");
        let sid = await get().init();
        set((s) => ({
          loading: true,
          messages: {
            ...s.messages,
            [activeProject]: [
              ...(s.messages[activeProject] || []),
              { role: "user", content: message } as ChatMessage,
            ],
          },
        }));
        try {
          let resp;
          try {
            resp = await Session.chat(sid, message);
          } catch (err: unknown) {
            if (!isSessionMissing(err)) throw err;
            // Backend session was lost (server restart or TTL). Recreate and retry once.
            set({ sessionId: null });
            sid = await get().init();
            await Session.switchProject(sid, activeProject);
            resp = await Session.chat(sid, message);
          }
          set((s) => ({
            loading: false,
            messages: {
              ...s.messages,
              [activeProject]: [
                ...(s.messages[activeProject] || []),
                { role: "assistant", content: resp.answer, citations: resp.citations },
              ],
            },
          }));
        } catch (e: unknown) {
          const detail = extractError(e);
          set((s) => ({
            loading: false,
            messages: {
              ...s.messages,
              [activeProject]: [
                ...(s.messages[activeProject] || []),
                { role: "assistant", content: `Error: ${detail}` },
              ],
            },
          }));
        }
      },

      importSession: async (file) => {
        const sid = await get().init();
        const result = await Session.import(sid, file);
        set({
          activeProject: result.active_project ?? null,
          messages: result.project_memories ?? {},
        });
        return result;
      },

      setActiveProjectLocal: (pid) => set({ activeProject: pid }),
    }),
    {
      name: "rag-session",
      partialize: (state) => ({
        sessionId: state.sessionId,
        activeProject: state.activeProject,
        messages: state.messages,
      }),
    }
  )
);

export function extractError(e: unknown): string {
  if (typeof e === "object" && e !== null) {
    const anyErr = e as { response?: { data?: { detail?: string } }; message?: string };
    return anyErr.response?.data?.detail ?? anyErr.message ?? String(e);
  }
  return String(e);
}
