export const AUDIO_LIMIT=20*1024*1024;
export function audioExtension(bytes:Uint8Array):'mp3'|'wav'|'ogg'|'m4a'|null{
 const text=(start:number,end:number)=>String.fromCharCode(...bytes.slice(start,end));
 if(text(0,3)==='ID3'||(bytes[0]===255&&(bytes[1]&0xe0)===0xe0))return 'mp3';
 if(text(0,4)==='RIFF'&&text(8,12)==='WAVE')return 'wav';
 if(text(0,4)==='OggS')return 'ogg';
 if(text(4,8)==='ftyp'&&/M4A |M4B |isom|mp4[12]/.test(text(8,20)))return 'm4a';
 return null;
}
export const audioMime={mp3:'audio/mpeg',wav:'audio/wav',ogg:'audio/ogg',m4a:'audio/mp4'};
