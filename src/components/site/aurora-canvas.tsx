"use client";
import { useEffect, useRef } from "react";

/*
 * The aurora sky, drawn on the GPU. Three curtains meander on layered noise: each has a crisp
 * lower hem, light that fades upward into rose-violet, and fine rays drifting along it.
 * Stars twinkle above a distant ridge. Rendered at half resolution (the light is soft anyway)
 * and about 30 fps; paused in background tabs; a single still frame with reduced motion.
 * Without WebGL the CSS gradient behind the canvas stands in.
 */
const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FRAGMENT = `precision mediump float;
uniform vec2 r;uniform float t;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
vec3 curtain(vec2 uv,float base,float amp,float speed,float seed,vec3 low,vec3 high,float strength){
 float x=uv.x;
 float meander=fbm(vec2(x*1.7+seed,t*speed*.6))*2.-1.;
 float fold=fbm(vec2(x*4.2-t*speed+seed*2.,seed));
 float d=uv.y-(base+amp*meander+.04*(fold-.5)-(x-.5)*.06);
 float hem=smoothstep(-.014,0.,d);
 float rise=exp(-max(d,0.)*mix(4.5,9.,fold));
 float under=exp(-max(-d,0.)*55.)*.3;
 float rays=fbm(vec2(x*48.+fold*7.+t*.12,uv.y*1.1+seed));
 rays=.5+.8*pow(rays,1.7);
 float pulse=.4+.8*fbm(vec2(x*2.1+t*speed*.8,seed+3.));
 vec3 colour=mix(low,high,smoothstep(.02,.32,max(d,0.)));
 return colour*(hem*rise+under)*rays*pulse*strength;
}
void main(){
 vec2 uv=gl_FragCoord.xy/r;float aspect=r.x/r.y;
 vec2 p=vec2(uv.x*aspect*.55,uv.y);
 vec3 sky=mix(vec3(.010,.040,.058),vec3(.020,.085,.105),smoothstep(1.,.15,uv.y));
 sky+=vec3(.0,.035,.03)*smoothstep(.5,.0,uv.y);
 vec3 light=curtain(p,.66,.22,.030,1.3,vec3(.20,.92,.58),vec3(.58,.30,.68),.62)
  +curtain(p+vec2(3.1,0.),.78,.13,.022,7.9,vec3(.16,.80,.66),vec3(.46,.32,.74),.32)
  +curtain(p+vec2(8.,0.),.54,.10,.040,4.2,vec3(.28,.86,.54),vec3(.30,.44,.74),.2);
 vec2 cell=floor(gl_FragCoord.xy/1.5);float s=h(cell);
 sky+=vec3(step(.9978,s)*(.55+.45*sin(t*1.7+s*90.)))*.5*smoothstep(.2,.65,uv.y);
 float ridge=.11+.07*fbm(vec2(uv.x*aspect*1.6,1.))+.025*fbm(vec2(uv.x*aspect*7.,4.));
 float land=smoothstep(ridge+.003,ridge-.003,uv.y);
 vec3 colour=sky+light*(1.-land);
 colour+=vec3(.05,.22,.16)*exp(-abs(uv.y-ridge)*40.)*(1.-land)*.35;
 colour=mix(colour,vec3(.006,.020,.026),land);
 gl_FragColor=vec4(1.-exp(-colour*1.15),1.);
}`;

function shader(gl: WebGLRenderingContext, type: number, source: string) {
  const s = gl.createShader(type)!; gl.shaderSource(s, source); gl.compileShader(s);
  return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
}

export function AuroraCanvas({ paused }: { paused: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current, gl = el?.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!el) return;
    // Any failure leaves the CSS sky visible instead of a black canvas.
    const fail = () => { el.style.display = "none"; };
    if (!gl) return fail();
    const vs = shader(gl, gl.VERTEX_SHADER, VERTEX), fs = shader(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    if (!vs || !fs) return fail();
    const program = gl.createProgram()!; gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return fail();
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "p"); gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const resolution = gl.getUniformLocation(program, "r"), clock = gl.getUniformLocation(program, "t");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    // A random start, so each visit opens on a different stretch of sky.
    let frame = 0, last = 0, time = 40 + Math.random() * 400;
    const draw = (now: number) => {
      const still = paused || reduced.matches;
      if (!still) frame = requestAnimationFrame(draw);
      if (!still && (document.hidden || now - last < 33)) return;
      time += last && !still ? Math.min(100, now - last) / 1000 : 0; last = now;
      const width = Math.round(innerWidth * .5), height = Math.round(innerHeight * .5);
      if (el.width !== width || el.height !== height) { el.width = width; el.height = height; gl.viewport(0, 0, width, height); }
      gl.uniform2f(resolution, width, height); gl.uniform1f(clock, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    frame = requestAnimationFrame(draw);
    const resize = () => { if (paused || reduced.matches) requestAnimationFrame(draw); };
    addEventListener("resize", resize);
    return () => { cancelAnimationFrame(frame); removeEventListener("resize", resize); gl.getExtension("WEBGL_lose_context")?.loseContext(); };
  }, [paused]);
  return <canvas ref={canvas} className="aurora-canvas" aria-hidden="true" />;
}
