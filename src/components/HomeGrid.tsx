"use client";
import Link from "next/link";
import { useState } from "react";
import { homes, money } from "@/data/homes";
import House, { houseHeight, houseWidth } from "./House";

export default function HomeGrid() {
  const [area, setArea] = useState("");
  const [beds, setBeds] = useState(0);
  const [max, setMax] = useState(0);
  const shown = homes.filter(h => (!area || h.area === area) && h.beds >= beds && (!max || h.price <= max));
  const field = "mt-1 block w-full rounded-lg border border-[#9FB0BA] bg-white px-3 py-2.5 text-base font-normal";
  return (
    <section id="homes" className="mx-auto max-w-6xl scroll-mt-6 px-5 pt-16">
      <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Homes for sale</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <label className="text-sm font-semibold">Area<select className={field} value={area} onChange={e => setArea(e.target.value)}><option value="">Anywhere</option>{Array.from(new Set(homes.map(h => h.area))).map(a => <option key={a}>{a}</option>)}</select></label>
        <label className="text-sm font-semibold">Bedrooms<select className={field} value={beds} onChange={e => setBeds(Number(e.target.value))}><option value={0}>Any</option><option value={2}>2 or more</option><option value={3}>3 or more</option><option value={4}>4 or more</option></select></label>
        <label className="text-sm font-semibold">Highest price<select className={field} value={max} onChange={e => setMax(Number(e.target.value))}><option value={0}>Any</option>{[350000, 450000, 550000].map(p => <option key={p} value={p}>{money(p)}</option>)}</select></label>
      </div>
      <p role="status" className="mt-5 text-sm text-slate">{shown.length === 1 ? "1 home" : `${shown.length} homes`}</p>
      {shown.length === 0 && <p className="mt-4 rounded-xl bg-mist p-8">Nothing matches all three. <button className="font-semibold underline" onClick={() => { setArea(""); setBeds(0); setMax(0); }}>Show every home</button></p>}
      <ul className="mt-4 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map(h => {
          const w = houseWidth(h.look), ht = houseHeight(h.look);
          return (
            <li key={h.slug}>
              <Link href={`/homes/${h.slug}`} className="group block">
                <svg viewBox="0 0 340 260" aria-hidden="true" className="w-full rounded-xl bg-dusk"><rect y="232" width="340" height="28" fill="#0F2230" /><g transform={`translate(${170 - (w * Math.min(1, 205 / ht)) / 2} 232) scale(${Math.min(1, 205 / ht)})`}><House look={h.look} seed={homes.indexOf(h) + 1} /></g></svg>
                <p className="mt-4 flex items-baseline justify-between gap-3"><span className="font-display text-2xl font-bold tabular-nums">{money(h.price)}</span>{h.status !== "For sale" && <span className="rounded bg-lamp px-2 py-0.5 text-[13px] font-semibold">{h.status}</span>}</p>
                <h3 className="mt-1 text-lg font-semibold group-hover:underline">{h.street}</h3>
                <p className="text-slate">{h.beds} bed, {h.baths} bath, {h.sqft.toLocaleString("en-US")} sq ft. {h.area}</p>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
