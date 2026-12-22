"use client";
import { useCallback, useEffect, useState } from "react";
import OwnerBoard, { type SystemStatus } from "@/components/OwnerBoard";
import Shell from "@/components/Shell";
import { agency, viewingTimes } from "@/data/homes";
import { useLive } from "@/lib/useLive";

type Bookings = React.ComponentProps<typeof OwnerBoard>["bookings"];
const post = (url: string, body: object) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

export default function OwnerPage() {
  const [state, setState] = useState<"checking" | "out" | "in" | "off">("checking");
  const [bookings, setBookings] = useState<Bookings>([]);
  const [system, setSystem] = useState<SystemStatus | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [login, setLogin] = useState({ email: "", password: "" });

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const r = await fetch("/api/bookings");
      if (!r.ok) throw new Error();
      setBookings((await r.json()).bookings);
      const s = await fetch("/api/system"); if (s.ok) setSystem(await s.json());
    } catch { setError("The requests didn't load."); } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    fetch("/api/auth/session").then(r => r.json()).then(d => {
      if (d.authenticated ?? d.authed ?? d.ok) { setState("in"); void load(); } else setState(d.configured === false ? "off" : "out");
    }).catch(() => setState("out"));
  }, [load]);

  useLive(load, state === "in");

  async function signIn(e: React.FormEvent) {
    e.preventDefault(); setError("");
    const r = await post("/api/auth/login", login);
    if (r.ok) { setState("in"); void load(); } else setError((await r.json().catch(() => ({}))).error || "Those details don't match.");
  }
  async function change(url: string, body: object) {
    const r = await post(url, body);
    if (!r.ok) setError((await r.json().catch(() => ({}))).error || "That change wasn't saved."); else await load();
  }
  const field = "mt-1 block w-full rounded-lg border border-[#9FB0BA] px-3 py-2.5 text-base font-normal";

  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 pt-10" data-testid="owner">
        <div className="flex items-center justify-between gap-4"><h1 className="font-display text-4xl font-extrabold tracking-tight">Viewings</h1>
          {state === "in" && <button className="text-sm font-semibold underline underline-offset-4" onClick={async () => { await post("/api/auth/logout", {}); setBookings([]); setState("out"); }}>Sign out</button>}</div>
        {state === "off" && <p className="mt-6 max-w-prose">Agent sign-in isn&apos;t set up on this deployment yet. The README explains how.</p>}
        {state === "out" && (
          <form onSubmit={signIn} className="mt-6 max-w-sm rounded-2xl border border-line p-6">
            <label className="block text-sm font-semibold">Email<input type="email" required autoComplete="email" className={field} value={login.email} onChange={e => setLogin({ ...login, email: e.target.value })} /></label>
            <label className="mt-4 block text-sm font-semibold">Password<input type="password" required autoComplete="current-password" className={field} value={login.password} onChange={e => setLogin({ ...login, password: e.target.value })} /></label>
            {error && <p role="alert" className="mt-4 text-sm font-semibold text-[#A32A1B]">{error}</p>}
            <button className="mt-5 w-full rounded-lg bg-pine py-3 font-bold text-white">Sign in</button>
          </form>
        )}
        {state === "in" && <OwnerBoard bookings={bookings} senderName={agency.name} slots={viewingTimes} system={system} loading={loading} error={error} onRetry={load}
          onStatus={(reference, status, proposedSlot) => change("/api/bookings/status", { reference, status, proposedSlot: proposedSlot || "" })}
          onCancel={(reference, token) => change("/api/bookings/cancel", { reference, token })}
          onClear={async () => { await fetch("/api/bookings", { method: "DELETE" }); await load(); }} />}
      </div>
    </Shell>
  );
}
