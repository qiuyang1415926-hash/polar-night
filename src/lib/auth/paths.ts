const sections=["/writing","/aesthetics","/french","/research","/resources","/about","/journal"];
export function memberPath(path:string){return sections.some(section=>path===section||path.startsWith(section+"/"));}
export function safeReturnTo(value:unknown){return typeof value==='string'&&value.startsWith('/')&&!value.startsWith('//')&&!/[\\\u0000-\u0020]/.test(value)&&!value.startsWith('/auth/')&&!value.startsWith('/sign-in')?value:'/account';}
