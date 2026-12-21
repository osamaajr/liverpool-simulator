import {rng} from '../geom.js';
import {line} from './exterior.js';

// Dover cuts across the five-metre height bands of Ashton Street. Split
// each triangle at those bands so the slabs, road and paint never float
// apart. Throughout this block the terrain depends on z alone.
export function doverSurfaces(T,model,materials,heightAt){
  const {canvas,texture,paint}=materials,rand=rng(1984);
  function finish(w,h,scale,col,noise,joint=0){
    const ctx=canvas(512,512);
    ctx.fillStyle=joint?'#605952':'#fff';ctx.fillRect(0,0,512,512);
    if(joint)for(let j=0;j<512/h;j++)for(let i=-1;i<512/w;i++){
      const x=w*(i+.5*(j%2)),y=h*j,v=rand()*col[1]+col[0];
      ctx.fillStyle='rgb('+[v+col[2],v+col[3],v]+')';
      ctx.fillRect(x,y,w-joint,h-joint);
      ctx.fillStyle='#fffbe540';ctx.fillRect(x,y,w-joint,1);
      ctx.fillStyle='#271e1639';ctx.fillRect(x,y+h-joint-1,w-joint,1);
    }
    const pixels=ctx.getImageData(0,0,512,512);
    for(let k=0;k<pixels.data.length;k+=4){
      const delta=(rand()-.5)*noise;
      for(let i=0;i<3;i++)pixels.data[k+i]=(joint?pixels.data[k+i]:col[i])+delta;
    }
    ctx.putImageData(pixels,0,0);
    const material=new T.MeshLambertMaterial({map:texture(ctx),vertexColors:true});
    material.userData.uv=true;
    material.userData.metres=scale;
    return material;
  }
  const tar=finish(0,0,4.3,[108,107,107],38);
  const flags=finish(64,32,5.38,[166,26,17,10],19,1.25);
  const pavers=finish(64,32,1.85,[115,39,35,16],35,1.7);
  const setts=finish(64,32,1.58,[112,60,4,2],65,3.45);
  const mix=([x,z],[X,Z],t)=>[x+(X-x)*t,z+(Z-z)*t];
  function fill(ring,mat,y,tint=0xffffff,angle=-.0888){
    const pts=[],uv=[],idx=[];
    const scale=mat.userData.metres??1,c=Math.cos(angle)/scale,s=Math.sin(angle)/scale;
    function draw(poly){
      const start=pts.length/3;
      for(const [x,z] of poly){
        pts.push(x,heightAt(x,z)+y,z);uv.push(x*c-z*s,-x*s-z*c);
      }
      for(let i=2;i<poly.length;i++)idx.push(start,start+i,start+i-1);
    }
    function cut(poly,Z){
      if(poly.every(p=>p[1]<=Z))return draw(poly);
      const lo=[],hi=[];
      for(const [i,a] of poly.entries()){
        const b=poly[(i+1)%poly.length];
        if(a[1]<=Z)lo.push(a);
        if(a[1]>=Z)hi.push(a);
        if((a[1]-Z)*(b[1]-Z)<0){
          const p=mix(a,b,(Z-a[1])/(b[1]-a[1]));
          lo.push(p);hi.push(p);
        }
      }
      if(lo.length>=3)draw(lo);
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
  return {fill,strip,mark,edge,tar,flags,pavers,setts};
}
