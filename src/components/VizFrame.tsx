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
    <figure className="panel overflow-hidden bg-background">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-card px-3 py-2">
        <p className="label-caps">{title}</p>
        <span className="label-caps text-hydraulic-dim">Fictional training diagram</span>
      </div>
      <div className="p-2 sm:p-3">
        <div className="overflow-x-auto [&>svg]:min-w-[640px]">{children}</div>
      </div>
      {caption ? (
        <figcaption className="border-t border-border px-4 py-2 text-xs text-muted-foreground">
          {caption}
          <span className="mt-1 block sm:hidden">
            Scroll wide diagrams horizontally to see all equipment.
          </span>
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
