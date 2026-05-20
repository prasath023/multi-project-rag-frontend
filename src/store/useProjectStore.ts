import { create } from "zustand";
import { ProjectInfo, Projects } from "../services/api";

type ProjectState = {
  projects: ProjectInfo[];
  loading: boolean;
};

type ProjectActions = {
  refresh: () => Promise<void>;
};

export const useProjectStore = create<ProjectState & ProjectActions>((set) => ({
  projects: [],
  loading: false,

  refresh: async () => {
    set({ loading: true });
    try {
      const list = await Projects.list();
      set({ projects: list, loading: false });
    } catch {
      set({ loading: false });
    }
  },
}));
