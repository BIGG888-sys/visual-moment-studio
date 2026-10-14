import { createFileRoute, Link } from "@tanstack/react-router";
import { FuelNetworkViz } from "@/components/viz/FuelNetworkViz";
import { HydraulicDoorViz } from "@/components/viz/HydraulicDoorViz";
import { VizFrame } from "@/components/VizFrame";

export const Route = createFileRoute("/other-systems")({
  head: () => ({
    meta: [
      { title: "Other Systems — Hydromechanical Visualizer" },
      {
        name: "description",
        content:
          "Short conceptual diagrams: a jet fuel network flow and a hydraulic cylinder moving a fictional door.",
      },
      { property: "og:title", content: "Other Systems — Hydromechanical Visualizer" },
      {
        property: "og:description",
        content: "Conceptual jet fuel flow and hydraulic door movement diagrams for trainees.",
      },
    ],
  }),
  component: OtherSystems,
});

function OtherSystems() {
  return (
    <div className="space-y-8">
      <div>
        <Link to="/" className="font-mono text-xs text-primary hover:underline">
          ← Home
        </Link>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">Other systems</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Explore a conceptual fuel distribution network and a separate hydraulic-door demonstration.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Jet fuel network</h2>
        <VizFrame title="Conceptual fuel distribution" caption="Start the pump, change the flow path, and select equipment to explore its function. On small screens, scroll the diagram horizontally.">
          <FuelNetworkViz />
        </VizFrame>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Hydraulic doors</h2>
        <VizFrame title="Cylinder moving a fictional door" caption="Generic mechanism — not an actual hangar door.">
          <HydraulicDoorViz />
        </VizFrame>
      </section>
    </div>
  );
}
