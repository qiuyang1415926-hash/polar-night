export type Section = { number: string; href: string; title: string; english: string; nav: string; navEn: string; description: string };
export const sections: Section[] = [
  { number: "01", href: "/writing", title: "晨昏线", english: "Writing", nav: "写作", navEn: "Writing", description: "Thoughts written where day meets night." },
  { number: "02", href: "/aesthetics", title: "光谱", english: "Aesthetics", nav: "影像", navEn: "Photos", description: "Light, landscapes and moments worth keeping." },
  { number: "03", href: "/research", title: "引力场", english: "Research", nav: "趣味", navEn: "Lab", description: "Experiments to play with, a French course, and other small curiosities." },
  { number: "04", href: "/resources", title: "星图", english: "Resources", nav: "资料", navEn: "Library", description: "A few coordinates for the curious." },
];
