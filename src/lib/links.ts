/** How a link reads on the page: a GitHub repository as owner / repo, any other site by its host. */
export function linkSource(url:string):{github:boolean;owner?:string;repo?:string;host:string}{
 try{
  const parsed=new URL(url),host=parsed.hostname.replace(/^www\./,"");
  const [owner,repo]=parsed.pathname.split("/").filter(Boolean);
  if(host==="github.com"&&owner)return {github:true,owner,repo:repo?.replace(/\.git$/,""),host};
  return {github:false,host};
 }catch{return {github:false,host:url};}
}
/** A name for a link saved without one. */
export function linkName(url:string){const source=linkSource(url);return source.github?(source.repo??source.owner??"GitHub"):source.host;}
