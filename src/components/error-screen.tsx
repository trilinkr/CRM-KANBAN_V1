"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, WifiOff } from "lucide-react";

const RETRY_KEY = "trilinkr-auto-retry-at";

function isStaleVersion(error: Error) {
  const text = `${error.name} ${error.message}`;
  return /ChunkLoadError|Loading chunk|Failed to find Server Action|dynamically imported module/i.test(text);
}

export function ErrorScreen({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [offline, setOffline] = useState(false);
  const retry = () => startTransition(() => { router.refresh(); reset(); });

  useEffect(() => {
    console.error(error);
    setOffline(!navigator.onLine);
    if (isStaleVersion(error)) { window.location.reload(); return; }
    const last = Number(window.sessionStorage.getItem(RETRY_KEY) ?? 0);
    if (Date.now() - last > 30_000 && navigator.onLine) {
      window.sessionStorage.setItem(RETRY_KEY, String(Date.now()));
      const timer = window.setTimeout(() => startTransition(() => { router.refresh(); reset(); }), 1500);
      return () => window.clearTimeout(timer);
    }
  }, [error, reset, router]);

  useEffect(() => {
    const back = () => { setOffline(false); retry(); };
    const gone = () => setOffline(true);
    window.addEventListener("online", back);
    window.addEventListener("offline", gone);
    return () => { window.removeEventListener("online", back); window.removeEventListener("offline", gone); };
  });

  return <div className="flex min-h-[60vh] items-center justify-center p-6"><div className="w-full max-w-md rounded-2xl border border-line bg-white p-8 text-center shadow-soft"><span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-accent text-brand">{offline ? <WifiOff size={22} /> : <RefreshCw size={22} className={pending ? "animate-spin" : ""} />}</span><h1 className="text-xl font-semibold">{offline ? "You're offline" : "This page didn't load"}</h1><p className="mt-2 text-sm leading-6 text-muted">{offline ? "Check your internet connection. The page will reload by itself when you're back online." : "It was probably a short network hiccup. Your data is safe. Please try again."}</p><div className="mt-6 flex justify-center gap-3"><button type="button" onClick={retry} disabled={pending} className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#c95100] disabled:opacity-60"><RefreshCw size={15} className={pending ? "animate-spin" : ""} />{pending ? "Trying…" : "Try again"}</button><button type="button" onClick={() => window.location.reload()} className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-ink transition hover:bg-canvas">Reload page</button></div>{error.digest && <p className="mt-5 text-[11px] text-muted">Reference: {error.digest}</p>}</div></div>;
}
