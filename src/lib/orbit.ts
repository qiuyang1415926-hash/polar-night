/**
 * The 圆盘 (orbit) layout: items as planets on tilted, concentric orbits around a sun, inner orbits
 * first. Each orbit holds as many discs as fit around it without touching; inner ones turn faster.
 * Sizes are in CSS pixels at scale 1; the view scales the whole system down to fit narrow screens.
 */
export type OrbitRing = { rx: number; ry: number; start: number; count: number; speed: number; phase: number };
export type OrbitLayout = { rings: OrbitRing[]; width: number; height: number; sun: number };

/** Ramanujan's approximation of an ellipse's perimeter. */
const perimeter = (a: number, b: number) => Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)));

export function orbitLayout(count: number, node: number, tilt = .56): OrbitLayout {
  const sun = Math.round(node * .8), rings: OrbitRing[] = [];
  let rx = sun / 2 + node * .9, placed = 0;
  for (let k = 0; placed < count; k++) {
    const ry = rx * tilt, fits = Math.max(3, Math.floor(perimeter(rx, ry) / (node * 1.12))), n = Math.min(fits, count - placed);
    rings.push({ rx, ry, start: placed, count: n, speed: 1 / Math.pow(k + 1, .65), phase: k * .9 });
    placed += n; rx += node * 1.08;
  }
  const outer = rings.at(-1);
  const width = Math.ceil(2 * ((outer?.rx ?? sun / 2) + node / 2) + 24);
  const height = Math.ceil(Math.max(2 * ((outer?.ry ?? 0) + node / 2), sun) + 48);
  return { rings, width, height, sun };
}

/** Where item `index` of a ring is when the system has turned by `angle` radians; depth 0 is the far side, 1 the near. */
export function orbitPoint(ring: OrbitRing, index: number, angle: number) {
  const theta = angle * ring.speed + ring.phase + (2 * Math.PI * index) / ring.count;
  const sin = Math.sin(theta);
  return { x: ring.rx * Math.cos(theta), y: ring.ry * sin, depth: (sin + 1) / 2 };
}
