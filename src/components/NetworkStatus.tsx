"use client";

import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";

export function NetworkStatus() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  if (!offline) return null;
  return (
    <div role="status" aria-live="assertive" className="fixed inset-x-0 top-0 z-[100] flex items-center justify-center gap-2 bg-amber-950 px-4 py-3 text-center text-sm font-semibold text-amber-50 shadow-lg">
      <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>You are offline. Changes will wait until your connection returns.</span>
    </div>
  );
}
