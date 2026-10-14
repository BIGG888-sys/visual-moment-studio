// Dimensionless/scaled teaching geometry, never equipment dimensions or ratings.
// Both cable ends are fixed fairleads; extra length comes from their payout reels.
export const CABLE_X = 430;
export const HOOK_OFFSET_X = -226.625;
export const ENGAGE_NOSE_X = CABLE_X - HOOK_OFFSET_X;
const RUNOUT = 171;
export function arrestingState(stage: number, progress: number) {
  const p = Math.max(0, Math.min(1, progress));
  const u = stage < 3 ? 0 : stage === 3 ? (4.2 * p) / 7.6 : (4.2 + 3.4 * p) / 7.6;
  const x =
    stage === 0
      ? ENGAGE_NOSE_X - 333 + 135 * p
      : stage === 1
        ? ENGAGE_NOSE_X - 198 + 117 * p
        : stage === 2
          ? ENGAGE_NOSE_X - 81 + 81 * p
          : ENGAGE_NOSE_X + RUNOUT * (2 * u - u * u);
  const travel = Math.max(0, x - ENGAGE_NOSE_X);
  const payout = Math.hypot(travel, 36) - 36;
  const farPayout = Math.hypot(travel, 38) - 38;
  const speed = stage < 3 ? 1 : 1 - u;
  return {
    x,
    travel,
    payout,
    farPayout,
    angle: ((payout / 42) * 180) / Math.PI,
    farAngle: ((-farPayout / 18) * 180) / Math.PI,
    speed,
    dissipated: 1 - speed * speed,
    engaged: stage >= 2 && x >= ENGAGE_NOSE_X,
    moving: stage >= 3 && speed > 0,
    u,
  };
}
