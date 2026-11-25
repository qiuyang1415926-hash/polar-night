"use client";
import { useRef, useState, type CSSProperties } from "react";

const greetings = ["Hi!", "你好！", "Bonjour !", "Hola!", "Ciao!", "こんにちは", "Hej!", "안녕!", "Salut !"];
const confetti = ["✨", "💛", "🌟", "👋", "💫", "🎈", "🌸", "⭐"];
type Burst = { id: number; bits: { emoji: string; x: number; y: number; spin: number; delay: number }[] };

/**
 * The "👋 Hi!" sticker on the portrait. Each tap waves back harder, says hello in another
 * language and throws a handful of emoji into the air; they fall away by themselves.
 */
export function WaveHello() {
  const [count, setCount] = useState(0), [bursts, setBursts] = useState<Burst[]>([]), next = useRef(0);
  const greet = () => {
    const id = ++next.current, bits = Array.from({ length: 12 }, (_, i) => {
      const angle = -Math.PI / 2 + (Math.random() - .5) * Math.PI * 1.3, reach = 70 + Math.random() * 80;
      return { emoji: confetti[(i + id) % confetti.length], x: Math.cos(angle) * reach, y: Math.sin(angle) * reach, spin: (Math.random() - .5) * 540, delay: Math.random() * 80 };
    });
    setCount(value => value + 1);
    setBursts(list => [...list.slice(-2), { id, bits }]);
    window.setTimeout(() => setBursts(list => list.filter(burst => burst.id !== id)), 1400);
  };
  const greeting = greetings[count % greetings.length];
  return <button type="button" className="about-wave" data-waving={count > 0 || undefined} onClick={greet} aria-label="Say hi back">
    {/* Keyed by the count so the wave and the pop replay on every tap without remounting the button. */}
    <span className="about-wave-hand" key={`hand-${count}`} aria-hidden="true">👋</span><span className="about-wave-word" key={`word-${count}`} aria-live="polite">{greeting}</span>
    {bursts.map(burst => <span key={burst.id} className="about-wave-burst" aria-hidden="true">{burst.bits.map((bit, i) => <i key={i} style={{ "--x": `${bit.x}px`, "--y": `${bit.y}px`, "--spin": `${bit.spin}deg`, animationDelay: `${bit.delay}ms` } as CSSProperties}>{bit.emoji}</i>)}</span>)}
  </button>;
}
