// Sizes refer to one finished block in metres. UVs are measured from the
// start of a run, or a shared site datum for a group of apron polygons.
import * as T from 'three';
import {rng} from './geom.js';

export const bonds={
  footway:{w:.9,h:.45,nx:4,ny:8,base:[216,213,207],variation:8,joint:.007,seed:448},
  york:{w:.75,h:.375,nx:8,ny:16,base:[200,188,169],variation:13,joint:.008,seed:1892},
  granite:{w:.6,h:.4,nx:10,ny:16,base:[206,198,184],variation:11,joint:.005,seed:1702},
  concrete:{w:.6,h:.45,nx:10,ny:12,base:[194,190,183],variation:9,joint:.007,seed:715},
  blocks:{w:.3,h:.15,nx:16,ny:32,base:[176,174,170],variation:19,joint:.005,seed:543},
  clay:{w:.21,h:.105,nx:16,ny:32,base:[211,187,165],variation:14,joint:.004,seed:502}
};

// In odd courses the two clipped pieces at the edges are the same flag.
// Generate both pieces from one sample so there is no false end joint.
export function courses({nx,ny,seed},draw){
  const random=rng(seed);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const u=i-.5*(j%2),shade=random()*2-1,warm=random()*2-1;
    draw(u,j,shade,warm);
    if(u<0)draw(u+nx,j,shade,warm);
  }
}

const images=new Map();
function stoneImage(bond){
  if(images.has(bond))return images.get(bond);
  const {base,variation,joint,seed,nx,ny}=bond;
  const size=1024,canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const g=canvas.getContext('2d'),rand=rng(seed+641);
  const w=size/nx,h=size/ny,dx=joint*w/bond.w,dz=joint*h/bond.h;
  g.fillStyle='rgb('+base.map(c=>Math.round(.65*c))+')';
  g.fillRect(0,0,size,size);
  courses(bond,(u,j,s,t)=>{
    const x=u*w+dx/2,y=j*h+dz/2;
    const c=base.map((b,i)=>Math.round(b+s*variation+(1-i)*t*4));
    g.fillStyle='rgb('+c+')';
    g.fillRect(x,y,w-dx,h-dz);
    // A fine arris catches the light. Keep the joint subdued at a distance.
    g.fillStyle='#fffaf24a';
    g.fillRect(x,y,w-dx,.92);g.fillRect(x,y,.73,h-dz);
    g.fillStyle='#443a3027';
    g.fillRect(x,y+h-dz-.94,w-dx,.94);
  });
  // Periodic mineral colour changes and finer aggregate. Pixel noise is
  // independent from the course layout and the rest of the landscape.
  const pixels=g.getImageData(0,0,size,size),data=pixels.data;
  const wave=Float32Array.from({length:size},(_,i)=>Math.sin(i*2*Math.PI/size));
  for(let j=0,k=0;j<size;j++)for(let i=0;i<size;i++,k+=4){
    const colour=2.1*wave[(i*4+j*9)&1023]+1.6*wave[(i*13-j*5)&1023];
    const offset=colour+(rand()+rand()-1)*19+(rand()>.989?-23:0);
    for(let a=k;a<k+3;a++)data[a]+=offset;
  }
  g.putImageData(pixels,0,0);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.anisotropy=8;
  images.set(bond,map);
  return map;
}

export function pavingTexture(kind,metres=true){
  const b=bonds[kind];
  // Separate transforms, shared source data. A change to the setts outside
  // one door must not rescale every other courtyard using that material.
  const map=stoneImage(b).clone();
  map.userData.paving=true;
  if(metres)map.repeat.set(1/(b.nx*b.w),1/(b.ny*b.h));
  return map;
}
export function pavingMaterial(kind){
  const mat=new T.MeshLambertMaterial({map:pavingTexture(kind),side:T.DoubleSide});
  mat.userData.uv=true;
  return mat;
}
