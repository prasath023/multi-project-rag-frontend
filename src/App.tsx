import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useHeartbeat } from "./hooks/useHeartbeat";
import MainLayout from "./layouts/MainLayout";
import AdminLoginPage from "./pages/AdminLoginPage";
import AdminPanelPage from "./pages/AdminPanelPage";
import ChatPage from "./pages/ChatPage";
import { useAdminStore } from "./store/useAdminStore";

export default function App(): JSX.Element {
  const bootstrap = useAdminStore((s) => s.bootstrap);
  useEffect(() => {
    bootstrap();
  }, [bootstrap]);
  useHeartbeat();

  return (
    <MainLayout>
      <Routes>
        <Route path="/" element={<ChatPage />} />
        <Route path="/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminPanelPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </MainLayout>
  );
}
