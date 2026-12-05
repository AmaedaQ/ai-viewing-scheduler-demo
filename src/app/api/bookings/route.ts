import { NextRequest, NextResponse } from "next/server";
import { clientConfig } from "@/config/clientConfig";
import { readBookings, writeBookings, sendSms, Booking, PROOF_OF_FUNDS_OPTIONS } from "@/lib/store";

export async function GET() {
  return NextResponse.json({ bookings: readBookings() });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { service, slot, name, phone, proofOfFunds } = body as Record<string, string>;
  if (!service || !clientConfig.services.some(s => s.name === service))
    return NextResponse.json({ error: "Please select a valid service." }, { status: 400 });
  if (!slot || !clientConfig.availableSlots.includes(slot))
    return NextResponse.json({ error: "Please pick an available slot." }, { status: 400 });
  if (!proofOfFunds || !PROOF_OF_FUNDS_OPTIONS.includes(proofOfFunds))
    return NextResponse.json({ error: "Please tell us your proof of funds status." }, { status: 400 });
  if (!name || name.trim().length < 2)
    return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
  const digits = (phone || "").replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15)
    return NextResponse.json({ error: "Please enter a valid mobile phone number." }, { status: 400 });

  const bookings = readBookings();
  if (bookings.some(b => b.slot === slot))
    return NextResponse.json({ error: `Sorry, ${slot} is already booked. Please choose another slot.` }, { status: 409 });

  const at = new Date().toISOString();
  const buyerSms = `Hi ${name.split(" ")[0]}, your viewing of ${service} at ${clientConfig.businessName} is confirmed for ${slot}. Proof of funds: ${proofOfFunds}. Reply YES to confirm or call ${clientConfig.phone}.`;
  const ownerSms = `New qualified viewing at ${clientConfig.businessName}: ${name} booked ${service} for ${slot}. Buyer phone: ${phone}. Proof of funds: ${proofOfFunds}.`;
  const realBuyer = await sendSms(phone, buyerSms);
  const realOwner = await sendSms(clientConfig.phone, ownerSms);

  const booking: Booking = {
    id: `bk_${Date.now()}`,
    service, slot, name: name.trim(), phone, proofOfFunds, createdAt: at,
    smsLogs: [
      { to: phone, recipient: `Buyer: ${name}`, body: buyerSms, at, simulated: !realBuyer },
      { to: clientConfig.phone, recipient: `Owner: ${clientConfig.ownerName}`, body: ownerSms, at, simulated: !realOwner },
    ],
  };
  bookings.push(booking);
  writeBookings(bookings);
  return NextResponse.json({ booking }, { status: 201 });
}

export async function DELETE() {
  writeBookings([]);
  return NextResponse.json({ ok: true, bookings: [] });
}
