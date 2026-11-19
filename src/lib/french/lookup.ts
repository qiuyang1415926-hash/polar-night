import lexicon from "./lexicon.json";
import {vocabulary} from "./data";
const words=lexicon as Record<string,{ipa:string;zh:string;en:string;pos:string;note:string}>;
export function lookupFrench(raw:string,locale:"zh"|"en"="zh"){
 const token=raw.toLocaleLowerCase('fr').replace(/’/g,"'");const parts=token.split("'");const base=parts.length>1?parts.at(-1)!:token;
 const known=words[token]??words[base]??words[base.replace(/s$/,"")];
 const vocab=vocabulary.find(item=>[token,base].includes(item.fr.toLocaleLowerCase('fr').replace(/^(un|une|le|la|les|des)\s+/,"")));
 const english=locale==="en";
 const prefixes:Record<string,string>=english?{j:"je (I)",m:"me (me / myself)",t:"te (you / yourself)",s:"se (oneself)",l:"le / la (the)",d:"de (of / from)",n:"ne (negation)",c:"ce (this / it)",qu:"que (what / that)"}:{j:"je：我",m:"me：我／自己",t:"te：你／自己",s:"se：自己",l:"le / la：定冠词",d:"de：的／来自",n:"ne：否定词",c:"ce：这／它",qu:"que：什么／连接词"};
 return {word:raw,meaning:(english?known?.en??vocab?.en:known?.zh??vocab?.zh)??null,ipa:known?.ipa??vocab?.ipa??null,example:vocab?.example??null,exampleZh:vocab?.exampleZh??null,elision:parts.length>1&&prefixes[parts[0]]?(english?`${parts[0]}’ is the elided form of ${prefixes[parts[0]]}.`:`${parts[0]}’ 是 ${prefixes[parts[0]]} 的省音形式。`):null};
}
export function frenchTokens(text:string){return text.split(/(\p{L}+(?:['’\-]\p{L}+)*)/u).filter(Boolean).map(text=>({text,word:/^\p{L}/u.test(text)}));}
