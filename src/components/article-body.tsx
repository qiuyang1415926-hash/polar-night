import { LinkedText } from "./linked-text";
import Image from "next/image";
import { parseArticleImage } from "@/lib/elaina";
// Deliberately small Markdown subset. Text is escaped by React; no raw HTML is accepted.
export function ArticleBody({ body }: { body: string }) {
  return <div className="prose">{body.split(/\n\s*\n/).map((block,index)=> {
    const image = parseArticleImage(block);
    if(image) return <figure className="article-inline-image" key={index}><Image src={image.src} alt={image.alt} width={1200} height={800} unoptimized sizes="(max-width:700px) 100vw, 760px"/><figcaption>{image.alt}</figcaption></figure>;
    if (block.startsWith("## ")) return <h2 key={index}>{<LinkedText text={block.slice(3)}/>}</h2>;
    if (block.startsWith("### ")) return <h3 key={index}>{<LinkedText text={block.slice(4)}/>}</h3>;
    if (block.split("\n").every(line=>line.startsWith("> "))) return <blockquote key={index}><LinkedText text={block.split("\n").map(line=>line.slice(2)).join(" ")}/></blockquote>;
    if (block.split("\n").every(line=>line.startsWith("- "))) return <ul key={index}>{block.split("\n").map((line,i)=><li key={i}><LinkedText text={line.slice(2)}/></li>)}</ul>;
    return <p key={index}><LinkedText text={block}/></p>;
  })}</div>;
}
