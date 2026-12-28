// Mount Pleasant, east side of the Metropolitan Cathedral. OSM 44722583
// bends to meet the car park square on. 533372693 crosses the lawn from
// the three street steps to the side entrance and upper stair.
import {line,exterior} from './exterior.js';
import {streetPoint,entrances} from './pleasant-road.js';
import {inside,rng} from '../geom.js';
import {surface} from '../garden.js';
import {surfaces} from './surfaces.js';

const drive=line([-51.7,257],[-69.53,246.24]);
const portal=line([-84.9,248.8],[-76.3,222.8]);
const path=line([-29.09,219.18],[-56.4,211.14]);
const boundary=d=>streetPoint(d,7.4);
const steps=line(boundary(152),boundary(146)),run=.426;
export const houseLanding=steps.xy(steps.len,-3*run);
const pi=Math.PI,steel=0xa39f94,iron=0x292d2b,stone=0xa3998a;
const corner=drive.xy(7.29,4.53),rail=drive.xy(21.7,4.53),bend=drive.xy(22.42,20.48);
const edge=[152,158,164,170,176,182].map(boundary).concat([corner]);
const route=[steps.xy(0,-3*run),path.xy(16,-2.27),path.xy(38,-2.27),
  path.xy(38,3.14),[-53.17,208.66],[-41.6,212.3],houseLanding];
const lawn=[...edge,rail,bend,[-72.7,224.65],[-66.55,207.83],[-64.65,205.43],
  [-53.17,208.66],[-41.6,212.3],houseLanding,route[0]];

// Use the same stair frame for movement and visible risers. Local -z
// points uphill. The return staircase takes over beyond the grass.
export function eastLawnHeight(x,z){
  if(x< -73||x> -34||z<204||z>251)return 0;
  const [a,b]=steps.xy(0,0),c=Math.cos(steps.angle),s=Math.sin(steps.angle);
  const u=(x-a)*c-(z-b)*s,v=-(x-a)*s-(z-b)*c;
  if(u>=0&&u<=steps.len&&v>=0&&v<3*run)return .17*(1+Math.floor(v/run));
  return inside([lawn],x,z)||inside([route],x,z) ? .51 : 0;
}

export const lawnTrees=[
  [...drive.xy(19.36,6.94),0,1.38,1.81],
  [...drive.xy(20.25,13.68),0,1.18,1.83],
  [...drive.xy(17.83,15.06),0,1.32,2.11],
  [...drive.xy(19.84,20.47),0,1.6,2.12],
  [-60.41,213.58,0,.81,1.47]
];

// Rough horizontal sandstone with narrow upright coping stones. Share
// one material with the lengths in front of Cathedral House.
let masonry;
function sandstone(T){
  if(masonry)return masonry;
  const mat=surfaces(T),g=mat.canvas(1024,256),rand=rng(44722593);
  g.fillStyle='#493e31';g.fillRect(0,0,1024,256);
  for(let j=0;j<12;j++){
    const y=j*256/12;
    for(let x=-104*rand();x<1024;){
      const w=58+Math.floor(rand()*119);
      const v=85+rand()*61;
      g.fillStyle='rgb('+[v+10,v-4,v-24]+')';g.fillRect(x,y,w-2,20);
      g.fillStyle='#ffedc554';g.fillRect(x+1,y+1,w-4,2);
      for(let k=0;k<32;k++){
        g.fillStyle=rand()<.5?'#2e221448':'#ffd68933';
        g.fillRect(x+rand()*.7*w,y+rand()*19,rand()*.3*w,rand()*2);
      }
      x+=w;
    }
  }
  const pixels=g.getImageData(0,0,1024,256);
  for(let i=0;i<pixels.data.length;i+=4){
    const v=rand()*56-28;
    for(let j=0;j<3;j++)pixels.data[i+j]+=v;
  }
  g.putImageData(pixels,0,0);
  masonry=new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true});
  masonry.userData.tileSize=[4.16,1.04];
  return masonry;
}

export function boundaryWall(T,m,a,b){
  const f=line(a,b),n=Math.ceil(f.len/.104),span=f.len/n;
  const rand=rng(Math.round(f.len*913));
  m.local(...a,f.angle,()=>{
    m.box(f.len/2,.239,0,f.len+.037,.478,.418,0xe4dacc,sandstone(T));
    for(let i=0;i<n;i++){
      const h=.105+.027*rand();
      m.box((i+.5)*span,.468+h/2,0,span-.005,h,.451+.016*rand(),
        rand()>.5?0xf0ead7:0xc7bcab,sandstone(T));
    }
    m.obstacle(f.len/2,0,f.len,.434,.592);
  });
}

export function cathedralDrive(T,buildings,road,paving,data){
  const mat=surfaces(T),directory=sitePlan(T,mat,data);
  const m=exterior(T,buildings,{...mat,decals:directory});
  const {root,local,box,solid,face,post,obstacle,finish,slab}=m;
  function plane(points,y){
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    return new T.ShapeGeometry(shape).rotateX(-pi/2).translate(0,y,0);
  }
  function pave(points,y=.039,batch=paving){
    const geo=plane(points,y),{position:p,uv}=geo.attributes;
    const k=batch===road ? .22 : 1;
    for(let i=0;i<p.count;i++)uv.setXY(i,k*p.getX(i),-k*p.getZ(i));
    batch.push(geo);
  }
  function band(a,b,y,w,h,col){
    const f=line(a,b);
    local(...a,f.angle,()=>box(f.len/2,y,0,f.len+.012,h,w,col));
  }

  // The street kerb rolls round both corners. The short yellow returns
  // stop at the rear of the footway, before the paler repair in the drive.
  const {d,width}=entrances.find(e=>e.site==='cathedral');
  function curve(side,offset){
    const station=d-side*width/2;
    const [a,b]=streetPoint(station,4.18-offset);
    const [x,z]=streetPoint(d-(2.66-offset)*side,4.18-offset);
    const [u,v]=drive.xy(7.58,side*(2.66-offset));
    return Array.from({length:11},(_,i)=>{
      const t=i/10,r=1-t;
      return [r*r*a+2*r*t*x+t*t*u,r*r*b+2*r*t*z+t*t*v];
    });
  }
  const left=curve(-1,0),right=curve(1,0);
  const seam=Array.from({length:11},(_,i)=>streetPoint(d-width/2+i*width/10,3.97));
  pave([...left,...right.slice().reverse(),...seam],.049,road);
  const farLeft=portal.xy(4.43,-.13),farRight=portal.xy(11.39,-.13);
  const edges=[left.at(-1),drive.xy(15,-2.66),drive.xy(20.5,-2.78),farLeft,farRight,
    drive.xy(21.1,2.64),drive.xy(15,2.66),right.at(-1)];
  const flags=surface(false,'granite');
  // Plain aggregate for the driveway and concrete flags on the footpath.
  const noise=mat.canvas(256,256),rand=rng(44722583);
  const pixels=noise.createImageData(256,256);
  for(let i=0;i<pixels.data.length;i+=4){
    const v=144+rand()*49;
    pixels.data.set([v,v+1,v,255],i);
  }
  noise.putImageData(pixels,0,0);
  const aggregate=new T.MeshLambertMaterial({map:mat.texture(noise),vertexColors:true});
  aggregate.userData.uv=true;
  solid(plane(edges,.047),0,0,0,1,1,1,0xadada6,aggregate);
  for(const side of [-1,1]){
    const points=side<0?left:right;
    for(const offset of [0,.26,.47]){
      const chain=curve(side,offset);
      for(let i=1;i<chain.length;i++){
        if(offset)band(chain[i-1],chain[i],.056,.077,.007,0xd1b568);
        else band(chain[i-1],chain[i],.077,.156,.098,stone);
      }
    }
    const kerb=side<0?edges.slice(0,4):edges.slice(4).reverse();
    for(let i=1;i<kerb.length;i++)band(kerb[i-1],kerb[i],.068,.134,.101,stone);
    const back=side<0?[drive.xy(15,-4.24),drive.xy(7.3,-4.22)]:[rail,corner];
    pave([...points,...kerb.slice(1,side<0?2:3),...back,streetPoint(d-side*width/2,7.32)]);
    local(...drive.xy(6.06,side*3.51),drive.angle+side*.195,()=>{
      box(0,.048,0,2.31,.01,1.06,0x67696b);
      for(let i=-8;i<=8;i++)for(let j=-3;j<=3;j++)
        box(i*.132,.056,j*.143,.046,.009,.046,0x88878a);
      for(const x of [.88,1.13])box(x,.062,-side*.61,.082,.01,.216,0xd8b958);
    });
  }
  // Keep the apron to the south of the vehicle opening free of walls.
  solid(plane([drive.xy(15,-2.66),drive.xy(15,-6.72),portal.xy(.02,.08),
    farLeft,drive.xy(20.5,-2.78)],.042),0,0,0,1,1,1,0x9a9a91,aggregate);
  pave([rail,drive.xy(21.1,2.64),farRight,portal.xy(27.35,.07),[-72.7,224.65],bend],.044);
  // Steel posts separate the pedestrian door from the window apron.
  for(let i=0;i<7;i++){
    const [x,z]=portal.xy(14.46,1.61+i*1.53);
    post(x,.497,z,.065,.932,steel);
    post(x,.949,z,.066,.038,0xc2c2b7);
    obstacle(x,z,.129,.129,.966);
  }
  finish('Metropolitan Cathedral · Mount Pleasant drive',170);

  // The raised green runs up to the stone coping. The two wall returns
  // leave the full width of the street steps clear.
  slab(lawn,.503,.517,0x675d47);
  const grass=surface(true);
  grass.vertexColors=grass.userData.uv=true;
  solid(plane(lawn,.51),0,0,0,1,1,1,0xd3e0bd,grass);
  for(let i=1;i<edge.length;i++)boundaryWall(T,m,edge[i-1],edge[i]);
  boundaryWall(T,m,corner,rail);
  for(const s of [0,steps.len])boundaryWall(T,m,steps.xy(s,0),steps.xy(s,-1.34));
  const fence=line(rail,bend),n=Math.ceil(fence.len/1.7);
  local(...rail,fence.angle,()=>{
    for(let i=0;i<=n;i++)post(i*fence.len/n,.808,0,.033,1.196,iron);
    for(const y of [.578,1.282])box(fence.len/2,y,0,fence.len,.033,.039,iron);
    for(let i=0;i<n*11;i++)box((i+.5)*fence.len/(n*11),.948,0,.019,.848,.019,iron);
    obstacle(fence.len/2,0,fence.len,.09,1.39);
  });
  boundaryWall(T,m,bend,[-72.7,224.65]);
  pave([streetPoint(146,6.93),streetPoint(152,6.93),steps.xy(0,-.06),steps.xy(steps.len,-.06)]);
  local(...steps.xy(0,0),steps.angle,()=>{
    for(let j=0;j<3;j++){
      const h=(j+1)*.17,z=-(j+.5)*run;
      box(steps.len/2,(h-.04)/2,z,steps.len,h-.04,run,0x756c5e);
      box(steps.len/2,h-.019,z+.012,steps.len,.038,run+.027,0xb4aea0);
      box(steps.len/2,h-.046,z+run/2+.012,steps.len,.015,.023,0x5e5448);
    }
  });
  slab(route,.506,.51,stone);
  flags.vertexColors=flags.userData.uv=true;
  solid(plane(route,.516),0,0,0,1,1,1,0xcecfcb,flags);
  // Small inset drainage covers in the flags and service access on the grass.
  for(const d of [156.7,173.1,177.84,182.23,198.4,199.1]){
    const f=line(streetPoint(d),streetPoint(d+.1));
    local(...streetPoint(d,5.92),f.angle,()=>{
      box(0,.041,0,.22,.014,.255,0x514b44);
      for(let i=-2;i<=2;i++)box(0,.051,i*.041,.18,.007,.013,0x2d2e2a);
    });
  }
  local(...drive.xy(13.7,11.83),drive.angle,()=>{
    box(0,.515,0,.87,.02,.71,0x594331);
    box(0,.527,0,.79,.01,.63,0x745748);
  });
  // Two freestanding wayfinding pylons, both facing the street.
  for(const d of [153.46,185.36]){
    const f=line(boundary(d),boundary(d+.1));
    local(...streetPoint(d,8.31),f.angle+pi,()=>{
      box(0,1.695,0,1.255,2.37,.21,0xa6a59f);
      for(const side of [-1,1])box(side*.594,1.695,0,.122,2.39,.275,steel);
      face(0,1.695,.11,1.068,2.353,[0,0,1,1]);
      obstacle(0,0,1.255,.261,2.88);
    });
  }
  // October 2025 street works alongside the low return wall.
  for(let i=0;i<3;i++)local(...drive.xy(10.15+i*1.1,3.997),drive.angle,()=>{
    const col=i===0?0xd3423d:0xe4e1d2;
    box(0,.32,0,1.077,.483,.35,col);
    box(0,.67,0,1.077,.228,.276,col);
    for(const x of [-.321,.321])box(x,.661,-.139,.188,.089,.012,i?0xada99e:0x902b26);
    box(0,.807,0,1.087,.1,.389,col);
    for(const x of [-.398,.398])box(x,.094,0,.243,.15,.409,col);
    for(let j=-2;j<=2;j++)box(j*.181,.427,-.179,.037,.373,.029,col);
    box(0,.867,0,.68,.042,.25,0x41836c);
    box(0,.834,-.206,.68,.108,.036,0x41836c);
    obstacle(0,0,1.09,.404,.883);
  });
  finish('Metropolitan Cathedral · raised lawn, directories and street steps',172);
  return root;
}

// Draw a site-specific directory from the game footprint, including
// the ring of chapels and both approaches. No external texture needed.
function sitePlan(T,mat,data){
  const g=mat.canvas(384,832),ink='#444a4d',paper='#e5e4dc';
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function label(s,x,y,h,w,c=ink){
    g.fillStyle=c;g.textAlign='center';g.font='bold '+h+'px Arial';g.fillText(s,x,y,w);
  }
  rect(0,0,384,832,paper);
  for(let i=-7;i<=7;i++){
    const h=56-Math.abs(i)*5;
    rect(190+9*i,91-h,6,h,ink);
  }
  rect(163,9,58,4,ink);rect(190,0,4,39,ink);
  label('METROPOLITAN',192,122,26,336);label('CATHEDRAL OF CHRIST THE KING',192,144,15,352);
  rect(0,176,384,205,'#777871');
  for(const [i,s] of ['Main entrance','Cathedral House','Car park and lifts','Lutyens Crypt'].entries()){
    label(['←','→','←','→'][i],35,224+i*42,26,47,paper);
    label(s,193,224+i*42,23,265,paper);
  }
  rect(13,404,358,271,'#d6d3c7');
  g.save();g.beginPath();g.rect(13,404,358,271);g.clip();
  g.translate(192,541);g.rotate(-.32);g.translate(101,-208);
  for(const p of data.paths){
    g.beginPath();
    for(let j=0;j<p.p.length;j+=2)g.lineTo(p.p[j],p.p[j+1]);
    g.strokeStyle='white';g.lineWidth=p.w;g.stroke();
  }
  for(const b of data.buildings){
    const p=b.rings[0];g.beginPath();
    for(let j=0;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);
    g.fillStyle=b.id==='w44722328'?'#7e9368':'#9f9d98';g.fill();
  }
  for(const [r,c] of [[54,'#424b4d'],[44,'#b9b7ae'],[20,'#8f8f87']]){
    g.fillStyle=c;g.beginPath();g.arc(-119,221,r,0,2*pi);g.fill();
  }
  g.restore();
  for(const [i,s] of ['Cathedral','Crypt','Car park'].entries()){
    rect(49,702+i*32,19,19,['#7e9368','#7e9299','#ab6663'][i]);
    label(s,173,720+i*32,20,203);
  }
  const tex=mat.texture(g);tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping;
  return new T.MeshLambertMaterial({map:tex,vertexColors:true});
}
