import { ease, pointOnPolyline, type StageMachine } from "@/hooks/useStageMachine";
import { Hotspot } from "@/components/VizFrame";

const PIPE: Array<[number, number]> = [
  [130, 300],
  [130, 258],
  [250, 258],
  [250, 300],
  [430, 300],
  [430, 176],
  [610, 176],
  [610, 150],
];

const PIPE_D = PIPE.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join(" ");

type Props = {
  machine: StageMachine;
  selected: string | null;
  onSelect: (id: string) => void;
};

export function FirefightingViz({ machine, selected, onSelect }: Props) {
  const { stage, progress, clock } = machine;

  const fire = stage >= 1;
  const pumpRunning = stage >= 2;
  const flowing = stage >= 3;
  const discharging = stage >= 4;
  const suppression = stage >= 4 ? ease(progress) : 0;

  const impeller = pumpRunning ? (clock * 220) % 360 : 0;
  const flameScale = fire ? 1 + 0.08 * Math.sin(clock * 7) - suppression * 0.75 : 0;

  const particles = flowing
    ? Array.from({ length: 14 }).map((_, i) => {
        const t = ((clock * 0.35 + i / 14) % 1);
        const [px, py] = pointOnPolyline(PIPE, t);
        return { key: i, px, py };
      })
    : [];

  return (
    <svg
      viewBox="0 0 760 420"
      className="w-full"
      role="img"
      aria-label={`Fictional facility water supply network, stage ${stage + 1} of 5`}
    >
      <defs>
        <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.62 0.14 245)" />
          <stop offset="100%" stopColor="oklch(0.42 0.1 248)" />
        </linearGradient>
        <marker id="arrowWater" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill="var(--color-water)" />
        </marker>
      </defs>

      <rect x="0" y="0" width="760" height="420" fill="oklch(0.21 0.03 256)" />
      <rect x="0" y="340" width="760" height="80" fill="var(--color-deck)" />

      {/* pipeline */}
      <Hotspot onSelect={() => onSelect("pipeline")} active={selected === "pipeline"} label="Pipeline">
        <path
          d={PIPE_D}
          fill="none"
          stroke={selected === "pipeline" ? "var(--color-hydraulic)" : "var(--color-metal)"}
          strokeWidth="12"
          strokeLinejoin="round"
          strokeLinecap="round"
          opacity="0.85"
        />
        <path d={PIPE_D} fill="none" stroke="oklch(0.25 0.02 255)" strokeWidth="6" strokeLinejoin="round" />
      </Hotspot>

      {particles.map((p) => (
        <circle key={p.key} cx={p.px} cy={p.py} r="3.4" fill="var(--color-water)" />
      ))}

      {/* reservoir */}
      <Hotspot onSelect={() => onSelect("reservoir")} active={selected === "reservoir"} label="Water reservoir">
        <rect
          x="40"
          y="250"
          width="120"
          height="90"
          rx="6"
          fill="oklch(0.26 0.02 255)"
          stroke={selected === "reservoir" ? "var(--color-hydraulic)" : "var(--color-metal)"}
          strokeWidth={selected === "reservoir" ? 2 : 1.5}
        />
        <rect
          x="46"
          y={262 + (flowing ? 10 : 0)}
          width="108"
          height={72 - (flowing ? 10 : 0)}
          rx="3"
          fill="url(#waterGrad)"
        />
        <text x="100" y="242" textAnchor="middle" className="font-mono" fontSize="10" fill="var(--color-muted-foreground)">
          RESERVOIR
        </text>
      </Hotspot>

      {/* pump */}
      <Hotspot onSelect={() => onSelect("pump")} active={selected === "pump"} label="Centrifugal pump">
        <rect
          x="168"
          y="222"
          width="114"
          height="72"
          rx="8"
          fill="var(--color-card)"
          stroke={pumpRunning ? "var(--color-hydraulic)" : "var(--color-border)"}
          strokeWidth={pumpRunning ? 2 : 1}
        />
        <circle cx="225" cy="258" r="26" fill="oklch(0.27 0.02 255)" stroke="var(--color-metal)" />
        <g transform={`rotate(${impeller} 225 258)`}>
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <path
              key={a}
              d="M225,258 Q 240,246 248,258"
              fill="none"
              stroke={pumpRunning ? "var(--color-hydraulic)" : "var(--color-metal)"}
              strokeWidth="3"
              transform={`rotate(${a} 225 258)`}
            />
          ))}
        </g>
        <circle cx="225" cy="258" r="4" fill="var(--color-foreground)" opacity="0.8" />
        <text x="225" y="212" textAnchor="middle" className="font-mono" fontSize="10" fill="var(--color-muted-foreground)">
          PUMP — CUTAWAY
        </text>
        {pumpRunning ? (
          <text x="225" y="308" textAnchor="middle" className="font-mono" fontSize="9" fill="var(--color-hydraulic)">
            MECHANICAL ENERGY → WATER
          </text>
        ) : null}
      </Hotspot>

      {/* building */}
      <g>
        <rect x="470" y="196" width="230" height="146" rx="6" fill="oklch(0.25 0.02 255)" stroke="var(--color-border)" />
        {Array.from({ length: 12 }).map((_, i) => (
          <rect
            key={i}
            x={488 + (i % 4) * 54}
            y={214 + Math.floor(i / 4) * 42}
            width="34"
            height="26"
            rx="2"
            fill={fire && i % 4 === 2 ? "var(--color-warning)" : "oklch(0.32 0.03 250)"}
            opacity={fire && i % 4 === 2 ? 0.7 - suppression * 0.5 : 0.8}
          />
        ))}
        <text x="585" y="360" textAnchor="middle" className="font-mono" fontSize="10" fill="var(--color-muted-foreground)">
          FICTIONAL BUILDING
        </text>
      </g>

      {/* fire indicator */}
      {flameScale > 0.05 ? (
        <g transform={`translate(596 246) scale(${Math.max(0.05, flameScale)})`}>
          <path
            d="M0,0 C -16,-18 -6,-30 0,-46 C 8,-30 18,-20 10,-4 C 6,2 4,4 0,0 Z"
            fill="var(--color-warning)"
            opacity="0.9"
          />
          <path d="M0,-4 C -7,-14 -2,-22 0,-30 C 4,-20 9,-14 4,-6 Z" fill="oklch(0.9 0.12 60)" />
        </g>
      ) : null}

      {/* discharge outlet */}
      <Hotspot onSelect={() => onSelect("outlet")} active={selected === "outlet"} label="Discharge outlet">
        <rect
          x="596"
          y="138"
          width="34"
          height="16"
          rx="4"
          fill={selected === "outlet" ? "var(--color-hydraulic)" : "var(--color-metal)"}
        />
        <text x="640" y="132" className="font-mono" fontSize="10" fill="var(--color-muted-foreground)">
          DISCHARGE OUTLET
        </text>
      </Hotspot>

      {/* spray */}
      {discharging
        ? Array.from({ length: 10 }).map((_, i) => {
            const t = (clock * 1.1 + i / 10) % 1;
            const sx = 613 + t * 10;
            const sy = 156 + t * 96;
            return <circle key={i} cx={sx + Math.sin(i * 2) * 8} cy={sy} r={2.8} fill="var(--color-water)" opacity={1 - t * 0.6} />;
          })
        : null}

      {flowing ? (
        <line
          x1="300"
          y1="320"
          x2="400"
          y2="320"
          stroke="var(--color-water)"
          strokeWidth="2.5"
          markerEnd="url(#arrowWater)"
        />
      ) : null}
      {flowing ? (
        <text x="350" y="338" textAnchor="middle" className="font-mono" fontSize="9" fill="var(--color-water)">
          WATER MOVEMENT
        </text>
      ) : null}
    </svg>
  );
}
