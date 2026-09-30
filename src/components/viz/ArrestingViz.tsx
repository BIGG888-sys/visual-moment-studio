import { ease, lerp, type StageMachine } from "@/hooks/useStageMachine";
import { Hotspot } from "@/components/VizFrame";

const ENGAGE_X = 430;

/** Aircraft nose X and altitude above the deck, derived from stage + progress. */
function aircraftState(stage: number, p: number) {
  const t = ease(p);
  switch (stage) {
    case 0:
      return { x: lerp(60, 210, t), alt: lerp(96, 40, t), pitch: -4 };
    case 1:
      return { x: lerp(210, 360, t), alt: lerp(40, 0, Math.min(1, t * 1.4)), pitch: -2 };
    case 2:
      return { x: lerp(360, ENGAGE_X + 24, t), alt: 0, pitch: 0 };
    case 3:
      return { x: lerp(ENGAGE_X + 24, ENGAGE_X + 150, t), alt: 0, pitch: 0 };
    default:
      return { x: lerp(ENGAGE_X + 150, ENGAGE_X + 205, ease(p)), alt: 0, pitch: 0 };
  }
}

type Props = {
  machine: StageMachine;
  selected: string | null;
  onSelect: (id: string) => void;
};

export function ArrestingViz({ machine, selected, onSelect }: Props) {
  const { stage, progress, clock } = machine;
  const { x, alt, pitch } = aircraftState(stage, progress);
  const deckY = 250;
  const acY = deckY - 26 - alt;

  const engaged = stage >= 2 && x >= ENGAGE_X;
  const pull = engaged ? Math.min(1, (x - ENGAGE_X) / 230) : 0;
  const hookX = engaged ? x - 66 : ENGAGE_X;
  const cableSag = engaged ? 0 : 2;

  const pistonX = lerp(600, 706, pull);
  const flowOn = stage >= 3;
  const dash = -((clock * 42) % 24);

  return (
    <svg
      viewBox="0 0 900 470"
      className="w-full"
      role="img"
      aria-label={`Side view of a generic aircraft engaging an illustrative arresting cable, stage ${stage + 1} of 5`}
    >
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.26 0.05 250)" />
          <stop offset="100%" stopColor="oklch(0.2 0.03 258)" />
        </linearGradient>
        <linearGradient id="fluidGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="oklch(0.55 0.1 200)" />
          <stop offset="100%" stopColor="oklch(0.4 0.07 205)" />
        </linearGradient>
        <marker id="arrowCyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill="var(--color-hydraulic)" />
        </marker>
        <marker id="arrowAmber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill="var(--color-warning)" />
        </marker>
      </defs>

      {/* sky + horizon */}
      <rect x="0" y="0" width="900" height="470" fill="url(#skyGrad)" />
      <line x1="0" y1="196" x2="900" y2="196" stroke="var(--color-border)" strokeWidth="1" />

      {/* runway */}
      <rect x="0" y={deckY} width="900" height="34" fill="var(--color-deck)" />
      <rect x="0" y={deckY} width="900" height="2" fill="var(--color-metal)" opacity="0.5" />
      {Array.from({ length: 14 }).map((_, i) => (
        <rect
          key={i}
          x={20 + i * 64}
          y={deckY + 15}
          width="34"
          height="3"
          fill="var(--color-foreground)"
          opacity="0.18"
        />
      ))}
      <text x="16" y={deckY + 52} className="font-mono" fontSize="11" fill="var(--color-muted-foreground)">
        FICTIONAL RUNWAY — TRAINING ILLUSTRATION
      </text>

      {/* arresting cable + sheaves */}
      <Hotspot
        onSelect={() => onSelect("cable")}
        active={selected === "cable"}
        label="Arresting cable"
      >
        <circle cx={ENGAGE_X - 120} cy={deckY - 4} r="9" fill="var(--color-metal)" />
        <circle cx={ENGAGE_X + 120} cy={deckY - 4} r="9" fill="var(--color-metal)" />
        <path
          d={`M ${ENGAGE_X - 120},${deckY - 8} L ${hookX},${deckY - 8 + cableSag} L ${ENGAGE_X + 120},${deckY - 8}`}
          fill="none"
          stroke={engaged ? "var(--color-warning)" : "var(--color-metal)"}
          strokeWidth={engaged ? 4 : 3}
          strokeLinejoin="round"
        />
        {selected === "cable" ? (
          <rect
            x={ENGAGE_X - 130}
            y={deckY - 22}
            width="260"
            height="28"
            rx="6"
            fill="none"
            stroke="var(--color-hydraulic)"
            strokeDasharray="4 4"
          />
        ) : null}
        <text
          x={ENGAGE_X}
          y={deckY - 30}
          textAnchor="middle"
          className="font-mono"
          fontSize="10"
          fill="var(--color-muted-foreground)"
        >
          ARRESTING CABLE
        </text>
      </Hotspot>

      {/* cable force arrow */}
      {engaged ? (
        <g opacity={stage >= 3 ? 1 : 0.5}>
          <line
            x1={hookX - 10}
            y1={deckY - 46}
            x2={hookX - 80}
            y2={deckY - 46}
            stroke="var(--color-warning)"
            strokeWidth="3"
            markerEnd="url(#arrowAmber)"
          />
          <text
            x={hookX - 45}
            y={deckY - 54}
            textAnchor="middle"
            className="font-mono"
            fontSize="10"
            fill="var(--color-warning)"
          >
            CABLE FORCE
          </text>
        </g>
      ) : null}

      {/* aircraft */}
      <Hotspot onSelect={() => onSelect("aircraft")} active={selected === "aircraft"} label="Generic aircraft">
        <g transform={`translate(${x} ${acY}) rotate(${pitch})`}>
          <path
            d="M0,0 L-18,-11 L-86,-14 L-120,-6 L-124,4 L-40,8 L-6,6 Z"
            fill="var(--color-metal)"
            stroke="var(--color-foreground)"
            strokeOpacity="0.25"
          />
          <path d="M-56,-13 L-40,-40 L-30,-40 L-40,-13 Z" fill="var(--color-metal)" opacity="0.8" />
          <path d="M-104,-13 L-118,-38 L-108,-38 L-96,-13 Z" fill="var(--color-metal)" opacity="0.9" />
          <circle cx="-22" cy="-4" r="4" fill="var(--color-hydraulic)" opacity="0.8" />
          {/* landing gear */}
          {alt < 12 ? (
            <>
              <line x1="-24" y1="8" x2="-24" y2="22" stroke="var(--color-metal)" strokeWidth="3" />
              <circle cx="-24" cy="25" r="5" fill="oklch(0.3 0.01 255)" />
              <line x1="-96" y1="8" x2="-96" y2="22" stroke="var(--color-metal)" strokeWidth="3" />
              <circle cx="-96" cy="25" r="5" fill="oklch(0.3 0.01 255)" />
            </>
          ) : null}
          {/* tail hook */}
          <path
            d={`M-112,4 L-126,${engaged ? 24 : 16}`}
            stroke="var(--color-warning)"
            strokeWidth="3"
            fill="none"
          />
          {selected === "aircraft" ? (
            <rect
              x="-132"
              y="-44"
              width="140"
              height="76"
              rx="8"
              fill="none"
              stroke="var(--color-hydraulic)"
              strokeDasharray="4 4"
            />
          ) : null}
        </g>
      </Hotspot>

      {/* speed indicator (qualitative only) */}
      <g transform="translate(700 40)">
        <text className="font-mono" fontSize="10" fill="var(--color-muted-foreground)">
          RELATIVE MOTION (QUALITATIVE)
        </text>
        <rect x="0" y="8" width="160" height="8" rx="4" fill="var(--color-secondary)" />
        <rect
          x="0"
          y="8"
          width={160 * (stage <= 1 ? 1 : stage === 2 ? 0.9 : stage === 3 ? 0.9 - 0.6 * ease(progress) : 0.3 * (1 - ease(progress)))}
          height="8"
          rx="4"
          fill="var(--color-hydraulic)"
        />
      </g>

      {/* hydraulic cutaway */}
      <Hotspot
        onSelect={() => onSelect("hydraulic")}
        active={selected === "hydraulic"}
        label="Hydraulic energy absorber cutaway"
      >
        <g>
          <rect
            x="470"
            y="330"
            width="400"
            height="110"
            rx="10"
            fill="var(--color-card)"
            stroke={selected === "hydraulic" ? "var(--color-hydraulic)" : "var(--color-border)"}
            strokeWidth={selected === "hydraulic" ? 2 : 1}
          />
          <text x="486" y="350" className="font-mono" fontSize="10" fill="var(--color-muted-foreground)">
            CUTAWAY — GENERIC HYDRAULIC ENERGY ABSORBER
          </text>

          {/* cylinder body */}
          <rect x="560" y="364" width="228" height="56" rx="6" fill="oklch(0.28 0.02 255)" stroke="var(--color-metal)" />
          {/* fluid ahead of piston */}
          <rect x={pistonX + 12} y="368" width={Math.max(0, 784 - (pistonX + 12))} height="48" fill="url(#fluidGrad)" opacity={0.85} />
          {/* piston rod */}
          <rect x="500" y="386" width={pistonX - 500} height="12" fill="var(--color-metal)" />
          {/* piston head */}
          <rect x={pistonX} y="366" width="14" height="52" rx="3" fill="var(--color-foreground)" opacity="0.85" />
          {/* orifice / return line */}
          <path
            d="M788,392 C 812,392 812,432 760,432 L 600,432"
            fill="none"
            stroke="var(--color-hydraulic-dim)"
            strokeWidth="4"
          />
          {flowOn ? (
            <path
              d="M788,392 C 812,392 812,432 760,432 L 600,432"
              fill="none"
              stroke="var(--color-hydraulic)"
              strokeWidth="4"
              strokeDasharray="8 16"
              strokeDashoffset={dash}
            />
          ) : null}

          {/* energy arrows */}
          {flowOn ? (
            <>
              <line
                x1="506"
                y1="378"
                x2="556"
                y2="378"
                stroke="var(--color-warning)"
                strokeWidth="2.5"
                markerEnd="url(#arrowAmber)"
              />
              <text x="498" y="368" className="font-mono" fontSize="9" fill="var(--color-warning)">
                FORCE IN
              </text>
              <line
                x1="806"
                y1="374"
                x2="846"
                y2="352"
                stroke="var(--color-hydraulic)"
                strokeWidth="2.5"
                markerEnd="url(#arrowCyan)"
              />
              <text x="800" y="344" className="font-mono" fontSize="9" fill="var(--color-hydraulic)">
                ENERGY DISSIPATED AS HEAT
              </text>
            </>
          ) : null}
          <text x="600" y="358" className="font-mono" fontSize="9" fill="var(--color-hydraulic-dim)">
            PISTON
          </text>
          <text x="700" y="358" className="font-mono" fontSize="9" fill="var(--color-hydraulic-dim)">
            FLUID RESISTANCE
          </text>
        </g>
      </Hotspot>

      {/* link line from cable to absorber */}
      <path
        d={`M ${ENGAGE_X - 120},${deckY + 6} L ${ENGAGE_X - 120},320 L 500,320 L 500,392`}
        fill="none"
        stroke={flowOn ? "var(--color-warning)" : "var(--color-metal)"}
        strokeWidth="2.5"
        strokeDasharray={flowOn ? "6 6" : undefined}
        strokeDashoffset={flowOn ? dash : undefined}
        opacity="0.8"
      />
    </svg>
  );
}
