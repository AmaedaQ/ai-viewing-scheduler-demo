"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import Image from "next/image";
import { clientConfig } from "@/config/clientConfig";
import { ThemeToggle } from "@/components/ThemeToggle";

type Booking = { id: string; service: string; slot: string; name: string; phone: string; proofOfFunds: string; tourType: string; createdAt: string; cancelToken: string; smsLogs: { to: string; recipient: string; body: string; at: string; simulated: boolean }[] };
type Msg = { role: "user" | "bot"; text: string };
type Step = "idle" | "service" | "slot" | "details" | "done";

const CHIPS = ["Book a viewing", "What properties are available?", "What proof of funds do I need?", "What are your hours?"];

const PROOF_OF_FUNDS_OPTIONS = [
  "Agreement in principle — ready",
  "Bank statement — cash buyer",
  "Arranging mortgage — need help",
  "Not yet — need help",
];

const STEP_LABELS = ["Service", "Slot", "Details", "Done"];
function stepIndex(step: Step): number {
  return step === "service" ? 0 : step === "slot" ? 1 : step === "details" ? 2 : step === "done" ? 3 : 0;
}

const FEATURED = clientConfig.services[0];

// Search + category filter for the property list.
const CATEGORIES = ["All", "Houses", "Apartments", "Valuations"] as const;
type Category = (typeof CATEGORIES)[number];
function kindOf(s: (typeof clientConfig.services)[number]): Category {
  return s.kind === "House" ? "Houses" : s.kind === "Apartment" ? "Apartments" : "Valuations";
}

// Next 7 days for the in-chat day strip (one of each weekday).
function nextDays(n: number): Date[] {
  const out: Date[] = [];
  const d = new Date();
  for (let i = 0; i < n; i++) { const x = new Date(d); x.setDate(d.getDate() + i); out.push(x); }
  return out;
}
const SLOT_DAYS = nextDays(7);

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
function slotWeekday(slot: string): string {
  return slot.split(" ")[0];
}
const AVAILABLE_WEEKDAYS = Array.from(new Set(clientConfig.availableSlots.map(slotWeekday)));
function nextAvailableDay(from: Date): Date {
  const d = new Date(from);
  for (let i = 0; i < 14; i++) {
    if (AVAILABLE_WEEKDAYS.includes(WEEKDAYS[d.getDay()])) return new Date(d);
    d.setDate(d.getDate() + 1);
  }
  return new Date(from);
}

export default function Page() {
  const [messages, setMessages] = useState<Msg[]>([
    { role: "bot", text: `Hi! Welcome to ${clientConfig.businessName}. I can book a property viewing 24/7 in under a minute — even after hours. How can I help?` },
  ]);
  const [input, setInput] = useState("");
  const [step, setStep] = useState<Step>("idle");
  const [service, setService] = useState("");
  const [slot, setSlot] = useState("");
  const [tourType, setTourType] = useState("In person");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [proofOfFunds, setProofOfFunds] = useState("");
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState<Booking | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [authed, setAuthed] = useState(false);
  const [authConfigured, setAuthConfigured] = useState(true);
  const [selectedProperty, setSelectedProperty] = useState(FEATURED);
  const [selectedDay, setSelectedDay] = useState<Date>(() => nextAvailableDay(new Date()));
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Category>("All");
  const [slotDay, setSlotDay] = useState<string>("all"); // "all" or a weekday name
  const [upcoming, setUpcoming] = useState<Booking | null>(null);
  const [reschedulingFrom, setReschedulingFrom] = useState<Booking | null>(null);
  const [calMonth, setCalMonth] = useState<Date>(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const chatLogRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const bookedSlots = bookings.map(b => b.slot);
  const [takenSlots, setTakenSlots] = useState<string[]>([]);
  const loadTakenSlots = useCallback(async () => {
    try {
      const r = await fetch("/api/bookings/slots");
      if (!r.ok) return;
      const d = await r.json();
      setTakenSlots(d.taken || []);
    } catch { /* slots stay selectable — booking API still guards double-booking */ }
  }, []);
  useEffect(() => { loadTakenSlots(); }, [loadTakenSlots]);
  const allTakenSlots = Array.from(new Set([...bookedSlots, ...takenSlots]));
  const loadBookings = useCallback(async () => {
    setLoadingBookings(true);
    setLoadError("");
    try {
      const r = await fetch("/api/bookings");
      if (r.status === 401) { setAuthed(false); return; }
      if (r.status === 503) { setAuthConfigured(false); setLoadError("Owner sign-in is not configured yet."); return; }
      if (!r.ok) throw new Error("bookings request failed");
      const d = await r.json();
      setBookings(d.bookings || []);
      setAuthed(true);
    } catch {
      setLoadError("Couldn't load the bookings. Your chat bookings still work — retry to refresh the dashboard.");
    } finally {
      setLoadingBookings(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch("/api/auth/session");
        const d = await r.json();
        setAuthConfigured(d.configured !== false);
        if (d.authenticated) await loadBookings();
      } catch { /* session check failed — dashboard stays locked */ }
    })();
  }, [loadBookings]);

  // Restore the buyer's upcoming viewing from their own browser, so it
  // survives a reload (the booking + its one-time cancel token live only
  // in localStorage — never shared with other visitors).
  useEffect(() => {
    try {
      const raw = localStorage.getItem("hills-upcoming");
      if (raw) setUpcoming(JSON.parse(raw) as Booking);
    } catch { /* no saved viewing */ }
  }, []);

  // Scroll only inside the chat log — never move the whole page (on load the
  // hero must stay visible).
  useEffect(() => {
    const el = chatLogRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, step, confirmed, sending]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  const botSay = (text: string) => setMessages(m => [...m, { role: "bot", text }]);
  const userSay = (text: string) => setMessages(m => [...m, { role: "user", text }]);

  async function askBot(message: string) {
    setSending(true);
    try {
      const r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message }) });
      const d = await r.json();
      botSay(d.reply || d.error || "How can I help?");
    } catch {
      botSay("Sorry — I couldn't reach the assistant just now. Please try again in a moment.");
    } finally {
      setSending(false);
    }
  }

  function startBooking(presetService?: string) {
    setError(""); setConfirmed(null); setSlotDay("all");
    if (presetService) { setService(presetService); setStep("slot"); botSay(`Got it — ${presetService}. Please pick an available slot:`); }
    else { setStep("service"); botSay("Great, let's book you in. Which property do you want to view?"); }
    document.getElementById("chat-widget")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  // Calendar / detail-panel entry point: property + slot already chosen,
  // so the chat jumps straight to the details step.
  function startBookingWithSlot(presetService: string, presetSlot: string) {
    setError(""); setConfirmed(null);
    setService(presetService); setSlot(presetSlot); setStep("details");
    botSay(`Got it — ${presetService} on ${presetSlot} (${tourType}). Please enter your full name and mobile phone to confirm.`);
    document.getElementById("chat-widget")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  async function handleChip(chip: string) {
    userSay(chip);
    if (chip === "Book a viewing") return startBooking();
    await askBot(chip);
  }

  async function handleSend(e?: React.FormEvent) {
    e?.preventDefault();
    const text = input.trim(); if (!text || sending) return;
    setInput(""); userSay(text);
    if (/book|viewing|schedule|tour|visit/i.test(text)) return startBooking();
    await askBot(text);
  }

  async function confirmBooking() {
    setError("");
    if (name.trim().length < 2) return setError("Please enter your full name.");
    if (phone.replace(/\D/g, "").length < 7) return setError("Please enter a valid mobile phone number.");
    if (!proofOfFunds) return setError("Please tell us your proof of funds status — it is how Hills qualifies viewings.");
    try {
      const r = await fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ service, slot, name, phone, proofOfFunds, tourType }) });
      const d = await r.json();
      if (!r.ok) { setError(d.error || "That slot is no longer available. Please choose another slot."); setStep("slot"); return; }
      setConfirmed(d.booking); setStep("done");
      setUpcoming(d.booking); setToast(`Viewing confirmed — ${slot}`);
      try { localStorage.setItem("hills-upcoming", JSON.stringify(d.booking)); } catch { /* private mode */ }
      // Rescheduling: release the old viewing now the new one is confirmed.
      if (reschedulingFrom && reschedulingFrom.id !== d.booking.id) {
        const prev = reschedulingFrom;
        setReschedulingFrom(null);
        void fetch(`/api/bookings?id=${encodeURIComponent(prev.id)}&token=${encodeURIComponent(prev.cancelToken || "")}`, { method: "DELETE" }).catch(() => { /* old viewing stays — agency can release it */ });
      }
      await loadTakenSlots();
      botSay(`You're booked! ${service} on ${slot} (${tourType}) — qualified with ${proofOfFunds}. I've texted a confirmation to ${phone}.`);
    } catch {
      setError("Couldn't reach the booking service. Please check your connection and try again.");
    }
  }

  function rescheduleUpcoming() {
    if (!upcoming) return;
    setReschedulingFrom(upcoming);
    setService(upcoming.service); setSlotDay("all"); setStep("slot"); setError(""); setConfirmed(null);
    botSay(`No problem — let's move your viewing of ${upcoming.service}. Pick a new slot:`);
    document.getElementById("chat-widget")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  async function cancelUpcoming() {
    if (!upcoming) return;
    try {
      const r = await fetch(`/api/bookings?id=${encodeURIComponent(upcoming.id)}&token=${encodeURIComponent(upcoming.cancelToken || "")}`, { method: "DELETE" });
      if (!r.ok) { setToast("Couldn't cancel that viewing — please call the agency."); return; }
    } catch { setToast("Couldn't cancel that viewing — please call the agency."); return; }
    try { localStorage.removeItem("hills-upcoming"); } catch { /* private mode */ }
    setUpcoming(null); setConfirmed(null); setReschedulingFrom(null);
    setToast("Viewing cancelled");
    await loadTakenSlots();
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(""); setLoggingIn(true);
    try {
      const r = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: loginEmail, password: loginPassword }) });
      const d = await r.json();
      if (!r.ok) { setLoginError(d.error || "Sign-in failed."); return; }
      setLoginPassword("");
      await loadBookings();
    } catch {
      setLoginError("Couldn't reach the sign-in service. Please try again.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthed(false); setBookings([]);
  }

  async function resetDemo() {
    const r = await fetch("/api/bookings", { method: "DELETE" });
    if (r.status === 401) { setAuthed(false); return; }
    setBookings([]); setConfirmed(null); setStep("idle"); setService(""); setSlot(""); setName(""); setPhone(""); setProofOfFunds(""); setTourType("In person"); setError(""); setToast(null); setSlotDay("all"); setUpcoming(null); setReschedulingFrom(null);
    try { localStorage.removeItem("hills-upcoming"); } catch { /* private mode */ }
    setMessages([{ role: "bot", text: `Hi! Welcome to ${clientConfig.businessName} — I can book a viewing 24/7. How can I help?` }]);
  }

  const currentStep = stepIndex(step);
  const today = new Date().toDateString();
  const bookedToday = bookings.filter(b => new Date(b.createdAt).toDateString() === today).length;
  const weekStart = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const bookedWeek = bookings.filter(b => new Date(b.createdAt).getTime() >= weekStart).length;
  const slotsLeft = clientConfig.availableSlots.length - allTakenSlots.length;

  return (
    <main id="top" className="min-h-screen bg-warm-bg text-warm-text transition-colors dark:bg-[#131110] dark:text-[#F2F0EC]" style={{ "--brand": clientConfig.primaryColor } as unknown as CSSProperties}>
      <a href="#chat-widget" className="skip-link">Skip to chat</a>

      {/* Utility bar — replaces the old black "Demo Mode" banner */}
      <div className="bg-brand-soft dark:bg-[#1D1A17] text-[13px] px-4 py-2">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span><span className="text-green-700 dark:text-green-400" aria-hidden="true">●</span> Viewings 7 days a week · Evenings &amp; Saturdays</span>
          <a href={`tel:${clientConfig.phone.replace(/[^0-9]/g, "")}`} className="font-semibold hover:underline">{clientConfig.phone}</a>
          <a href="#listings" className="hidden sm:inline hover:underline">Book a free valuation →</a>
        </div>
      </div>

      <header className="bg-white/90 dark:bg-[#1D1A17]/90 backdrop-blur border-b border-warm-border sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="w-10 h-10 rounded-full text-white flex items-center justify-center text-lg font-bold" style={{ background: clientConfig.primaryColor }}>⌂</span>
            <div>
              <div className="font-display font-bold text-lg leading-tight">{clientConfig.businessName}</div>
              <div className="text-xs text-warm-muted">Eccles · Salford · Greater Manchester</div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-warm-muted hidden md:block">{clientConfig.address}</span>
            <button type="button" aria-label="Notifications — 1 new viewing request" className="relative inline-flex w-10 h-10 items-center justify-center rounded-full border border-warm-border bg-white dark:bg-[#1D1A17] hover:bg-warm-bg transition" title="Notifications">
              <span aria-hidden="true" className="text-base">🔔</span>
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-red-600 ring-2 ring-white dark:ring-[#1D1A17]" aria-hidden="true" />
            </button>
            <span className="inline-flex w-10 h-10 items-center justify-center rounded-full text-white text-sm font-bold" style={{ background: clientConfig.primaryColor }} title="Martin Hill — owner" aria-label="Signed in as Martin Hill, owner">MH</span>
            <ThemeToggle />
            <a href="#chat-widget" onClick={(e) => { e.preventDefault(); startBooking(); }} className="text-white rounded-full px-5 py-2.5 text-sm font-semibold transition hover:brightness-110 active:scale-[0.98]" style={{ background: clientConfig.primaryColor }}>Book a viewing</a>
          </div>
        </div>
      </header>

      {/* Hero + booking — 5:7, property photos lead */}
      <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 gap-8 lg:grid-cols-[5fr_7fr]">
        <section aria-labelledby="hero-heading" className="flex flex-col justify-center min-w-0">
          <span className="inline-block self-start text-xs font-semibold px-3 py-1 rounded-full bg-brand-soft text-brand-dark dark:bg-brand/20 dark:text-emerald-300">★ North West Agent of the Year 2024 (ESTAS) · 900+ 5-star reviews</span>
          <h1 id="hero-heading" className="font-display text-4xl sm:text-[40px] leading-[1.1] font-semibold mt-4 tracking-tight">Find your Eccles home — book a viewing in under a minute.</h1>
          <p className="mt-3 text-warm-muted text-[15px] leading-relaxed">Chat with our AI viewing assistant. No phone tag, no waiting for office hours. Led by {clientConfig.ownerName}, Managing Director (MNAEA) — founded 2012.</p>

          {/* Upcoming viewing — the buyer's next viewing, with reschedule / cancel */}
          {upcoming && (
            <div data-testid="upcoming-viewing" className="mt-6 bg-white dark:bg-[#1D1A17] border-2 border-brand rounded-2xl p-5 shadow-soft">
              <div className="text-xs font-bold text-brand-dark dark:text-emerald-300">YOUR NEXT VIEWING</div>
              <div className="font-bold text-lg mt-1 leading-snug">{upcoming.service}</div>
              <div className="text-sm text-warm-muted mt-1">{upcoming.slot} · {upcoming.tourType || "In person"} · with {clientConfig.ownerName}</div>
              <div className="flex gap-2 mt-4">
                <button type="button" onClick={rescheduleUpcoming} className="flex-1 min-h-[44px] text-white rounded-full py-2.5 text-sm font-semibold transition hover:brightness-110 active:scale-[0.98]" style={{ background: clientConfig.primaryColor }}>Reschedule</button>
                <button type="button" onClick={cancelUpcoming} className="flex-1 min-h-[44px] rounded-full border border-warm-border bg-white dark:bg-[#1D1A17] py-2.5 text-sm font-semibold hover:bg-warm-bg transition">Cancel</button>
              </div>
            </div>
          )}

          {/* Featured property card */}
          <div className="mt-6 bg-white dark:bg-[#1D1A17] border border-warm-border rounded-2xl overflow-hidden shadow-soft">
            <div className="relative h-52 bg-brand-soft dark:bg-[#2A251F]">
              <Image src={FEATURED.image} alt={`${FEATURED.name} — exterior photo`} fill sizes="(max-width: 1024px) 100vw, 40vw" className="object-cover" />
              <span className="absolute top-3 left-3 text-xs font-bold bg-white/95 text-slate-900 px-2.5 py-1 rounded-full">{FEATURED.status}</span>
            </div>
            <div className="p-5">
              <div className="font-bold text-lg text-[#7D5C1C] dark:text-[#D3A94F]">{FEATURED.price}</div>
              <div className="font-semibold text-[15px] mt-1">{FEATURED.address}</div>
              <div className="text-sm text-warm-muted mt-1">{FEATURED.beds} bed · {FEATURED.baths} bath · {FEATURED.size} · Terraced</div>
              <div className="text-xs text-warm-muted mt-1">{FEATURED.listed}</div>
              <button onClick={() => startBooking(FEATURED.name)} className="mt-4 w-full text-white rounded-full py-3 text-sm font-semibold transition hover:brightness-110 active:scale-[0.99]" style={{ background: clientConfig.primaryColor }}>Book a viewing →</button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mt-5 text-[13px]">
            <span className="bg-white dark:bg-[#1D1A17] border border-warm-border rounded-full px-3 py-1.5">✓ Accompanied viewings</span>
            <span className="bg-white dark:bg-[#1D1A17] border border-warm-border rounded-full px-3 py-1.5">✓ Proof of funds checked in chat</span>
            <span className="bg-white dark:bg-[#1D1A17] border border-warm-border rounded-full px-3 py-1.5">✓ Free valuations</span>
          </div>

          <ol className="grid sm:grid-cols-3 gap-3 mt-6 text-sm">
            {["Tell the assistant what you're looking for", "Pick a viewing slot that suits you", "Get confirmation + directions by text"].map((t, i) => (
              <li key={t} className="bg-white dark:bg-[#1D1A17] border border-warm-border rounded-2xl p-4">
                <span className="inline-flex w-7 h-7 rounded-full text-white text-xs font-bold items-center justify-center" style={{ background: clientConfig.primaryColor }}>{i + 1}</span>
                <span className="block mt-2 font-medium">{t}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* Chat panel — the hero */}
        <section id="chat-widget" data-testid="chat-widget" aria-label="AI assistant chat" className="bg-white dark:bg-[#1D1A17] rounded-2xl shadow-lift border border-warm-border overflow-hidden flex flex-col h-[600px] sm:h-[640px] lg:sticky lg:top-24 min-w-0">
          <div className="p-4 text-white" style={{ background: `linear-gradient(135deg, ${clientConfig.primaryColor}, #143B23)` }}>
            <div className="font-bold flex items-center gap-2">
              <span aria-hidden="true" className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">⌂</span>
              {clientConfig.businessName}
            </div>
            <div className="text-sm flex items-center gap-2 mt-1"><span className="w-2.5 h-2.5 rounded-full bg-green-300 inline-block animate-pulse" aria-hidden="true" /> 24/7 AI Viewing Assistant Online · Replies instantly</div>
          </div>

          <div className="flex gap-2 flex-wrap p-3 border-b border-warm-border">
            {CHIPS.map(c => <button key={c} onClick={() => handleChip(c)} disabled={sending} className="text-[13px] border border-brand/40 text-brand-dark dark:text-emerald-300 rounded-full px-3 py-1.5 transition hover:bg-brand hover:text-white disabled:opacity-50">{c}</button>)}
          </div>

          {step !== "idle" && (
            <ol aria-label="Booking progress" className="flex items-center gap-1 px-4 pt-3 text-[11px] font-semibold">
              {STEP_LABELS.map((label, i) => (
                <li key={label} aria-current={i === currentStep ? "step" : undefined} className={`flex-1 text-center rounded-full py-1 transition ${i <= currentStep ? "text-white" : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"}`} style={i <= currentStep ? { background: clientConfig.primaryColor } : undefined}>
                  {i + 1}. {label}
                </li>
              ))}
            </ol>
          )}

          <div ref={chatLogRef} role="log" aria-live="polite" aria-label="Chat conversation" className="chat-scroll flex-1 overflow-y-auto p-4 space-y-3 bg-warm-bg dark:bg-[#131110]">
            {messages.map((m, i) => (
              <div key={i} className={`msg-in max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.role === "user" ? "ml-auto text-white rounded-br" : "bg-white dark:bg-slate-800 border border-warm-border shadow-sm rounded-bl"}`} style={m.role === "user" ? { background: clientConfig.primaryColor } : undefined}>{m.text}</div>
            ))}

            {sending && (
              <div role="status" aria-label="Assistant is typing" className="msg-in max-w-[85%] rounded-2xl px-4 py-3 text-sm bg-white dark:bg-slate-800 border border-warm-border shadow-sm flex gap-1.5 items-center">
                <span className="typing-dot h-2 w-2 rounded-full bg-slate-400" />
                <span className="typing-dot h-2 w-2 rounded-full bg-slate-400" />
                <span className="typing-dot h-2 w-2 rounded-full bg-slate-400" />
                <span className="sr-only">Assistant is typing</span>
              </div>
            )}

            {step === "service" && (
              <div className="space-y-2" data-testid="service-picker" role="group" aria-label="Choose a property">
                {clientConfig.services.map(s => (
                  <button key={s.name} data-testid={`service-${s.name}`} onClick={() => { setService(s.name); userSay(s.name); setStep("slot"); botSay(`Perfect — ${s.name} (${s.duration}, ${s.price}). Pick an available slot:`); }} className="msg-in flex gap-3 w-full text-left bg-white dark:bg-slate-800 border border-warm-border rounded-xl p-3 transition hover:border-brand hover:shadow-soft text-sm items-center">
                    <span className="relative w-[72px] h-[72px] shrink-0 rounded-xl overflow-hidden bg-brand-soft dark:bg-slate-700">
                      <Image src={s.image} alt={s.name} fill sizes="72px" className="object-cover" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold text-[#7D5C1C] dark:text-[#D3A94F]">{s.price}</span>
                      <span className="block font-semibold leading-snug">{s.name}</span>
                      <span className="block text-warm-muted text-xs mt-0.5">{s.beds ? `${s.beds} bed · ${s.baths} bath · ${s.size}` : s.address} · {s.duration}</span>
                    </span>
                    <span className="ml-auto shrink-0 text-xs font-semibold border border-brand/40 text-brand-dark dark:text-emerald-300 rounded-full px-3 py-1.5">Select</span>
                  </button>
                ))}
              </div>
            )}

            {step === "slot" && (
              <div className="space-y-2" data-testid="slot-picker" role="group" aria-label="Choose a slot">
                <div role="group" aria-label="Tour type" className="flex rounded-full bg-slate-100 dark:bg-slate-800 p-1 text-sm font-semibold">
                  {["In person", "Video"].map(t => (
                    <button key={t} type="button" aria-pressed={tourType === t} onClick={() => setTourType(t)} className={`flex-1 rounded-full py-2 transition ${tourType === t ? "text-white" : "text-slate-600 dark:text-slate-300"}`} style={tourType === t ? { background: clientConfig.primaryColor } : undefined}>{t === "In person" ? "In person" : "Video tour"}</button>
                  ))}
                </div>
                {/* Day strip — pick a day first, then a time. Days with no free
                    slots are visibly disabled, never hidden. */}
                <div role="group" aria-label="Choose a day" className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
                  <button type="button" data-testid="day-all" aria-pressed={slotDay === "all"} onClick={() => setSlotDay("all")} className={`shrink-0 min-h-[44px] rounded-full px-4 text-sm font-semibold border transition ${slotDay === "all" ? "text-white border-transparent" : "border-warm-border bg-white dark:bg-slate-800"}`} style={slotDay === "all" ? { background: clientConfig.primaryColor } : undefined}>All days</button>
                  {SLOT_DAYS.map(d => {
                    const wd = WEEKDAYS[d.getDay()];
                    const has = clientConfig.availableSlots.some(s => slotWeekday(s) === wd && !allTakenSlots.includes(s));
                    const sel = slotDay === wd;
                    return (
                      <button key={d.toDateString()} type="button" data-testid={`day-${wd}`} disabled={!has} aria-pressed={sel} onClick={() => setSlotDay(wd)} className={`shrink-0 min-h-[44px] min-w-[56px] rounded-2xl px-2 text-sm border transition disabled:opacity-40 ${sel ? "text-white font-bold border-transparent" : "bg-white dark:bg-slate-800 border-warm-border"}`} style={sel ? { background: clientConfig.primaryColor } : undefined}>
                        <span className="block text-[11px] font-semibold leading-tight">{wd.slice(0, 3)}</span>
                        <span className="block font-bold leading-tight">{d.getDate()}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[13px] text-warm-muted">Next available: {clientConfig.availableSlots.find(s => !allTakenSlots.includes(s)) || "none this week"} — tap a slot to hold it.</p>
                {clientConfig.availableSlots.filter(s => slotDay === "all" || slotWeekday(s) === slotDay).map(s => {
                  const taken = allTakenSlots.includes(s);
                  return <button key={s} disabled={taken} data-testid={`slot-${s}`} onClick={() => { setSlot(s); userSay(s); setStep("details"); botSay(`Great choice — ${s} (${tourType}). Please enter your full name and mobile phone to confirm.`); }} className="msg-in block w-full text-left bg-white dark:bg-slate-800 border border-warm-border rounded-xl p-3 text-sm transition hover:border-brand disabled:opacity-40 disabled:line-through disabled:hover:border-warm-border">{s}{taken ? " — Booked" : ""}</button>;
                })}
                {clientConfig.availableSlots.filter(s => slotDay === "all" || slotWeekday(s) === slotDay).length === 0 && (
                  <p className="text-[13px] text-warm-muted">No viewings that day — pick another day.</p>
                )}
              </div>
            )}

            {step === "details" && (
              <div className="msg-in bg-white dark:bg-slate-800 border border-warm-border rounded-xl p-4 space-y-3" data-testid="details-form">
                <div className="text-sm font-semibold">Confirm: {service} — {slot} ({tourType})</div>
                <div>
                  <label htmlFor="booking-name" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Full name</label>
                  <input id="booking-name" data-testid="booking-name" value={name} onChange={e => setName(e.target.value)} placeholder="Full name e.g. Sarah Johnson" autoComplete="name" className="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2.5 text-sm bg-white dark:bg-slate-900" />
                </div>
                <div>
                  <label htmlFor="booking-phone" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Mobile phone</label>
                  <input id="booking-phone" data-testid="booking-phone" value={phone} onChange={e => setPhone(e.target.value)} placeholder="Mobile phone e.g. 01615550142" autoComplete="tel" inputMode="tel" className="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2.5 text-sm bg-white dark:bg-slate-900" />
                </div>
                <div>
                  <label htmlFor="booking-proof-of-funds" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Proof of funds</label>
                  <select id="booking-proof-of-funds" data-testid="booking-proof-of-funds" value={proofOfFunds} onChange={e => setProofOfFunds(e.target.value)} className="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2.5 text-sm bg-white dark:bg-slate-800 focus-visible:outline-2">
                    <option value="">Proof of funds — choose one</option>
                    {PROOF_OF_FUNDS_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
                <p className="text-xs text-warm-muted">Hills asks for an agreement in principle or a bank statement showing the full cash amount — this replaces the email they used to chase.</p>
                {error && <div data-testid="booking-error" role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</div>}
                <button data-testid="confirm-booking" onClick={confirmBooking} className="w-full text-white rounded-lg py-3 font-semibold transition hover:brightness-110 active:scale-[0.99]" style={{ background: clientConfig.primaryColor }}>Confirm Booking</button>
              </div>
            )}

            {error && step === "slot" && <div data-testid="booking-error" role="alert" className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-xl p-3">{error}</div>}

            {confirmed && (
              <div data-testid="confirmation-card" role="status" className="msg-in bg-[#EDF3EC] dark:bg-green-500/10 border-2 border-brand rounded-xl p-4 text-sm">
                <div className="font-bold text-[#143B23] dark:text-green-300">✓ Viewing booked!</div>
                <div className="mt-1"><strong>{confirmed.service}</strong><br />{confirmed.slot} · {confirmed.tourType || "In person"}<br />{confirmed.name} · {confirmed.phone}<br />Proof of funds: {confirmed.proofOfFunds}<br />{clientConfig.businessName} · Agent: {clientConfig.ownerName}</div>
                <p className="mt-2 text-warm-muted">We&apos;ll text you a reminder + the agent&apos;s number.</p>
                <button onClick={() => { setConfirmed(null); setStep("idle"); setService(""); setSlot(""); setName(""); setPhone(""); setProofOfFunds(""); setTourType("In person"); }} className="mt-3 text-sm font-semibold underline">Book another viewing</button>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={handleSend} className="p-3 border-t border-warm-border flex gap-2">
            <label htmlFor="chat-input" className="sr-only">Message the AI assistant</label>
            <input id="chat-input" data-testid="chat-input" value={input} onChange={e => setInput(e.target.value)} placeholder="Type a message..." disabled={sending} className="flex-1 border border-slate-300 dark:border-slate-600 rounded-full px-4 py-2.5 text-sm bg-white dark:bg-slate-900 disabled:opacity-60" />
            <button data-testid="chat-send" type="submit" disabled={sending || !input.trim()} aria-label="Send message" className="text-white w-11 h-11 shrink-0 rounded-full font-semibold text-sm transition hover:brightness-110 active:scale-[0.98] disabled:opacity-50 flex items-center justify-center" style={{ background: clientConfig.primaryColor }}>→</button>
          </form>
          <p className="px-4 pb-3 text-xs text-warm-muted">Prefer to talk? Call <a href={`tel:${clientConfig.phone.replace(/[^0-9]/g, "")}`} className="font-semibold underline">{clientConfig.phone}</a></p>
        </section>
      </div>

      {/* Browse & book — calendar + property list + detail panel.
          One clear job per column, thin dividers, soft borders, one accent. */}
      <section id="listings" aria-labelledby="listings-heading" className="max-w-7xl mx-auto px-4 pb-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="listings-heading" className="text-2xl font-bold tracking-tight">Browse &amp; book a viewing</h2>
            <p className="text-sm text-warm-muted mt-1">Pick a day, choose a home, see everything about it — then book in one tap.</p>
          </div>
          <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-brand-soft text-brand-dark dark:bg-brand/20 dark:text-emerald-300">★ 4.9 · 900+ 5-star reviews · ESTAS 2024</span>
        </div>

        {/* Persistent search + category chips — the list filters live */}
        <div className="flex flex-col sm:flex-row gap-2 mt-5">
          <label htmlFor="property-search" className="sr-only">Search properties by street or area</label>
          <input id="property-search" data-testid="property-search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by street or area — e.g. Mather Road" autoComplete="off" className="flex-1 min-h-[48px] border border-warm-border rounded-full px-4 text-sm bg-white dark:bg-[#1D1A17] focus-visible:outline-2" />
          <div role="group" aria-label="Filter by property type" className="flex gap-2 flex-wrap">
            {CATEGORIES.map(c => (
              <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(c)} className={`min-h-[44px] rounded-full px-4 text-sm font-semibold border transition ${category === c ? "text-white border-transparent" : "border-warm-border bg-white dark:bg-[#1D1A17]"}`} style={category === c ? { background: clientConfig.primaryColor } : undefined}>{c}</button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 mt-5 lg:grid-cols-[260px_minmax(0,1fr)_340px]">
          {/* Calendar column */}
          <div className="bg-white dark:bg-[#1D1A17] border border-warm-border rounded-2xl p-4 h-fit lg:sticky lg:top-24 min-w-0" data-testid="booking-calendar">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[15px]">{calMonth.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</h3>
              <div className="flex gap-1">
                <button type="button" aria-label="Previous month" onClick={() => setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1))} className="w-9 h-9 min-w-[36px] rounded-full border border-warm-border hover:bg-warm-bg font-bold">‹</button>
                <button type="button" aria-label="Next month" onClick={() => setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1))} className="w-9 h-9 min-w-[36px] rounded-full border border-warm-border hover:bg-warm-bg font-bold">›</button>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1 mt-3 text-center text-[11px] font-semibold text-warm-muted" aria-hidden="true">
              {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map(d => <span key={d}>{d}</span>)}
            </div>
            <div className="grid grid-cols-7 gap-1 mt-1" role="group" aria-label="Choose a viewing day">
              {(() => {
                const year = calMonth.getFullYear();
                const month = calMonth.getMonth();
                const firstDow = (new Date(year, month, 1).getDay() + 6) % 7; // Monday-first
                const daysInMonth = new Date(year, month + 1, 0).getDate();
                const today = new Date(); today.setHours(0, 0, 0, 0);
                const cells: React.ReactNode[] = [];
                for (let i = 0; i < firstDow; i++) cells.push(<span key={`blank-${i}`} />);
                for (let day = 1; day <= daysInMonth; day++) {
                  const date = new Date(year, month, day);
                  const isPast = date < today;
                  const isAvailable = AVAILABLE_WEEKDAYS.includes(WEEKDAYS[date.getDay()]);
                  const isSelected = selectedDay.toDateString() === date.toDateString();
                  const label = `${WEEKDAYS[date.getDay()]} ${day} ${calMonth.toLocaleDateString("en-GB", { month: "long" })}${isAvailable && !isPast ? " — viewings available" : ""}`;
                  cells.push(
                    <button
                      key={day}
                      type="button"
                      aria-label={label}
                      aria-pressed={isSelected}
                      disabled={isPast || !isAvailable}
                      onClick={() => setSelectedDay(date)}
                      className={`w-9 h-9 min-w-[36px] min-h-[36px] mx-auto rounded-full text-sm transition ${isSelected ? "text-white font-bold" : isAvailable && !isPast ? "font-semibold hover:bg-brand-soft dark:hover:bg-brand/20" : "text-warm-muted/50 line-through"}`}
                      style={isSelected ? { background: clientConfig.primaryColor } : undefined}
                    >
                      {day}
                    </button>
                  );
                }
                return cells;
              })()}
            </div>
            <p className="text-xs text-warm-muted mt-3">Green-ringed days have viewings. Selected day: <strong className="text-warm-text">{selectedDay.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</strong></p>
            <div className="mt-3 pt-3 border-t border-warm-border">
              <h4 className="text-xs font-bold text-warm-muted">Times on {selectedDay.toLocaleDateString("en-GB", { weekday: "long" })}</h4>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {clientConfig.availableSlots.filter(s => slotWeekday(s) === WEEKDAYS[selectedDay.getDay()]).map(s => {
                  const taken = allTakenSlots.includes(s);
                  return (
                    <button key={s} type="button" disabled={taken} data-testid={`cal-slot-${s}`} onClick={() => startBookingWithSlot(selectedProperty.name, s)} className="min-h-[44px] rounded-full border border-warm-border bg-white dark:bg-slate-800 text-sm font-semibold px-2 transition hover:border-brand disabled:opacity-40 disabled:line-through">
                      {s.replace(/^[A-Za-z]+ /, "")}{taken ? " · Booked" : ""}
                    </button>
                  );
                })}
                {clientConfig.availableSlots.filter(s => slotWeekday(s) === WEEKDAYS[selectedDay.getDay()]).length === 0 && (
                  <p className="col-span-2 text-xs text-warm-muted">No viewings this day — pick another day.</p>
                )}
              </div>
            </div>
          </div>

          {/* Property list — one card per home, same padding/gap/button height */}
          <div className="space-y-3 min-w-0" data-testid="property-list">
            {(() => {
              const q = search.trim().toLowerCase();
              const visible = clientConfig.services.filter(s =>
                (category === "All" || kindOf(s) === category) &&
                (!q || `${s.name} ${s.address}`.toLowerCase().includes(q))
              );
              if (visible.length === 0) {
                return (
                  <div className="bg-white dark:bg-[#1D1A17] border border-warm-border rounded-2xl p-6 text-center">
                    <p className="font-semibold">No homes match that search</p>
                    <p className="text-sm text-warm-muted mt-1">Try a different street, area or category — or clear the search to see everything.</p>
                    <button type="button" onClick={() => { setSearch(""); setCategory("All"); }} className="mt-4 min-h-[44px] text-white rounded-full px-5 text-sm font-semibold" style={{ background: clientConfig.primaryColor }}>Clear search</button>
                  </div>
                );
              }
              return visible.map(s => {
              const active = selectedProperty.name === s.name;
              return (
                <article key={s.name} className={`bg-white dark:bg-[#1D1A17] border rounded-2xl p-4 flex gap-4 transition ${active ? "border-brand shadow-soft" : "border-warm-border"}`} style={active ? { borderColor: clientConfig.primaryColor } : undefined}>
                  <span className="relative w-[120px] h-[96px] shrink-0 rounded-xl overflow-hidden bg-brand-soft dark:bg-slate-800">
                    <Image src={s.image} alt={s.name} fill sizes="120px" className="object-cover" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-[15px] leading-snug truncate">{s.address}</div>
                    <div className="text-sm text-warm-muted mt-0.5">{s.beds ? `${s.beds} bed · ${s.baths} bath · ${s.size} · Terraced` : "Free home valuation · 45 mins"}</div>
                    <div className="text-sm font-bold mt-1 text-[#7D5C1C] dark:text-[#D3A94F]">{s.price}</div>
                    <div className="text-xs text-warm-muted mt-0.5"><span aria-hidden="true" className="text-amber-500">★</span> <strong className="text-warm-text dark:text-[#F2F0EC]">{s.rating.toFixed(1)}</strong> · {s.reviews} reviews · {s.listed}</div>
                    <div className="flex flex-wrap gap-2 mt-3">
                      <button type="button" onClick={() => startBooking(s.name)} className="min-h-[44px] text-white rounded-full px-5 text-sm font-semibold transition hover:brightness-110 active:scale-[0.98]" style={{ background: clientConfig.primaryColor }}>Book Now</button>
                      <button type="button" onClick={() => setSelectedProperty(s)} aria-pressed={active} className="min-h-[44px] rounded-full px-5 text-sm font-semibold border border-warm-border bg-white dark:bg-[#1D1A17] hover:bg-warm-bg transition">Detail</button>
                      <button type="button" aria-label={`Chat about ${s.address}`} onClick={() => startBooking(s.name)} className="min-h-[44px] min-w-[44px] rounded-full border border-warm-border bg-white dark:bg-[#1D1A17] hover:bg-warm-bg transition text-base">💬</button>
                    </div>
                  </div>
                </article>
              );
            });
            })()}
          </div>

          {/* Detail panel — everything needed to decide, Book Now at the foot */}
          <aside className="bg-white dark:bg-[#1D1A17] border border-warm-border rounded-2xl overflow-hidden h-fit lg:sticky lg:top-24 min-w-0" data-testid="property-detail" aria-label={`Details for ${selectedProperty.address}`}>
            <div className="relative h-52 bg-brand-soft dark:bg-[#2A251F]">
              <Image src={selectedProperty.image} alt={selectedProperty.name} fill sizes="(max-width: 1024px) 100vw, 340px" className="object-cover" />
              <span className="absolute top-3 left-3 text-xs font-bold bg-white/95 text-slate-900 px-2.5 py-1 rounded-full">{selectedProperty.status}</span>
            </div>
            <div className="p-5">
              <div className="font-bold text-lg leading-snug">{selectedProperty.address}</div>
              <div className="text-sm text-warm-muted mt-1">{selectedProperty.beds ? `${selectedProperty.beds} bed · ${selectedProperty.baths} bath · ${selectedProperty.size}` : "Free home valuation"}</div>
              <div className="font-bold text-lg mt-2 text-[#7D5C1C] dark:text-[#D3A94F]">{selectedProperty.price}</div>
              <div className="flex items-center gap-1.5 mt-2 text-sm">
                <span className="text-amber-500" aria-hidden="true">★★★★★</span>
                <strong>{selectedProperty.rating.toFixed(1)}</strong>
                <span className="text-warm-muted">· {selectedProperty.reviews} reviews</span>
              </div>
              <div className="flex items-center gap-3 mt-4 pt-4 border-t border-warm-border">
                <span className="inline-flex w-11 h-11 shrink-0 items-center justify-center rounded-full text-white text-sm font-bold" style={{ background: clientConfig.primaryColor }} aria-hidden="true">MH</span>
                <div className="min-w-0">
                  <div className="font-semibold text-sm">{clientConfig.ownerName} · Managing Director MNAEA</div>
                  <div className="text-xs text-warm-muted">12+ years selling Eccles &amp; Monton · {clientConfig.phone}</div>
                </div>
              </div>
              <h4 className="font-bold text-sm mt-4">Experience</h4>
              <p className="text-sm text-warm-muted mt-1 leading-relaxed">Hills has sold homes across Eccles, Salford and Greater Manchester since 2012. Every viewing is accompanied, every buyer is qualified in chat, and every offer is handled by Martin himself.</p>
              <h4 className="font-bold text-sm mt-4">What&apos;s included</h4>
              <ul className="mt-2 space-y-1.5 text-sm text-warm-muted">
                {selectedProperty.specialities.map(sp => (
                  <li key={sp} className="flex gap-2"><span className="text-green-700 dark:text-green-400 font-bold" aria-hidden="true">✓</span><span>{sp}</span></li>
                ))}
              </ul>
              <button type="button" onClick={() => startBooking(selectedProperty.name)} className="mt-5 w-full min-h-[48px] text-white rounded-full py-3 text-sm font-semibold transition hover:brightness-110 active:scale-[0.99]" style={{ background: clientConfig.primaryColor }}>Book Now — {selectedProperty.beds === 0 ? "free valuation" : "viewing"}</button>
              <p className="text-xs text-warm-muted text-center mt-2">No payment needed · Cancel anytime by text</p>
            </div>
          </aside>
        </div>
      </section>

      {/* Owner dashboard — full-width section below, behind owner sign-in */}
      <section aria-labelledby="dashboard-heading" data-testid="owner-dashboard" className="max-w-7xl mx-auto px-4 pb-10 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="dashboard-heading" className="font-display text-2xl font-semibold">Owner Dashboard — Live Feed</h2>
          {authed && <button onClick={handleLogout} className="text-sm font-semibold border border-warm-border rounded-full px-4 py-2 hover:bg-white dark:hover:bg-[#1D1A17]">Sign out</button>}
        </div>

        {!authed ? (
          <div className="mt-4 bg-white dark:bg-[#1D1A17] border border-warm-border rounded-2xl p-6 max-w-md">
            <h3 className="font-semibold text-lg">Owner sign-in</h3>
            <p className="text-sm text-warm-muted mt-1">Viewings are private. Only the agency owner can see them.</p>
            {!authConfigured ? (
              <p role="alert" className="mt-4 text-sm bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-xl p-3">Owner sign-in isn&apos;t set up yet. Set OWNER_EMAIL and OWNER_PASSWORD_HASH in the environment (see README).</p>
            ) : (
              <form data-testid="owner-login-form" onSubmit={handleLogin} className="mt-4 space-y-3">
                <div>
                  <label htmlFor="owner-email" className="block text-xs font-semibold mb-1">Email</label>
                  <input id="owner-email" data-testid="owner-email" type="email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} autoComplete="email" className="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2.5 text-sm bg-white dark:bg-slate-900" />
                </div>
                <div>
                  <label htmlFor="owner-password" className="block text-xs font-semibold mb-1">Password</label>
                  <input id="owner-password" data-testid="owner-password" type="password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} autoComplete="current-password" className="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2.5 text-sm bg-white dark:bg-slate-900" />
                </div>
                {loginError && <p data-testid="login-error" role="alert" className="text-sm text-red-600 dark:text-red-400">{loginError}</p>}
                <button data-testid="owner-login" type="submit" disabled={loggingIn} className="w-full text-white rounded-lg py-2.5 font-semibold transition hover:brightness-110 disabled:opacity-50" style={{ background: clientConfig.primaryColor }}>{loggingIn ? "Signing in…" : "Sign in"}</button>
              </form>
            )}
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-3 gap-3 mt-4">
              {[
                { label: "Viewings booked today", value: bookedToday, delta: "live" },
                { label: "Viewings this week", value: bookedWeek, delta: "last 7 days" },
                { label: "Slots left", value: slotsLeft, delta: `of ${clientConfig.availableSlots.length}` },
              ].map(k => (
                <div key={k.label} className="bg-white dark:bg-[#1D1A17] border border-warm-border rounded-2xl p-5">
                  <div className="text-3xl font-display font-semibold">{k.value}</div>
                  <div className="text-sm font-medium mt-1">{k.label}</div>
                  <div className="text-xs text-warm-muted">{k.delta}</div>
                </div>
              ))}
            </div>

            <div className="mt-4 bg-white dark:bg-[#1D1A17] border border-warm-border rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold">Viewings</h3>
                <span className="text-xs bg-green-500/15 text-green-700 dark:text-green-300 px-2 py-1 rounded-full">● Live</span>
              </div>
              <div className="mt-4 space-y-3" data-testid="bookings-feed">
                {loadingBookings && <div className="space-y-3" aria-label="Loading bookings"><div className="animate-pulse bg-slate-100 dark:bg-slate-800 rounded-xl h-20" /><div className="animate-pulse bg-slate-100 dark:bg-slate-800 rounded-xl h-20" /></div>}
                {!loadingBookings && loadError && (
                  <div role="alert" className="text-sm bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-xl p-3">
                    <p className="text-red-600 dark:text-red-400">{loadError}</p>
                    <button onClick={loadBookings} className="mt-2 underline font-semibold">Retry</button>
                  </div>
                )}
                {!loadingBookings && !loadError && bookings.length === 0 && (
                  <div className="text-center py-6">
                    <p data-testid="no-bookings" className="text-sm text-warm-muted">No viewings booked yet — book one in the chat above and it will appear here instantly.</p>
                    <button onClick={() => startBooking()} className="mt-3 text-white rounded-full px-5 py-2.5 text-sm font-semibold" style={{ background: clientConfig.primaryColor }}>Try a demo viewing</button>
                  </div>
                )}
                {[...bookings].reverse().map(b => (
                  <div key={b.id} data-testid="booking-item" className="msg-in border border-warm-border rounded-xl p-4 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold text-sm">{b.name} — {b.service}</div>
                      <div className="text-xs text-warm-muted mt-1">{b.slot} · {b.tourType || "In person"} · {b.phone}</div>
                      <span className="inline-block mt-2 text-xs font-semibold bg-green-100 text-green-800 dark:bg-green-500/15 dark:text-green-300 px-2 py-0.5 rounded-full">Confirmed</span>
                      <span className="inline-block mt-2 ml-2 text-xs font-semibold bg-gold-soft text-gold-dark dark:bg-yellow-500/15 dark:text-yellow-300 px-2 py-0.5 rounded-full">Proof of funds: {b.proofOfFunds}</span>
                      <div className="mt-3 space-y-2" data-testid="sms-feed">
                        {b.smsLogs.map((s, i) => (
                          <div key={i} className="bg-warm-bg dark:bg-slate-900 rounded-lg p-2.5 text-xs">
                            <div className="font-semibold" style={{ color: clientConfig.primaryColor }}>SMS {s.simulated ? "(Simulated)" : "(Twilio)"} → {s.recipient}</div>
                            <div className="mt-1">{s.body}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <a href={`sms:${b.phone.replace(/[^0-9]/g, "")}`} className="text-sm font-semibold border border-warm-border rounded-full px-3 py-1.5 hover:bg-warm-bg">Text</a>
                      <a href={`tel:${b.phone.replace(/[^0-9]/g, "")}`} className="text-sm font-semibold border border-warm-border rounded-full px-3 py-1.5 hover:bg-warm-bg">Call</a>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-end mt-4">
                <button data-testid="reset-demo" onClick={resetDemo} className="text-sm font-semibold text-red-600 dark:text-red-400 hover:underline">Reset Demo Data</button>
              </div>
            </div>
          </>
        )}
      </section>

      <footer className="border-t border-warm-border px-4 py-6 text-sm text-warm-muted">
        <div className="max-w-7xl mx-auto flex flex-wrap gap-4 justify-between">
          <span>{clientConfig.address} · {clientConfig.phone}</span>
          <span>Viewings 7 days a week · Evenings &amp; Saturdays</span>
          <span>Demo — viewings are not real appointments. Built with Next.js.</span>
        </div>
      </footer>

      {/* Bottom nav — phones only (<640px). Book is the primary action;
          Home / Properties / Owner are plain navigation. */}
      <nav aria-label="Quick navigation" className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#1D1A17]/95 backdrop-blur border-t border-warm-border px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
        <div className="grid grid-cols-4 gap-1 text-center text-[11px] font-semibold">
          <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="flex flex-col items-center gap-0.5 py-1.5 rounded-xl hover:bg-warm-bg transition"><span aria-hidden="true" className="text-lg leading-none">⌂</span>Home</a>
          <a href="#listings" className="flex flex-col items-center gap-0.5 py-1.5 rounded-xl hover:bg-warm-bg transition"><span aria-hidden="true" className="text-lg leading-none">⌕</span>Properties</a>
          <button type="button" onClick={() => startBooking()} className="flex flex-col items-center gap-0.5 py-1.5 rounded-xl text-white transition hover:brightness-110" style={{ background: clientConfig.primaryColor }}><span aria-hidden="true" className="text-lg leading-none">▣</span>Book</button>
          <a href="#dashboard-heading" className="flex flex-col items-center gap-0.5 py-1.5 rounded-xl hover:bg-warm-bg transition"><span aria-hidden="true" className="text-lg leading-none">◉</span>Owner</a>
        </div>
      </nav>
      {/* Spacer so the sticky mobile bar never covers the footer */}
      <div className="h-[76px] sm:hidden" aria-hidden="true" />

      {toast && (
        <div className="fixed bottom-20 lg:bottom-4 inset-x-0 z-50 flex justify-center px-4 pointer-events-none">
          <div role="status" className="toast-in pointer-events-auto bg-slate-900 text-white dark:bg-white dark:text-slate-900 rounded-full px-5 py-2.5 text-sm font-semibold shadow-lift">
            ✓ {toast}
          </div>
        </div>
      )}
    </main>
  );
}
