import { create } from "zustand";
import { Admin, setAdminHeader } from "../services/api";
import { extractError } from "./useSessionStore";

type AdminState = {
  sessionId: string | null;
  loading: boolean;
  error: string | null;
};

type AdminActions = {
  bootstrap: () => void;
  login: (password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  heartbeat: () => Promise<void>;
};

export const useAdminStore = create<AdminState & AdminActions>((set, get) => ({
  sessionId: null,
  loading: false,
  error: null,

  bootstrap: () => {
    const sid = localStorage.getItem("admin_session");
    if (sid) {
      setAdminHeader(sid);
      set({ sessionId: sid });
    }
  },

  login: async (password) => {
    set({ loading: true, error: null });
    try {
      const data = await Admin.login(password);
      localStorage.setItem("admin_session", data.session_id);
      setAdminHeader(data.session_id);
      set({ sessionId: data.session_id, loading: false });
      return true;
    } catch (e: unknown) {
      set({ loading: false, error: extractError(e) });
      return false;
    }
  },

  logout: async () => {
    try {
      await Admin.logout();
    } catch {
      /* ignore */
    }
    localStorage.removeItem("admin_session");
    setAdminHeader(null);
    set({ sessionId: null });
  },

  heartbeat: async () => {
    const sid = get().sessionId;
    if (!sid) return;
    try {
      await Admin.heartbeat(sid);
    } catch {
      localStorage.removeItem("admin_session");
      setAdminHeader(null);
      set({ sessionId: null });
    }
  },
}));
