import Link from "next/link";
import type { CSSProperties } from "react";
import type { Project } from "@/lib/career";
import type { Locale } from "@/lib/i18n";

/** Selected work as a grid of tiles, each in its own soft colour. On the home page the first is wide; on /guide they are numbered, read like a guide. */
export function ProjectGrid({ projects, all = false, locale = "en" }: { projects: Project[]; all?: boolean; locale?: Locale }) {
  const zh = locale === "zh";
  return <div className={`ap-grid${all ? " is-all" : ""}`}>{projects.map((project, index) => {
    const style = { "--tone": project.tone, "--i": index } as CSSProperties;
    const body = <>
      {/* A small piece of night sky in the project's own colour: a planet's lit edge rising, and a moon. */}
      <span className="ap-tile-art" aria-hidden="true"><span className="ap-horizon" /><span className="ap-moon" />
        {all && <span className="ap-tile-no">{String(index + 1).padStart(2, "0")}</span>}</span>
      <span className="ap-tile-body">
        {project.tag && <span className="ap-tile-tag">{project.tag}</span>}
        <h3>{project.title}</h3>
        {project.summary && <p>{project.summary}</p>}
        {project.href && <span className="ap-chevron" aria-hidden="true">{project.href.startsWith("http") ? (zh ? "访问" : "Visit") : (zh ? "了解更多" : "Learn more")}</span>}
      </span>
    </>;
    const className = `ap-tile${index === 0 && !all ? " is-wide" : ""}`;
    if (!project.href) return <article key={project.title} className={className} style={style}>{body}</article>;
    return project.href.startsWith("http")
      ? <a key={project.title} className={className} style={style} href={project.href} target="_blank" rel="noopener noreferrer">{body}</a>
      : <Link key={project.title} className={className} style={style} href={project.href}>{body}</Link>;
  })}</div>;
}
