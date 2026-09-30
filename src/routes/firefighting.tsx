import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useStageMachine } from "@/hooks/useStageMachine";
import { FirefightingViz } from "@/components/viz/FirefightingViz";
import { ExplanationPanel, type PartInfo, type StageInfo } from "@/components/ExplanationPanel";
import { SimControls } from "@/components/SimControls";
import { KnowledgeCheck, type Question } from "@/components/KnowledgeCheck";
import { VizFrame } from "@/components/VizFrame";

export const Route = createFileRoute("/firefighting")({
  head: () => ({
    meta: [
      { title: "Firefighting Water System — Hydromechanical Visualizer" },
      {
        name: "description",
        content:
          "Animated conceptual visualization of a pump-driven water network delivering water for fire suppression.",
      },
      { property: "og:title", content: "Firefighting Water System — Hydromechanical Visualizer" },
      {
        property: "og:description",
        content: "Reservoir, pump, pipeline and discharge outlet shown as a five-stage conceptual animation.",
      },
    ],
  }),
  component: FirefightingPage,
});

const STAGES: StageInfo[] = [
  {
    name: "Normal condition",
    what: "The fictional facility sits idle. Water is held in the reservoir and the network is pressurised but static.",
    why: "A system that waits for years must still be ready in seconds — readiness is a design requirement.",
  },
  {
    name: "Fire indication",
    what: "A stylized fire indicator appears in the building, calling for water.",
    why: "Detection is what turns a passive network into an active one. Everything downstream depends on it.",
  },
  {
    name: "Pump visualization",
    what: "The pump starts. A rotating impeller flings water outward, adding energy to the flow.",
    why: "Gravity alone rarely gives enough reach or height. The pump supplies the energy that moves the water.",
  },
  {
    name: "Water movement",
    what: "Water travels from the reservoir, through the pump and along the pipeline toward the outlet.",
    why: "Pipe routing, elevation and friction all cost energy — which is why the pump must be sized for the whole path.",
  },
  {
    name: "Fire suppression concept",
    what: "Water discharges at the outlet and the fire indicator fades as heat is carried away.",
    why: "Suppression works mainly by removing heat. Delivering enough water to the right place is the engineering goal.",
  },
];

const PARTS: Record<string, PartInfo> = {
  reservoir: {
    id: "reservoir",
    name: "Water reservoir",
    text: "A stored volume of water. It decouples supply from demand so the system does not depend on a live source.",
  },
  pump: {
    id: "pump",
    name: "Centrifugal pump",
    text: "A rotating impeller adds energy to water, raising its pressure so it can travel and reach height. This is water transport — not hydraulic actuation.",
  },
  pipeline: {
    id: "pipeline",
    name: "Pipeline",
    text: "The delivery path. Every bend, rise and metre of pipe adds friction loss, which the pump must overcome.",
  },
  outlet: {
    id: "outlet",
    name: "Discharge outlet",
    text: "Where water leaves the network and is spread over the area. Its shape sets the spray pattern and coverage.",
  },
};

const QUESTIONS: Question[] = [
  {
    prompt: "What does the pump actually add to the water?",
    options: ["Volume", "Energy (pressure and flow)", "Temperature"],
    answer: 1,
    explanation: "A pump adds energy. That energy becomes pressure and flow, which is what moves water along the pipe.",
  },
  {
    prompt: "How does this differ from hydraulic actuation?",
    options: [
      "Here water is transported; in actuation fluid transmits force to move a part",
      "There is no difference",
      "Actuation always uses water",
    ],
    answer: 0,
    explanation:
      "Water distribution delivers a fluid somewhere. Hydraulic actuation uses confined fluid to transmit force and produce movement.",
  },
];

const CHAIN = [
  "Stored water",
  "Pump adds energy",
  "Pipeline delivers flow",
  "Discharge removes heat",
];

function FirefightingPage() {
  const durations = useMemo(() => [2.6, 2.6, 3.6, 4, 4], []);
  const machine = useStageMachine({ durations });
  const [part, setPart] = useState<string | null>(null);

  return (
    <div className="space-y-8">
      <div>
        <Link to="/" className="font-mono text-xs text-primary hover:underline">
          ← Home
        </Link>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">Firefighting water system</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          A fictional facility and simplified water-supply network, shown as a conceptual animation.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <VizFrame
            title="Side view — water supply network"
            caption="Tap the reservoir, pump, pipeline or outlet to read what each one does."
          >
            <FirefightingViz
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
          footnote="This is a conceptual animation, not a representation of an actual emergency operating sequence. No real pressures, flow rates, response times or equipment capacities are shown."
        />
      </div>

      <KnowledgeCheck questions={QUESTIONS} />
    </div>
  );
}
