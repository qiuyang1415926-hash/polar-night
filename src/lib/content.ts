export type Section = { number: string; href: string; title: string; english: string; nav: string; navEn: string; description: string };
export const sections: Section[] = [
  { number: "01", href: "/writing", title: "晨昏线", english: "Writing", nav: "写作", navEn: "Writing", description: "Thoughts written where day meets night." },
  { number: "02", href: "/aesthetics", title: "光谱", english: "Aesthetics", nav: "影像", navEn: "Images", description: "Light, landscapes and moments worth keeping." },
  { number: "03", href: "/french", title: "天光", english: "French", nav: "法语", navEn: "French", description: "Another language, another way of seeing." },
  { number: "04", href: "/research", title: "引力场", english: "Research", nav: "趣味", navEn: "Play", description: "Small experiments with a universe of possibilities." },
  { number: "05", href: "/resources", title: "星图", english: "Resources", nav: "资料", navEn: "Library", description: "A few coordinates for the curious." },
];
