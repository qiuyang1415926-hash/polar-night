/** Where the sun is overhead right now, and the line between day and night (equirectangular 1000 × 500). */
const rad = Math.PI / 180;
export function subsolarPoint(date: Date) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0), day = (date.getTime() - start) / 86400000;
  const declination = -23.44 * Math.cos(2 * Math.PI * (day + 10) / 365);
  const b = 2 * Math.PI * (day - 81) / 364, equation = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b); // minutes
  const hours = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
  let longitude = -15 * (hours - 12 + equation / 60);
  longitude = ((longitude + 540) % 360) - 180;
  return { latitude: declination, longitude };
}
/** Positive in daylight, negative at night (the sine of the sun's altitude). */
export function sunAltitude(latitude: number, longitude: number, sun: { latitude: number; longitude: number }) {
  return Math.sin(latitude * rad) * Math.sin(sun.latitude * rad) + Math.cos(latitude * rad) * Math.cos(sun.latitude * rad) * Math.cos((longitude - sun.longitude) * rad);
}
/** SVG path of the night hemisphere. */
export function nightPath(sun: { latitude: number; longitude: number }, width = 1000, height = 500) {
  const tilt = Math.abs(sun.latitude) < .01 ? .01 : sun.latitude;
  const points: string[] = [];
  for (let lon = -180; lon <= 180; lon += 2) {
    const lat = Math.atan(-Math.cos((lon - sun.longitude) * rad) / Math.tan(tilt * rad)) / rad;
    points.push(`${((lon + 180) / 360 * width).toFixed(1)},${((90 - lat) / 180 * height).toFixed(1)}`);
  }
  // Northern summer leaves the south in darkness beyond the line, and the reverse in northern winter.
  const edge = tilt > 0 ? height : 0;
  return `M0,${edge} L${points.join(" L")} L${width},${edge} Z`;
}
