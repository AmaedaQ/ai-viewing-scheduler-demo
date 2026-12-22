import { NextResponse } from "next/server";
import { viewingTimes } from "@/data/homes";
import { readBookings, takenSlots } from "@/lib/store";

export const dynamic = "force-dynamic";

// Public: only which times are taken, never who took them.
export async function GET() {
  return NextResponse.json({ taken: takenSlots(await readBookings(), viewingTimes) });
}
