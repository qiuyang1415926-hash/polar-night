import { inlineLinks } from "@/lib/inline-links";
export function LinkedText({text}:{text:string}){return <>{inlineLinks(text).map((part,index)=>part.url?<a key={index} href={part.url} target={/^https?:/.test(part.url)?"_blank":undefined} rel={/^https?:/.test(part.url)?"noopener noreferrer":undefined}>{part.text}</a>:part.text)}</>;}
