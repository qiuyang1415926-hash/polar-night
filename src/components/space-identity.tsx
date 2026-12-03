import Link from "next/link";
import { AboutAvatar } from "./about/about-avatar";
import { LinkedText } from "./linked-text";
import type { Profile } from "@/lib/cms/documents";
import { translator, type Locale } from "@/lib/i18n";
import { ArticleBody } from "./article-body";
import { AboutGallery } from "./about/about-gallery";
import { ContactCards, TagCloud } from "./about/about-extras";
import { WaveHello } from "./about/wave-hello";
import { parseContacts } from "@/lib/contacts";
import { displayName, entries, skillGroups, type Entry } from "@/lib/career";
import type { CSSProperties, ReactNode } from "react";

const lines = (text?: string) => (text ?? "").split(/\n/).map(line => line.trim()).filter(Boolean);
/** "2024 · 开始学法语": the first separator splits the label from the rest. */
const pair = (line: string) => { const match = /^(.+?)\s*[·|｜:：—-]\s*(.+)$/.exec(line); return match ? { label: match[1], text: match[2] } : { label: "", text: line }; };
const nowIcons: [RegExp, string][] = [[/read|读|书/i, "📖"], [/learn|study|学/i, "✏️"], [/listen|music|听|歌/i, "🎧"], [/watch|看|剧|影/i, "🎬"], [/play|game|玩/i, "🎮"], [/writ|写/i, "✍️"], [/build|code|mak|做|编/i, "🛠️"], [/eat|cook|吃|饭/i, "🍜"], [/travel|trip|go|旅|去/i, "✈️"], [/think|想/i, "💭"], [/photo|拍|摄/i, "📷"], [/run|sport|运动|跑/i, "🏃"]];
const nowIcon = (label: string) => nowIcons.find(([pattern]) => pattern.test(label))?.[1] ?? "✨";

export function SpaceIdentity({ profile, compact = false, locale = "zh", aside }: { profile: Profile; compact?: boolean; locale?: Locale; aside?: ReactNode }) {
  const t = translator(locale), name = profile.personalName ? displayName(profile) : profile.displayName;
  const gallery = lines(profile.photoGallery);
  const timeline = lines(profile.timeline).map(pair);
  const tags = [...new Set(profile.interests.split(/[,，、;；\n]+|\s{2,}|\t+/).map(tag => tag.trim()).filter(Boolean))];
  const now = lines(profile.now).map(pair);
  const facts = lines(profile.facts);
  const contacts = parseContacts(profile.contacts ?? "", profile.website);
  const bio = profile.bio.split(/\n\s*\n/);
  const education = entries(profile.education), experience = entries(profile.experience), awards = entries(profile.awards), skills = skillGroups(profile.skills);
  const resume = !compact && (education.length + experience.length + awards.length + skills.length > 0);
  const jumps = compact ? [] : [
    resume && ["#about-resume", "Résumé"], tags.length > 0 && ["#about-tags", "Tags"], now.length > 0 && ["#about-now", "Now"], facts.length > 0 && ["#about-facts", "Fun facts"],
    timeline.length > 0 && ["#about-timeline", "Timeline"], gallery.length > 0 && ["#about-photos", "Photos"], ["#about-contact", "Contact"],
  ].filter(Boolean) as [string, string][];

  return <section className={`space-identity ${compact ? "compact" : "about-rich"}`} id="identity">
    <div className="identity-heading"><p className="eyebrow">About me</p>{compact && <Link href="/about" className="text-link">{t("关于这个空间 ↗", "About this space ↗")}</Link>}</div>
    <div className={`identity-layout${aside ? " has-aside" : ""}`}>
      {profile.avatar && <div className="identity-avatar"><AboutAvatar src={profile.avatar} alt={t(`${profile.displayName}的头像`, `${profile.displayName}’s portrait`)} name={name} />{!compact && <WaveHello />}</div>}
      <div className="identity-copy">
        {profile.englishName && profile.englishName !== "A PERSONAL SPACE" && <p className="eyebrow">{profile.englishName}</p>}
        {compact ? <h2>{name}</h2> : <h1>{name}</h1>}
        <p className="identity-role">{profile.identity}</p>
        {!compact && (profile.location || profile.cv) && <p className="identity-meta">{profile.location && <span>{profile.location}</span>}{profile.cv && <a className="ap-pill ap-pill-small" href={profile.cv} target="_blank" rel="noopener noreferrer">{t("下载简历", "Download résumé")}</a>}</p>}
        {jumps.length > 1 && <nav className="about-jumps" aria-label={t("页面内导航", "On this page")}>{jumps.map(([href, label], index) => <a key={href} href={href} style={{ "--hue": index } as CSSProperties}>{label}</a>)}</nav>}
        <div className="identity-bio">{(compact ? bio.slice(0, 1) : bio).map((paragraph, index) => <p key={index}><LinkedText text={paragraph} /></p>)}</div>
        {tags.length > 0 && <TagCloud tags={tags} />}
      </div>
      {aside}
    </div>

    {resume && <section className="about-resume" id="about-resume" aria-label={t("履历", "Résumé")}>
      {education.length > 0 && <ResumeBlock title={t("教育", "Education")} items={education} />}
      {experience.length > 0 && <ResumeBlock title={t("经历", "Experience")} items={experience} />}
      {skills.length > 0 && <div className="resume-block"><h2 className="resume-title">{t("技能", "Skills")}</h2><dl className="resume-skills">{skills.map((group, index) => <div key={index}>{group.label && <dt>{group.label}</dt>}<dd>{group.items.map(item => <span key={item}>{item}</span>)}</dd></div>)}</dl></div>}
      {awards.length > 0 && <ResumeBlock title={t("荣誉", "Honours")} items={awards} />}
    </section>}

    {!compact && now.length > 0 && <section className="about-now" id="about-now" aria-label="Right now">
      <h2 className="identity-section-title"><span aria-hidden="true">⏳ </span>Right now</h2>
      <ul>{now.map((item, index) => <li key={index} style={{ "--hue": index % 6, "--i": index } as CSSProperties}><span className="about-now-icon" aria-hidden="true">{nowIcon(item.label || item.text)}</span>{item.label && <small>{item.label}</small>}<strong>{item.text}</strong></li>)}</ul>
    </section>}

    {!compact && profile.story?.trim() && <section className="about-story" aria-label={t("更多关于我", "More about me")}><ArticleBody body={profile.story} /></section>}

    {!compact && facts.length > 0 && <section className="about-facts" id="about-facts" aria-label="Fun facts">
      <h2 className="identity-section-title"><span aria-hidden="true">📌 </span>{t("关于我的小事", "Fun facts")}</h2>
      <ul>{facts.map((fact, index) => <li key={index} style={{ "--hue": (index + 2) % 6, "--i": index, "--tilt": `${(index % 2 ? 1 : -1) * (1 + (index * 7) % 3)}deg` } as CSSProperties}><span className="about-fact-no">{String(index + 1).padStart(2, "0")}</span><LinkedText text={fact} /></li>)}</ul>
    </section>}

    {!compact && timeline.length > 0 && <section className="about-timeline" id="about-timeline" aria-label={t("时间线", "Timeline")}>
      <h2 className="identity-section-title">{t("一路走来", "Along the way")}</h2>
      <ol>{timeline.map((item, index) => <li key={index} style={{ "--i": index } as CSSProperties}><span className="about-timeline-when">{item.label}</span><span className="about-timeline-star" aria-hidden="true" /><span className="about-timeline-what">{item.text}</span></li>)}</ol>
    </section>}

    {!compact && gallery.length > 0 && <section className="about-gallery" id="about-photos" aria-label={t("照片", "Photos")}>
      <h2 className="identity-section-title">{t("一些片刻", "A few moments")}</h2>
      <AboutGallery urls={gallery} name={name} />
    </section>}

    {!compact && <section className="about-contact" id="about-contact" lang="en" aria-label="Contact">
      <div className="about-contact-intro">
        <p className="eyebrow">Contact</p>
        <h2>Say hello <span aria-hidden="true">✦</span></h2>
        <p>Questions, ideas, a book you think I’d love, or just a hello — my inbox is always open. I read every message.</p>
      </div>
      <ContactCards contacts={contacts} />
      <Link className="about-mailbox" href="/mailbox"><span aria-hidden="true">💌</span><span><strong>Postcards from me</strong><small>Little notes I send out to whoever passes by — pull one at random</small></span><span aria-hidden="true">→</span></Link>
    </section>}

    {profile.quote && <p className="identity-quote">{profile.quote}</p>}
  </section>;
}

/** One résumé list: the date on the left, what and where on the right. */
function ResumeBlock({ title, items }: { title: string; items: Entry[] }) {
  return <div className="resume-block"><h2 className="resume-title">{title}</h2><ol className="resume-list">{items.map((item, index) => <li key={index}>
    <span className="resume-when">{item.when}</span>
    <div><strong>{item.title}</strong>{item.detail && <span className="resume-detail">{item.detail}</span>}{item.note && <p>{item.note}</p>}</div>
  </li>)}</ol></div>;
}
