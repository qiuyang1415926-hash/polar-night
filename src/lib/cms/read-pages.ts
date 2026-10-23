/** Supabase limits each response. Never mistake the first page for the library. */
export async function readPages<T>(read:(from:number,to:number)=>PromiseLike<{data:T[]|null;error:unknown}>):Promise<T[]>{
 const rows:T[]=[];
 const size=500;
 for(let from=0;;from+=size){
  const {data,error}=await read(from,from+size-1);
  if(error||!data)throw Error("照片库暂时无法读取，请重试。");
  rows.push(...data);
  if(data.length<size)return rows;
 }
}
