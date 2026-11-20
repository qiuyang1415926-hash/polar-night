"use client";
import { useSyncExternalStore } from "react";
import { useLocale } from "@/components/locale-provider";

const lines: [number, string, string][] = [
  [5, "夜深了，星星都醒着", "Deep night — the stars are all awake"],
  [8, "晨昏线刚刚经过这里", "The terminator just passed through here"],
  [11, "上午好，光正好", "Good morning — the light is just right"],
  [14, "午后，适合慢慢读点什么", "An afternoon for slow reading"],
  [17, "下午好，云在走", "Good afternoon — the clouds are moving"],
  [19, "蓝调时刻，天色正好", "Blue hour — the sky at its best"],
  [23, "晚上好，月亮出来了吗", "Good evening — is the moon out yet?"],
  [24, "夜深了，星星都醒着", "Deep night — the stars are all awake"],
];
const subscribe = (tick: () => void) => { const timer = setInterval(tick, 60000); return () => clearInterval(timer); };
const minuteNow = () => Math.floor(Date.now() / 60000);
/** A line that changes with the visitor's own hour. Rendered after hydration, so it never mismatches. */
export function Greeting() {
  const locale = useLocale(), minute = useSyncExternalStore(subscribe, minuteNow, () => 0);
  if (!minute) return <p className="home-greeting" aria-hidden="true">&nbsp;</p>;
  const date = new Date(minute * 60000), hour = date.getHours();
  const [, zh, en] = lines.find(([limit]) => hour < limit)!;
  const time = date.toLocaleTimeString(locale === "en" ? "en-GB" : "zh-CN", { hour: "2-digit", minute: "2-digit" });
  return <p className="home-greeting"><span className="home-greeting-dot" aria-hidden="true" />{time} · {locale === "en" ? en : zh}</p>;
}
