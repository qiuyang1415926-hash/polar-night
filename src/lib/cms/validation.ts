import {validCoordinates} from "../locations";
import type { PostInput, PictureInput, Status } from "./types";
export class InputError extends Error {}
function record(input: unknown): Record<string, unknown> {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new InputError("提交内容格式不正确。");
  return input as Record<string, unknown>;
}
function text(data: Record<string, unknown>, key: string, max: number, required = true): string {
  const value = data[key];
  if (typeof value !== "string" || value.length > max || (required && !value.trim())) throw new InputError(`${key} 未填写或超过长度限制。`);
  return value.trim();
}
function status(data: Record<string, unknown>): Status {
  if (!["draft", "published", "archived"].includes(String(data.status))) throw new InputError("状态不正确。");
  return data.status as Status;
}
export function validatePost(input: unknown): PostInput {
  const data = record(input);
  const slug = text(data,"slug",120);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new InputError("文章网址请使用英文小写、数字和短横线。");
  const published_on = text(data,"published_on",10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(published_on) || !Number.isFinite(Date.parse(published_on)) || new Date(published_on).toISOString().slice(0,10) !== published_on) throw new InputError("日期格式不正确。");
  return {slug,title:text(data,"title",180),excerpt:text(data,"excerpt",500),category:text(data,"category",60),body:text(data,"body",100000),published_on,status:status(data)};
}
export function validatePicture(input: unknown): PictureInput {
  const data=record(input);
  if (!Number.isInteger(data.sort_order) || Number(data.sort_order)<0 || Number(data.sort_order)>100000) throw new InputError("排序值须为 0–100000 的整数。");
  const latitude=data.latitude??null,longitude=data.longitude??null;
  if((latitude!==null||longitude!==null)&&!validCoordinates(latitude,longitude))throw new InputError("请同时填写有效的纬度（−90 到 90）与经度（−180 到 180）。");
  const place_label=data.place_label===undefined?"":text(data,"place_label",180,false);
  if(place_label&&latitude===null)throw new InputError("添加地点名称时也请选取坐标。");
  return {place_label,latitude:latitude as number|null,longitude:longitude as number|null,title:text(data,"title",180),english:text(data,"english",180,false),alt:text(data,"alt",500),note:text(data,"note",1000,false),sort_order:Number(data.sort_order),status:status(data)};
}
export function validId(value: string) { return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value); }
export function imageExtension(bytes: Uint8Array): "jpg" | "png" | "webp" | null {
  if(bytes[0]===255 && bytes[1]===216 && bytes[2]===255) return "jpg";
  if([137,80,78,71,13,10,26,10].every((b,i)=>bytes[i]===b)) return "png";
  if(String.fromCharCode(...bytes.slice(0,4))==="RIFF" && String.fromCharCode(...bytes.slice(8,12))==="WEBP") return "webp";
  return null;
}
