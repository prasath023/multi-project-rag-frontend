import { FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Admin } from "../services/api";
import { useAdminStore } from "../store/useAdminStore";

export default function AdminLoginPage(): JSX.Element {
  const [password, setPassword] = useState("");
  const [locked, setLocked] = useState(false);
  const login = useAdminStore((s) => s.login);
  const loading = useAdminStore((s) => s.loading);
  const error = useAdminStore((s) => s.error);
  const sessionId = useAdminStore((s) => s.sessionId);
  const nav = useNavigate();

  useEffect(() => {
    Admin.status()
      .then((s) => setLocked(s.locked))
      .catch(() => {
        /* ignore */
      });
  }, []);

  useEffect(() => {
    if (sessionId) nav("/admin");
  }, [sessionId, nav]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await login(password);
    if (ok) nav("/admin");
  };

  return (
    <div className="max-w-sm mx-auto mt-10 bg-ink-800/40 border border-ink-700 rounded-lg p-5">
      <h1 className="text-lg font-semibold mb-3">Admin login</h1>
      {locked && (
        <div className="mb-3 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded p-2">
          An admin session is currently active. Login will be rejected until it ends or expires.
        </div>
      )}
      <form onSubmit={submit} className="space-y-3">
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Admin password"
          className="w-full bg-ink-800 border border-ink-700 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-accent-500"
        />
        {error && <div className="text-xs text-red-400">{error}</div>}
        <button
          type="submit"
          disabled={loading || !password}
          className="w-full py-2 rounded-md bg-accent-600 hover:bg-accent-500 text-sm disabled:opacity-50"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
