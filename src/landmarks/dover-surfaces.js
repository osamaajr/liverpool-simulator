import {staticArt} from './static-art.js';
import {rng} from '../geom.js';
import {line} from './exterior.js';

const finishes=staticArt(({canvas,texture})=>{
  const rand=rng(1984);
  function finish(w,h,scale,col,noise,joint=0){
    const ctx=canvas(512,512);
    ctx.fillStyle=joint?'#605952':'#fff';ctx.fillRect(0,0,512,512);
    if(joint)for(let j=0;j<512/h;j++)for(let i=0;i<512/w;i++){
      const start=w*(i-.5*(j%2)),y=h*j,v=rand()*col[1]+col[0];
      for(const x of start<0?[start,start+512]:[start]){
        ctx.fillStyle='rgb('+[v+col[2],v+col[3],v]+')';
        ctx.fillRect(x,y,w-joint,h-joint);
        ctx.fillStyle='#fffbe540';ctx.fillRect(x,y,w-joint,1);
        ctx.fillStyle='#271e1639';ctx.fillRect(x,y+h-joint-1,w-joint,1);
      }
    }
    const pixels=ctx.getImageData(0,0,512,512);
    for(let k=0;k<pixels.data.length;k+=4){
      const delta=(rand()-.5)*noise;
      for(let i=0;i<3;i++)pixels.data[k+i]=(joint?pixels.data[k+i]:col[i])+delta;
    }
    ctx.putImageData(pixels,0,0);
    return {map:texture(ctx),scale};
  }
  const tar=finish(0,0,4.3,[108,107,107],38);
  tar.map.userData.footing='asphalt';
  const flags=finish(64,32,5.38,[166,26,17,10],19,1.25);
  const pavers=finish(64,32,1.85,[115,39,35,16],35,1.7);
  const setts=finish(64,32,1.58,[112,60,4,2],65,3.45);
  const stone=finish(64,32,3.71,[137,27,16,10],28,1.9);
  return {tar,flags,pavers,setts,stone};
});

// Keep the existing material batches local to their street.
const palettes=new WeakMap();
function palette(T,materials){
  if(palettes.has(materials))return palettes.get(materials);
  const result={paint:materials.paint};
  for(const [name,{map,scale}] of Object.entries(finishes(materials))){
    const material=new T.MeshLambertMaterial({map:map.clone(),vertexColors:true});
    material.userData.uv=true;
    material.userData.metres=scale;
    material.map.userData.paving=true;
    result[name]=material;
  }
  palettes.set(materials,result);
  return result;
}
export function doverSurfaces(T,model,materials,heightAt,exact=false){
  const {tar,flags,pavers,setts,stone,paint}=palette(T,materials);
  const mix=([x,z],[X,Z],t)=>[x+(X-x)*t,z+(Z-z)*t];
  function fill(ring,mat,y,tint=0xffffff,angle=-.0888){
    const pts=[],uv=[],idx=[];
    const scale=mat.userData.metres??1,c=Math.cos(angle)/scale,s=Math.sin(angle)/scale;
    function draw(poly){
      const start=pts.length/3;
      for(const [x,z] of poly){
        pts.push(x,heightAt(x,z)+(typeof y==='function'?y(x,z):y),z);uv.push(x*c-z*s,-x*s-z*c);
      }
      for(let i=2;i<poly.length;i++)idx.push(start,start+i,start+i-1);
    }
    // Downhill of the Medical School the crossfall also changes. Clip
    // to the same two triangles in each 5 m cell as the walking surface.
    function clip(poly,dist){
      const lo=[],hi=[];
      for(const [i,a] of poly.entries()){
        const b=poly[(i+1)%poly.length],p=dist(a),q=dist(b);
        if(p<=0)lo.push(a);
        if(p>=0)hi.push(a);
        if(p*q<0){
          const hit=mix(a,b,p/(p-q));
          lo.push(hit);hi.push(hit);
        }
      }
      return [lo,hi];
    }
    function row(poly,Z){
      if(poly.length<3)return;
      if(Z> (exact?-75:-160))return draw(poly);
      for(let X=5*(1+Math.floor(Math.min(...poly.map(p=>p[0]))/5));poly.length>=3;X+=5){
        const [cell,rest]=clip(poly,p=>p[0]-X);
        if(cell.length>=3){
          const [first,second]=clip(cell,p=>p[0]+p[1]-(X+Z-5));
          if(first.length>=3)draw(first);
          if(second.length>=3)draw(second);
        }
        if(!poly.some(p=>p[0]>X))break;
        poly=rest;
      }
    }
    function cut(poly,Z){
      if(poly.every(p=>p[1]<=Z))return row(poly,Z);
      const [lo,hi]=clip(poly,p=>p[1]-Z);
      row(lo,Z);
      if(hi.length>=3)cut(hi,Z+5);
    }
    const triangles=T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[]);
    for(const ids of triangles){
      const tri=ids.map(i=>ring[i]);
      cut(tri,5*(1+Math.floor(Math.min(...tri.map(p=>p[1]))/5)));
    }
    if(!idx.length)return;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();
    model.solid(g,0,0,0,1,1,1,tint,mat);
  }
  function strip(a,b,w,mat,y,col){
    const e=line(a,b),l=e.len;
    fill([[0,-1],[l,-1],[l,1],[0,1]].map(([x,d])=>e.xy(x,d*w/2)),mat,y,col,e.angle);
  }
  function mark(a,b,w,col,y=.038){strip(a,b,w,paint,y,col)}
  function edge(points,width=.196,y=.046){
    for(let j=1;j<points.length;j++){
      const e=line(points[j-1],points[j]),count=Math.ceil(e.len/.94);
      const step=e.len/count;
      mark(e.xy(-.015,0),e.xy(e.len+.015,0),width+.052,0x66605a,y-.006);
      for(let i=0;i<count;i++)mark(e.xy(i*step+.009,0),e.xy((i+1)*step-.009,0),width,
        [0xbcb4aa,0xc6c0b2,0xb3aea4,0xbcb5a8][(i+j)%4],y);
    }
  }
  return {fill,strip,mark,edge,tar,flags,pavers,setts,stone,paint};
}

// Draw in the plane of the space. Positive v points towards the wheel stop.
export function wheelchair(mark,icon,colour){
  const point=i=>icon(.447*Math.cos(i*.352)-.109,.447*Math.sin(i*.352)-.249);
  for(let k=0;k<14;k++)mark(point(k),point(k+1),.107,colour,.074);
  for(const [a,b,c,d] of [[-.15,.53,-.065,-.167],[-.11,.19,.27,.19],[-.07,-.104,.466,-.104],
    [.43,-.13,.644,-.54],[.644,-.54,.79,-.49]])mark(icon(a,b),icon(c,d),.108,colour,.074);
  mark(icon(-.15,.662),icon(-.15,.838),.202,colour,.074);
}
