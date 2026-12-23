// Chatham Street, in the same east/south frame as the library. The surveyed
// route bends around the sculpture. The edges of the terrace stay straight.
import {rng} from '../geom.js';

export const deck=1.5;
export const bridgeNorth=-42.92,bridgeSouth=-39.58;
const street=-10.24,garden=-4.16,walk=-.5,north=-54.36;
const start=-47.72,run=.30,upper=start+8*run,west=-8.04,east=-4.51;
const entry=-51,halfWidth=1.21,inset=street+5*run,rise=deck/13,landing=5*rise;
const crossing=(bridgeNorth+bridgeSouth)/2;
export const junction=[.62,crossing];
export const approach=[[-12.56,entry],[-6.94,entry],[-6.94,upper+1.62],
  [-5.22,upper+1.62],[-5.22,crossing],junction];

// Rectangles in plan, shared by paving, collision and the walking surface.
// The first flight is a notch in the street edge of the low platform.
const pads=[
  [street,north,inset,entry-halfWidth,landing],
  [street,entry+halfWidth,inset,start,landing],
  [inset,north,garden,start,landing],
  [street,upper,garden,bridgeSouth,deck],
  [garden,bridgeNorth,walk,bridgeSouth,deck]
];
const stairs=[];
for(let i=0;i<5;i++)stairs.push([street+i*run,entry-halfWidth,street+(i+1)*run,entry+halfWidth,(i+1)*rise]);
for(let i=0;i<8;i++)stairs.push([west,start+i*run,east,start+(i+1)*run,(i+6)*rise]);
const surfaces=[...pads,...stairs];
export function footbridgeFloor(x,z){
  if(x<street||x>walk||z<north||z>bridgeSouth)return 0;
  for(const [a,b,c,d,h] of surfaces)if(x>=a&&x<=c&&z>=b&&z<=d)return h;
  return 0;
}

// Streaked aggregate and mottled bronze. The panel joints and stair noses
// are geometry so they remain visible in silhouette at pavement level.
export function finishMaterial(T,materials,bronze=false){
  const r=rng(bronze?1964:1967),g=materials.canvas(256,256);
  g.fillStyle=bronze?'#364345':'#e3e0d9';g.fillRect(0,0,256,256);
  for(let j=0;j<300;j++){
    const x=r()*256,y=r()*256,rad=4+r()*24;
    const stain=g.createRadialGradient(x,y,0,x,y,rad);
    stain.addColorStop(0,bronze?(j%2?'#67998e99':'#20262e99'):(j%2?'#fffdf417':'#786b4f12'));
    stain.addColorStop(1,'transparent');
    g.fillStyle=stain;g.fillRect(x-rad,y-rad,rad*2,rad*2);
  }
  for(let j=0;j<13500;j++){
    const x=r()*256,y=r()*256;
    g.fillStyle=bronze?(j%2?'#55a99c24':'#1e24292a'):(j%2?'#51493938':'#ffffff88');
    const w=bronze?1+r()*3:1;
    g.fillRect(x,y,w,j%16?w:w+r()*22);
  }
  const mat=new T.MeshLambertMaterial({map:materials.texture(g),vertexColors:true});
  if(bronze)mat.userData.tileSize=[1.55,1.55];
  else mat.userData.uv=true;
  return mat;
}

function hepworth(T,m,materials,stone){
  const {box,solid,contact,obstacle}=m,bronze=finishMaterial(T,materials,true);
  // The plaque and the upper right opening face the approach from the north.
  m.local(-7.69,-41.48,Math.PI,()=>{
    box(0,deck+.088,0,2.72,.176,1.91,0x464442);
    box(0,deck+.258,0,2.94,.166,2.10,0xc2bdb5,stone);
    box(0,deck+.38,0,1.94,.08,1.28,0x686665);
    box(0,deck+.588,0,2.13,.34,1.46,0xc5c2bc,stone);
    box(0,deck+.588,.748,.465,.154,.041,0x454539);
    box(0,deck+.818,0,1.82,.122,1.02,0xffffff,bronze);
    contact(0,deck+.006,-1.055,3.16,.55);
    obstacle(0,0,2.94,2.1,deck+.77);
    obstacle(0,0,1.59,.44,deck+3.98);
    const shape=new T.Shape([[-.61,0],[.45,0],[.45,.60],[.79,.60],[.79,3.08],
      [-.79,3.08],[-.79,.60],[-.61,.60]].map(p=>new T.Vector2(...p)));
    for(const [x,y,r] of [[-.23,1.36,.272],[.21,2.415,.294]]){
      const hole=new T.Path();
      hole.absarc(x,y,r,0,2*Math.PI,true);shape.holes.push(hole);
    }
    const cast=new T.ExtrudeGeometry(shape,{depth:.32,bevelThickness:.013,bevelSize:.012,
      bevelSegments:2,curveSegments:24});
    // Subtle change of plane between the two interlocking squares.
    const pos=cast.attributes.position;
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
      pos.setZ(i,z+.044*x*(y-1.9));
    }
    cast.computeVertexNormals();
    solid(cast,0,deck+.89,-.16,1,1,1,0xffffff,bronze);
  });
}

export function footbridge(T,m,materials,stone){
  const {obstacle,local,profile,contact}=m;
  const r=rng(4235);
  const chalk=0xdcd8cd,ash=0xc6c4bb,shadow=0x575651;
  // Project the aggregate in metres on each face, including the broad
  // tops of the very shallow paving slabs. solid() copies the UVs on draw.
  const cube=new T.BoxGeometry(),{position,normal,uv}=cube.attributes;
  function box(x,y,z,w,h,d,col){
    for(let i=0;i<position.count;i++){
      const u=x+w*position.getX(i),v=y+h*position.getY(i),s=z+d*position.getZ(i);
      uv.setXY(i,normal.getX(i)?s:u,normal.getY(i)?s:v);
    }
    m.solid(cube,x,y,z,w,h,d,col,stone);
  }
  function block(x,z,X,Z,y,Y,col){
    box((x+X)/2,(y+Y)/2,(z+Z)/2,X-x,Y-y,Z-z,col);
  }
  function panels(x,z,X,Z,y,Y,nx,nz){
    const w=(X-x)/nx,d=(Z-z)/nz,colours=[0xd6d4ce,0xcccac2,0xd4d0c6,0xc9c7bf];
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      box(x+(i+.5)*w,(y+Y)/2,z+(j+.5)*d,w-.012,Y-y,d-.012,colours[Math.floor(r()*4)]);
    }
  }
  // Recessed footings, concrete fascia panels, then a continuous bed of flags.
  block(street+.12,north+.12,garden-.12,start,.005,.115,shadow);
  block(street+.19,upper,garden-.16,bridgeSouth-.17,0,deck-.24,0x948f85);
  panels(street,upper,street+.22,bridgeSouth,.115,deck-.23,1,5);
  panels(street+.22,bridgeSouth-.22,garden,bridgeSouth,.115,deck-.23,5,1);
  panels(garden-.22,upper,garden,bridgeNorth,.115,deck-.23,1,2);
  for(const [x,z,X,Z,h] of pads){
    const w=X-x,d=Z-z,low=h===landing;
    if(low)panels(x,z,X,Z,.104,h-.085,Math.round(w/1.05),Math.round(d/1.12));
    else block(x,z,X,Z,h-.31,h-.087,ash);
    block(x,z,X,Z,h-.089,h-.064,shadow);
    panels(x,z,X,Z,h-.065,h,Math.round(w/.76),Math.round(d/.66));
    obstacle((x+X)/2,(z+Z)/2,w,d,h-rise-.02);
  }
  for(const [x,z,X,Z,h] of stairs){
    const low=h<=landing;
    block(x,z,X,Z,0,h-.052,0x938f81);
    panels(x,z,X,Z,h-.053,h,low?1:4,low?3:1);
    block(x,z,low?x+.036:X,low?Z:z+.036,h-.035,h+.002,0xe5e2d6);
    if(!low)obstacle((x+X)/2,(z+Z)/2,X-x,Z-z,h-2*rise-.02);
  }
  // A sloping cheek on the garden side, a deep cantilever and open
  // shadow underneath on the street side. Neither flight has a handrail.
  local(east,start,-Math.PI/2,()=>{
    const l=upper-start;
    profile([[0,0],[l,0],[l,deck+.12],[0,landing+.12]],-.35,.35,ash);
    profile([[0,landing+.12],[l,deck+.12],[l,deck+.18],[0,landing+.18]],-.35,.35,chalk);
    obstacle(l/2,-.175,l,.35,deck+.18);
  });
  block(west-.38,start,west,upper,0,deck+.29,ash);
  block(street,start,west,upper,deck-.045,deck+.29,ash);
  block(street,start,west,upper,deck+.29,deck+.34,chalk);
  block(street+.06,start,west-.38,upper,0,.075,0x77746a);
  contact((street+west)/2,.08,start,west-street,upper-start);
  local(west-.38,start,-Math.PI/2,()=>{
    contact((upper-start)/2,.081,-.01,upper-start,west-street-.45);
  });
  obstacle((street+west)/2,(start+upper)/2,west-street,upper-start,deck+.34);
  // The span crosses the planted light well on short bearings.
  for(const x of [garden+.27,walk-.25]){
    block(x-.12,bridgeNorth+.24,x+.12,bridgeSouth-.24,0,deck-.34,ash);
    block(x-.18,bridgeNorth+.15,x+.18,bridgeSouth-.15,deck-.35,deck-.30,shadow);
  }
  // Precast parapets with recessed openings and a single dark cap rail.
  function parapet(x,z,len,angle,slot=0){
    local(x,z,angle,()=>{
      const top=deck+1.02;
      block(0,-.135,len,.135,deck-.215,deck+.35,ash);
      function wall(a,b){
        const n=Math.ceil((b-a)/1.35);
        panels(a,-.145,b,.145,deck+.35,top,n,1);
        block(a,-.15,b,.15,top,top+.025,chalk);
      }
      if(slot){
        const a=(len-slot)/2,b=len-a;
        wall(0,a);wall(b,len);
        block(a,-.065,b,.065,deck+.943,deck+1.036,0x524636);
      }else wall(0,len);
      obstacle(len/2,0,len,.3,top+.025);
    });
  }
  parapet(street+.15,start,bridgeSouth-start,-Math.PI/2,3.98);
  parapet(street+.30,bridgeSouth-.15,walk-street-.30,0);
  parapet(garden-.15,upper,bridgeNorth-upper,-Math.PI/2);
  parapet(garden-.30,bridgeNorth+.15,walk-garden+.30,0,1.26);
  hepworth(T,m,materials,stone);
}
