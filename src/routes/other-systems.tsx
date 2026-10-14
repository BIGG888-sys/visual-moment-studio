import { createFileRoute } from "@tanstack/react-router";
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
    <div className="space-y-6">
      <h1 className="sr-only">Jet fuel network and hydraulic doors</h1>

      <section id="fuel" className="scroll-mt-20 space-y-3" aria-labelledby="fuel-title">
        <h2 id="fuel-title" className="text-xl font-semibold sm:text-2xl">
          Jet fuel network
        </h2>
        <VizFrame
          title="Conceptual fuel distribution"
          caption="Start the pump, change the flow path, and select equipment to explore its function. On small screens, scroll the diagram horizontally."
        >
          <FuelNetworkViz />
        </VizFrame>
      </section>

      <section id="doors" className="scroll-mt-20 space-y-3" aria-labelledby="doors-title">
        <h2 id="doors-title" className="text-xl font-semibold sm:text-2xl">
          Hydraulic doors
        </h2>
        <VizFrame
          title="Cylinder moving a fictional door"
          caption="Generic mechanism — not an actual hangar door."
        >
          <HydraulicDoorViz />
        </VizFrame>
      </section>
    </div>
  );
}
