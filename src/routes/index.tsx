import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Hydromechanical Engineering Visualizer" },
      {
        name: "description",
        content:
          "See how hydraulic and water systems support airbase operations, through animated engineering diagrams for junior trainees.",
      },
      { property: "og:title", content: "Hydromechanical Engineering Visualizer" },
      {
        property: "og:description",
        content:
          "Animated engineering visualizations of arresting, firefighting, fuel and hydraulic door systems.",
      },
    ],
  }),
  component: Index,
});

const CAPABILITIES = [
  {
    to: "/arresting",
    hash: "",
    title: "Aircraft arresting system",
    text: "Follow the F-16, arresting cable and hydraulic energy absorber.",
  },
  {
    to: "/firefighting",
    hash: "",
    title: "Firefighting water system",
    text: "See how stored water, a pump and a pipeline deliver a discharge.",
  },
  {
    to: "/other-systems",
    hash: "fuel",
    title: "Jet fuel network",
    text: "Operate the pump and valve; compare flow and filter pressure loss.",
  },
  {
    to: "/other-systems",
    hash: "doors",
    title: "Hydraulic doors",
    text: "See fluid pressure turn into piston force and door movement.",
  },
] as const;

function Index() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold sm:text-2xl">Engineering simulations</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose a capability to open its visualization and controls.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {CAPABILITIES.map((card) => (
          <Link
            key={card.title}
            to={card.to}
            hash={card.hash}
            className="panel block p-5 hover:border-primary hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <h2 className="text-lg font-semibold">{card.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{card.text}</p>
            <span className="mt-3 block text-sm text-primary">Open simulation →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
