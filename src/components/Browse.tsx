"use client";
import Link from "next/link";
import { useState } from "react";
import { homes, money } from "@/data/homes";
import House, { houseHeight, houseWidth } from "./House";
import Street from "./Street";

const BEDS = [0, 2, 3, 4], PRICES = [0, 350000, 450000, 550000];

/** One set of choices drives both the street and the list: homes that don't fit turn their lights off. */
export default function Browse() {
  const [beds, setBeds] = useState(0);
  const [max, setMax] = useState(0);
  const fits = homes.filter((h) => h.beds >= beds && (!max || h.price <= max));
  return (
    <>
      <section className="overflow-hidden bg-night text-white">
        <div className="relative z-10 mx-auto max-w-6xl px-5 pb-8 pt-8 sm:pt-12 lg:pb-0">
          <h1 className="max-w-4xl font-display text-[2.7rem] font-extrabold leading-[1] tracking-tight [text-wrap:balance] sm:text-6xl lg:text-7xl">See inside before you visit.</h1>
          <p className="mt-5 max-w-xl text-lg text-[#D5E1E8] sm:text-xl">Pick a house in Marrow Bay and its front swings open. If you like the rooms, ask for a viewing at any hour.</p>
          <div className="mt-8 flex flex-wrap gap-x-12 gap-y-5">
            <div role="group" aria-label="Bedrooms"><p className="mb-2 font-semibold">Bedrooms</p><div className="flex flex-wrap gap-2">{BEDS.map((b) => <button key={b} type="button" className="filter-choice" aria-pressed={beds === b} onClick={() => setBeds(b)}>{b ? `${b} or more` : "Any"}</button>)}</div></div>
            <div role="group" aria-label="Highest price"><p className="mb-2 font-semibold">Highest price</p><div className="flex flex-wrap gap-2">{PRICES.map((p) => <button key={p} type="button" className="filter-choice" aria-pressed={max === p} onClick={() => setMax(p)}>{p ? money(p) : "Any"}</button>)}</div></div>
          </div>
        </div>
        <div className="lg:-mt-12"><Street fits={fits.map((h) => h.slug)} /></div>
      </section>
      <section id="homes" className="mx-auto max-w-6xl scroll-mt-6 px-5 pt-16">
        <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl"><span role="status">{fits.length === 1 ? "1 home" : `${fits.length} homes`}</span> for sale</h2>
        {!fits.length && <p className="mt-5 text-lg">No home fits both choices. <button className="font-semibold underline underline-offset-4" onClick={() => { setBeds(0); setMax(0); }}>Show every home</button></p>}
        <ul className="mt-6 border-t border-line">
          {fits.map((h) => {
            const w = houseWidth(h.look), ht = houseHeight(h.look), k = Math.min(76 / ht, 120 / w);
            return (
              <li key={h.slug} className="border-b border-line">
                <Link href={`/homes/${h.slug}`} className="group grid grid-cols-[84px_1fr] items-center gap-x-5 gap-y-1 py-5 sm:grid-cols-[140px_1.4fr_1fr_auto] sm:gap-x-8">
                  <svg viewBox="0 0 140 92" aria-hidden="true" className="row-span-3 w-full rounded-lg bg-dusk sm:row-span-1"><rect y="84" width="140" height="8" fill="#0F2230" /><g transform={`translate(${70 - (w * k) / 2} 84) scale(${k})`}><House look={h.look} seed={homes.indexOf(h) + 1} /></g></svg>
                  <h3 className="font-display text-xl font-bold leading-tight group-hover:underline sm:text-2xl">{h.street}</h3>
                  <p className="text-slate">{h.beds} bed {h.kind.toLowerCase()}, {h.sqft.toLocaleString("en-US")} sq ft</p>
                  <p className="font-display text-xl font-bold tabular-nums sm:text-right sm:text-2xl">{money(h.price)}{h.status !== "For sale" && <span className="block font-sans text-[15px] font-semibold text-pine">{h.status}</span>}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
