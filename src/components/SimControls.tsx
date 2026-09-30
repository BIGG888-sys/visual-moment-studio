import type { StageMachine } from "@/hooks/useStageMachine";

type Props = {
  machine: StageMachine;
  stageNames: string[];
};

export function SimControls({ machine, stageNames }: Props) {
  const { stage, playing, start, toggle, reset, goTo } = machine;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={playing ? toggle : start}
          className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {playing ? "Pause" : stage === 0 && !machine.finished ? "Start" : "Resume"}
        </button>
        <button
          type="button"
          onClick={reset}
          className="rounded-md border border-border bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Reset
        </button>
      </div>

      <div>
        <p className="label-caps mb-2">Stage {stage + 1} of {stageNames.length}</p>
        <ol className="grid gap-1.5 sm:grid-cols-5">
          {stageNames.map((name, i) => {
            const active = i === stage;
            const done = i < stage;
            return (
              <li key={name}>
                <button
                  type="button"
                  aria-current={active ? "step" : undefined}
                  onClick={() => goTo(i)}
                  className={`w-full rounded-md border px-2 py-2 text-left text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                    active
                      ? "border-primary bg-primary/15 text-foreground"
                      : done
                        ? "border-border bg-secondary text-foreground/80 hover:bg-accent"
                        : "border-border bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                >
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="mt-0.5 block leading-tight">{name}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
