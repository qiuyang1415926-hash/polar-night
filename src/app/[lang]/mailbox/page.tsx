import {readLetters} from '@/lib/community/server';
import {memberSession} from '@/lib/auth/member';
import {Mailbox} from '@/components/mailbox';
import {Term} from '@/components/site/term';
import type {Letter} from '@/lib/community/types';
import {getTranslator,type LangParams} from "@/lib/i18n-server";
import {SplitTitle} from '@/components/split-title';
import Link from 'next/link';
export const dynamic='force-dynamic';
export async function generateMetadata({params}:{params:LangParams}){const {t}=await getTranslator(params);return {title:t('信箱','Mailbox')};}
export default async function MailboxPage({params}:{params:LangParams}){const [session,{t}]=await Promise.all([memberSession(),getTranslator(params)]);let letters:Letter[]=[],error='';try{letters=await readLetters();}catch{error=t('信箱暂时无法连接，请稍后再来。','The mailbox can’t be reached right now. Please come back later.');}return <><section className="page-intro"><h1 aria-label={t('给长夜的一封信','A letter to the long night')}><SplitTitle text={t('给长夜的一封信','A letter to the long night')}/></h1><p className="intro-description">Postcards to whoever passes by — a few words, a photograph, a light across the distance.</p><div className="mailbox-term"><Term name="磁层"/></div><nav className="corner-guide" aria-label={t('这几处的区别','Where things live')}><Link href="/writing"><span aria-hidden="true">📝</span><strong>{t('写作','Writing')}</strong><small>{t('慢慢写成的长文','Long pieces, written slowly')}</small></Link><Link href="/journal"><span aria-hidden="true">📔</span><strong>{t('随记','Journal')}</strong><small>{t('按日子记下的日常','Everyday notes, day by day')}</small></Link><Link href="/board"><span aria-hidden="true">🖼️</span><strong>{t('展板','Board')}</strong><small>{t('每天挂上的诗与散文','Poems and prose, hung up daily')}</small></Link><span aria-current="page"><span aria-hidden="true">💌</span><strong>{t('信箱','Mailbox')}</strong><small>{t('寄给路过的你的明信片','Postcards for whoever passes by')}</small></span></nav></section><Mailbox initial={letters} userId={session?.user.id??null} loadError={error}/></>;}
