"use client";

import * as React from "react";
import { WifiOff } from "lucide-react";
// Importado aqui para capturar o evento de instalação em qualquer página.
import "@/lib/pwa-install";

export function PwaRegister() {
  const [isOffline, setIsOffline] = React.useState(false);

  React.useEffect(() => {
    setIsOffline(!navigator.onLine);

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .catch(() => {
          // Silently ignore SW registration failures in unsupported contexts.
        });
    }

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-0 top-0 z-[100] flex items-center justify-center gap-2 bg-amber-600 px-4 py-2 text-xs font-medium text-white shadow-md"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>
        Você está offline. Alterações não são salvas sem conexão; seus dados já
        sincronizados permanecem seguros.
      </span>
    </div>
  );
}
