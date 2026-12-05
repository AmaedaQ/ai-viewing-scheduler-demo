"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { clientConfig } from "@/config/clientConfig";

type Msg = { role: "user" | "bot"; text: string };
type Booking = { id: string; service: string; slot: string; name: string; phone: string; proofOfFunds: string; createdAt: string; smsLogs: { to: string; recipient: string; body: string; at: string; simulated: boolean }[] };
type Step = "idle" | "service" | "slot" | "details" | "done";

const PROOF_OF_FUNDS_OPTIONS = [
  "Agreement in principle — ready",
  "Bank statement — cash buyer",
  "Arranging mortgage — need help",
  "Not yet — need help",
];

const CHIPS = ["Book a viewing", "What properties are available?", "What proof of funds do I need?", "What are your hours?"];

export default function Page() {
  const [showAdmin, setShowAdmin] = useState(true);
  const [messages, setMessages] = useState<Msg[]>([
    { role: "bot", text: `Hi! Welcome to ${clientConfig.businessName}. I can book a property viewing 24/7 in under a minute — even after hours. How can I help?` },
  ]);
  const [input, setInput] = useState("");
  const [step, setStep] = useState<Step>("idle");
  const [service, setService] = useState("");
  const [slot, setSlot] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [proofOfFunds, setProofOfFunds] = useState("");
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState<Booking | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  const bookedSlots = bookings.map(b => b.slot);
  const loadBookings = useCallback(async () => {
    const r = await fetch("/api/bookings"); const d = await r.json(); setBookings(d.bookings || []);
  }, []);
  useEffect(() => { loadBookings(); }, [loadBookings]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, step, confirmed]);

  const botSay = (text: string) => setMessages(m => [...m, { role: "bot", text }]);
  const userSay = (text: string) => setMessages(m => [...m, { role: "user", text }]);

  function startBooking(presetService?: string) {
    setError(""); setConfirmed(null);
    if (presetService) { setService(presetService); setStep("slot"); botSay(`Got it — ${presetService}. Please pick an available slot:`); }
    else { setStep("service"); botSay("Great, let's book a viewing. Which property would you like to see?"); }
  }

  async function handleChip(chip: string) {
    userSay(chip);
    if (chip === "Book a viewing") return startBooking();
    const r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: chip }) });
    const d = await r.json(); botSay(d.reply || "How can I help?");
  }

  async function handleSend(e?: React.FormEvent) {
    e?.preventDefault();
    const text = input.trim(); if (!text) return;
    setInput(""); userSay(text);
    if (/book|viewing|schedule|tour|visit/i.test(text)) return startBooking();
    const r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: text }) });
    const d = await r.json(); botSay(d.reply || "How can I help?");
  }

  async function confirmBooking() {
    setError("");
    if (name.trim().length < 2) return setError("Please enter your full name.");
    if (phone.replace(/\D/g, "").length < 7) return setError("Please enter a valid mobile phone number.");
    if (!proofOfFunds) return setError("Please tell us your proof of funds status — it is how Hills qualifies viewings.");
    const r = await fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ service, slot, name, phone, proofOfFunds }) });
    const d = await r.json();
    if (!r.ok) { setError(d.error || "That slot is no longer available. Please choose another slot."); setStep("slot"); await loadBookings(); return; }
    setConfirmed(d.booking); setStep("done");
    botSay(`You're booked! ${service} on ${slot} — qualified with ${proofOfFunds}. I've texted a confirmation to ${phone}.`);
    await loadBookings();
  }

  async function resetDemo() {
    await fetch("/api/bookings", { method: "DELETE" });
    setBookings([]); setConfirmed(null); setStep("idle"); setService(""); setSlot(""); setName(""); setPhone(""); setProofOfFunds(""); setError("");
    setMessages([{ role: "bot", text: `Demo reset. Hi! Welcome to ${clientConfig.businessName} — I can book a viewing 24/7. How can I help?` }]);
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="text-white text-center text-sm px-4 py-2" style={{ background: clientConfig.accentColor }}>{clientConfig.bannerNotice}</div>

      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-bold text-xl" style={{ color: clientConfig.primaryColor }}>{clientConfig.businessName}</div>
            <div className="text-xs text-slate-500">{clientConfig.tagline}</div>
          </div>
          <div className="text-sm text-slate-600 hidden md:block">{clientConfig.phone} · {clientConfig.address}</div>
          <label className="flex items-center gap-2 text-sm font-medium cursor-pointer bg-slate-100 px-3 py-2 rounded-full">
            <input data-testid="admin-toggle" type="checkbox" checked={showAdmin} onChange={e => setShowAdmin(e.target.checked)} />
            Live Owner Admin Drawer / Split View
          </label>
        </div>
      </header>

      <div className={`max-w-7xl mx-auto px-4 py-6 grid gap-6 ${showAdmin ? "lg:grid-cols-[1fr_420px_360px]" : "lg:grid-cols-[1fr_420px]"}`}>
        {/* Simulated client website */}
        <section className="bg-white rounded-2xl shadow-sm border p-6">
          <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-blue-100 text-blue-800">● Viewings by appointment — 7 days</span>
          <h1 className="text-4xl font-extrabold mt-4 leading-tight">Find your Eccles &amp; Salford home — book a qualified viewing in under a minute, even after hours.</h1>
          <p className="mt-3 text-slate-600">{clientConfig.tagline}. Led by {clientConfig.ownerName}, Managing Director (MNAEA) — founded 2012. 900+ 5-star reviews · North West Agent of the Year 2024 (ESTAS) · Best Estate Agents Guide, voted Exceptional.</p>
          <p className="mt-2 text-sm text-slate-500"><strong>Viewings:</strong> {clientConfig.hours}</p>
          <p className="text-sm text-slate-500"><strong>Address:</strong> {clientConfig.address} · <strong>Phone:</strong> {clientConfig.phone}</p>
          <div className="grid sm:grid-cols-2 gap-3 mt-6">
            {clientConfig.services.map(s => (
              <div key={s.name} className="border rounded-xl p-4">
                <div className="font-semibold">{s.name}</div>
                <div className="text-sm text-slate-500">{s.duration} · {s.price}</div>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm bg-blue-50 border border-blue-100 rounded-xl p-4">👉 <strong>Demo tip for Loom:</strong> The chat on the right is open by default. Book a viewing, pick your proof of funds, and watch the Owner Dashboard update live with the qualified booking + SMS to Martin.</p>
        </section>

        {/* Chat widget */}
        <section data-testid="chat-widget" className="bg-white rounded-2xl shadow-lg border overflow-hidden flex flex-col h-[720px]">
          <div className="p-4 text-white" style={{ background: clientConfig.primaryColor }}>
            <div className="font-bold">{clientConfig.businessName}</div>
            <div className="text-sm flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-green-300 inline-block animate-pulse" /> 24/7 AI Viewing Assistant Online</div>
          </div>

          <div className="flex gap-2 flex-wrap p-3 border-b">
            {CHIPS.map(c => <button key={c} onClick={() => handleChip(c)} className="text-xs border rounded-full px-3 py-1.5 hover:bg-slate-100">{c}</button>)}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
            {messages.map((m, i) => (
              <div key={i} className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${m.role === "user" ? "ml-auto bg-slate-900 text-white" : "bg-white border"}`}>{m.text}</div>
            ))}

            {step === "service" && (
              <div className="space-y-2" data-testid="service-picker">
                {clientConfig.services.map(s => (
                  <button key={s.name} data-testid={`service-${s.name}`} onClick={() => { setService(s.name); userSay(s.name); setStep("slot"); botSay(`Perfect — ${s.name} (${s.duration}, ${s.price}). Pick an available viewing slot:`); }} className="block w-full text-left bg-white border rounded-xl p-3 hover:border-teal-600 text-sm"><strong>{s.name}</strong><br /><span className="text-slate-500">{s.duration} · {s.price}</span></button>
                ))}
              </div>
            )}

            {step === "slot" && (
              <div className="space-y-2" data-testid="slot-picker">
                {clientConfig.availableSlots.map(s => {
                  const taken = bookedSlots.includes(s);
                  return <button key={s} disabled={taken} data-testid={`slot-${s}`} onClick={() => { setSlot(s); userSay(s); setStep("details"); botSay(`Great choice — ${s}. Please enter your full name, mobile phone and proof of funds to confirm.`); }} className="block w-full text-left bg-white border rounded-xl p-3 text-sm disabled:opacity-40 disabled:line-through hover:border-teal-600">{s}{taken ? " — Booked" : ""}</button>;
                })}
              </div>
            )}

            {step === "details" && (
              <div className="bg-white border rounded-xl p-4 space-y-3" data-testid="details-form">
                <div className="text-sm font-semibold">Confirm: {service} — {slot}</div>
                <input data-testid="booking-name" value={name} onChange={e => setName(e.target.value)} placeholder="Full name e.g. Sarah Johnson" className="w-full border rounded-lg px-3 py-2 text-sm" />
                <input data-testid="booking-phone" value={phone} onChange={e => setPhone(e.target.value)} placeholder="Mobile phone e.g. 0161 555 0142" className="w-full border rounded-lg px-3 py-2 text-sm" />
                <select data-testid="booking-proof-of-funds" value={proofOfFunds} onChange={e => setProofOfFunds(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm bg-white">
                  <option value="">Proof of funds — choose one</option>
                  {PROOF_OF_FUNDS_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
                <p className="text-xs text-slate-500">Hills asks for an agreement in principle or a bank statement showing the full cash amount — this replaces the email they used to chase.</p>
                {error && <div data-testid="booking-error" className="text-sm text-red-600">{error}</div>}
                <button data-testid="confirm-booking" onClick={confirmBooking} className="w-full text-white rounded-lg py-2.5 font-semibold" style={{ background: clientConfig.primaryColor }}>Confirm Booking</button>
              </div>
            )}

            {error && step === "slot" && <div data-testid="booking-error" className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl p-3">{error}</div>}

            {confirmed && (
              <div data-testid="confirmation-card" className="bg-teal-50 border-2 border-teal-600 rounded-xl p-4 text-sm">
                <div className="font-bold text-teal-800">✓ Viewing Confirmed</div>
                <div className="mt-1"><strong>{confirmed.service}</strong><br />{confirmed.slot}<br />{confirmed.name} · {confirmed.phone}<br />Proof of funds: {confirmed.proofOfFunds}<br />{clientConfig.businessName}</div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={handleSend} className="p-3 border-t flex gap-2">
            <input data-testid="chat-input" value={input} onChange={e => setInput(e.target.value)} placeholder="Type a message..." className="flex-1 border rounded-full px-4 py-2 text-sm" />
            <button data-testid="chat-send" type="submit" className="text-white px-5 rounded-full font-semibold text-sm" style={{ background: clientConfig.primaryColor }}>Send</button>
          </form>
        </section>

        {/* Owner dashboard */}
        {showAdmin && (
          <aside data-testid="owner-dashboard" className="bg-slate-900 text-white rounded-2xl shadow-lg p-5 h-fit lg:sticky lg:top-24">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-bold">Owner Dashboard — Live Feed</h2>
              <span className="text-xs bg-green-500/20 text-green-300 px-2 py-1 rounded-full">● Live</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">{clientConfig.ownerName} · Instant viewing alerts</p>
            <button data-testid="reset-demo" onClick={resetDemo} className="mt-4 w-full bg-white/10 hover:bg-white/20 rounded-lg py-2 text-sm font-semibold">Reset Demo Data</button>

            <div className="mt-5 space-y-4" data-testid="bookings-feed">
              {bookings.length === 0 && <p data-testid="no-bookings" className="text-sm text-slate-400">No viewings booked yet. Book one in the chat →</p>}
              {[...bookings].reverse().map(b => (
                <div key={b.id} data-testid="booking-item" className="bg-white/5 border border-white/10 rounded-xl p-3">
                  <div className="font-semibold text-sm">{b.name} — {b.service}</div>
                  <div className="text-xs text-slate-300">{b.slot} · {b.phone}</div>
                  <div className="text-xs text-emerald-300 mt-1">✓ Qualified — Proof of funds: {b.proofOfFunds}</div>
                  <div className="mt-3 space-y-2" data-testid="sms-feed">
                    {b.smsLogs.map((s, i) => (
                      <div key={i} className="bg-black/30 rounded-lg p-2.5 text-xs">
                        <div className="text-teal-300 font-semibold">SMS {s.simulated ? "(Simulated)" : "(Twilio)"} → {s.recipient}</div>
                        <div className="mt-1 text-slate-200">{s.body}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        )}
      </div>
    </main>
  );
}
