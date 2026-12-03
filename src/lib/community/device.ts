/** This browser's own random id, so a visitor can leave each mark once per postcard (and take it back). */
const DEVICE_KEY='mailbox-device',REACTED_KEY='mailbox-reacted';
export function deviceId(){let id=localStorage.getItem(DEVICE_KEY);if(!id||!/^[0-9a-f-]{36}$/i.test(id)){id=crypto.randomUUID();localStorage.setItem(DEVICE_KEY,id);}return id;}
export function readReacted():string[]{try{const list=JSON.parse(localStorage.getItem(REACTED_KEY)??'[]');return Array.isArray(list)?list.filter(item=>typeof item==='string'):[];}catch{return [];}}
export function rememberReacted(key:string,on:boolean){try{const list=readReacted().filter(item=>item!==key);if(on)list.push(key);localStorage.setItem(REACTED_KEY,JSON.stringify(list.slice(-2000)));}catch{/* private mode */}}
