import { useCallback, useEffect, useRef, useState } from "react";

export function useSimulationFullscreen() {
  const frame = useRef<HTMLElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [native, setNative] = useState(false);

  const close = useCallback(() => {
    setExpanded(false);
    if (document.fullscreenElement === frame.current)
      void document.exitFullscreen().catch(() => {});
  }, []);

  const enter = useCallback(() => {
    setExpanded(true);
    // Invoke synchronously from the button click to retain transient activation.
    // Unsupported/rejected native fullscreen still has a usable viewport fallback.
    if (frame.current?.requestFullscreen && document.fullscreenEnabled) {
      void frame.current.requestFullscreen().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const media = window.matchMedia(
      "(pointer: coarse) and (orientation: landscape) and (max-height: 600px)",
    );
    const rotate = (initial = false) => {
      if (!media.matches) {
        close();
        return;
      }
      // The fuel and door demos share a route: expand only the visible frame.
      const candidates = Array.from(document.querySelectorAll<HTMLElement>("[data-viz-frame]"));
      const visibleArea = (element: HTMLElement) => {
        const box = element.getBoundingClientRect();
        return (
          Math.max(0, Math.min(box.bottom, innerHeight) - Math.max(box.top, 0)) *
          Math.max(0, Math.min(box.right, innerWidth) - Math.max(box.left, 0))
        );
      };
      const anchored = initial
        ? candidates.find((el) => `#${el.closest("section")?.id}` === window.location.hash)
        : undefined;
      const chosen = anchored ?? candidates.sort((a, b) => visibleArea(b) - visibleArea(a))[0];
      if (chosen === frame.current && (anchored || visibleArea(chosen) > 0)) setExpanded(true);
    };
    const changed = () => {
      const own = document.fullscreenElement === frame.current;
      setNative(own);
      // Escape/system exit also restores the ordinary page layout.
      if (!document.fullscreenElement) setExpanded(false);
    };
    const onRotate = () => rotate();
    media.addEventListener("change", onRotate);
    document.addEventListener("fullscreenchange", changed);
    if (media.matches) rotate(true);
    return () => {
      media.removeEventListener("change", onRotate);
      document.removeEventListener("fullscreenchange", changed);
    };
  }, [close]);

  useEffect(() => {
    if (!expanded) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    frame.current?.querySelector<HTMLButtonElement>("[data-exit-expanded]")?.focus();
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key !== "Tab") return;
      const items = Array.from(
        frame.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], summary, [tabindex="0"]',
        ) ?? [],
      ).filter((el) => el.getClientRects().length > 0);
      const first = items[0],
        last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", key);
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, [expanded, close]);

  return { frame, expanded, native, enter, close };
}
