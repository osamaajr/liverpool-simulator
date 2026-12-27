import {line} from './exterior.js';
import {crownPoint,hillEnd,kerb,loading,itEntry} from './crown-plan.js';

const pi=Math.PI,iron=0x34383f,zinc=0x969ca2,ivory=0xece8dc;
const world=line([0,0],[1,0]);
export const hillStop={id:'2800S42040A',station:38.44,offset:-5.85};

// A single, small transparent sheet for the road stencils, reflective
// faces, bus flag, blister paving and campus directory.
function streetSheet(T,{canvas,texture}){
  const g=canvas(1024,512);
  function tile(x,y,w,h,draw){
    g.save();g.translate(x,y);draw();g.restore();
    return [(x+.5)/1024,1-(y+h-.5)/512,(w-1)/1024,(h-1)/512];
  }
  function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
  function text(s,x,y,w,h,c='#ffffff'){
    g.save();g.fillStyle=c;g.font='bold '+h+'px Arial';g.textAlign='center';g.textBaseline='middle';
    g.translate(x,y);g.scale(w/g.measureText(s).width,1);g.fillText(s,0,0);g.restore();
  }
  function circle(x,y,r,c){
    g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill();
  }
  const road=['KEEP','CLEAR'].map((s,i)=>tile(4+i*510,3,505,166,()=>text(s,252,89,491,197)));
  const blue='#142b56',white='#faf8f2';
  const bus=tile(4,174,646,114,()=>{
    rect(0,0,646,114,white);rect(3,3,106,108,'#ffce22');
    circle(56,57,43,'#161b29');text('M',56,59,57,56);
    rect(113,3,209,108,blue);text('University',217,58,186,37);
    text('Crown Street',483,38,287,41,blue);text('Brownlow Hill',482,83,208,27,blue);
  });
  const arrow=tile(657,174,125,125,()=>{
    circle(62,62,61,white);circle(62,62,57,'#1657b1');
    g.translate(62,62);g.rotate(pi/4);
    rect(-9,-45,18,68,white);g.beginPath();g.moveTo(-29,7);g.lineTo(0,42);g.lineTo(29,7);g.fill();
  });
  const sign=tile(4,296,312,207,()=>{
    rect(0,0,312,207,white);rect(5,5,302,197,'#282a32');rect(10,10,292,187,white);
    text('City centre',152,44,188,34,'#252731');text('University',145,94,173,31,'#252731');
    text('Royal Hospital',133,158,213,30,'#252731');
    text('↑',268,71,34,76,'#252731');text('→',269,155,48,45,'#252731');
  });
  const map=tile(324,296,272,209,()=>{
    rect(0,0,272,209,blue);text('UNIVERSITY OF LIVERPOOL',135,18,231,15);
    rect(9,34,254,145,'#ebeddf');rect(85,95,61,80,'#a6bc81');
    for(let j=0;j<5;j++)for(let i=0;i<7;i++){
      if((i===2||i===3)&&j>=2)continue;
      rect(16+i*35,40+j*27,27-i%3*3,19-j%3*2,j===2?'#6c94a5':'#a1aab4');
    }
    rect(10,84,251,9,white);rect(76,36,8,141,white);circle(79,88,7,'#bd4033');
    text('Crown Street',78,193,111,15);
  });
  const tact=tile(790,174,224,324,()=>{
    rect(0,0,224,324,'#ba9164');
    for(let j=0;j<12;j++)for(let i=0;i<8;i++){
      circle(14+28*i,14+j*27,6,'#997142');circle(14+28*i,12+j*27,5,'#dfbf88');
    }
    for(let i=1;i<3;i++)rect(0,i*108,224,2,'#957649');
    rect(111,0,2,324,'#957649');
  });
  const material=new T.MeshLambertMaterial({map:texture(g),alphaTest:.47,vertexColors:true});
  return {material,road,bus,arrow,sign,map,tact};
}

// OSM crossing 9168146197 and stop 2917546786. The oblique view from
// Crown Place (Geograph 8165425) resolves the two narrow refuge noses,
// the opposing service entries and the cycle stands against IT Services.
export function crownTurn(T,m,mats,shelter){
  const {orient,local,solid,box,post,obstacle,rod,slab}=m;
  const sheet=new T.PlaneGeometry(),a=streetSheet(T,mats);
  const flat=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-pi/2);
  const decal=(uv,y,z,w,h,q=null,col=0xffffff)=>solid(sheet,0,y,z,w,h,1,col,a.material,uv,q);
  shelter(hillStop.station,hillStop.offset,pi,(y,z,w,h)=>decal(a.bus,y,z,w,h));
  // Back of the advance direction sign is visible from Crown Place.
  local(18.12,-7.91,pi/2,()=>{
    for(const x of [-.82,.82]){
      post(x,1.82,-.099,.061,3.69,zinc);post(x,.22,-.099,.093,.44,iron);
      obstacle(x,-.099,.142,.142,3.69);
    }
    box(0,2.92,0,2.61,1.74,.087,0x686e75);
    for(let j=0;j<4;j++)box(0,2.17+j*.495,-.072,2.58,.058,.072,zinc);
    decal(a.sign,2.92,.048,2.589,1.722);
  });
  orient(world);
  for(const [i,s] of [104.99,109.16].entries()){
    const f=line(crownPoint(s),crownPoint(s+.01));
    local(...crownPoint(s),f.angle+pi/2,()=>decal(a.road[i],.056,0,5.74,2.96,flat,ivory));
  }
  for(const [side,{a,b}] of [[1,loading],[-1,itEntry]]){
    for(let s=a+.37;s<b-.14;s+=1.16){
      const e=kerb(s,side,-.147),f=line(e,kerb(s+.66,side,-.147));
      local(...e,f.angle,()=>box(.326,.053,0,.65,.004,.104,ivory));
    }
  }
  const cross=line(crownPoint(hillEnd),crownPoint(hillEnd+1));
  local(...crownPoint(hillEnd),cross.angle+pi/2,()=>{
    // Tactile pads on both footways and a pass-through between noses.
    for(const side of [-1,1]){
      local(side*4.91,.55,0,()=>decal(a.tact,.057,0,1.08,1.22,flat));
    }
    const centre=.545;
    local(centre,0,0,()=>decal(a.tact,.055,0,1.109,1.758,flat));
    for(const dir of [-1,1])local(centre,dir*.891,dir>0?0:pi,()=>{
      const outline=[[-.57,0],[.57,0],[.57,.944],[.469,1.202],[.241,1.357],
        [-.241,1.357],[-.469,1.202],[-.57,.944]];
      slab(outline,.169,.137,0xb6b3a8);
      slab(outline.map(([x,z])=>[x*.801,z*.87+.054]),.176,.012,0x898780);
      box(0,.202,.79,.469,.102,.444,iron);
      box(0,.44,.79,.298,.402,.246,ivory);
      box(0,.816,.79,.339,.458,.252,0xf5c127);
      box(0,1.046,.79,.31,.031,.227,iron);
      decal(a.arrow,.843,.922,.306,.306);
      obstacle(0,.79,.349,.26,1.063);
    });
  });
  // A short white taper directs northbound vehicles past the refuge.
  for(const side of [-1,1]){
    const p=crownPoint(hillEnd-6,.22+.07*side);
    const q=cross.xy(-2.23,-.545-.637*side),f=line(p,q);
    local(...p,f.angle,()=>box(f.len/2,.054,0,f.len,.005,.086,ivory));
  }
  // Campus directory and the row of Sheffield stands on the lawn edge.
  const stands=line([251.23,10.82],[255.03,17.46]);
  local(...stands.xy(0,0),stands.angle,()=>{
    for(let i=0;i<7;i++){
      const x=i*1.092;
      for(const s of [-1,1]){
        rod(x,.021,s*.385,x,.718,s*.385,.033,iron);
        rod(x,.718,s*.385,x,.801,s*.299,.033,iron);
        post(x,.054,s*.385,.083,.077,zinc);
      }
      rod(x,.801,-.299,x,.801,.299,.033,iron);
      obstacle(x,0,.077,.814,.834);
    }
  });
  local(251.37,19.77,.556,()=>{
    for(const x of [-.878,.878])post(x,1.18,0,.055,2.357,iron);
    box(0,1.565,0,1.824,1.491,.123,0x142348);
    decal(a.map,1.565,.067,1.737,1.366);
    obstacle(0,0,1.84,.156,2.36);
  });
}
