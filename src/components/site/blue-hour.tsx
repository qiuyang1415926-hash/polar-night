"use client";
import { useEffect, useRef } from "react";
import { usePreference } from "./preferences";

/*
 * Blue hour: the deep blue after sunset. An indigo sky lightens toward the horizon, where a last
 * rose-apricot glow lingers under thin pink-lit clouds; stars come out overhead and the evening
 * star hangs low. Three ridges fade into the haze by distance, a few warm windows glow on the
 * middle one, and the ridges drift a little as the page scrolls. GPU-drawn at half resolution,
 * ~30 fps, paused in hidden tabs, one still frame with reduced motion; a CSS gradient stands in
 * if WebGL is unavailable.
 */
const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FRAGMENT = `precision mediump float;
uniform vec2 r;uniform float t;uniform float s;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.07+vec2(3.1,1.7);a*=.5;}return v;}
float ridge(float x,float base,float amp,float freq,float seed){return base+amp*(fbm(vec2(x*freq+seed,seed))-.5)*2.+amp*.3*(n(vec2(x*freq*5.+seed,seed))-.5);}
void main(){
 vec2 uv=gl_FragCoord.xy/r;float aspect=r.x/r.y,x=uv.x*aspect,y=uv.y;
 float horizon=.28-s*.05;
 vec3 top=vec3(.030,.055,.150),mid=vec3(.090,.170,.370),low=vec3(.250,.360,.600),glow=vec3(.960,.680,.580);
 vec3 sky=mix(low,mid,smoothstep(horizon,horizon+.32,y));
 sky=mix(sky,top,smoothstep(horizon+.28,1.,y));
 float warm=exp(-max(y-horizon,0.)*8.);
 sky=mix(sky,glow,warm*.5);
 float c=fbm(vec2(x*1.1+t*.006,y*7.-t*.002));
 float cloud=smoothstep(.56,.82,c)*smoothstep(horizon+.04,horizon+.22,y)*smoothstep(.9,.5,y);
 vec3 cloudColour=mix(vec3(.88,.62,.64),vec3(.40,.48,.74),smoothstep(horizon+.05,horizon+.45,y));
 sky=mix(sky,cloudColour,cloud*.32);
 vec2 cell=floor(gl_FragCoord.xy/1.5);float st=h(cell);
 sky+=vec3(step(.9985,st)*(.55+.45*sin(t*1.2+st*80.)))*smoothstep(horizon+.22,.95,y)*.75;
 float d=length(vec2(x,y)-vec2(.74*aspect,horizon+.16));
 sky+=vec3(1.,.95,.86)*(exp(-d*300.)*1.3+exp(-d*45.)*.07);
 vec3 colour=sky;
 float far=ridge(x+s*.04,horizon+.035,.045,.8,1.3);
 colour=mix(colour,mix(low,glow,.18)*.78,smoothstep(far+.002,far-.002,y));
 colour=mix(colour,mix(low,glow,.25),exp(-abs(y-(horizon-.005))*38.)*.28);
 float middle=ridge(x+s*.09,horizon-.025,.06,1.25,5.7);
 float onMiddle=smoothstep(middle+.002,middle-.002,y);
 colour=mix(colour,vec3(.080,.140,.290),onMiddle);
 for(int i=0;i<7;i++){float fi=float(i);float lx=(.08+fi*.14+.04*sin(fi*7.3))*aspect;float ly=ridge(lx,horizon-.025,.06,1.25,5.7)-.012-.012*h(vec2(fi,2.));float dl=length((vec2(x,y)-vec2(lx-s*.09,ly))*vec2(1.,1.4));colour+=vec3(1.,.74,.42)*(exp(-dl*900.)*.9+exp(-dl*120.)*.05)*(.8+.2*sin(t*2.+fi*3.))*onMiddle;}
 colour=mix(colour,mix(low,mid,.4),exp(-abs(y-(horizon-.06))*28.)*.18);
 float near=ridge(x+s*.18,horizon-.10,.055,2.1,9.2);
 colour=mix(colour,vec3(.025,.050,.120),smoothstep(near+.002,near-.002,y));
 gl_FragColor=vec4(1.-exp(-colour*1.25),1.);
}`;

function shader(gl: WebGLRenderingContext, type: number, source: string) {
  const s = gl.createShader(type)!; gl.shaderSource(s, source); gl.compileShader(s);
  return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
}

function BlueHourCanvas() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current; if (!el) return;
    const fail = () => { el.style.display = "none"; };
    const gl = el.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return fail();
    const vs = shader(gl, gl.VERTEX_SHADER, VERTEX), fs = shader(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    if (!vs || !fs) return fail();
    const program = gl.createProgram()!; gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return fail();
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "p"); gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const resolution = gl.getUniformLocation(program, "r"), clock = gl.getUniformLocation(program, "t"), scroll = gl.getUniformLocation(program, "s");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, last = 0, time = Math.random() * 200, eased = 0;
    const draw = (now: number) => {
      const still = reduced.matches;
      if (!still) frame = requestAnimationFrame(draw);
      if (!still && (document.hidden || now - last < 33)) return;
      time += last && !still ? Math.min(100, now - last) / 1000 : 0; last = now;
      const target = Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
      eased += (target - eased) * (still ? 1 : .12);
      const width = Math.round(innerWidth * .5), height = Math.round(innerHeight * .5);
      if (el.width !== width || el.height !== height) { el.width = width; el.height = height; gl.viewport(0, 0, width, height); }
      gl.uniform2f(resolution, width, height); gl.uniform1f(clock, time); gl.uniform1f(scroll, eased);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    frame = requestAnimationFrame(draw);
    const redraw = () => { if (reduced.matches) requestAnimationFrame(draw); };
    addEventListener("resize", redraw); addEventListener("scroll", redraw, { passive: true });
    return () => { cancelAnimationFrame(frame); removeEventListener("resize", redraw); removeEventListener("scroll", redraw); gl.getExtension("WEBGL_lose_context")?.loseContext(); };
  }, []);
  return <canvas ref={canvas} className="blue-hour-canvas" aria-hidden="true" />;
}

export function BlueHourScene() {
  const [theme] = usePreference("polar-night.theme", ["light", "dark", "system", "blue"] as const, "system");
  if (theme !== "blue") return null;
  return <div className="blue-hour-scene" aria-hidden="true"><BlueHourCanvas /><div className="blue-hour-veil" /></div>;
}
