import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import Image from "next/image";
import Link from "next/link";
import {safeLink} from "@/lib/inline-links";
import {safeMediaUrl} from "@/lib/cms/document-validation";

// No raw HTML or trusted TeX commands. Uploaded images remain publication-gated.
export function ArticleBody({body}:{body:string}){
 return <div className="prose"><Markdown skipHtml remarkPlugins={[remarkGfm,remarkMath]} rehypePlugins={[[rehypeKatex,{trust:false,strict:"warn",maxExpand:1000,maxSize:20}]]} components={{
  a({href,children}){const url=href?safeLink(href):null;if(!url)return <span>{children}</span>;return url.startsWith("/")||url.startsWith("#")?<Link href={url}>{children}</Link>:<a href={url} target="_blank" rel="noopener noreferrer">{children}</a>;},
  img({src,alt}){if(typeof src!=="string"||!safeMediaUrl(src,"image"))return <span>{alt||"图片地址不可用"}</span>;return <Image className="markdown-image" unoptimized src={src} alt={alt||"文章配图"} width={1200} height={800} sizes="(max-width:700px) 100vw,760px" style={{width:"100%",height:"auto"}} referrerPolicy="no-referrer"/>;},
  table({children}){return <div className="markdown-table"><table>{children}</table></div>;}
 }}>{body}</Markdown></div>;
}
