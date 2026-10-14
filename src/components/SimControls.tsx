import type { StageMachine } from "@/hooks/useStageMachine";

type Props = {
  machine: StageMachine;
  stageNames: string[];
};

export function SimControls({ machine, stageNames }: Props) {
  const { stage, playing, start, toggle, reset, goTo } = machine;

  return (
    <div className="space-y-3" aria-label="Simulation controls">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={
            playing
              ? toggle
              : machine.finished
                ? () => {
                    reset();
                    start();
                  }
                : start
          }
          className="sim-control-primary"
        >
          {playing
            ? "Pause"
            : machine.finished
              ? "Replay"
              : stage === 0 && machine.clock === 0 && machine.progress === 0
                ? "Start"
                : "Resume"}
        </button>
        <button type="button" onClick={reset} className="sim-control">
          Reset
        </button>
      </div>

      <div>
        <p className="label-caps mb-2">Select simulation phase</p>
        <ol className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
          {stageNames.map((name, i) => {
            const active = i === stage;
            return (
              <li key={name}>
                <button
                  type="button"
                  aria-current={active ? "step" : undefined}
                  onClick={() => goTo(i)}
                  className={`w-full rounded-md border px-2 py-2 text-left text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                    active
                      ? "border-primary bg-primary/15 text-foreground"
                      : "border-border bg-secondary text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                >
                  <span className="block leading-tight">{name}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
