import { NextRequest, NextResponse } from "next/server";
import { clientConfig } from "@/config/clientConfig";

function fallback(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("hour") || m.includes("open") || m.includes("close") || m.includes("when"))
    return `Viewings are ${clientConfig.hours}. I'm here 24/7 to book you in — pick a property and a slot and you're set. Would you like to book a viewing?`;
  if (m.includes("rent") || m.includes("let"))
    return `Yes — we handle lettings as well as sales, across Eccles, Salford and Greater Manchester. Tap "Book a viewing" to see a featured home, or ask about a valuation.`;
  if (m.includes("sell") || m.includes("valuation") || m.includes("value my") || m.includes("list my") || m.includes("list our"))
    return `We'd be glad to value your home — book a free Home Valuation (45 mins) and Martin Hill's team will walk you through comparable sales. Valuations are free and based on true knowledge of the Salford and Greater Manchester area. Tap "Book a viewing" to pick a slot.`;
  if (m.includes("proof of funds") || m.includes("funds") || m.includes("agreement in principle") || m.includes("mortgage") || m.includes("cash buyer"))
    return `Instead of emailing your details, you can qualify here in under a minute: pick a property and a slot, then tell us your proof of funds — an agreement in principle, or a bank statement showing the full cash amount. Qualified viewings are confirmed instantly and land straight in the Hills CRM, so the team stops chasing emails. Tap "Book a viewing" to get started.`;
  if (m.includes("guarantee") || m.includes("volume") || m.includes("enquir"))
    return `Hills gets a high volume of enquiries, which is why viewings used to be first-come by email. This demo changes that: qualify with proof of funds and your viewing slot is confirmed on the spot. Tap "Book a viewing" to try it.`;
  if (m.includes("propert") || m.includes("listing") || m.includes("available") || m.includes("home") || m.includes("house") || m.includes("flat"))
    return `Our featured listings: ${clientConfig.services.map(s => `${s.name} (${s.duration}, ${s.price})`).join("; ")}. Tap "Book a viewing" to see one in person.`;
  if (m.includes("price") || m.includes("cost") || m.includes("how much"))
    return `Prices on our featured listings: ${clientConfig.services.map(s => `${s.name} — ${s.price}`).join("; ")}. Tap "Book a viewing" to get started.`;
  if (m.includes("book") || m.includes("viewing") || m.includes("schedule") || m.includes("tour") || m.includes("visit"))
    return `Of course — let's book a viewing. Please choose a property below to get started.`;
  if (m.includes("address") || m.includes("where") || m.includes("located"))
    return `We're at ${clientConfig.address}. Phone: ${clientConfig.phone}.`;
  if (m.includes("hi") || m.includes("hello") || m.includes("hey"))
    return `Hi there! Welcome to ${clientConfig.businessName}. I can answer questions or book you a viewing in under a minute. What do you need?`;
  return `I can help with viewings, listings, lettings, valuations and pricing at ${clientConfig.businessName}. Try asking "What properties are available?" or tap "Book a viewing".`;
}

export async function POST(req: NextRequest) {
  const { message } = await req.json().catch(() => ({ message: "" }));
  if (!message || typeof message !== "string") return NextResponse.json({ error: "message required" }, { status: 400 });

  if (process.env.OPENAI_API_KEY) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: `You are the 24/7 AI viewing assistant for ${clientConfig.businessName}, an award-winning estate agency in Eccles, Salford & Greater Manchester. Info: ${JSON.stringify(clientConfig)}. Viewers normally have to email full name, contact number, address and proof of funds (agreement in principle or bank statement); this demo qualifies them in-chat and confirms the viewing instantly. Answer briefly, helpfully, and push gently toward booking a viewing. Never invent listings, prices or office hours beyond the config.` },
            { role: "user", content: message },
          ],
        }),
      });
      const data = await res.json();
      const reply = data?.choices?.[0]?.message?.content;
      if (reply) return NextResponse.json({ reply, source: "openai" });
    } catch { /* fall through to fallback */ }
  }
  return NextResponse.json({ reply: fallback(message), source: "fallback" });
}
