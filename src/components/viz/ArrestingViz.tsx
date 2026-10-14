import { useState } from "react";
import { ease, lerp, type StageMachine } from "@/hooks/useStageMachine";
import { F16Aircraft, projectAircraft } from "@/components/viz/F16Aircraft";
import { Hotspot } from "@/components/VizFrame";

import { ArrestingEquipment } from "@/components/viz/ArrestingEquipment";
import { arrestingState, CABLE_X as ENGAGE_X } from "@/lib/arrestingModel";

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
  const { stage, progress } = machine;
  const state = arrestingState(stage, progress);
  const { x, engaged, payout } = state;
  const [cutaway, setCutaway] = useState(false);
  const alt =
    stage === 0
      ? lerp(70, 30, progress)
      : stage === 1
        ? lerp(30, 0, ease(Math.min(1, progress * 1.4)))
        : 0;
  const pitch =
    stage === 0 ? lerp(-3, -2, progress) : stage === 1 ? lerp(-2, 0, ease(progress)) : 0;
  const deckY = 250;
  const acY = deckY - CONTACT_Y - alt;
  const hookDeckY = deckY - CONTACT_Y + HOOK[1];
  const hookWorldX = x + HOOK[0];
  const hookWorldY = acY + HOOK[1];
  const hookX = engaged ? hookWorldX : ENGAGE_X;
  const farY = hookDeckY - 38;
  const nearY = hookDeckY + 36;
  const toggleCutaway = () => {
    setCutaway((v) => !v);
    onSelect("hydraulic");
  };
  return (
    <svg
      viewBox="0 0 900 530"
      className="w-full"
      role="img"
      aria-label={`Three-quarter view of an F-16 Fighting Falcon engaging an illustrative arresting cable, stage ${stage + 1} of 5`}
    >
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.26 0.05 250)" />
          <stop offset="100%" stopColor="oklch(0.2 0.03 258)" />
        </linearGradient>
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
      <rect x="0" y="0" width="900" height="530" fill="url(#skyGrad)" />
      <line x1="0" y1="196" x2="900" y2="196" stroke="var(--color-border)" strokeWidth="1" />

      {/* runway */}
      <rect x="0" y={farY} width="900" height={284 - farY} fill="var(--color-deck)" />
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

      {/* Cross-runway pendant: both fairleads stay at the engagement station. */}
      <Hotspot
        onSelect={() => onSelect("cable")}
        active={selected === "cable"}
        label="Arresting cable"
      >
        <path
          data-arresting-cable
          d={
            engaged
              ? `M430,${farY} L${hookX},${hookWorldY} L430,${nearY}`
              : `M430,${farY} Q434,${hookDeckY} 430,${nearY}`
          }
          fill="none"
          stroke={engaged ? "var(--color-warning)" : "var(--color-metal)"}
          strokeWidth={engaged ? 3.5 : 2.5}
        />
        <circle cx="430" cy={farY} r="5" fill="var(--color-metal)" />
        <circle cx="430" cy={nearY} r="5" fill="var(--color-metal)" />
        <text x="446" y={nearY + 18} fontSize="10" fill="var(--color-muted-foreground)">
          Cross-runway cable
        </text>
      </Hotspot>
      {/* Cable leaves reel tangentially: clockwise at top, counterclockwise at bottom. */}
      <path
        d={`M320,348 H422 Q430,348 430,340 V${nearY}`}
        fill="none"
        stroke={engaged ? "var(--color-warning)" : "var(--color-metal)"}
        strokeWidth="3"
      />
      {state.moving ? (
        <path
          d={`M320,348 H422 Q430,348 430,340 V${nearY}`}
          fill="none"
          stroke="var(--color-foreground)"
          strokeWidth="2"
          strokeDasharray="3 16"
          strokeDashoffset={-payout}
          data-payout-tape
        />
      ) : null}
      <circle cx="422" cy="340" r="8" fill="var(--color-secondary)" stroke="var(--color-metal)" />
      <path
        d={`M310,184 H422 Q430,184 430,192 V${farY}`}
        fill="none"
        stroke={engaged ? "var(--color-warning)" : "var(--color-metal)"}
        strokeWidth="2.5"
      />
      <circle cx="310" cy="166" r="21" fill="var(--color-secondary)" stroke="var(--color-metal)" />
      <path d="M300,186 V204 M320,186 V204" stroke="var(--color-metal)" strokeWidth="4" />
      <g transform={`rotate(${state.farAngle} 310 166)`} data-far-reel>
        <circle cx="310" cy="166" r="18" fill="none" stroke="var(--color-metal)" strokeWidth="3" />
        <path d="M292,166 H328 M310,148 V184" stroke="var(--color-metal)" strokeWidth="3" />
      </g>
      <text x="310" y="136" textAnchor="middle" fontSize="10" fill="var(--color-muted-foreground)">
        Far-side reel (schematic)
      </text>
      {/* cable force arrow */}
      {state.moving ? (
        <g>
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
      <g transform="translate(675 35)">
        <text fontSize="10" fill="var(--color-muted-foreground)">
          RELATIVE SPEED
        </text>
        <rect y="8" width="170" height="7" rx="3" fill="var(--color-secondary)" />
        <rect
          data-relative-speed
          y="8"
          width={170 * state.speed}
          height="7"
          rx="3"
          fill="var(--color-hydraulic)"
        />
        <text y="38" fontSize="10" fill="var(--color-muted-foreground)">
          KINETIC ENERGY REMOVED
        </text>
        <rect y="46" width="170" height="7" rx="3" fill="var(--color-secondary)" />
        <rect
          data-dissipated-energy
          y="46"
          width={170 * state.dissipated}
          height="7"
          rx="3"
          fill="var(--color-warning)"
        />
      </g>
      <g
        data-mechanical-state
        data-payout={payout}
        data-travel={state.travel}
        data-reel-angle={state.angle}
        data-speed={state.speed}
      >
        <ArrestingEquipment
          angle={state.angle}
          dissipated={state.dissipated}
          moving={state.moving}
          open={cutaway}
          onToggle={toggleCutaway}
        />
      </g>
      <text x="18" y="517" fontSize="10" fill="var(--color-muted-foreground)">
        Illustrative rotary hydraulic mechanism; not a verified installation or BAK-12 friction
        brake.
      </text>
    </svg>
  );
}
