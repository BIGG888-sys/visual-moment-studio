import type { ReactNode } from "react";

export function VizFrame({
  title,
  children,
  caption,
}: {
  title: string;
  children: ReactNode;
  caption?: string;
}) {
  return (
    <figure className="panel grid-deck overflow-hidden">
      <div className="flex items-center justify-between border-b border-border bg-card/60 px-4 py-2">
        <p className="label-caps">{title}</p>
        <span className="label-caps text-hydraulic-dim">Fictional training diagram</span>
      </div>
      <div className="p-2 sm:p-4">{children}</div>
      {caption ? (
        <figcaption className="border-t border-border px-4 py-2 text-xs text-muted-foreground">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

export function Hotspot({
  onSelect,
  active,
  label,
  children,
}: {
  onSelect: () => void;
  active: boolean;
  label: string;
  children: ReactNode;
}) {
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={active}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      style={{ cursor: "pointer" }}
      opacity={active ? 1 : 0.94}
    >
      {children}
    </g>
  );
}
