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
  stageIndex: number;
  part?: PartInfo | null | undefined;
  onClearPart?: () => void;
  chain: string[];
  footnote?: string;
};

export function ExplanationPanel({
  stageInfo,
  stageIndex,
  part,
  onClearPart,
  chain,
  footnote,
}: Props) {
  return (
    <div className="space-y-4">
      <div className="panel p-4">
        <p className="label-caps">Stage {stageIndex + 1}</p>
        <h2 className="mt-1 text-lg font-semibold text-foreground">{stageInfo.name}</h2>

        <div className="mt-4 space-y-3 text-sm leading-relaxed">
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

      <div className="panel p-4">
        <p className="label-caps">Concept chain</p>
        <ol className="mt-2 space-y-1.5">
          {chain.map((step, i) => (
            <li key={step} className="flex items-start gap-2 text-sm">
              <span className="mt-0.5 font-mono text-[11px] text-hydraulic">
                {i === chain.length - 1 ? "→" : "→"}
              </span>
              <span className="text-foreground/85">{step}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="panel p-4" aria-live="polite">
        <div className="flex items-start justify-between gap-3">
          <p className="label-caps">Component detail</p>
          {part && onClearPart ? (
            <button
              type="button"
              onClick={onClearPart}
              className="text-xs text-muted-foreground underline hover:text-foreground"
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

      {footnote ? <p className="text-xs leading-relaxed text-muted-foreground">{footnote}</p> : null}
    </div>
  );
}
