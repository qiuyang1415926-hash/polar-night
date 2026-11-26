import {getPublishedMusic} from '@/lib/cms/public-documents';
import {MusicPlayer} from '@/components/site/music';
import {getTranslator,type LangParams} from "@/lib/i18n-server";
export async function generateMetadata({params}:{params:LangParams}){const {t}=await getTranslator(params);return {title:t('听见极夜','Hearing the Polar Night')};}
export default async function MusicPage({params}:{params:LangParams}){const [tracks,{t}]=await Promise.all([getPublishedMusic(),getTranslator(params)]);return <section className="music-page"><h1>{t('听见极夜','Hearing the polar night')}</h1><p>{t('一些旋律，一些与声音有关的片刻。','A few melodies, a few moments made of sound.')}</p><MusicPlayer tracks={tracks}/></section>;}
