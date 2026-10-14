import { memo } from "react";

// Original procedural mesh, informed by USAF F-16 photographs and general
// length/span proportions. This is an educational approximation, not CAD.
// Coordinates: nose at x=0, tail at x=-15; y=starboard; z=up.
type V = [number, number, number];
type Face = { points: V[]; color: V };
const metal: V = [145, 158, 171];
const faces: Face[] = [];

function surface(points: V[], color: V = metal) {
  faces.push({ points, color });
}

function loft(sections: [number, number, number, number][], color: V, sides = 24) {
  const rings = sections.map(([x, width, height, z]) =>
    Array.from({ length: sides }, (_, i): V => {
      const a = (i / sides) * Math.PI * 2;
      return [x, Math.cos(a) * width, z + Math.sin(a) * height];
    }),
  );
  for (let r = 1; r < rings.length; r++) {
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      surface([rings[r - 1]![i]!, rings[r]![i]!, rings[r]![j]!, rings[r - 1]![j]!], color);
    }
  }
}

// Radome, rounded forward fuselage, blended center body and one engine barrel.
loft(
  [
    [0, 0.025, 0.025, 0],
    [-0.7, 0.18, 0.17, 0.02],
    [-2.1, 0.43, 0.43, 0.06],
    [-3.4, 0.58, 0.57, 0.1],
  ],
  [119, 132, 146],
);
loft(
  [
    [-3.4, 0.58, 0.57, 0.1],
    [-4.4, 0.67, 0.66, 0.13],
    [-6, 0.8, 0.7, 0.05],
    [-8, 1.04, 0.72, 0],
    [-10, 0.91, 0.72, 0],
    [-12.4, 0.7, 0.65, 0.04],
    [-14, 0.57, 0.57, 0.03],
  ],
  metal,
);
loft(
  [
    [-13.8, 0.58, 0.56, 0.03],
    [-14.25, 0.56, 0.54, 0.03],
    [-14.9, 0.46, 0.45, 0.03],
  ],
  [72, 79, 87],
);
surface(
  Array.from({ length: 24 }, (_, i): V => [
    -14.91,
    Math.cos((i * Math.PI) / 12) * 0.43,
    0.03 + Math.sin((i * Math.PI) / 12) * 0.42,
  ]),
  [20, 25, 30],
);

// Bubble canopy: raised clear dome, tapering smoothly into the dorsal spine.
loft(
  [
    [-2.9, 0.02, 0.02, 0.48],
    [-3.5, 0.38, 0.42, 0.66],
    [-4.3, 0.46, 0.68, 0.72],
    [-5.2, 0.43, 0.63, 0.72],
    [-6.1, 0.27, 0.28, 0.68],
    [-6.6, 0.03, 0.02, 0.59],
  ],
  [49, 87, 105],
);
loft(
  [
    [-6.3, 0.25, 0.13, 0.65],
    [-8.5, 0.31, 0.19, 0.64],
    [-11.8, 0.22, 0.13, 0.6],
  ],
  metal,
  12,
);

// Chin intake duct, with an open dark mouth and a visible rim beneath cockpit.
loft(
  [
    [-4.15, 0.48, 0.38, -0.68],
    [-4.32, 0.55, 0.43, -0.69],
    [-5.6, 0.61, 0.46, -0.61],
    [-7.5, 0.65, 0.39, -0.42],
  ],
  [126, 140, 151],
);
surface(
  Array.from({ length: 24 }, (_, i): V => [
    -4.13,
    Math.cos((i * Math.PI) / 12) * 0.43,
    -0.68 + Math.sin((i * Math.PI) / 12) * 0.32,
  ]),
  [19, 29, 35],
);

function foil(outline: V[], thickness: number, vertical = false) {
  const offset = ([x, y, z]: V, sign: number): V =>
    vertical ? [x, y + sign * thickness, z] : [x, y, z + sign * thickness];
  surface(outline.map((p) => offset(p, 1)));
  surface(
    [...outline].reverse().map((p) => offset(p, -1)),
    [99, 114, 129],
  );
  outline.forEach((v, i) => {
    const w = outline[(i + 1) % outline.length]!;
    surface([offset(v, 1), offset(v, -1), offset(w, -1), offset(w, 1)], [112, 126, 141]);
  });
}
for (const side of [-1, 1]) {
  // Leading-edge root extensions and trapezoidal wings (span ~9.8 / length ~15).
  foil(
    [
      [-3.9, side * 0.56, 0.12],
      [-7.1, side * 1.38, 0.12],
      [-9.4, side * 4.9, 0.03],
      [-11.2, side * 4.9, 0.03],
      [-10.6, side * 0.76, 0.12],
    ],
    0.045,
  );
  foil(
    [
      [-11.6, side * 0.65, 0.06],
      [-13.2, side * 2.65, -0.04],
      [-14.85, side * 2.7, -0.04],
      [-14, side * 0.48, 0.06],
    ],
    0.035,
  );
  // Paired ventral fins; no additional vertical tail.
  foil(
    [
      [-11.9, side * 0.55, -0.38],
      [-13.5, side * 0.62, -0.5],
      [-13.7, side * 0.95, -1.25],
      [-12.9, side * 0.92, -1.25],
    ],
    0.025,
  );
}
// Single swept vertical stabilizer with broad root and cropped tip.
foil(
  [
    [-10.6, 0, 0.55],
    [-12.35, 0, 3.15],
    [-13.3, 0, 3.15],
    [-14.25, 0, 0.55],
  ],
  0.055,
  true,
);

// Fixed elevated three-quarter camera reveals both planform and chin intake.
export function projectAircraft([x, y, z]: V): [number, number] {
  return [x * 17.5 + y * 7.5, x * 1.9 - y * 8.2 - z * 17.5];
}
function depth([x, y, z]: V) {
  return x * 0.3 - y * 0.8 + z * 0.4;
}
const polygons = faces
  .map(({ points, color }) => {
    const a = points[0]!,
      b = points[1]!,
      c = points[2]!;
    const u = b.map((n, i) => n - a[i]!) as V;
    const v = c.map((n, i) => n - a[i]!) as V;
    const n: V = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const light =
      0.58 + 0.42 * Math.abs((n[0] * 0.3 - n[1] * 0.45 + n[2] * 0.84) / (Math.hypot(...n) || 1));
    return {
      points: points
        .map((p) =>
          projectAircraft(p)
            .map((n) => n.toFixed(2))
            .join(","),
        )
        .join(" "),
      fill: `rgb(${color.map((c) => Math.round(c * light)).join(" ")})`,
      depth: points.reduce((sum, p) => sum + depth(p), 0) / points.length,
    };
  })
  .sort((a, b) => a.depth - b.depth);

export const F16Aircraft = memo(function F16Aircraft() {
  return (
    <g data-aircraft-model="f16-procedural-3d">
      <title>F-16 Fighting Falcon — original 3D approximation</title>
      {polygons.map((p, i) => (
        <polygon
          key={i}
          points={p.points}
          fill={p.fill}
          stroke={p.fill}
          strokeWidth=".35"
          strokeLinejoin="round"
        />
      ))}
      {/* Panel seams and canopy glint follow the same camera projection. */}
      <path
        d="M-53,-15 Q-71,-38 -89,-24"
        stroke="#b8d1db"
        strokeWidth="1.4"
        fill="none"
        opacity=".65"
      />
      <path
        d="M-183,-31 L-219,-80 L-232,-82"
        stroke="#d8dee3"
        strokeWidth="1"
        fill="none"
        opacity=".55"
      />
    </g>
  );
});
