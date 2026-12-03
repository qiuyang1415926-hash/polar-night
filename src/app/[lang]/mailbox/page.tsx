import {readPublicMail,readPublicPrompts} from '@/lib/community/server';
import {beijingDay} from '@/lib/daily-question';
import {Mailbox} from '@/components/mailbox';
import {Term} from '@/components/site/term';
import {getTranslator,type LangParams} from "@/lib/i18n-server";
import {SplitTitle} from '@/components/split-title';
import Link from 'next/link';
/* The same page for everyone, cached at the edge and refreshed whenever something is posted, answered or taken down.
   Whether the owner is looking is worked out in the browser. */
export async function generateMetadata({params}:{params:LangParams}){const {t}=await getTranslator(params);return {title:t('信箱','Mailbox')};}
export default async function MailboxPage({params}:{params:LangParams}){const [{t},prompts,letters,questions]=await Promise.all([getTranslator(params),readPublicPrompts().catch(()=>[]),readPublicMail('cards').catch(()=>null),readPublicMail('questions').catch(()=>[])]);const error=letters?'':t('信箱暂时无法连接，请稍后再来。','The mailbox can’t be reached right now. Please come back later.');return <><section className="page-intro"><h1 aria-label={t('给长夜的一封信','A letter to the long night')}><SplitTitle text={t('给长夜的一封信','A letter to the long night')}/></h1><div className="mailbox-term"><Term name="磁层"/></div><nav className="corner-guide" aria-label={t('这几处的区别','Where things live')}><Link href="/writing"><span aria-hidden="true">📝</span><strong>{t('写作','Writing')}</strong><small>{t('慢慢写成的长文','Long pieces, written slowly')}</small></Link><Link href="/journal"><span aria-hidden="true">📔</span><strong>{t('随记','Journal')}</strong><small>{t('按日子记下的日常','Everyday notes, day by day')}</small></Link><span aria-current="page"><span aria-hidden="true">💌</span><strong>{t('信箱','Mailbox')}</strong><small>{t('寄给路过的你的明信片','Postcards for whoever passes by')}</small></span></nav></section><Mailbox initial={letters??[]} questions={questions} loadError={error} custom={prompts} day={beijingDay()}/></>;}
