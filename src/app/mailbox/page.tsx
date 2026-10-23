import {readLetters} from '@/lib/community/server';
import {memberSession} from '@/lib/auth/member';
import {Mailbox} from '@/components/mailbox';
import {Term} from '@/components/site/term';
import type {Letter} from '@/lib/community/types';
export const dynamic='force-dynamic';
export const metadata={title:'信箱'};
export default async function MailboxPage(){const session=await memberSession();let letters:Letter[]=[],error='';try{letters=await readLetters();}catch{error='信箱暂时无法连接，请稍后再来。';}return <><section className="page-intro"><h1>给长夜的一封信</h1><p className="intro-description">A few words, a photograph, a light across the distance.</p><div className="mailbox-term"><Term name="磁层"/></div></section><Mailbox initial={letters} userId={session?.user.id??null} loadError={error}/></>;}
