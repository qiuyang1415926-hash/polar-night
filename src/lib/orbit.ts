export function orbitPositions(count:number){
 const points:{x:number;y:number}[]=[];
 for(let ring=0;points.length<count;ring++)for(let q=-ring;q<=ring&&points.length<count;q++)for(let r=-ring;r<=ring&&points.length<count;r++)if(Math.max(Math.abs(q),Math.abs(r),Math.abs(-q-r))===ring)points.push({x:135*(q+r/2),y:117*r});
 const xs=points.map(point=>point.x),ys=points.map(point=>point.y);const minX=Math.min(0,...xs),minY=Math.min(0,...ys),maxX=Math.max(0,...xs),maxY=Math.max(0,...ys);
 const width=Math.max(450,maxX-minX+190),height=Math.max(420,maxY-minY+190);
 return {width,height,points:points.map(point=>({x:point.x+(width-(maxX-minX))/2-minX,y:point.y+(height-(maxY-minY))/2-minY}))};
}
