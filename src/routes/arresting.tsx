import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useStageMachine } from "@/hooks/useStageMachine";
import { ArrestingViz } from "@/components/viz/ArrestingViz";
import { ExplanationPanel, type PartInfo, type StageInfo } from "@/components/ExplanationPanel";
import { SimControls } from "@/components/SimControls";
import { VizFrame } from "@/components/VizFrame";

export const Route = createFileRoute("/arresting")({
  head: () => ({
    meta: [
      { title: "Aircraft Arresting System — Hydromechanical Visualizer" },
      {
        name: "description",
        content:
          "Five-stage animated visualization of how an arresting cable transfers force into a hydraulic energy absorber.",
      },
      { property: "og:title", content: "Aircraft Arresting System — Hydromechanical Visualizer" },
      {
        property: "og:description",
        content:
          "See how cable force becomes hydraulic energy absorption and controlled deceleration.",
      },
    ],
  }),
  component: ArrestingPage,
});

const STAGES: StageInfo[] = [
  {
    name: "Approach",
    what: "The aircraft descends toward the runway, still carrying a large amount of kinetic energy.",
    why: "Energy has to go somewhere. Knowing how much motion energy arrives sets the whole engineering problem.",
  },
  {
    name: "Landing",
    what: "The wheels touch down and the aircraft keeps rolling forward along the runway.",
    why: "Wheel brakes alone take distance. A short runway needs another way to remove energy quickly.",
  },
  {
    name: "Engagement",
    what: "A tail hook catches the arresting cable, linking the moving aircraft to the ground installation.",
    why: "This is the coupling point: from here the aircraft's motion can act on a fixed machine.",
  },
  {
    name: "Hydraulic energy absorption",
    what: "Cable payout turns a reel and its connected hydraulic-brake rotor. Fluid resists the rotor inside a fixed housing.",
    why: "The rotor transfers mechanical work into the fluid. Fluid motion and losses dissipate that work as heat; cable tension transmits the resisting force to the aircraft.",
  },
  {
    name: "Controlled deceleration",
    what: "The aircraft progressively slows. Cable payout and rotor movement slow with it and stop when the aircraft stops.",
    why: "Smooth, progressive force protects the airframe and crew. A sudden stop would be destructive.",
  },
];

const PARTS: Record<string, PartInfo> = {
  aircraft: {
    id: "aircraft",
    name: "F-16 Fighting Falcon",
    text: "An original 3D approximation of the single-engine F-16, with a bubble canopy, swept wings and chin intake; not a dimensionally validated model. The moving mass. Its kinetic energy depends on mass and speed, and it is the energy the system must absorb.",
  },
  cable: {
    id: "cable",
    name: "Arresting cable",
    text: "A tension member stretched across the runway. It transmits force from the aircraft to the ground machinery — it stores very little energy itself.",
  },
  hydraulic: {
    id: "hydraulic",
    name: "Hydraulic energy absorber",
    text: "A conceptual rotary hydraulic brake: the payout reel and rotor share a shaft. The fixed housing reacts the resisting torque into the ground; the rotor works against fluid, dissipating mechanical energy as heat. Click the equipment to reveal its schematic rotor and fixed casing. This is not a verified equipment-specific cutaway or a BAK-12 friction brake.",
  },
};

const CHAIN = [
  "Aircraft motion",
  "Cable force",
  "Hydraulic energy absorption",
  "Controlled deceleration",
];

function ArrestingPage() {
  const durations = useMemo(() => [3, 2.6, 1.8, 4.2, 3.4], []);
  const machine = useStageMachine({ durations });
  const [part, setPart] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold sm:text-2xl">Aircraft arresting system</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          A simplified, fictional illustration of how hydraulic energy absorption slows a landing
          aircraft.
        </p>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="min-w-0 space-y-3">
          <VizFrame
            controls={<SimControls machine={machine} stageNames={STAGES.map((s) => s.name)} />}
            title="Three-quarter view — arresting sequence"
            caption="Click the arresting equipment to reveal its mechanism; click it again to restore the housing. Aircraft and cable explanations remain selectable."
          >
            <ArrestingViz
              machine={machine}
              selected={part}
              onSelect={(id) => setPart((p) => (p === id ? null : id))}
            />
          </VizFrame>
        </div>

        <ExplanationPanel
          stageInfo={STAGES[machine.stage]!}
          part={part ? PARTS[part] : null}
          onClearPart={() => setPart(null)}
          chain={CHAIN}
          footnote="No real speeds, stopping distances, pressures, forces or operating parameters are shown. Reduced-motion settings are respected: stages step through as still frames."
        />
      </div>
    </div>
  );
}
