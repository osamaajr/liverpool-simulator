import {line,exterior} from './exterior.js';
import {campusArt} from './campus-art.js';
import {bicycle} from './bicycle.js';

export function chadwickEntrance(T,buildings,a,b){
  const materials=campusArt(T),model=exterior(T,buildings,materials);
  const {box,face,rod,post,local,profile,glass,contact,obstacle}=model;
  const frame=line(a,b),w=frame.len,iron=0x233439,steel=0x839196,white=0xe1ded5;
  model.orient(frame);
  // Recessed glazed link and the bank of perforated screens above it.
  box(w/2,2,.06,w,4,.11,0x24363b);
  for(let i=0;i<14;i++){
    const x=(i+.5)*w/14;
    face(x,2,.12,w/14-.04,3.92,materials.art.glass);
    glass(x,2,.13,w/14-.04,3.92,0x8bb7ad);
    box(i*w/14,2,.19,.065,4,.13,iron);
    face(x,11.4,.11,w/14-.12,3.95,materials.art.glass);
    box(i*w/14,11.46,.15,.12,4.25,.35,steel);
    box(x,10.1,.16,w/14-.14,1,.08,0x998971);
  }
  for(const y of [.21,1.18,2.73,3.65])box(w/2,y,.21,w,.068,.1,iron);
  box(5,4.18,.26,10,.51,.46,iron);
  box(5,6.98,.12,10,4.96,.21,0x37454b);
  for(let i=0;i<10;i++){
    rod(i,5,.29,i+1,8.91,.29,.048,steel);
    box(i,7,.38,.068,4.78,.19,steel);
  }
  for(let i=0;i<=100;i++)box(i/10,7,.442,.021,4.76,.032,steel);
  for(let i=0;i<=32;i++)box(5,4.62+i*.149,.465,10,.019,.029,steel);
  box(5,1.82,.28,2.96,3,.17,iron);
  face(5,1.82,.37,2.8,2.8,materials.art.lobby);
  for(const s of [-1,1]){
    glass(5+s*.69,1.8,.38,1.32,2.76,0x779eaa);
    box(5+s*.1,1.58,.46,.035,.62,.08,steel);
  }
  box(5,3.36,.72,3.26,.16,1.11,0x172e55);
  // The concrete auditorium projects over the cycle stands.
  box(13.2,1.8,.25,6.4,3.6,.21,0x785448,materials.brick);
  local(10,0,-Math.PI/2,()=>{
    for(let i=0;i<10;i++){
      const u=i*.45,h=1.97+u*.53;
      profile([[u,h],[u+.448,h+.237],[u+.448,9.51],[u,9.51]],-6.42,6.42,i%3?white:0xdad7cf);
      box(u+.22,h+.038,-3.2,.1,.16,6.4,iron);
    }
    box(2.25,9.56,-3.21,4.56,.16,6.56,iron);
  });
  contact(13.2,.036,.28,6.4,4.42);
  const cycle=bicycle(T,model);
  for(const [i,x] of [11.34,12.54,14.76].entries())local(x,1.88,1.42,()=>{
    cycle([0x9a3523,0x253a41,0x39735d][i]);
    obstacle(0,0,1.78,.46,1.06);
  });
  const foot=3.98,head=1.15,rise=.31;
  box(5,rise/2,head/2,3.32,rise,head,0x9e978d);
  local(3.34,foot,Math.PI/2,()=>profile([[0,0],[foot-head,0],[foot-head,rise],[0,.026]],0,3.32,0xa9a298));
  const height=z=>.026+(rise-.026)*Math.min(1,(foot-z)/(foot-head));
  for(const x of [3.37,6.63]){
    for(let i=0;i<=24;i++){
      const z=i*foot/24;
      post(x,height(z)+.49,z,i%6?.014:.041,.99,iron);
    }
    for(const [u,v] of [[0,head],[head,foot]])for(const y of [.13,.88,1])
      rod(x,height(u)+y,u,x,height(v)+y,v,.029,y===1?0xefb522:iron);
    obstacle(x,foot/2,.08,foot,1.34);
  }
  local(7,2.58,1.48,()=>{cycle(0xd79922);obstacle(0,0,1.78,.45,1.1)});
  for(const x of [7.6,8.88,10.31]){
    const h=x>9?1:2.14;
    post(x,h/2,3.51,.065,h,steel);
    obstacle(x,3.51,.15,.15,h);
  }
  box(8.24,1.65,3.51,1.18,.99,.13,0xb6bec3);
  box(8.24,1.42,3.59,1.16,.53,.03,0x152d79);
  for(let i=0;i<5;i++)box(8.11,1.59-i*.08,3.61,.74-i%2*.24,.018,.01,white);
  const inverse=model.matrix.clone().invert(),p=new T.Vector3();
  buildings.chadwickFloor=(x,z)=>{
    if(x<202||x>212||z<127||z>135)return 0;
    p.set(x,0,z).applyMatrix4(inverse);
    return Math.abs(p.x-5)<=1.66&&p.z>=0&&p.z<=foot?height(p.z):0;
  };
  model.finish('Chadwick Building · entrance ramp and cycle shelter');
  return model.root;
}
