import { useEffect, useRef, useState } from "react";
import { ease, usePrefersReducedMotion } from "@/hooks/useStageMachine";

export function HydraulicDoorViz() {
  const reduced = usePrefersReducedMotion();
  const [p, setP] = useState(0);
  const [running, setRunning] = useState(false);
  const raf = useRef(0);

  useEffect(() => {
    if (!running) return;
    if (reduced) {
      setP(1);
      setRunning(false);
      return;
    }
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setP((v) => {
        const next = v + dt / 3.2;
        if (next >= 1) {
          setRunning(false);
          return 1;
        }
        raf.current = requestAnimationFrame(tick);
        return next;
      });
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [running, reduced]);

  const t = ease(p);
  const rodX = 150 + t * 120;
  const doorY = 60 + t * -0 + 0;
  const doorHeight = 150 * (1 - t);

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <svg
          viewBox="0 0 520 260"
          className="w-full min-w-[640px]"
          role="img"
          aria-label="Hydraulic cylinder moving a fictional door"
        >
          <defs>
            <marker
              id="arrowDoor"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M0,0 L10,5 L0,10 z" fill="var(--color-hydraulic)" />
            </marker>
          </defs>

          <rect x="0" y="0" width="520" height="260" fill="oklch(0.21 0.03 256)" />
          <rect x="0" y="220" width="520" height="40" fill="var(--color-deck)" />

          {/* cylinder */}
          <rect
            x="60"
            y="88"
            width="230"
            height="52"
            rx="8"
            fill="oklch(0.27 0.02 255)"
            stroke="var(--color-metal)"
          />
          <rect
            x="64"
            y="92"
            width={rodX - 70}
            height="44"
            fill="oklch(0.5 0.09 200)"
            opacity="0.7"
          />
          <rect
            x={rodX}
            y="90"
            width="12"
            height="48"
            rx="3"
            fill="var(--color-foreground)"
            opacity="0.85"
          />
          <rect x={rodX + 12} y="108" width={330 - rodX} height="12" fill="var(--color-metal)" />
          <text
            x="60"
            y="80"
            className="font-mono"
            fontSize="10"
            fill="var(--color-muted-foreground)"
          >
            HYDRAULIC CYLINDER
          </text>
          <text
            x={rodX - 26}
            y="160"
            className="font-mono"
            fontSize="9"
            fill="var(--color-hydraulic)"
          >
            PISTON
          </text>

          {/* fluid arrows */}
          <line
            x1="70"
            y1="70"
            x2="130"
            y2="70"
            stroke="var(--color-hydraulic)"
            strokeWidth="2.5"
            markerEnd="url(#arrowDoor)"
          />
          <text x="136" y="74" className="font-mono" fontSize="9" fill="var(--color-hydraulic)">
            PRESSURISED FLUID IN
          </text>

          {/* door frame + door */}
          <rect
            x="340"
            y="60"
            width="140"
            height="160"
            fill="none"
            stroke="var(--color-border)"
            strokeWidth="2"
          />
          <rect
            x="342"
            y={doorY}
            width="136"
            height={doorHeight}
            fill="var(--color-metal)"
            opacity="0.85"
          />
          <text
            x="410"
            y="240"
            textAnchor="middle"
            className="font-mono"
            fontSize="10"
            fill="var(--color-muted-foreground)"
          >
            FICTIONAL DOOR — {Math.round(t * 100)}% OPEN
          </text>
        </svg>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setRunning(true)}
          disabled={running || p === 1}
          className="sim-control-primary"
        >
          Open demonstration
        </button>
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setP(0);
          }}
          className="sim-control"
        >
          Reset
        </button>
      </div>

      <div className="panel p-4">
        <p className="label-caps">How it works</p>
        <p className="mt-1 text-sm leading-relaxed text-foreground/90">
          Fluid pushed into the cylinder acts on the piston face. Because liquid does not compress
          much, that pressure becomes steady linear force — so a heavy door moves smoothly instead
          of snapping open. Restricting the fluid's escape path controls the speed.
        </p>
      </div>
    </div>
  );
}
