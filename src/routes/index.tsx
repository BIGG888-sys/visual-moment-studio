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
        content: "Animated engineering visualizations of arresting, firefighting, fuel and hydraulic door systems.",
      },
    ],
  }),
  component: Index,
});

const PRIMARY = [
  {
    to: "/arresting" as const,
    title: "Aircraft arresting system",
    text: "Watch how a simplified arresting mechanism uses hydraulic energy absorption to slow an aircraft.",
    tag: "Hydraulic energy absorption",
  },
  {
    to: "/firefighting" as const,
    title: "Firefighting water system",
    text: "Visualize how a pump-driven water network delivers water for fire suppression.",
    tag: "Pump-driven distribution",
  },
];

const SECONDARY = [
  { title: "Jet fuel network", text: "Receiving → storage → filtering → dispensing, as a conceptual flow." },
  { title: "Hydraulic doors", text: "How hydraulic pressure produces controlled mechanical movement." },
];

function Index() {
  return (
    <div className="space-y-10">
      <section className="max-w-3xl">
        <p className="label-caps">Visualization tool</p>
        <h1 className="mt-2 text-3xl font-bold leading-tight sm:text-5xl">
          Hydromechanical Engineering Visualizer
        </h1>
        <p className="mt-3 text-base text-muted-foreground sm:text-lg">
          See how engineering systems support airbase operations.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {PRIMARY.map((card) => (
          <Link
            key={card.to}
            to={card.to}
            className="panel group flex flex-col justify-between gap-6 p-6 transition-colors hover:border-primary/60 hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:p-8"
          >
            <div>
              <p className="label-caps text-hydraulic">{card.tag}</p>
              <h2 className="mt-2 text-xl font-semibold sm:text-2xl">{card.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{card.text}</p>
            </div>
            <span className="font-mono text-xs text-primary group-hover:underline">
              Open simulation →
            </span>
          </Link>
        ))}
      </section>

      <section>
        <p className="label-caps">Other systems</p>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          {SECONDARY.map((card) => (
            <Link
              key={card.title}
              to="/other-systems"
              className="panel flex items-center justify-between gap-4 p-5 transition-colors hover:border-primary/60 hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span className="min-w-0">
                <span className="block font-display text-base font-semibold">{card.title}</span>
                <span className="mt-1 block text-sm text-muted-foreground">{card.text}</span>
              </span>
              <span className="shrink-0 font-mono text-xs text-primary">→</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
