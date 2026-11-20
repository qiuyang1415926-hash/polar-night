import { translator, type Locale } from "@/lib/i18n";
/**
 * Where Earth is on its orbit today. Perihelion falls around 3 January; Earth covers roughly
 * 2.58 million km of orbit a day, so the distance this year is simple arithmetic.
 */
export function OrbitClock({ locale, now }: { locale: Locale; now: Date }) {
  const t = translator(locale), year = now.getUTCFullYear();
  const day = Math.floor((now.getTime() - Date.UTC(year, 0, 0)) / 86400000);
  const sincePerihelion = (now.getTime() - Date.UTC(year, 0, 3)) / 86400000, angle = (sincePerihelion / 365.256) * Math.PI * 2;
  const km = Math.max(0, sincePerihelion) * 2.578e6, billion = (km / 1e8).toFixed(1);
  const rx = 46, ry = 30, ex = 60 + Math.cos(angle) * rx - 6, ey = 40 + Math.sin(angle) * ry;
  return <div className="orbit-clock">
    <svg viewBox="0 0 120 80" aria-hidden="true"><ellipse cx="60" cy="40" rx={rx} ry={ry} className="orbit-clock-path" /><circle cx="54" cy="40" r="6" className="orbit-clock-sun" /><circle cx={ex.toFixed(1)} cy={ey.toFixed(1)} r="3.2" className="orbit-clock-earth" /></svg>
    <p>{t(`今天是地球绕太阳的第 ${day} 天`, `Day ${day} of Earth's trip around the Sun`)}<small>{t(`今年已在轨道上走过约 ${billion} 亿公里`, `About ${(km / 1e9).toFixed(2)} billion km of orbit so far this year`)}</small></p>
  </div>;
}
