export type MemberProfile={user_id:string;display_name:string;avatar_path:string|null};
// Uploads have unique filenames: changing the avatar changes its URL immediately.
export function memberAvatarUrl(profile:MemberProfile){return `/api/community/avatars/${encodeURIComponent(profile.user_id)}?v=${encodeURIComponent(profile.avatar_path?.split('/').at(-1)??'')}`;}
/** A comment under a postcard: from the blogger (author_id + profile) or from a guest (guest_name). */
export type LetterComment={id:string;letter_id:string;author_id:string|null;guest_name:string|null;message:string;image_path:string|null;status:'visible'|'hidden';created_at:string;profile:MemberProfile|null};
export type Letter={id:string;author_id:string|null;guest_name:string|null;message:string;image_path:string|null;status:'visible'|'hidden';created_at:string;profile:MemberProfile|null;comments?:LetterComment[];reactions?:Partial<Record<string,number>>};
export function profileName(value:unknown){if(typeof value!=='string'||!value.trim()||value.trim().length>50||/[\u0000-\u001f]/.test(value))throw new Error('昵称请填写 1–50 个字符。');return value.trim();}
export function guestName(value:unknown){if(typeof value!=='string'||!value.trim()||value.trim().length>40||/[\u0000-\u001f]/.test(value))throw new Error('请留一个 1–40 字的昵称。');return value.trim();}
export function letterText(value:unknown,hasImage:boolean,limit=2000){if(typeof value!=='string'||value.length>limit||(!value.trim()&&!hasImage))throw new Error(`请写一段 ${limit} 字以内的话，或选择一张照片。`);return value.trim();}

/** A question for the blogger ("Ask me") is a letter whose message starts with this mark; the blogger's comment under it is the answer. */
export const QUESTION_MARK='❓ ';
export const isQuestion=(message:string)=>message.startsWith(QUESTION_MARK);
