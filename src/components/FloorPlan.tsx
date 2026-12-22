import type { Room } from "@/data/homes";

export default function FloorPlan({ rooms, label }: { rooms: Room[]; label: string }) {
  const outside = (n: string) => n === "Yard" || n === "Balcony";
  return (
    <svg viewBox="-3 -3 106 96" role="img" aria-label={`${label}: ${rooms.map(r => r.name).join(", ")}`} className="w-full">
      {rooms.map(r => (
        <g key={r.name}>
          <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={outside(r.name) ? "#DDEBDD" : "#fff"} stroke="#10212E" strokeWidth={outside(r.name) ? 0.5 : 1.3} strokeDasharray={outside(r.name) ? "2 1.5" : undefined} />
          <text x={r.x + r.w / 2} y={r.y + r.h / 2 + 1.3} textAnchor="middle" fontSize={r.w < 20 ? 3.2 : 4} fill="#10212E">{r.name}</text>
        </g>
      ))}
    </svg>
  );
}
