import { PageIntro } from "@/components/page-intro";
import { FrenchJourney } from "@/components/french/french-journey";
export const metadata = { title: "另一种语言 — Bonjour 法语手记" };
export default function French() {
  return <><PageIntro number="03" english="FRENCH" title="另一种语言" description="在一个词、一句问候里，认识世界的另一种表达。这里是可以反复回来、慢慢学习的法语手记。" /><FrenchJourney /></>;
}
