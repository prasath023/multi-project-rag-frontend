import { ReactNode } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAdminStore } from "../store/useAdminStore";

type Props = { children: ReactNode };

export default function MainLayout({ children }: Props): JSX.Element {
  const adminSession = useAdminStore((s) => s.sessionId);
  const logout = useAdminStore((s) => s.logout);
  const navigate = useNavigate();

  const tabClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-1.5 rounded-md ${isActive ? "bg-accent-600" : "hover:bg-ink-700"}`;

  return (
    <div className="min-h-full flex flex-col">
      <header className="border-b border-ink-700 bg-ink-800/80 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="font-semibold tracking-tight text-lg">
            Multi-Project RAG
          </Link>
          <nav className="flex gap-2 text-sm">
            <NavLink to="/" end className={tabClass}>
              Chat
            </NavLink>
            {adminSession ? (
              <>
                <NavLink to="/admin" className={tabClass}>
                  Admin
                </NavLink>
                <button
                  onClick={async () => {
                    await logout();
                    navigate("/");
                  }}
                  className="px-3 py-1.5 rounded-md hover:bg-ink-700"
                >
                  Logout
                </button>
              </>
            ) : (
              <NavLink to="/login" className={tabClass}>
                Admin login
              </NavLink>
            )}
          </nav>
        </div>
      </header>
      <main className="flex-1 min-h-0 max-w-6xl w-full mx-auto px-4 py-4">{children}</main>
    </div>
  );
}
