"use client";
import { useEffect, useState } from "react";

export function SpeakButton({ text }: { text: string }) {
  const [message, setMessage] = useState("");
  useEffect(() => () => { window.speechSynthesis?.cancel(); }, []);
  function speak() {
    if (!("speechSynthesis" in window)) { setMessage("此浏览器不支持朗读，可以参考音标练习。"); return; }
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(item => item.lang.startsWith("fr"));
    if (!voice) { setMessage("未找到法语语音，请先在系统中安装法语声音。"); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "fr-FR";
    utterance.voice = voice;
    utterance.rate = 0.85;
    utterance.onerror = () => setMessage("本次朗读未完成，请重试。");
    setMessage("");
    window.speechSynthesis.speak(utterance);
  }
  return <span className="speak-control"><button type="button" onClick={speak} aria-label={`朗读：${text}`}>听发音 ↗</button>{message && <span role="status">{message}</span>}</span>;
}
