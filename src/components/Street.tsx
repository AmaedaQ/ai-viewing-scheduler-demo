import Link from "next/link";
import { homes, money } from "@/data/homes";
import House, { houseHeight, houseWidth } from "./House";

const GAP = 46;

/** The whole street is the navigation: every house is a link to its own page. */
export default function Street({ fits }: { fits: string[] }) {
  let x = 40;
  const placed = homes.map((home, i) => {
    const at = x;
    x += houseWidth(home.look) + GAP;
    return { home, at, i };
  });
  const width = x;
  return (
    <div className="street" tabIndex={0} role="group" aria-label="Homes on the street">
      <svg viewBox={`0 0 ${width} 400`} style={{ minWidth: 860 }} className="block w-full">
        <circle cx={width - 130} cy="62" r="26" fill="#F6EFD8" />
        <path d={`M0 352 Q${width / 4} 300 ${width / 2} 334 T${width} 312 V360 H0Z`} fill="#1D3A4C" />
        <rect y="352" width={width} height="48" fill="#0F2230" />
        {placed.map(({ home, at, i }) => (
          <Link key={home.slug} href={`/homes/${home.slug}`} className={`house${fits.includes(home.slug) ? "" : " is-off"}`} aria-label={`${home.street}, ${money(home.price)}, ${home.beds} bedrooms`}>
            <rect x={at - GAP / 2} y="20" width={houseWidth(home.look) + GAP} height="380" fill="transparent" />
            <g transform={`translate(${at} 352)`}><g className="house-lift"><House look={home.look} seed={i + 1} dark={!fits.includes(home.slug)} /></g></g>
            <g className="house-sign" transform={`translate(${at + houseWidth(home.look) / 2} ${352 - houseHeight(home.look) - 18})`}>
              <rect x="-44" y="-26" width="88" height="26" rx="4" fill="#fff" />
              <text y="-8" textAnchor="middle" fontSize="14" fontWeight="700" fill="#10212E">{money(home.price)}</text>
            </g>
            <text x={at + houseWidth(home.look) / 2} y="380" textAnchor="middle" fontSize="13" fontWeight="600" fill="#D5E1E8">{home.street.replace("Flat 5, ", "")}</text>
          </Link>
        ))}
      </svg>
    </div>
  );
}
