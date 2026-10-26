export type Resource = { title: string; category: string; description: string; url: string; label: string; body?: string; slug?: string; objectPath?: string; fileUrl?: string };
export const defaultResources: Resource[] = [
 { title: "MIT OpenCourseWare", category: "课程", description: "开放的大学课程资料，从数学、物理到计算机科学。适合沿着课程提纲系统学习。", url: "https://ocw.mit.edu/", label: "EN / 开放课程" },
 { title: "Quanta Magazine", category: "阅读", description: "关于数学、物理、生物与计算机科学的报道，为好奇心打开新的窗口。", url: "https://www.quantamagazine.org/", label: "EN / 科学阅读" },
 { title: "Stanford Encyclopedia of Philosophy", category: "阅读", description: "由学者撰写与维护的哲学百科，适合从一个概念出发深入阅读。", url: "https://plato.stanford.edu/", label: "EN / 哲学百科" },
 { title: "MDN Web Docs", category: "工具", description: "HTML、CSS 与 JavaScript 的文档和教程，遇到 Web 开发问题时的参考入口。", url: "https://developer.mozilla.org/zh-CN/", label: "中文 / 开发文档" },
 { title: "arXiv", category: "科研", description: "数学、物理与计算机等领域的开放论文资料库。阅读时注意区分预印本与评审后的版本。", url: "https://arxiv.org/", label: "EN / 论文资料" },
];
