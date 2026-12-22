"use client";
import { useEffect, useMemo, useState } from "react";
import { viewingTimes } from "@/data/homes";
import { formatDay, nextSlotDate } from "@/lib/hours";

type Done = { reference: string; slot: string; date: string };

export default function ViewingForm({ slug, street }: { slug: string; street: string }) {
  const [taken, setTaken] = useState<string[] | null>(null);
  const [day, setDay] = useState("");
  const [slot, setSlot] = useState("");
  const [form, setForm] = useState({ name: "", phone: "", position: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Done | null>(null);

  const loadTaken = () => fetch("/api/bookings/slots").then(r => r.json()).then(d => setTaken(d.taken || [])).catch(() => setTaken([]));
  useEffect(() => { void loadTaken(); }, []);

  // Dates depend on the current time, so they are worked out in the browser only.
  const days = useMemo(() => {
    if (!taken) return [];
    const map = new Map<string, string[]>();
    for (const s of viewingTimes) { const d = nextSlotDate(s); map.set(d, [...(map.get(d) || []), s]); }
    return Array.from(map).sort((a, b) => a[0].localeCompare(b[0]));
  }, [taken]);
  const free = (list: string[]) => list.filter(s => !taken?.includes(s));
  const open = day || days.find(([, l]) => free(l).length)?.[0] || "";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!slot) { setError("Choose a time first."); return; }
    setBusy(true); setError("");
    try {
      const r = await fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ home: slug, slot, ...form }) });
      const d = await r.json();
      if (!r.ok) { setError(d.error || "That didn't send. Try again."); if (r.status === 409) { setSlot(""); await loadTaken(); } return; }
      setDone(d.booking);
    } catch { setError("You seem to be offline. Your details are still here, so try again in a moment."); }
    finally { setBusy(false); }
  }

  if (done) return (
    <div role="status" data-testid="confirmation" className="rounded-2xl bg-night p-7 text-white">
      <h2 className="font-display text-2xl font-bold">Request sent</h2>
      <p className="mt-3 text-[#D5E1E8]">You asked to see {street} on {formatDay(done.date)} at {done.slot.slice(done.slot.indexOf(" ") + 1)}. It isn&apos;t confirmed until the agent replies.</p>
      <p className="mt-5 text-sm text-[#D5E1E8]">Your reference</p><p data-testid="reference" className="font-display text-2xl font-bold tracking-wide text-lamp">{done.reference}</p>
    </div>
  );

  const field = "mt-1 block w-full rounded-lg border border-[#9FB0BA] bg-white px-3 py-2.5 text-base font-normal";
  return (
    <form onSubmit={submit} className="rounded-2xl border border-line bg-white p-6 shadow-[0_18px_50px_-24px_rgba(16,33,46,.45)]" aria-labelledby="viewing-heading">
      <h2 id="viewing-heading" className="font-display text-2xl font-bold tracking-tight">Ask for a viewing</h2>
      {!taken ? <div className="mt-5 h-40 animate-pulse rounded-xl bg-mist" aria-label="Loading times" /> : (
        <>
          <fieldset className="mt-5"><legend className="text-sm font-semibold">Day</legend>
            <div className="mt-2 grid grid-cols-3 gap-2">{days.map(([d, l]) => (
              <button key={d} type="button" disabled={!free(l).length} aria-pressed={open === d} onClick={() => { setDay(d); setSlot(""); }} className={`rounded-lg border px-2 py-2 text-sm font-semibold disabled:opacity-40 ${open === d ? "border-night bg-night text-white" : "border-line hover:border-night"}`}>{formatDay(d)}</button>
            ))}</div></fieldset>
          <fieldset className="mt-5"><legend className="text-sm font-semibold">Time</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">{(days.find(([d]) => d === open)?.[1] || []).map(s => (
              <button key={s} type="button" data-testid={`time-${s}`} disabled={taken.includes(s)} aria-pressed={slot === s} onClick={() => { setSlot(s); setError(""); }} className={`rounded-lg border px-2 py-2.5 text-sm font-semibold disabled:line-through disabled:opacity-40 ${slot === s ? "border-lamp bg-lamp text-night" : "border-line hover:border-night"}`}>{s.slice(s.indexOf(" ") + 1)}</button>
            ))}</div></fieldset>
        </>
      )}
      <label className="mt-5 block text-sm font-semibold">Your name<input required minLength={2} autoComplete="name" className={field} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
      <label className="mt-4 block text-sm font-semibold">Phone, with country code<input required type="tel" autoComplete="tel" placeholder="+1 555 010 0142" className={field} value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></label>
      <label className="mt-4 block text-sm font-semibold">Where are you with buying? <span className="font-normal text-slate">Optional</span>
        <select className={field} value={form.position} onChange={e => setForm({ ...form, position: e.target.value })}><option value="">Prefer not to say</option><option>Just looking</option><option>Mortgage agreed in principle</option><option>Cash buyer</option><option>Need to sell first</option></select></label>
      {error && <p role="alert" className="mt-4 text-sm font-semibold text-[#A32A1B]">{error}</p>}
      <button disabled={busy || !taken} className="mt-5 w-full rounded-lg bg-pine py-3.5 text-base font-bold text-white transition hover:bg-[#0A4437] disabled:opacity-50">{busy ? "Sending" : "Send request"}</button>
      <p className="mt-3 text-[13px] text-slate">The agent replies to confirm. You don&apos;t need to pay or upload anything.</p>
    </form>
  );
}
