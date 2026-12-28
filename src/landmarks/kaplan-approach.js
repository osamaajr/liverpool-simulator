import {line} from './exterior.js';
import {crossingArt} from './crossing-art.js';
import {rng} from '../geom.js';

const metal=0x9c9fa2,rail=0x464c51,stone=0xa9a39b,soil=0x4f463c;
const green=[0x5d7639,0x6a813c,0x465e35,0x77894b,0x73883f];
export function collegeApproach(T,m,p){
  const {orient,box,rod,post,solid,obstacle,contact,local,sit,finish}=m;
  const {shrub}=crossingArt(T),rand=rng(1849);
  const bush=new T.IcosahedronGeometry(1,0),pebble=new T.SphereGeometry(1,12,8);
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
      solid(pebble,0,.048,0,w,h,r,0x525862);
      contact(0,.055,-r,w*1.927,r*2.073);
      sit(0,h+.047,0,w*.94);
      obstacle(0,0,w*1.73,r*1.64,h+.055);
    });
  }
  // Blue entrance totem between the canopy supports, and the inset
  // garden beside the brick stair drum in the architect's forecourt view.
  box(15.97,.951,5.07,.416,1.836,.23,0x15275a);
  m.label('Kaplan',15.97,1.62,5.196,.343,.106);
  obstacle(15.97,5.07,.415,.236,1.875);
  box(1.28,.039,6.48,3.19,.044,1.43,soil);
  for(let i=0;i<18;i++){
    solid(bush,.06+(i%6)*.49,.142+rand()*.18,6.05+Math.floor(i/6)*.419,
      .238+rand()*.11,.198+rand()*.122,.268,green[i%5],shrub);
  }
  post(.29,2.38,7.65,.065,4.76,rail);
  post(.29,4.74,7.65,.343,.143,rail);
  post(.29,4.648,7.65,.301,.044,0xfff6cf);
  obstacle(.29,7.65,.139,.139,4.82);
  // Short hoops and a bicycle at the west return of the sheltered pavement.
  const wheel=new T.TorusGeometry(.325,.021,5,20);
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
    local(.846,.123,Math.PI/2,()=>{
      for(const x of [-.56,.56]){
        solid(wheel,x,.369,0,1,1,1,0x1e1f21);
        for(let j=0;j<6;j++)rod(x,.369,0,x+.324*Math.cos(j*1.047),.369+.324*Math.sin(j*1.047),0,.008,metal);
      }
      for(const [x,y,X,Y] of [[-.56,.37,-.21,.822],[-.21,.822,.32,.843],[.32,.843,.56,.37],
        [.32,.843,0,.347],[0,.347,-.21,.822],[0,.347,-.56,.37]])rod(x,y,0,X,Y,0,.022,0x974938);
      box(-.23,.899,0,.289,.076,.165,rail);
      rod(.32,.843,0,.327,1.054,0,.025,rail);rod(.327,1.054,-.219,.327,1.054,.219,.027,metal);
    });
  });
  // Circular metal enclosure between the western tip and the raised bed.
  orient(line([0,0],[1,0]));
  local(413.86,24.36,0,()=>{
    post(0,.799,0,1.43,1.546,0x736e6a);
    for(let j=0;j<10;j++)post(0,.159+j*.151,0,1.467,.036,metal);
    post(0,1.601,0,1.49,.085,rail);
    post(0,1.647,0,1.449,.054,0xb7bfc0);
    for(const x of [-.476,.476])post(x,1.708,0,.128,.086,rail);
    obstacle(0,0,2.53,2.53,1.71);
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
  for(const [a,b] of [[[373,80.31],[391.71,81.53]],[[393.08,82.46],[392.41,103.44]],
    [[370.94,82.73],[370.28,99.21]],[[398.19,104.91],[403.18,111.8]]]){
    const f=line(a,b);orient(f);
    for(let i=.42;i<f.len;i+=.777){
      const r=.68+rand()*.361;
      solid(bush,i,.483+.159*rand(),rand()*.267-.132,r,.38+rand()*.416,r*.713,green[Math.floor(rand()*5)],shrub);
    }
  }
  finish('Paddington Village · college forecourt and Smithdown gardens',183);
}
