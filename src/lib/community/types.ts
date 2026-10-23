export type MemberProfile={user_id:string;display_name:string;avatar_path:string|null};
// Uploads have unique filenames: changing the avatar changes its URL immediately.
export function memberAvatarUrl(profile:MemberProfile){return `/api/community/avatars/${encodeURIComponent(profile.user_id)}?v=${encodeURIComponent(profile.avatar_path?.split('/').at(-1)??'')}`;}
export type Letter={id:string;author_id:string;message:string;image_path:string|null;status:'visible'|'hidden';created_at:string;profile:MemberProfile|null};
export function profileName(value:unknown){if(typeof value!=='string'||!value.trim()||value.trim().length>50||/[\u0000-\u001f]/.test(value))throw new Error('昵称请填写 1–50 个字符。');return value.trim();}
export function letterText(value:unknown,hasImage:boolean){if(typeof value!=='string'||value.length>2000||(!value.trim()&&!hasImage))throw new Error('请写一段 2000 字以内的留言，或选择一张照片。');return value.trim();}
