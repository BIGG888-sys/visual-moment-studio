import { useState } from "react";

export type Question = {
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
};

export function KnowledgeCheck({ questions }: { questions: Question[] }) {
  const [picked, setPicked] = useState<Record<number, number>>({});

  return (
    <section className="panel p-5">
      <p className="label-caps">Optional knowledge check</p>
      <h2 className="mt-1 text-lg font-semibold">Two quick questions</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Nothing is recorded or scored — it is just a way to test your own understanding.
      </p>

      <div className="mt-5 space-y-6">
        {questions.map((q, qi) => {
          const chosen = picked[qi];
          const answered = chosen !== undefined;
          return (
            <fieldset key={q.prompt} className="space-y-2">
              <legend className="text-sm font-medium text-foreground">
                {qi + 1}. {q.prompt}
              </legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {q.options.map((opt, oi) => {
                  const isChosen = chosen === oi;
                  const isCorrect = oi === q.answer;
                  const state = !answered
                    ? "idle"
                    : isCorrect
                      ? "correct"
                      : isChosen
                        ? "wrong"
                        : "idle";
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setPicked((p) => ({ ...p, [qi]: oi }))}
                      aria-pressed={isChosen}
                      className={`rounded-md border px-3 py-2 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                        state === "correct"
                          ? "border-primary bg-primary/15 text-foreground"
                          : state === "wrong"
                            ? "border-destructive bg-destructive/15 text-foreground"
                            : "border-border bg-secondary text-foreground/85 hover:bg-accent"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {answered ? (
                <p className="text-sm leading-relaxed" aria-live="polite">
                  <span
                    className={
                      chosen === q.answer
                        ? "font-semibold text-primary"
                        : "font-semibold text-warning"
                    }
                  >
                    {chosen === q.answer ? "Correct. " : "Not quite. "}
                  </span>
                  <span className="text-foreground/85">{q.explanation}</span>
                </p>
              ) : null}
            </fieldset>
          );
        })}
      </div>
    </section>
  );
}
