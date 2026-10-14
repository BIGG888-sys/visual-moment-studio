export type StageInfo = {
  name: string;
  what: string;
  why: string;
};

export type PartInfo = {
  id: string;
  name: string;
  text: string;
};

type Props = {
  stageInfo: StageInfo;
  part?: PartInfo | null | undefined;
  onClearPart?: () => void;
  chain: string[];
  footnote?: string;
};

export function ExplanationPanel({ stageInfo, part, onClearPart, chain, footnote }: Props) {
  return (
    <aside className="space-y-3" aria-label="Engineering explanation">
      <div className="panel p-4">
        <p className="label-caps">Current simulation phase</p>
        <h2 className="mt-1 text-base font-semibold text-foreground">{stageInfo.name}</h2>

        <div className="mt-3 space-y-3 text-sm leading-relaxed">
          <div>
            <p className="label-caps text-hydraulic">What is happening?</p>
            <p className="mt-1 text-foreground/90">{stageInfo.what}</p>
          </div>
          <div>
            <p className="label-caps text-warning">Why does it matter?</p>
            <p className="mt-1 text-foreground/90">{stageInfo.why}</p>
          </div>
        </div>
      </div>

      <div className="panel p-4" aria-live="polite">
        <div className="flex items-start justify-between gap-3">
          <p className="label-caps">Component detail</p>
          {part && onClearPart ? (
            <button
              type="button"
              onClick={onClearPart}
              className="rounded px-1 text-xs text-muted-foreground underline hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              Clear
            </button>
          ) : null}
        </div>
        {part ? (
          <>
            <h3 className="mt-1 text-base font-semibold text-foreground">{part.name}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">{part.text}</p>
          </>
        ) : (
          <p className="mt-1.5 text-sm text-muted-foreground">
            Select a highlighted component in the diagram to read what it does.
          </p>
        )}
      </div>

      <details className="panel p-3">
        <summary className="cursor-pointer text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring">
          Engineering principles
        </summary>
        <ol className="mt-2 space-y-1.5">
          {chain.map((step) => (
            <li key={step} className="text-sm text-foreground/85">
              <span className="mr-2 text-hydraulic" aria-hidden="true">
                →
              </span>
              {step}
            </li>
          ))}
        </ol>
      </details>

      {footnote ? (
        <p className="text-xs leading-relaxed text-muted-foreground">{footnote}</p>
      ) : null}
    </aside>
  );
}
