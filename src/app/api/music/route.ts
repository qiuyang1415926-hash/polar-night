import {getPublishedMusic} from '@/lib/cms/public-documents';
export async function GET(){return Response.json({tracks:await getPublishedMusic()},{headers:{'Cache-Control':'no-store'}});}
