import { randomInt, randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { findHome, viewingTimes } from "@/data/homes";
import { isOwnerRequest } from "@/lib/auth";
import { formatDay, nextSlotDate } from "@/lib/hours";
import { clientIp, rateLimited } from "@/lib/rateLimit";
import { notifyN8n, readBookings, sendAlertEmail, takenSlots, writeBookings, type Booking } from "@/lib/store";

const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });
const positions = ["Just looking", "Mortgage agreed in principle", "Cash buyer", "Need to sell first"];

function makeReference(): string {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O/1/I
  return `BK-${Array.from({ length: 6 }, () => chars[randomInt(chars.length)]).join("")}`;
}

export async function GET(req: NextRequest) {
  if (!isOwnerRequest(req)) return bad("Sign in to see viewings.", 401);
  return NextResponse.json({ bookings: await readBookings() });
}

export async function POST(req: NextRequest) {
  if (rateLimited(`book:${clientIp(req)}`, 10, 60_000)) return bad("Too many requests. Wait a minute and try again.", 429);
  const body = await req.json().catch(() => ({}));
  const text = (k: string, max: number) => (typeof body[k] === "string" ? body[k].trim().slice(0, max) : "");
  const home = findHome(text("home", 80));
  const slot = text("slot", 40), name = text("name", 80), phone = text("phone", 30), position = text("position", 40);
  if (!home) return bad("That home isn't listed any more.", 404);
  if (!viewingTimes.includes(slot)) return bad("Choose one of the times shown.");
  if (!/^[\p{L}][\p{L} .'’-]+$/u.test(name)) return bad("Enter your name using letters.");
  const digits = phone.replace(/\D/g, "").length;
  if (digits < 7 || digits > 15) return bad("Enter a phone number with 7 to 15 digits.");

  const bookings = await readBookings();
  if (takenSlots(bookings, [slot]).length) return bad("Someone just took that time. Choose another.", 409);
  const date = nextSlotDate(slot);
  const booking: Booking = {
    id: `bk_${randomUUID()}`, reference: makeReference(), cancelToken: randomUUID(), status: "pending",
    service: `Viewing: ${home.street}${positions.includes(position) ? ` (${position})` : ""}`, slot, date, name, phone, createdAt: new Date().toISOString(), smsLogs: [],
  };
  bookings.push(booking);
  await writeBookings(bookings);
  notifyN8n("booking.created", booking);
  await sendAlertEmail(`Viewing request: ${home.street}, ${formatDay(date)}`, `${name} wants to see ${home.street} on ${formatDay(date)} (${slot}).\nPhone: ${phone}\nBuying position: ${position || "not given"}\nReference: ${booking.reference}`);
  return NextResponse.json({ booking }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  if (!isOwnerRequest(req)) return bad("Sign in first.", 401);
  await writeBookings([]);
  return NextResponse.json({ ok: true });
}
