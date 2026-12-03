import {requireAdmin} from '@/lib/cms/admin';
import {json,fail} from '@/lib/cms/http';
import {readLetters} from '@/lib/community/server';
export async function GET(){try{await requireAdmin();return json({letters:await readLetters(0,true,'all')});}catch(error){return fail(error);}}
