import {readLetters} from '@/lib/community/server';
import {memberSession} from '@/lib/auth/member';
import {Mailbox} from '@/components/mailbox';
import {Term} from '@/components/site/term';
import type {Letter} from '@/lib/community/types';
import {getTranslator} from '@/lib/i18n-server';
import {SplitTitle} from '@/components/split-title';
export const dynamic='force-dynamic';
export async function generateMetadata(){const {t}=await getTranslator();return {title:t('信箱','Mailbox')};}
export default async function MailboxPage(){const [session,{t}]=await Promise.all([memberSession(),getTranslator()]);let letters:Letter[]=[],error='';try{letters=await readLetters();}catch{error=t('信箱暂时无法连接，请稍后再来。','The mailbox can’t be reached right now. Please come back later.');}return <><section className="page-intro"><h1 aria-label={t('给长夜的一封信','A letter to the long night')}><SplitTitle text={t('给长夜的一封信','A letter to the long night')}/></h1><p className="intro-description">A few words, a photograph, a light across the distance.</p><div className="mailbox-term"><Term name="磁层"/></div></section><Mailbox initial={letters} userId={session?.user.id??null} loadError={error}/></>;}
