import {getPublishedMusic} from '@/lib/cms/public-documents';
import {MusicWindow} from '@/components/site/music';
import {getTranslator} from '@/lib/i18n-server';
export const dynamic='force-dynamic';export async function generateMetadata(){const {t}=await getTranslator();return {title:t('听见极夜','Hearing the Polar Night')};}
export default async function MusicPage(){const [tracks,{t}]=await Promise.all([getPublishedMusic(),getTranslator()]);return <section className="music-page"><h1>{t('听见极夜','Hearing the polar night')}</h1><p>{t('一些旋律，一些与声音有关的片刻。','A few melodies, a few moments made of sound.')}</p><MusicWindow tracks={tracks} initialOpen/></section>;}
