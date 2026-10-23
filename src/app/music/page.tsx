import {getPublishedMusic} from '@/lib/cms/public-documents';
import {MusicWindow} from '@/components/site/music';
export const dynamic='force-dynamic';export const metadata={title:'听见极夜'};
export default async function MusicPage(){const tracks=await getPublishedMusic();return <section className="music-page"><h1>听见极夜</h1><p>一些旋律，一些与声音有关的片刻。</p><MusicWindow tracks={tracks} initialOpen/></section>;}
