import axios, { AxiosInstance } from "axios";

export type ProjectInfo = {
  project_id: string;
  name: string;
  created_at: string;
  embedding_model: string;
  document_count: number;
};

export type ProjectDetail = {
  project: ProjectInfo;
  related_projects: string[];
};

export type Citation = {
  document_name?: string;
  project_id?: string;
  chunk_id?: string;
  score?: number;
};

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
};

export type AdminLoginResponse = { session_id: string; created_at: string };
export type AdminStatusResponse = { locked: boolean };

export type SessionCreateResponse = { session_id: string; created_at: string };
export type SwitchProjectResponse = { active_project: string; memory_size: number };
export type ChatResponse = { answer: string; citations: Citation[] };
export type UploadResponse = { chunks_ingested: number; document_name: string };
export type ImportResponse = {
  restored_projects: string[];
  active_project: string | null;
  project_memories: Record<string, ChatMessage[]>;
};
export type RelationsResponse = { related_projects: string[] };

const api: AxiosInstance = axios.create({
  baseURL: "/api",
  timeout: 60000,
});

export const setAdminHeader = (sessionId: string | null): void => {
  if (sessionId) {
    api.defaults.headers.common["X-Admin-Session"] = sessionId;
  } else {
    delete api.defaults.headers.common["X-Admin-Session"];
  }
};

export const Admin = {
  status: () => api.get<AdminStatusResponse>("/admin/status").then((r) => r.data),
  login: (password: string) =>
    api.post<AdminLoginResponse>("/admin/login", { password }).then((r) => r.data),
  heartbeat: (session_id: string) =>
    api.post<{ ok: boolean }>("/admin/heartbeat", { session_id }).then((r) => r.data),
  logout: () => api.post<{ ok: boolean }>("/admin/logout").then((r) => r.data),
};

export const Projects = {
  list: () => api.get<ProjectInfo[]>("/projects").then((r) => r.data),
  get: (id: string) => api.get<ProjectDetail>(`/projects/${id}`).then((r) => r.data),
  create: (name: string, embedding_model?: string) =>
    api
      .post<ProjectInfo>("/project/create", { name, embedding_model })
      .then((r) => r.data),
  remove: (id: string) =>
    api.delete<{ ok: boolean }>(`/project/delete/${id}`).then((r) => r.data),
  upload: (project_id: string, file: File) => {
    const fd = new FormData();
    fd.append("project_id", project_id);
    fd.append("file", file);
    return api
      .post<UploadResponse>("/project/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data);
  },
  addRelation: (project_id: string, related_project_id: string) =>
    api
      .post<RelationsResponse>("/project/relation/add", { project_id, related_project_id })
      .then((r) => r.data),
  removeRelation: (project_id: string, related_project_id: string) =>
    api
      .post<RelationsResponse>("/project/relation/remove", { project_id, related_project_id })
      .then((r) => r.data),
};

export const Session = {
  create: () => api.post<SessionCreateResponse>("/session/create").then((r) => r.data),
  end: (session_id: string) =>
    api.post<{ ok: boolean }>("/session/end", { session_id }).then((r) => r.data),
  switchProject: (session_id: string, project_id: string) =>
    api
      .post<SwitchProjectResponse>("/project/switch", { session_id, project_id })
      .then((r) => r.data),
  chat: (session_id: string, message: string) =>
    api.post<ChatResponse>("/chat", { session_id, message }).then((r) => r.data),
  exportUrl: (session_id: string) =>
    `/api/session/export?session_id=${encodeURIComponent(session_id)}`,
  import: (session_id: string, file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    return api
      .post<ImportResponse>(`/session/import?session_id=${encodeURIComponent(session_id)}`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data);
  },
};

export default api;
