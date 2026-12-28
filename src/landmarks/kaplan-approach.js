import {line} from './exterior.js';
import {crossingArt} from './crossing-art.js';
import {grassClump,plazaLight} from './paddington-gardens.js';
import {rng} from '../geom.js';

const metal=0x9c9fa2,rail=0x464c51,stone=0xa9a39b,soil=0x4f463c;
const green=[0x5d7639,0x6a813c,0x465e35,0x77894b,0x73883f];
export function collegeApproach(T,m,p){
  const {orient,box,rod,post,solid,obstacle,contact,local,sit,finish}=m;
  const {shrub}=crossingArt(T),rand=rng(1849);
  const bush=new T.IcosahedronGeometry(1,0),tuft=grassClump(T);
  const pebble=new T.LatheGeometry([[0,0],[.62,0],[.85,.11],[.968,.25],[1,.448],
    [.963,.67],[.854,.844],[.69,.95],[.42,.994],[0,1]].map(p=>new T.Vector2(...p)),20);
  const lobby=line(p[31],p[30]),W=lobby.len;
  orient(lobby);
  // A continuous slot drain at the line of the canopy, with inspection
  // grilles and flush threshold mats at both sets of sliding doors.
  box(W*.5,.046,4.274,W+.39,.021,.083,rail);
  for(let i=0;i<5;i++){
    const u=.62+i*(W-1.24)/4;
    box(u,.048,4.274,.297,.018,.269,0x393935);
    for(let j=0;j<5;j++)box(u-.123+.061*j,.061,4.274,.021,.009,.238,metal);
  }
  for(const k of [.17,.66]){
    const u=W*k;
    box(u,.053,1.12,4.338,.02,1.72,rail);
    for(let j=0;j<20;j++)box(u,.065,.328+j*.082,4.31,.012,.022,metal);
  }
  // Three smooth pebble seats in a group at the teaching block end.
  for(const [u,d,a,w,h,r] of [[5.12,5.84,.34,.792,.455,.516],[7.89,5.17,-.51,.921,.467,.528],
    [6.57,7.469,1.15,.671,.456,.552]]){
    local(u,d,a,()=>{
      solid(pebble,0,.035,0,w,h,r,0x454950);
      contact(0,.042,-r*.55,w*1.73,r*1.84);
      sit(0,h+.035,0,w*.94);
      obstacle(0,0,w*1.73,r*1.64,h+.055);
    });
  }
  // Blue entrance totem between the canopy supports, and the inset
  // garden beside the brick stair drum in the architect's forecourt view.
  local(15.97,5.07,0,()=>{
    box(0,.951,0,.416,1.836,.23,0x15275a);
    box(0,.124,0,.435,.18,.25,rail);
    for(const angle of [0,Math.PI])local(0,0,angle,()=>{
      m.label('KAPLAN',0,1.64,.126,.35,.087,0xffffff,false);
      box(0,1.522,.118,.357,.014,.006,0xa8c7e1);
      m.label('Reception',0,1.398,.126,.32,.06,0xffffff,false);
    });
    obstacle(0,0,.415,.236,1.875);
  });
  box(1.28,.039,6.48,3.19,.044,1.43,soil);
  for(let i=0;i<18;i++){
    const x=.06+(i%6)*.49,z=6.05+Math.floor(i/6)*.419;
    solid(bush,x,.155+rand()*.082,z,.238+rand()*.11,.148+rand()*.106,.268,green[i%5],shrub);
    solid(tuft,x,.078,z,.26,.29+rand()*.35,.28,i%3?0x95a955:0xb8a262);
  }
  plazaLight(m,.29,7.65);
  // Short hoops and a bicycle at the west return of the sheltered pavement.
  local(26.53,4.64,Math.PI*.494,()=>{
    for(let j=0;j<4;j++){
      const x=j*1.002;
      for(const k of [-1,1]){
        rod(x,.037,k*.429,x,.789,k*.429,.034,metal);
        rod(x,.789,k*.429,x,.878,k*.338,.034,metal);
        post(x,.078,k*.429,.086,.068,rail);
      }
      rod(x,.878,-.338,x,.878,.338,.034,metal);
      obstacle(x,0,.076,.91,.896);
    }
    local(.846,.123,Math.PI/2,()=>m.storeBike?.());
  });
  // Circular metal enclosure between the western tip and the raised bed.
  orient(line([0,0],[1,0]));
  local(402.42,15.59,0,()=>{
    post(0,.799,0,1.43,1.546,0x494949);
    for(let j=0;j<10;j++)post(0,.159+j*.151,0,1.467,.064,metal);
    post(0,1.601,0,1.49,.085,rail);
    post(0,1.647,0,1.449,.054,0xb7bfc0);
    for(const x of [-.476,.476])post(x,1.708,0,.128,.086,rail);
    const vent=obstacle(0,0,2.98,2.98,1.71);
    vent.rings=[Array.from({length:16},(_,i)=>
      [402.42+1.49*Math.cos(i*Math.PI/8),15.59+1.49*Math.sin(i*Math.PI/8)])];
  });
  // Four narrow upright trees in a continuous low bed within the
  // recessed teaching wing. Keep the path and stair toe unobstructed.
  const f=line(p[38],p[37]);
  orient(f);
  const start=3.54,end=f.len-.46,w=end-start;
  box(start+w/2,.149,.61,w,.207,1.35,stone);
  box(start+w/2,.255,.61,w-.19,.031,1.12,soil);
  obstacle(start+w/2,.61,w,1.33,.269);
  for(let j=0;j<3;j++)for(let x=start+.27;x<end-.17;x+=.549){
    solid(bush,x,.452+rand()*.14,.212+j*.399,.319+rand()*.128,.243+rand()*.16,.279,
      green[Math.floor(rand()*5)],shrub);
  }
  for(let i=0;i<4;i++){
    const x=4.02+i*6.227;
    post(x,2.23,.617,.099,4.19,0x695443);
    for(let k=0;k<4;k++){
      const y=2.29+k*.958,dx=.286*Math.sin(k*2.4),dz=.26*Math.cos(k*2.4);
      rod(x,y-1.27,.617,x+dx,y,.617+dz,.046,0x635744);
      solid(bush,x+dx,y+.42,.617+dz,.54+.22*rand(),1.441,.62,green[(i+k)%5],shrub);
    }
  }
  // Slab bands run along the path, under the banks of silver lamps.
  for(const v of [1.64,5.74]){
    box(f.len*.5+1.8,.036,v,f.len-3.6,.013,.38,0xa9a5a0);
    for(let j=4;j<26;j++)box(j,.045,v,.012,.007,.39,0x777370);
  }
  for(const u of [4.67,16.9]){
    post(u,2.827,1.85,.081,5.654,metal);
    post(u,5.731,1.85,.437,.13,metal);
    post(u,5.657,1.85,.359,.051,0xfff8de);
    obstacle(u,1.85,.17,.17,5.83);
  }
  // Mixed shrubs around the service enclosure. The open lawn is left
  // between the two lines of trees and the tip at Brownlow Hill.
  for(const [a,b] of [[[373,80.31],[391.71,81.53]],[[393.29,83.66],[393.1,91.09]],
    [[370.94,82.73],[370.28,99.21]],[[398.81,99.11],[404.13,107.7]]]){
    const f=line(a,b);orient(f);
    for(let i=.42;i<f.len;i+=.777){
      const r=.68+rand()*.361;
      solid(bush,i,.483+.159*rand(),rand()*.267-.132,r,.38+rand()*.416,r*.713,green[Math.floor(rand()*5)],shrub);
    }
  }
  finish('Paddington Village · college forecourt and Smithdown gardens',183);
}
