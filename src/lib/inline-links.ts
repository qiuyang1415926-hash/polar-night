export type InlinePart={text:string;url?:string};
export function safeLink(value:string){
 if(value.startsWith('/')&&!value.startsWith('//')&&!value.includes('\\'))return value;
 if(value.startsWith('#'))return value;
 try{const url=new URL(value.startsWith('www.')?`https://${value}`:value);if(['http:','https:','mailto:'].includes(url.protocol)&&!url.username&&!url.password)return url.href;}catch{}
 return null;
}
export function inlineLinks(text:string):InlinePart[]{
 const pattern=/\[([^\]\n]+)\]\(([^\s)]+)\)|(?:https?:\/\/|www\.)[^\s<>，。；！？）]+|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
 const result:InlinePart[]=[];let cursor=0;
 for(const match of text.matchAll(pattern)){const index=match.index;if(index>cursor)result.push({text:text.slice(cursor,index)});let label=match[1]??match[0],raw=match[2]??match[0],suffix='';
 if(!match[1]){const tail=raw.match(/[.,;!?]+$/)?.[0]??'';if(tail){raw=raw.slice(0,-tail.length);label=raw;suffix=tail;}if(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(raw))raw=`mailto:${raw}`;}
 const url=safeLink(raw);result.push(url?{text:label,url}:{text:match[0]});if(suffix&&url)result.push({text:suffix});cursor=index+match[0].length;
 }
 if(cursor<text.length)result.push({text:text.slice(cursor)});return result;
}
