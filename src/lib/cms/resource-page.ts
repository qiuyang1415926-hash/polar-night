/*
 * An uploaded HTML resource, served as a real web page. The CSP sandbox gives it an opaque origin:
 * it can run its own scripts and load libraries, but never reads the site's cookies or storage, and
 * only this site may frame it. Two additions: the site's rounded font, and a small helper that,
 * inside a frame (?embed=1), reports the page height and hands in-page links to the parent,
 * so the frame grows to fit and the site page scrolls as one.
 */
const helper=`<script>(()=>{const q=new URLSearchParams(location.search),t=q.get('theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t;if(q.get('embed')!=='1'||parent===window)return;const post=m=>parent.postMessage(Object.assign({resourcePage:1},m),'*');const size=()=>document.body&&post({height:Math.ceil(document.body.getBoundingClientRect().height)});addEventListener('DOMContentLoaded',()=>{new ResizeObserver(size).observe(document.body);size();});addEventListener('load',size);document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;const id=decodeURIComponent(a.getAttribute('href').slice(1)),el=id&&document.getElementById(id);if(!el)return;e.preventDefault();post({top:el.getBoundingClientRect().top+scrollY});});})();</script>`;
const font='<link rel="stylesheet" href="/fonts/rounded.css">';

export function resourcePageResponse(source:string,cacheControl:string){
 let html=source.replace(/^\uFEFF/,'');
 html=/<head(?:\s[^>]*)?>/i.test(html)?html.replace(/<head(?:\s[^>]*)?>/i,head=>head+helper):helper+html;
 html=/<\/head>/i.test(html)?html.replace(/<\/head>/i,font+'</head>'):font+html;
 return new Response(html,{headers:{
  'Content-Type':'text/html; charset=utf-8',
  'Content-Security-Policy':"sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox; frame-ancestors 'self'",
  'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cache-Control':cacheControl,
 }});
}
