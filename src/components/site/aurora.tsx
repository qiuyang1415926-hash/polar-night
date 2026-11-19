"use client";
import {usePreference} from "./preferences";
import {AuroraCanvas} from "./aurora-canvas";
/** The aurora theme's sky: drawn live, not a photograph or a recording. */
export function AuroraScene(){
 const [theme]=usePreference('polar-night.theme',['light','dark','system','aurora'] as const,'system');
 if(theme!=='aurora')return null;
 return <div className="aurora-scene" aria-hidden="true"><AuroraCanvas paused={false}/><div className="aurora-shade"/></div>;
}
