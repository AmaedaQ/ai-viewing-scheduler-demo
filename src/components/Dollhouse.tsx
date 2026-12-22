"use client";
import { useEffect, useState } from "react";
import type { Home } from "@/data/homes";
import House, { houseHeight, houseWidth } from "./House";

/** The front of the house opens, so a buyer understands the layout before visiting. */
export default function Dollhouse({ home, seed }: { home: Home; seed: number }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setOpen(true), window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900);
    return () => clearTimeout(t);
  }, []);
  const w = houseWidth(home.look), h = houseHeight(home.look), pad = 34, vw = Math.max(w + pad * 2, 0), vh = h + 74;
  return (
    <div className="grid lg:grid-cols-[1.5fr_1fr]">
      <div className="relative overflow-hidden bg-dusk pt-20 lg:min-h-[min(74vh,640px)] lg:pt-0">
        <svg viewBox={`0 0 ${vw} ${vh}`} preserveAspectRatio="xMidYMax meet" role="img" aria-label={`Drawing of ${home.street} with the front ${open ? "open" : "closed"}`} className="block h-auto max-h-[70vh] w-full overflow-visible lg:absolute lg:inset-0 lg:h-full lg:max-h-none">
          <circle cx={vw * 0.86} cy="26" r="12" fill="#F6EFD8" />
          <path d={`M${-vw} ${vh - 22} Q0 ${vh - 60} ${vw / 2} ${vh - 34} T${vw * 2} ${vh - 44} V${vh} H${-vw}Z`} fill="#1D3A4C" /><rect x={-vw} y={vh - 22} width={vw * 3} height="22" fill="#0F2230" />
          <g transform={`translate(${(vw - w) / 2} ${vh - 22})`}><House look={home.look} seed={seed} inside={home.inside} open={open} active={open ? active : ""} /></g>
        </svg>
        <button type="button" onClick={() => setOpen(!open)} aria-pressed={open} className="absolute left-5 top-5 rounded-lg bg-lamp px-5 py-3 font-bold text-night hover:bg-white">{open ? "Close the front" : "Open the front"}</button>
      </div>
      <section aria-labelledby="rooms" className="bg-night px-6 py-8 text-white sm:px-9">
        <h2 id="rooms" className="font-display text-2xl font-bold">What&apos;s inside</h2>
        <div className="mt-5 space-y-6">
          {[...home.inside].reverse().map((f) => (
            <div key={f.floor}>
              <h3 className="text-[#B9CAD5]">{f.floor}</h3>
              <ul className="mt-1">
                {f.rooms.map((r) => (
                  <li key={r.name}>
                    <button type="button" onPointerEnter={() => setActive(r.name)} onPointerLeave={() => setActive("")} onFocus={() => setActive(r.name)} onBlur={() => setActive("")} onClick={() => { setOpen(true); setActive(r.name); }}
                      className="flex w-full justify-between gap-4 border-b border-white/20 py-2.5 text-left font-semibold hover:text-lamp focus-visible:text-lamp">{r.name}<span className="font-normal tabular-nums text-[#D5E1E8]">{r.size}</span></button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-5 text-[15px] text-[#B9CAD5]">Point at a room to find it in the house.</p>
      </section>
    </div>
  );
}
