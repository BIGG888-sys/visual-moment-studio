import { useCallback, useEffect, useRef, useState } from "react";

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

type Options = {
  /** Seconds each stage takes to play through. */
  durations: number[];
  /** Stop at the final stage instead of looping. */
  loop?: boolean;
};

export type StageMachine = {
  stage: number;
  /** 0..1 progress within the current stage. */
  progress: number;
  /** Seconds accumulated while playing — for continuous motion (rotation, flow). */
  clock: number;
  playing: boolean;
  finished: boolean;
  start: () => void;
  toggle: () => void;
  reset: () => void;
  goTo: (stage: number) => void;
  stageCount: number;
  reducedMotion: boolean;
};

export function useStageMachine({ durations, loop = false }: Options): StageMachine {
  const reducedMotion = usePrefersReducedMotion();
  const [stage, setStage] = useState(0);
  const [progress, setProgress] = useState(0);
  const [clock, setClock] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);

  const stageRef = useRef(0);
  const progressRef = useRef(0);
  stageRef.current = stage;
  progressRef.current = progress;

  useEffect(() => {
    if (!playing) return;

    if (reducedMotion) {
      // No animation: step through stages on a timer, holding each end state.
      setProgress(1);
      const id = window.setTimeout(() => {
        const next = stageRef.current + 1;
        if (next >= durations.length) {
          if (loop) setStage(0);
          else {
            setFinished(true);
            setPlaying(false);
          }
        } else {
          setStage(next);
        }
      }, 2200);
      return () => window.clearTimeout(id);
    }

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      setClock((c) => c + dt);
      const duration = durations[stageRef.current] ?? 3;
      const next = progressRef.current + dt / duration;
      if (next >= 1) {
        const nextStage = stageRef.current + 1;
        if (nextStage >= durations.length) {
          progressRef.current = 1;
          setProgress(1);
          if (loop) {
            setStage(0);
            progressRef.current = 0;
            setProgress(0);
          } else {
            setFinished(true);
            setPlaying(false);
            return;
          }
        } else {
          setStage(nextStage);
          progressRef.current = 0;
          setProgress(0);
        }
      } else {
        progressRef.current = next;
        setProgress(next);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, reducedMotion, durations, loop]);

  const start = useCallback(() => {
    setFinished(false);
    setPlaying(true);
  }, []);

  const toggle = useCallback(() => {
    setPlaying((p) => {
      if (!p) setFinished(false);
      return !p;
    });
  }, []);

  const reset = useCallback(() => {
    setPlaying(false);
    setFinished(false);
    setStage(0);
    setProgress(0);
    progressRef.current = 0;
    setClock(0);
  }, []);

  const goTo = useCallback(
    (s: number) => {
      const clamped = Math.max(0, Math.min(durations.length - 1, s));
      setStage(clamped);
      setProgress(reducedMotion ? 1 : 0);
      progressRef.current = reducedMotion ? 1 : 0;
      setFinished(false);
    },
    [durations.length, reducedMotion],
  );

  return {
    stage,
    progress,
    clock,
    playing,
    finished,
    start,
    toggle,
    reset,
    goTo,
    stageCount: durations.length,
    reducedMotion,
  };
}

/** Linear interpolation helper for animated SVG values. */
export const lerp = (a: number, b: number, t: number) => a + (b - a) * Math.max(0, Math.min(1, t));

/** Smooth ease for readable motion. */
export const ease = (t: number) => {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
};

/** Point at fraction t along a polyline, for particle flow along pipes. */
export function pointOnPolyline(points: Array<[number, number]>, t: number): [number, number] {
  const segs: number[] = [];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1] as [number, number];
    const b = points[i] as [number, number];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    segs.push(d);
    total += d;
  }
  let target = Math.max(0, Math.min(1, t)) * total;
  for (let i = 0; i < segs.length; i++) {
    const len = segs[i] as number;
    const a = points[i] as [number, number];
    const b = points[i + 1] as [number, number];
    if (target <= len || i === segs.length - 1) {
      const f = len === 0 ? 0 : target / len;
      return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
    }
    target -= len;
  }
  return points[points.length - 1] as [number, number];
}
