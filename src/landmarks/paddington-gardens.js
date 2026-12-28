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

// The pines around the square have long, visible limbs with tufts at
// their tips. Keep the same branching pattern when seen from above.
export function plazaPines(T,m,shrub){
  const {local,solid,rod}=m,branch=new T.IcosahedronGeometry(1,0);
  const foliage=[0x5a774f,0x4a7250,0x607b4c,0x537354];
  return (x,y,z,h,spread)=>{
    const rand=rng(Math.round(x*100+z*1000));
    local(x,z,rand()*Math.PI,()=>{
      rod(0,y,0,.09,y+h*.94,.07,h*.019,0x736250);
      for(let i=0;i<15;i++){
        const t=i/15,w=spread*(.59+rand()*.42)*(1-.71*t*t);
        const rise=y+h*(.34+.6*t),tip=rise+h*(.035+.063*rand());
        local(0,0,i*2.4,()=>{
          rod(.03,rise-.17,.03,w,tip,0,.041,0x625340);
          const r=spread*(.16+.13*rand());
          for(const s of [-1,1]){
            solid(branch,w-.12,tip+r*.12,s*r*.64,r*1.46,r*.82,r,foliage[i%4],shrub);
            solid(branch,w+.08,tip+r*.71,s*r*.69,r*.73,r*.98,r*.73,foliage[(i+1)%4],shrub);
          }
        });
      }
    });
  };
}

export function squareGardens(T,m,shrub){
  const {slab,box,local,solid,obstacle,contact,sit}=m;
  const tuft=grassClump(T),bush=new T.IcosahedronGeometry(1,0),rand=rng(4932);
  const greens=[0x70843c,0x506c34,0x799549,0x668248,0x90a14e];
  // The planting at the café turns twice. One footprint keeps the soil
  // continuous round the bends and leaves both recessed seats accessible.
  const corner=[[384.68,2.04],[387.13,2.49],[388.67,6.09],[391.65,8.29],
    [398.42,8.79],[398.23,11.32],[390.62,10.79],[386.33,7.5]];
  for(const [i,outline] of [...squareBeds,corner].entries()){
    const xs=outline.map(p=>p[0]),zs=outline.map(p=>p[1]);
    const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
    const body=obstacle((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,i===2?1.58:.57);
    body.rings=[outline];
    slab(outline,.388,.361,0x827e77);
    slab(outline,.414,.028,0x594738);
    // Cut the top course into individual coping stones along each face.
    for(const [j,a] of outline.entries()){
      const f=line(a,outline[(j+1)%outline.length]),n=Math.ceil(f.len/1.38);
      local(...a,f.angle,()=>{
        for(let k=0;k<n;k++){
          const u=(k+.5)*f.len/n,w=f.len/n-.011;
          box(u,.269,.037,w,.397,.117,[0xb4afa5,0xaca99f,0xb1ada6][(k+j)%3]);
          box(u,.479,.106,w,.088,.294,[0xc5bfb0,0xbfbbae,0xc4bdaf][k%3]);
        }
        local(f.len/2,0,Math.PI,()=>contact(0,.044,0,f.len,.43));
      });
    }
    // Leave the stone nose and the recess for the long bench unplanted.
    const soil=i===1?[outline.slice(0,3).concat([outline[4]])]:[outline];
    for(let x=x0+.27;x<x1;x+=.49)for(let z=z0+.25;z<z1;z+=.48){
      const u=x+.2*rand(),v=z+.2*rand();
      if(![-.32,.32].every(d=>inside(soil,u+d,v)&&inside(soil,u,v+d)))continue;
      const size=.27+rand()*.18,h=.19+.21*rand();
      solid(bush,u,.449+h*.44,v,size,h,size*.93,greens[Math.floor(rand()*greens.length)],shrub);
      const drift=Math.sin(.97*u+.62*v);
      if(rand()<.56+.23*drift)
        local(u,v,rand()*6.28,()=>solid(tuft,0,.455,0,.32,.54+.35*rand()+.17*drift,.32,
          drift>.4?0xc2b476:drift<-.3?0x85964f:0x9bab62));
    }
    if(i===2){
      const centre=[[386.12,2.6],[387.69,6.58],[391.31,9.25],[397.77,9.75]];
      for(let j=1;j<centre.length;j++){
        const f=line(centre[j-1],centre[j]),n=Math.ceil(f.len/.49);
        local(...centre[j-1],f.angle,()=>{
          for(let k=0;k<n;k++){
            const u=f.len*(k+.5)/n,h=.93+rand()*.133;
            box(u,.493+h/2,0,f.len/n+.025,h,1.13+rand()*.09,0x718a43,shrub);
            solid(bush,u,.501+h,rand()*.4-.2,.49,.128,.59,greens[k%5],shrub);
          }
        });
      }
    }
  }
  const pine=plazaPines(T,m,shrub);
  pine(386.84,.39,4.85,3.84,1.24);
  pine(390.31,.39,8.61,3.32,1.1);
  pine(396.45,.39,9.41,3.9,1.31);
  const nose=squareBeds[1].slice(2);
  slab(nose,.548,.139,0xd2c9b5);
  const edge=line(nose[2],nose[1]);
  local(...nose[2],edge.angle,()=>sit(edge.len/2,.55,-.21,1.34));
}
