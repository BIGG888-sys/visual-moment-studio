import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/useStageMachine";

const STAGES = [
  {
    id: "receiving",
    label: "Fuel receiving",
    text: "Fuel arrives at a receiving point and is transferred into the network under controlled conditions.",
  },
  {
    id: "storage",
    label: "Storage",
    text: "Tanks hold fuel so supply is buffered against demand. Storage also lets contaminants settle out.",
  },
  {
    id: "filtering",
    label: "Filtering & monitoring",
    text: "Filters remove particles and water; monitoring checks that quality stays within acceptable limits.",
  },
  {
    id: "dispensing",
    label: "Dispensing",
    text: "Clean fuel is metered out to the point of use at a controlled rate.",
  },
];

export function FuelNetworkViz() {
  const [selected, setSelected] = useState(STAGES[0]!.id);
  const reduced = usePrefersReducedMotion();
  const [t, setT] = useState(0);
  const raf = useRef(0);

  useEffect(() => {
    if (reduced) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setT((v) => (v + dt * 0.3) % 1);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [reduced]);

  const active = STAGES.find((s) => s.id === selected)!;

  return (
    <div className="space-y-4">
      <svg viewBox="0 0 680 150" className="w-full" role="img" aria-label="Conceptual jet fuel flow diagram">
        {STAGES.map((s, i) => {
          const x = 20 + i * 168;
          const isActive = s.id === selected;
          return (
            <g key={s.id}>
              {i < STAGES.length - 1 ? (
                <>
                  <line x1={x + 130} y1="62" x2={x + 166} y2="62" stroke="var(--color-border)" strokeWidth="3" />
                  {!reduced ? (
                    <circle cx={x + 130 + t * 36} cy="62" r="3.5" fill="var(--color-fuel)" />
                  ) : null}
                </>
              ) : null}
              <g
                role="button"
                tabIndex={0}
                aria-pressed={isActive}
                aria-label={s.label}
                style={{ cursor: "pointer" }}
                onClick={() => setSelected(s.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected(s.id);
                  }
                }}
              >
                <rect
                  x={x}
                  y="26"
                  width="130"
                  height="72"
                  rx="8"
                  fill="var(--color-card)"
                  stroke={isActive ? "var(--color-fuel)" : "var(--color-border)"}
                  strokeWidth={isActive ? 2 : 1}
                />
                <text
                  x={x + 65}
                  y="56"
                  textAnchor="middle"
                  className="font-mono"
                  fontSize="10"
                  fill="var(--color-muted-foreground)"
                >
                  {String(i + 1).padStart(2, "0")}
                </text>
                <text x={x + 65} y="78" textAnchor="middle" fontSize="12" fill="var(--color-foreground)">
                  {s.label.split(" ")[0]}
                </text>
              </g>
            </g>
          );
        })}
      </svg>

      <div className="panel p-4" aria-live="polite">
        <p className="label-caps">{active.label}</p>
        <p className="mt-1 text-sm leading-relaxed text-foreground/90">{active.text}</p>
      </div>
      <p className="text-xs text-muted-foreground">
        Introductory overview only — not a pipeline topology or fuel-handling procedure.
      </p>
    </div>
  );
}
