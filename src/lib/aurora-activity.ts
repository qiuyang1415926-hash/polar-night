import "server-only";
import { parseKp, type KpReading } from "./sky";
/** NOAA SWPC's public planetary Kp index (3-hour steps). Cached for 30 minutes; any failure shows nothing. */
export async function getAuroraActivity(): Promise<KpReading[]> {
  try {
    const response = await fetch("https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json", { next: { revalidate: 1800 }, signal: AbortSignal.timeout(3000) });
    return response.ok ? parseKp(await response.json()) : [];
  } catch { return []; }
}
