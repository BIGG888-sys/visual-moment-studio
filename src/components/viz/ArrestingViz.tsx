import { ease, lerp, type StageMachine } from "@/hooks/useStageMachine";
import { F16Aircraft, projectAircraft } from "@/components/viz/F16Aircraft";
import { Hotspot } from "@/components/VizFrame";

const ENGAGE_X = 430;

/** Nose position; continuous linear rollout followed by progressive deceleration. */
function aircraftState(stage: number, p: number) {
  const t = Math.max(0, Math.min(1, p));
  switch (stage) {
    case 0:
      return { x: lerp(327, 462, t), alt: lerp(70, 30, t), pitch: lerp(-3, -2, t) };
    case 1:
      return {
        x: lerp(462, 579, t),
        alt: lerp(30, 0, ease(Math.min(1, t * 1.4))),
        pitch: lerp(-2, 0, ease(t)),
      };
    case 2:
      return { x: lerp(579, 660, t), alt: 0, pitch: 0 };
    case 3:
      return { x: lerp(660, 804.52, 1.307777 * t - 0.307777 * t * t), alt: 0, pitch: 0 };
    default:
      return { x: lerp(804.52, 845, 2 * t - t * t), alt: 0, pitch: 0 };
  }
}

// Hook and wheels share the aircraft's camera and transform, including pitch.
const HOOK = projectAircraft([-13.1, 0.35, -2.54]);
const GEAR: [number, number, number][] = [
  [-4.5, 0, -0.9],
  [-8.4, -0.85, -0.6],
  [-8.4, 0.85, -0.6],
];
const CONTACT_Y = Math.max(...GEAR.map(([a, b]) => projectAircraft([a, b, -1.9])[1]));
type Props = {
  machine: StageMachine;
  selected: string | null;
  onSelect: (id: string) => void;
};

export function ArrestingViz({ machine, selected, onSelect }: Props) {
  const { stage, progress, clock } = machine;
  const { x, alt, pitch } = aircraftState(stage, progress);
  const deckY = 250;
  const acY = deckY - CONTACT_Y - alt;
  const hookWorldX = x + HOOK[0];
  const hookWorldY = acY + HOOK[1];

  const engaged = stage >= 2 && hookWorldX >= ENGAGE_X;
  const pull = engaged ? Math.min(1, (hookWorldX - ENGAGE_X) / (845 + HOOK[0] - ENGAGE_X)) : 0;
  const hookX = engaged ? hookWorldX : ENGAGE_X;
  const cableSag = engaged ? 0 : 2;

  const pistonX = lerp(600, 706, pull);
  const flowOn = stage >= 3;
  const dash = -((clock * 42) % 24);

  return (
    <svg
      viewBox="0 0 900 470"
      className="w-full"
      role="img"
      aria-label={`Three-quarter view of an F-16 Fighting Falcon engaging an illustrative arresting cable, stage ${stage + 1} of 5`}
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
        <marker
          id="arrowCyan"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M0,0 L10,5 L0,10 z" fill="var(--color-hydraulic)" />
        </marker>
        <marker
          id="arrowAmber"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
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
      <text
        x="16"
        y={deckY + 52}
        className="font-mono"
        fontSize="11"
        fill="var(--color-muted-foreground)"
      >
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
          d={`M ${ENGAGE_X - 120},${deckY - 8} L ${hookX},${engaged ? hookWorldY : deckY - 8 + cableSag} L ${ENGAGE_X + 120},${deckY - 8}`}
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
          x={ENGAGE_X - 140}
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
            y1={deckY - 125}
            x2={hookX - 80}
            y2={deckY - 125}
            stroke="var(--color-warning)"
            strokeWidth="3"
            markerEnd="url(#arrowAmber)"
          />
          <text
            x={hookX - 45}
            y={deckY - 133}
            textAnchor="middle"
            className="font-mono"
            fontSize="10"
            fill="var(--color-warning)"
          >
            CABLE FORCE
          </text>
        </g>
      ) : null}

      {/* Projected 3D aircraft; all movement remains owned by the stage machine. */}
      <ellipse
        cx={x - 128}
        cy={deckY + 2}
        rx={120 - alt * 0.3}
        ry="9"
        fill="#080f18"
        opacity={0.28 * (1 - alt / 110)}
      />
      <Hotspot
        onSelect={() => onSelect("aircraft")}
        active={selected === "aircraft"}
        label="F-16 Fighting Falcon"
      >
        <g transform={`translate(${x} ${acY}) rotate(${pitch})`} data-aircraft-position={x}>
          {GEAR.map(([a, b, c], i) => {
            const top = projectAircraft([a, b, c]);
            const wheel = projectAircraft([a + 0.15, b, -1.66]);
            return (
              <g key={i}>
                <line
                  x1={top[0]}
                  y1={top[1]}
                  x2={wheel[0]}
                  y2={wheel[1]}
                  stroke="#d0d8df"
                  strokeWidth="2.5"
                />
                <ellipse
                  cx={wheel[0]}
                  cy={wheel[1]}
                  rx="4"
                  ry="4.2"
                  fill="#171d25"
                  stroke="#798792"
                  strokeWidth="1"
                />
                <circle cx={wheel[0]} cy={wheel[1]} r="1.3" fill="#aab7c2" />
              </g>
            );
          })}
          <F16Aircraft />
          <path
            d={`M ${projectAircraft([-11.8, 0, -0.65]).join(",")} L ${HOOK.join(",")} l 4,-2`}
            stroke={engaged ? "var(--color-warning)" : "#c2ccd4"}
            strokeWidth="2.5"
            fill="none"
          />
          {selected === "aircraft" ? (
            <rect
              x="-285"
              y="-91"
              width="300"
              height="150"
              rx="8"
              fill="none"
              stroke="var(--color-hydraulic)"
              strokeDasharray="4 4"
            />
          ) : null}
        </g>
      </Hotspot>
      <text x="18" y="28" fontSize="13" fill="var(--color-foreground)" className="font-mono">
        F-16 FIGHTING FALCON
      </text>
      <text x="18" y="45" fontSize="10" fill="var(--color-muted-foreground)">
        3D geometry approximation · illustrative arresting dynamics
      </text>
      {/* speed indicator (qualitative only) */}
      <g transform="translate(700 40)">
        <text className="font-mono" fontSize="10" fill="var(--color-muted-foreground)">
          RELATIVE MOTION (QUALITATIVE)
        </text>
        <rect x="0" y="8" width="160" height="8" rx="4" fill="var(--color-secondary)" />
        <rect
          x="0"
          y="8"
          width={
            160 *
            (stage <= 1
              ? 1
              : stage === 2
                ? 0.9
                : stage === 3
                  ? 0.9 - 0.6 * ease(progress)
                  : 0.3 * (1 - ease(progress)))
          }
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
          <text
            x="486"
            y="350"
            className="font-mono"
            fontSize="10"
            fill="var(--color-muted-foreground)"
          >
            CUTAWAY — GENERIC HYDRAULIC ENERGY ABSORBER
          </text>

          {/* cylinder body */}
          <rect
            x="560"
            y="364"
            width="228"
            height="56"
            rx="6"
            fill="oklch(0.28 0.02 255)"
            stroke="var(--color-metal)"
          />
          {/* fluid ahead of piston */}
          <rect
            x={pistonX + 12}
            y="368"
            width={Math.max(0, 784 - (pistonX + 12))}
            height="48"
            fill="url(#fluidGrad)"
            opacity={0.85}
          />
          {/* piston rod */}
          <rect x="500" y="386" width={pistonX - 500} height="12" fill="var(--color-metal)" />
          {/* piston head */}
          <rect
            x={pistonX}
            y="366"
            width="14"
            height="52"
            rx="3"
            fill="var(--color-foreground)"
            opacity="0.85"
          />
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
              <text
                x="852"
                y="344"
                textAnchor="end"
                className="font-mono"
                fontSize="9"
                fill="var(--color-hydraulic)"
              >
                ENERGY DISSIPATED AS HEAT
              </text>
            </>
          ) : null}
          <text
            x="600"
            y="358"
            className="font-mono"
            fontSize="9"
            fill="var(--color-hydraulic-dim)"
          >
            PISTON
          </text>
          <text
            x="700"
            y="358"
            className="font-mono"
            fontSize="9"
            fill="var(--color-hydraulic-dim)"
          >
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
