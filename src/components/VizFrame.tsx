import type { ReactNode } from "react";
import { useSimulationFullscreen } from "@/hooks/useSimulationFullscreen";

export function VizFrame({
  title,
  children,
  caption,
  controls,
}: {
  title: string;
  children: ReactNode;
  caption?: string;
  controls?: ReactNode;
}) {
  const { frame, expanded, native, enter, close } = useSimulationFullscreen();
  return (
    <figure
      ref={frame}
      data-viz-frame
      className={`viz-frame panel overflow-hidden bg-background ${expanded ? "viz-expanded" : ""}`}
      role={expanded ? "dialog" : undefined}
      aria-modal={expanded ? true : undefined}
      aria-label={title}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-card px-3 py-2">
        <p className="label-caps">{title}</p>
        <span className="label-caps text-hydraulic-dim">Fictional training diagram</span>
        <div className="flex gap-2">
          {!native ? (
            <button
              type="button"
              onClick={enter}
              className="sim-control"
              aria-label={`Enter fullscreen: ${title}`}
            >
              Fullscreen
            </button>
          ) : null}
          {expanded ? (
            <button
              type="button"
              data-exit-expanded
              onClick={close}
              className="sim-control"
              aria-label={`Exit fullscreen: ${title}`}
            >
              Exit
            </button>
          ) : null}
        </div>
      </div>
      <div className="viz-content p-2 sm:p-3">
        <div className="overflow-x-auto [&>svg]:min-w-[640px]">{children}</div>
      </div>
      {controls ? <div className="viz-controls border-t border-border p-3">{controls}</div> : null}
      {caption ? (
        <figcaption className="viz-caption border-t border-border px-4 py-2 text-xs text-muted-foreground">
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
