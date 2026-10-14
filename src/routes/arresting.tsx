import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useStageMachine } from "@/hooks/useStageMachine";
import { ArrestingViz } from "@/components/viz/ArrestingViz";
import { ExplanationPanel, type PartInfo, type StageInfo } from "@/components/ExplanationPanel";
import { SimControls } from "@/components/SimControls";
import { KnowledgeCheck, type Question } from "@/components/KnowledgeCheck";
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
    what: "Cable tension drives a piston into a fluid-filled cylinder. Fluid is forced through a restriction.",
    why: "Pushing fluid through a restriction converts motion into heat — that is how the energy is removed, not just redirected.",
  },
  {
    name: "Controlled deceleration",
    what: "Resistance builds smoothly as the cable pays out, and the aircraft slows to a stop.",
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
    text: "A piston in a fluid-filled cylinder. As the cable pulls the piston, fluid is squeezed through a restriction, converting motion into heat.",
  },
};

const QUESTIONS: Question[] = [
  {
    prompt: "Where does the aircraft's kinetic energy mainly end up?",
    options: ["Stored in the cable", "Converted to heat in the fluid", "Returned to the aircraft"],
    answer: 1,
    explanation:
      "Forcing fluid through a restriction dissipates energy as heat — that is why the absorber gets hot.",
  },
  {
    prompt: "Why is a progressive force better than an abrupt stop?",
    options: [
      "It uses less fluid",
      "It limits peak loads on the airframe",
      "It shortens the cable",
    ],
    answer: 1,
    explanation:
      "Spreading the same energy over more time and distance lowers the peak force on the structure.",
  },
];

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
    <div className="space-y-8">
      <div>
        <Link to="/" className="font-mono text-xs text-primary hover:underline">
          ← Home
        </Link>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">Aircraft arresting system</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          A simplified, fictional illustration of how hydraulic energy absorption slows a landing
          aircraft.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <VizFrame
            title="Three-quarter view — arresting sequence"
            caption="Tap the aircraft, cable or absorber to read what each one does."
          >
            <ArrestingViz
              machine={machine}
              selected={part}
              onSelect={(id) => setPart((p) => (p === id ? null : id))}
            />
          </VizFrame>
          <SimControls machine={machine} stageNames={STAGES.map((s) => s.name)} />
        </div>

        <ExplanationPanel
          stageInfo={STAGES[machine.stage]!}
          stageIndex={machine.stage}
          part={part ? PARTS[part] : null}
          onClearPart={() => setPart(null)}
          chain={CHAIN}
          footnote="No real speeds, stopping distances, pressures, forces or operating parameters are shown. Reduced-motion settings are respected: stages step through as still frames."
        />
      </div>

      <KnowledgeCheck questions={QUESTIONS} />
    </div>
  );
}
