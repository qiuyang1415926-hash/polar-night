import Link from "next/link";
export function SiteFooter(){return <footer className="minimal-footer"><small>© {new Date().getFullYear()} 星球的极夜</small><Link className="credits-link" href="/credits">影像鸣谢</Link></footer>;}
