import {inside,rng} from '../geom.js';
import {line} from './exterior.js';
import {squareBeds} from './paddington-plan.js';

// The short, forked columns in the pedestrian square share a lantern
// with the one at the college doors, in the local frame of each frontage.
export function plazaLight(m,x,z,a=0){
  const {post,rod,local,obstacle}=m,dark=0x303638;
  local(x,z,a,()=>{
    post(0,.101,0,.134,.134,dark);
    post(0,2.08,0,.071,4.11,dark);
    for(const s of [-1,1])rod(0,4.026,0,s*.255,4.694,0,.037,dark);
    post(0,4.72,0,.311,.072,0xfff6d9);
    post(0,4.787,0,.363,.091,dark);
    post(0,4.848,0,.315,.039,0x72777a);
    obstacle(0,0,.157,.157,4.87);
  });
}

// A small fan of blades repeated in the planted pockets. Both sides
// use the existing opaque street batch, including the shaded undersides.
export function grassClump(T){
  const blades=[],g=new T.BufferGeometry();
  for(let i=0;i<13;i++){
    const s=Math.sin(i*2.4),c=Math.cos(i*2.4),r=.21+.057*i;
    const a=[r*c*.23-.103*s,0,r*s*.23+.103*c],b=[a[0]+.206*s,0,a[2]-.206*c];
    const tip=[r*c,1.24-.57*r,r*s];
    blades.push(...a,...b,...tip,...b,...a,...tip);
  }
  g.setAttribute('position',new T.Float32BufferAttribute(blades,3));
  g.computeVertexNormals();
  return g;
}

export function squareGardens(T,m,shrub){
  const {slab,box,local,solid,obstacle,contact,sit}=m;
  const tuft=grassClump(T),bush=new T.IcosahedronGeometry(1,0),rand=rng(4932);
  const greens=[0x70843c,0x506c34,0x799549,0x668248,0x90a14e];
  for(const [i,outline] of squareBeds.entries()){
    const xs=outline.map(p=>p[0]),zs=outline.map(p=>p[1]);
    const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
    const body=obstacle((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,.57);
    body.rings=[outline];
    slab(outline,.388,.361,0x746b61);
    slab(outline,.414,.028,0x594738);
    // Cut the top course into individual coping stones along each face.
    for(const [j,a] of outline.entries()){
      const f=line(a,outline[(j+1)%outline.length]),n=Math.ceil(f.len/1.45);
      local(...a,f.angle,()=>{
        for(let k=0;k<n;k++)
          box((k+.5)*f.len/n,.456,.076,f.len/n-.009,.135,.214,0xbdb5a4);
        local(f.len/2,0,Math.PI,()=>contact(0,.044,0,f.len,.43));
      });
    }
    // Leave the stone nose and the recess for the long bench unplanted.
    const soil=i?[outline.slice(0,3).concat([outline[4]])]:[outline];
    for(let x=x0+.27;x<x1;x+=.49)for(let z=z0+.25;z<z1;z+=.48){
      const u=x+.2*rand(),v=z+.2*rand();
      if(![-.32,.32].every(d=>inside(soil,u+d,v)&&inside(soil,u,v+d)))continue;
      const size=.27+rand()*.18,h=.17+.21*rand();
      solid(bush,u,.449+h*.44,v,size,h,size*.93,greens[Math.floor(rand()*greens.length)],shrub);
      if(rand()<.47)solid(tuft,u,.455,v,.31,.49+.33*rand(),.32,rand()<.4?0xc2ad69:0x96ab52);
    }
  }
  const nose=squareBeds[1].slice(2);
  slab(nose,.548,.139,0xd2c9b5);
  const edge=line(nose[2],nose[1]);
  local(...nose[2],edge.angle,()=>sit(edge.len/2,.55,-.21,1.34));
}
