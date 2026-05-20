import { useEffect } from "react";
import { useAdminStore } from "../store/useAdminStore";

export function useHeartbeat(): void {
  const sessionId = useAdminStore((s) => s.sessionId);
  const heartbeat = useAdminStore((s) => s.heartbeat);

  useEffect(() => {
    if (!sessionId) return;
    void heartbeat();
    const id = window.setInterval(() => {
      void heartbeat();
    }, 30000);
    return () => window.clearInterval(id);
  }, [sessionId, heartbeat]);
}
