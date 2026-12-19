import { useEffect, useState } from "react";

// Same key as UPDATED_FLAG in src/lib/pwa-register.ts, which is loaded lazily.
const UPDATED_FLAG = "pulse.updated";

/** Shown briefly after Pulse has reloaded itself onto a newer version. */
export function UpdateNotice() {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let updated = false;
    try {
      updated = window.sessionStorage.getItem(UPDATED_FLAG) !== null;
      window.sessionStorage.removeItem(UPDATED_FLAG);
    } catch {
      updated = false;
    }
    if (!updated) return;
    setShown(true);
    const timer = window.setTimeout(() => setShown(false), 5000);
    return () => window.clearTimeout(timer);
  }, []);

  if (!shown) return null;
  return (
    <p
      role="status"
      className="fixed inset-x-0 top-[calc(0.75rem+env(safe-area-inset-top))] z-50 mx-auto w-fit rounded-full bg-gradient-primary px-4 py-2 text-sm font-bold text-primary-foreground shadow-glow"
    >
      Pulse just updated to the newest version
    </p>
  );
}
