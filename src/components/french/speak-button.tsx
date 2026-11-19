"use client";
import { useEffect, useState } from "react";
import { useT } from "@/components/locale-provider";

export function SpeakButton({ text }: { text: string }) {
  const [message, setMessage] = useState("");
  const t = useT();
  useEffect(() => () => { window.speechSynthesis?.cancel(); }, []);
  function speak() {
    if (!("speechSynthesis" in window)) { setMessage(t("此浏览器不支持朗读，可以参考音标练习。", "This browser can’t read aloud. The IPA can guide you instead.")); return; }
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(item => item.lang.startsWith("fr"));
    if (!voice) { setMessage(t("未找到法语语音，请先在系统中安装法语声音。", "No French voice found. Install one in your system settings first.")); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "fr-FR";
    utterance.voice = voice;
    utterance.rate = 0.85;
    utterance.onerror = () => setMessage(t("本次朗读未完成，请重试。", "Reading didn’t finish. Please try again."));
    setMessage("");
    window.speechSynthesis.speak(utterance);
  }
  return <span className="speak-control"><button type="button" onClick={speak} aria-label={t(`朗读：${text}`, `Listen: ${text}`)}>{t("听发音 ↗", "Listen ↗")}</button>{message && <span role="status">{message}</span>}</span>;
}
