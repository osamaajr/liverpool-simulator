import {inside,rng} from '../geom.js';
import {line} from './exterior.js';
import {campusArt} from './campus-art.js';
import {courtPlanting} from './engineering-plan.js';
import {passageWalk,westLawn,treeCourt,gravelCourt,crossWalk,museumApron,drifts} from './dover-plan.js';

// The north garden has changed since the initial sculpture installation.
// Use the appearance after construction of the Digital Innovation Facility.
export function whelanGarden(T,m,mat,paving,turf,soil){
  const {fill,edge,mark,strip,flags,pavers}=paving;
  const {local,box,solid,obstacle,post}=m;
  const r=rng(1987),leaf=new T.IcosahedronGeometry(1,0),shrub=campusArt(T).shrub;
  const ink=0x363b3e;
  // Flush paving under the link and across to the fenced service area.
  // Keep the paths at the two ends of the stone wall open.
  fill([[-53.04,-78.24],[-40.11,-77.2],[-38.98,-63.44],[-39.62,-41.47],
    [-36.91,-40.66],[-36.13,-35.54],[-55.01,-35.73],[-58.02,-59.19],
    [-63.87,-59.68],[-64.04,-70.47],[-52.98,-69.44]],flags,.038,0xe4e3e2);
  fill([[-53.41,-79.81],[-40.02,-78.62],[-40.45,-75.31],[-53.16,-76.31]],pavers,.043);
  fill(westLawn,turf,.046);
  edge([...westLawn,westLawn[0]],.085,.054);
  // Cool grey flags continue round the outside of the museum apron.
  fill([[-38.7,-76.44],[-26.91,-75.29],[-28.07,-62.66],[-30.54,-62.89],
    [-31.34,-53.01],[-39.76,-53.71]],flags,.044,0xc5ced6);
  fill(crossWalk,flags,.064,0xb2c0d1,-.079);
  strip([-42.44,-75.57],[-42.25,-66.75],.78,flags,.06,0xb2c0d1);
  fill(passageWalk,flags,.069,0xffe6d2,.051);
  for(const path of [passageWalk.slice(0,3),passageWalk.slice(3,8),
    passageWalk.slice(8,13),passageWalk.slice(13)])edge(path,.096,.078);
  for(let j=0;j<10;j++){
    const z=-74.38+3.03*j,x=-39.96+(z+76)*.035;
    strip([x-1.84,z-.15],[x+1.83,z+.15],.225,flags,.075,0xf8ce9d);
  }
  // Fine, warm aggregate around the bronze and lighter grit under the trees.
  const c=mat.canvas(256,256),img=c.createImageData(256,256);
  for(let j=0;j<img.data.length;j+=4){
    const v=161+49*r()+44*(r()-.5);
    img.data.set([v+21,v+10,v-9,255],j);
  }
  c.putImageData(img,0,0);
  const grit=new T.MeshLambertMaterial({map:mat.texture(c),vertexColors:true});
  grit.userData={metres:2.48,uv:true};
  for(const ring of [gravelCourt,museumApron])fill(ring,grit,.057,0xffdbac);
  for(const ring of drifts){
    fill(ring,soil,.065);
    const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
    for(let z=Math.min(...zs);z<Math.max(...zs);z+=.39){
      for(let x=Math.min(...xs);x<Math.max(...xs);x+=.39){
        const X=x+.27*r(),Z=z+.27*r();
        if(!inside([ring],X,Z)||inside([passageWalk],X,Z)||r()<.22)continue;
        const h=.15+.25*r();
        solid(leaf,X,.07+h*.5,Z,.22,h*.72,.23,[0x729051,0x94ab69,0x506b33][Math.floor(3*r())],shrub);
      }
    }
  }
  for(const [x,z] of [[-36.96,-74.77],[-36.39,-71.14],[-35.97,-68.83],[-36.52,-63.34],[-43.28,-64.6],[-42.65,-58.21]]){
    solid(leaf,x,.23,z,.37,.29,.48,0xbfb497);
    obstacle(x,z,.52,.66,.49);
  }
  fill(treeCourt,grit,.053);
  edge([treeCourt[3],treeCourt[0],treeCourt[1],treeCourt[2]],.128,.066);

  // The dark stone wall doubles as seating. Split the coping at each
  // joint and leave room at the back for the planting strip.
  function seatWall(a,b){
    const e=line(a,b),n=Math.ceil(e.len/1.19),pitch=e.len/n;
    local(...a,e.angle,()=>{
      box(e.len/2,.235,0,e.len,.42,.495,0x33373a);
      for(let i=0;i<n;i++){
        const x=pitch*(i+.5);
        box(x,.247,0,pitch-.012,.348,.519,i%3?0x595c5d:0x525559);
        box(x,.462,0,pitch-.009,.077,.589,i%2?0x515359:0x474a4d);
      }
      obstacle(e.len/2,0,e.len,.56,.5);
      m.sit(e.len/2,.5,.046,e.len-.53);
      m.contact(e.len/2,.064,.264,e.len,.41);
    });
  }
  seatWall(treeCourt[3],treeCourt[2]);
  // Short return at the veterinary entrance, parallel to the windbreak.
  seatWall([-37.02,-66.53],[-34.91,-66.36]);
  function border(a,b,w,h,hedge=false){
    const e=line(a,b);
    strip(a,b,w,soil,.071);
    for(let d=.12;d<e.len;d+=hedge?.235:.306){
      const [x,z]=e.xy(d,(r()-.5)*w*.56);
      const radius=(.24+r()*.15)*Math.min(1,w),size=h*(.68+.33*r());
      solid(leaf,x,size*.49+.067,z,radius,size*.61,radius*1.13,
        hedge?(r()>.45?0x80653d:0x7b743d):[0x708943,0x849653,0xaab576,0x56754b][Math.floor(r()*4)],shrub);
    }
    if(hedge)local(...a,e.angle,()=>obstacle(e.len/2,0,e.len,w*.72,h));
  }
  border([-52.73,-69.57],[-42.98,-68.69],.92,.37);
  border([-51.99,-75.31],[-52.52,-69.57],.73,.48);
  border([-43.21,-74.69],[-43.04,-68.71],.72,.4);
  // Small spaced clumps in the light gravel, concentrated at the margins.
  for(let i=0;i<135;i++){
    const x=-52.19+9.13*r(),z=-75+6.13*r();
    if(!inside([treeCourt],x,z)||(x< -45&&x> -51&&z< -70.2&&z> -74.2))continue;
    solid(leaf,x,.136,z,.12,.08+r()*.17,.14,i%2?0x68834d:0x8eaa67,shrub);
  }
  for(const [x,z] of courtPlanting){
    const ring=Array.from({length:12},(_,i)=>[x+.72*Math.sin(i*Math.PI/6),z+.72*Math.cos(i*Math.PI/6)]);
    fill(ring,soil,.072);
    for(let j=0;j<8;j++){
      const t=j*Math.PI/4;
      solid(leaf,x+.58*Math.sin(t),.158,z+.58*Math.cos(t),.24,.125+r()*.137,.28,0x7a9357,shrub);
    }
  }
  // Rounded bed between the gravel apron and the south face of the DIF.
  const bed=[[-56.04,-66.48],[-53.04,-65.91],[-51.97,-65.29],[-51.24,-64.11],
    [-51.2,-62.08],[-51.86,-60.11],[-52.76,-59.3],[-55.5,-59.07]];
  fill(bed,soil,.068);
  for(let j=1;j<bed.length;j++)border(bed[j-1],bed[j],.59,.43);
  for(let i=0;i<44;i++){
    const x=-55.29+3.14*r(),z=-65.47+5.62*r(),h=.25+.48*r();
    solid(leaf,x,.128+h*.4,z,.52,h*.68,.54,i%2?0x718d4a:0x90a664,shrub);
  }
  for(const [x,z,s] of [[-51.31,-63.91,.46],[-51.91,-60.01,.34],[-52.23,-59.55,.29]]){
    solid(leaf,x,.145,z,s*.78,s*1.22,s,0xb4a38e);
    obstacle(x,z,s*1.1,s*1.32,s+.14);
  }
  // Slim path lights stay inside the planted margins.
  for(const [x,z] of [[-36.71,-72.24],[-36.92,-62.65],[-42.78,-63.38]]){
    post(x,1.89,z,.046,3.75,0x737574);
    post(x,3.76,z,.28,.087,0xe2e0d8);
    post(x,3.84,z,.312,.078,ink);
    obstacle(x,z,.124,.124,3.89);
  }
  // The hedge stops short of the arch, framing the open west lawn.
  border([-51.76,-41.48],[-40.9,-42.36],.76,.76,true);
  border([-37.18,-41.25],[-33.19,-41.48],.89,.78,true);
  border([-37.01,-40.76],[-37.63,-38.26],.77,.51);
  border([-41.57,-38.8],[-41.02,-41.94],.76,.58);

  // The rear photograph shows an iron enclosure around a long ribbed
  // metal housing, with a timber screen on the short return.
  const rail=line([-51.47,-42.45],[-52.34,-52.73]);
  local(-51.47,-42.45,rail.angle,()=>{
    const w=rail.len;
    box(w/2,.625,0,w-.39,1.13,1.13,0x949da0);
    box(w/2,1.199,0,w-.27,.107,1.25,0xb1b4b1);
    for(const s of [-1,1]){
      for(let j=.31;j<w-.2;j+=.18)box(j,.636,s*.582,.045,1.11,.07,0x737c7c);
      for(let j=0;j<=66;j++)box(j*w/66,.703,s*.735,j%11?.027:.061,1.36,.046,ink);
      for(const y of [.17,1.31])box(w/2,y,s*.735,w,.052,.075,ink);
    }
    obstacle(w/2,0,w,1.5,1.36);
  });
  local(-51.35,-39.41,.081,()=>{
    for(let j=0;j<22;j++)box(j*.163,.874,0,.153,1.73,.12,j%3?0x968369:0x817661,mat.timber);
    obstacle(1.71,0,3.59,.136,1.73);
  });
  // Shallow covers and the saucer-shaped garden light.
  for(const [x,z] of [[-36.11,-69.67],[-36.06,-70.34],[-49.86,-55.03]]){
    mark([x-.29,z],[x+.29,z+.05],.468,ink,.062);
    mark([x-.257,z],[x+.257,z+.045],.405,0x79766c,.067);
  }
  post(-42.29,1.96,-53.04,.059,3.91,0x616365);
  post(-42.29,3.91,-53.04,.338,.121,0xe5e3d8);
  post(-42.29,4.005,-53.04,.387,.088,ink);
  obstacle(-42.29,-53.04,.14,.14,4.06);
}
