// The only place the offline worker is registered. It never runs in dev or in
// Lovable previews, where a cached copy would hide fresh changes.
const SW_PATH = "/sw.js";
const PROJECT_ID = "577c78fd-78d1-47cb-aae2-7e96b321d3ff";
const LOVABLE_SUFFIXES = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"];
const PREVIEW_LABEL = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/;
/** Pages kept ready so the app opens without internet. */
const OFFLINE_PAGES = ["/", "/exercises", "/progress"];

function isPreviewHost(hostname: string): boolean {
  const label = hostname.split(".")[0] ?? "";
  if (LOVABLE_SUFFIXES.some((suffix) => hostname.endsWith(suffix))) {
    if (PREVIEW_LABEL.test(label)) return true;
    if (label === `project--${PROJECT_ID}-dev`) return true;
  }
  return (
    hostname === "lovableproject.com" ||
    hostname.endsWith(".lovableproject.com") ||
    hostname === "lovableproject-dev.com" ||
    hostname.endsWith(".lovableproject-dev.com") ||
    hostname === "beta.lovable.dev" ||
    hostname.endsWith(".beta.lovable.dev")
  );
}

function isRefused(): boolean {
  if (!import.meta.env.PROD) return true;
  let framed = true;
  try {
    framed = window.self !== window.top;
  } catch {
    framed = true;
  }
  if (framed) return true;
  if (isPreviewHost(window.location.hostname.toLowerCase())) return true;
  return new URLSearchParams(window.location.search).get("sw") === "off";
}

async function unregisterAppWorkers() {
  const registrations = await navigator.serviceWorker.getRegistrations();
  await Promise.allSettled(
    registrations
      .filter((registration) => {
        const worker = registration.active ?? registration.waiting ?? registration.installing;
        return worker ? new URL(worker.scriptURL).pathname === SW_PATH : false;
      })
      .map((registration) => registration.unregister()),
  );
}

async function keepPagesReady(registration: ServiceWorkerRegistration) {
  if (!navigator.onLine) return;
  try {
    const cache = await caches.open(`workbox-runtime-${registration.scope}`);
    const pages = new Set([...OFFLINE_PAGES, window.location.pathname]);
    await Promise.allSettled([...pages].map((page) => cache.add(page)));
  } catch {
    // Offline pages are a bonus; the app still works online.
  }
}

export async function registerPwa() {
  if (!("serviceWorker" in navigator)) return;
  if (isRefused()) {
    await unregisterAppWorkers().catch(() => undefined);
    return;
  }

  const hadController = Boolean(navigator.serviceWorker.controller);
  const registration = await navigator.serviceWorker.register(SW_PATH, { scope: "/" });
  await navigator.serviceWorker.ready;
  void keepPagesReady(registration);

  // A new version took over: show it right away, but never interrupt a workout.
  let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController || reloaded) return;
    if (window.location.pathname.startsWith("/play")) return;
    reloaded = true;
    window.location.reload();
  });

  // Look for a new version whenever the app comes back to the front.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && navigator.onLine) {
      void registration.update().catch(() => undefined);
    }
  });
}
