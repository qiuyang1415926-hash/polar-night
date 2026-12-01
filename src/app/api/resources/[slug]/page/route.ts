import {publicClient} from '@/lib/cms/public';
import {parseDocument} from '@/lib/cms/document-validation';
import {resourceFormat} from '@/lib/cms/resource-file';

/*
 * An uploaded HTML resource, served as a real web page. The CSP sandbox gives it an opaque origin:
 * it can run its own scripts and load libraries, but never reads the site's cookies or storage, and
 * only this site may frame it. Two additions: the site's rounded font, and a small helper that,
 * inside the resource page's frame (?embed=1), reports the page height and hands in-page links
 * to the parent, so the frame grows to fit and the site page scrolls as one.
 */
const missing=()=>new Response('Not found',{status:404,headers:{'Cache-Control':'no-store'}});
const helper=`<script>(()=>{const q=new URLSearchParams(location.search),t=q.get('theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t;if(q.get('embed')!=='1'||parent===window)return;const post=m=>parent.postMessage(Object.assign({resourcePage:1},m),'*');const size=()=>document.body&&post({height:Math.ceil(document.body.getBoundingClientRect().height)});addEventListener('DOMContentLoaded',()=>{new ResizeObserver(size).observe(document.body);size();});addEventListener('load',size);document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;const id=decodeURIComponent(a.getAttribute('href').slice(1)),el=id&&document.getElementById(id);if(!el)return;e.preventDefault();post({top:el.getBoundingClientRect().top+scrollY});});})();</script>`;
const font='<link rel="stylesheet" href="/fonts/rounded.css">';

export async function GET(_request:Request,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const kind=/^cms-(resource|board)-[0-9a-f-]{36}$/i.exec(slug)?.[1]?.toLowerCase() as 'resource'|'board'|undefined;if(!kind)return missing();
 const client=publicClient();if(!client)return missing();
 const {data}=await client.from('site_posts').select('body').eq('slug',slug).eq('category',`cms:${kind}`).eq('status','published').maybeSingle();const document=data?parseDocument(kind,data.body):null;
 const file=document&&'objectPath' in document.data?document.data.objectPath:undefined;if(!file||!resourceFormat(file)?.page)return missing();
 const stored=await client.storage.from('site-resources').download(file);if(stored.error||!stored.data)return missing();
 let html=await stored.data.text();
 html=/<head(?:\s[^>]*)?>/i.test(html)?html.replace(/<head(?:\s[^>]*)?>/i,head=>head+helper):helper+html;
 html=/<\/head>/i.test(html)?html.replace(/<\/head>/i,font+'</head>'):font+html;
 return new Response(html,{headers:{
  'Content-Type':'text/html; charset=utf-8',
  'Content-Security-Policy':"sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox; frame-ancestors 'self'",
  'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
  'Cache-Control':'public, max-age=0, s-maxage=300, stale-while-revalidate=86400',
 }});
}
