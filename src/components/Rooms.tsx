import type { Inside, Kind } from "@/data/homes";

const WALL: Record<Kind, string> = { sit: "#F6D9A8", eat: "#F6D9A8", cook: "#CFE6D8", sleep: "#D9D3EE", wash: "#BFE3EE", work: "#F3C9B8", hall: "#EFE8DA", car: "#D5DADD" };
const INK = "#24384A";

/** Simple furniture, standing on y=0 and centred on x=0, about 34 wide. */
function Furniture({ kind }: { kind: Kind }) {
  switch (kind) {
    case "sleep": return <g><rect x="-17" y="-9" width="34" height="6" fill="#fff" /><rect x="-7" y="-10" width="24" height="7" rx="2" fill="#7A6BB0" /><rect x="-16" y="-12" width="8" height="4" rx="1.5" fill="#fff" stroke={INK} strokeWidth=".6" /><path d="M-18 0V-17M18 0V-8M-18 -3H18" stroke={INK} strokeWidth="1.8" fill="none" /></g>;
    case "sit": return <g><path d="M-16 -3V-11q0-3 3-3H13q3 0 3 3V-3z" fill="#C8553D" /><rect x="-18" y="-9" width="5" height="7" rx="2" fill="#A8432E" /><rect x="13" y="-9" width="5" height="7" rx="2" fill="#A8432E" /><path d="M-13 -2V0M13 -2V0" stroke={INK} strokeWidth="1.6" /><path d="M24 0V-22" stroke={INK} strokeWidth="1.2" /><path d="M20 -20L22 -27H26L28 -20Z" fill="#FFD66B" /></g>;
    case "cook": case "eat": return <g><rect x="-19" y="-13" width="38" height="13" fill="#fff" stroke={INK} strokeWidth=".8" /><rect x="-20" y="-15" width="40" height="2.4" fill={INK} /><path d="M-6 -13V0M7 -13V0" stroke={INK} strokeWidth=".7" /><rect x="-4" y="-10" width="9" height="7" fill={INK} /><path d="M-15 -15v-4h6v4M10 -15q0-6 5-6" fill="none" stroke={INK} strokeWidth="1.3" /><rect x="-19" y="-33" width="14" height="9" fill="#fff" stroke={INK} strokeWidth=".8" /></g>;
    case "wash": return <g><path d="M-14 -9H14Q14 -2 8 -2H-8Q-14 -2 -14 -9Z" fill="#fff" stroke={INK} strokeWidth=".9" /><path d="M-8 -2V0M8 -2V0M11 -9V-15H7" stroke={INK} strokeWidth="1.3" fill="none" /><circle cx="-6" cy="-11" r="2" fill="#fff" stroke={INK} strokeWidth=".5" /><circle cx="-2" cy="-12" r="2.6" fill="#fff" stroke={INK} strokeWidth=".5" /></g>;
    case "work": return <g><rect x="-15" y="-13" width="30" height="2" fill={INK} /><path d="M-13 -12V0M13 -12V0" stroke={INK} strokeWidth="1.4" /><rect x="-7" y="-23" width="14" height="9" fill="#fff" stroke={INK} strokeWidth="1" /><path d="M-15 -30h12M-15 -30v-5M-12 -30v-6M-9 -30v-4" stroke="#A8432E" strokeWidth="1.8" /></g>;
    case "car": return <g><path d="M-22 -5V-11L-16 -12L-11 -18H7L13 -12L22 -10V-5Z" fill="#2F6B5E" /><path d="M-10 -12L-7 -16H-2V-12ZM0 -12V-16H6L10 -12Z" fill="#CFE6EE" /><circle cx="-13" cy="-4" r="4" fill={INK} /><circle cx="13" cy="-4" r="4" fill={INK} /></g>;
    default: return null;
  }
}

export default function Rooms({ x, y, w, h, rooms, active, low = false }: { x: number; y: number; w: number; h: number; rooms: Inside["rooms"]; active: string; low?: boolean }) {
  let at = x;
  return (
    <g>
      {rooms.map((r) => {
        const rw = w * r.share, left = at; at += rw;
        // Under a sloping roof the furniture stands towards the middle, where there is head height.
        const cx = low ? (left < x + w / 2 - 1 ? left + rw * 0.66 : left + rw * 0.34) : left + rw / 2;
        const fit = Math.min(1, (rw - 5) / (r.kind === "sit" ? 50 : 42)) * (low ? 0.75 : 1);
        return (
          <g key={r.name} opacity={active && active !== r.name ? 0.35 : 1} style={{ transition: "opacity .2s" }}>
            <rect x={left} y={y} width={rw} height={h} fill={WALL[r.kind]} />
            <rect x={left} y={y + h - 3} width={rw} height="3" fill="#9A6B46" />
            <g transform={`translate(${cx} ${y + h - 3}) scale(${fit})`}><Furniture kind={r.kind} /></g>
            {!low && r.kind !== "cook" && r.kind !== "work" && r.kind !== "car" && <rect x={left + rw / 2 - 5} y={y + 14} width="10" height="12" fill="#BFD8E6" stroke="#fff" strokeWidth="1.4" />}
            <path d={`M${left + rw} ${y}V${y + h}`} stroke="#fff" strokeWidth="2" />
          </g>
        );
      })}
    </g>
  );
}
