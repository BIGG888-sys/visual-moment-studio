/** Dimensionless steady-state teaching model, not equipment specifications.
 * Pump pressure rise = 1 - 0.2 Q²; series resistances lose R Q².
 * Reference: DOE-HDBK-1012/3-92, pump curves and system head loss.
 */
export function fuelState(pumpOn: boolean, valveOpen: boolean, restricted: boolean) {
  const filterResistance = restricted ? 0.95 : 0.25;
  const flow = pumpOn && valveOpen ? Math.sqrt(1 / (0.2 + 0.15 + filterResistance + 0.2 + 0.2)) : 0;
  const q2 = flow * flow;
  const discharge = pumpOn ? 1 - 0.2 * q2 : 0;
  const beforeFilter = discharge - 0.05 * q2;
  const filterDrop = filterResistance * q2;
  const afterFilter = beforeFilter - filterDrop;
  const beforeValve = afterFilter - 0.05 * q2;
  const afterValve = valveOpen ? beforeValve - 0.2 * q2 : 0;
  return { flow, discharge, beforeFilter, filterDrop, afterFilter, beforeValve, afterValve };
}
