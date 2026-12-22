import type { Look } from "@/data/homes";

const FLOOR = 66;
const LIT = "#FFD66B";
const DARK = "#24384A";

export const houseWidth = (l: Look) => l.w + (l.garage ? 74 : 0);
export function houseHeight(l: Look): number {
  return l.floors * FLOOR + { gable: 52, hip: 46, flat: 14, steep: 104 }[l.roof];
}

/** Draws a house standing on y=0, growing upwards, starting at x=0. */
export default function House({ look: l, seed }: { look: Look; seed: number }) {
  const h = l.floors * FLOOR;
  const bay = l.w / l.bays;
  // The same windows are lit on every render, so server and browser always agree.
  const lit = (f: number, b: number) => (seed * 7 + f * 5 + b * 3) % 4 !== 0;
  const roof = {
    gable: `M-8 ${-h} L${l.w / 2} ${-h - 52} L${l.w + 8} ${-h}Z`,
    hip: `M-10 ${-h} L${l.w * 0.2} ${-h - 46} L${l.w * 0.8} ${-h - 46} L${l.w + 10} ${-h}Z`,
    flat: `M-5 ${-h - 14} H${l.w + 5} V${-h} H-5Z`,
    steep: `M-10 ${-h + 8} L${l.w / 2} ${-h - 104} L${l.w + 10} ${-h + 8}Z`,
  }[l.roof];
  const pane = (x: number, y: number, w: number, ht: number, on: boolean, key: string) => (
    <g key={key}>
      <rect x={x} y={y} width={w} height={ht} fill={on ? LIT : DARK} stroke="#FBFAF5" strokeWidth="3" />
      <path d={`M${x + w / 2} ${y}v${ht}M${x} ${y + ht / 2}h${w}`} stroke="#FBFAF5" strokeWidth="1.5" />
    </g>
  );
  return (
    <g>
      {l.roof !== "flat" && <rect x={l.w * 0.72} y={-h - (l.roof === "steep" ? 88 : 54)} width="15" height="46" fill={l.roofColor} />}
      {l.garage && (
        <g>
          <path d={`M${l.w - 2} -62h80v-9h-80z`} fill={l.roofColor} />
          <rect x={l.w} y="-62" width="74" height="62" fill={l.body} />
          <rect x={l.w + 12} y="-46" width="50" height="46" fill="#FBFAF5" />
          <path d={`M${l.w + 12} -35h50M${l.w + 12} -23h50M${l.w + 12} -11h50`} stroke="#B9C2C6" strokeWidth="1.5" />
        </g>
      )}
      <rect width={l.w} height={h} y={-h} fill={l.body} />
      <path d={roof} fill={l.roofColor} />
      {l.roof === "steep" && pane(l.w / 2 - 12, -h - 46, 24, 26, true, "attic")}
      {Array.from({ length: l.floors }, (_, f) =>
        Array.from({ length: l.bays }, (_, b) => {
          const cx = bay * b + bay / 2;
          if (f === 0 && b === l.doorBay)
            return (
              <g key={`${f}-${b}`}>
                <rect x={cx - 14} y="-46" width="28" height="46" fill={l.door} stroke="#FBFAF5" strokeWidth="3" />
                <circle cx={cx + 7} cy="-21" r="2" fill={DARK} />
                <circle cx={cx + 24} cy="-40" r="4" fill={LIT} />
              </g>
            );
          const y = -(f * FLOOR) - 52;
          return (
            <g key={`${f}-${b}`}>
              {pane(cx - 14, y, 28, 34, lit(f, b), "w")}
              {l.balcony && f > 0 && b === l.bays - 1 && <path d={`M${cx - 22} ${y + 38}h44M${cx - 22} ${y + 24}h44M${cx - 22} ${y + 24}v14M${cx - 11} ${y + 24}v14M${cx} ${y + 24}v14M${cx + 11} ${y + 24}v14M${cx + 22} ${y + 24}v14`} stroke="#E9EEF0" strokeWidth="2" fill="none" />}
            </g>
          );
        }),
      )}
    </g>
  );
}
