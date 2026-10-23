export async function studioFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const response=await fetch(url,{...init,cache:"no-store"});
  const data=await response.json();
  if(!response.ok) throw new Error(data.error ?? "操作未完成，请重试。");
  return data as T;
}
