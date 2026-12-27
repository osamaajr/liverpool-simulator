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
  for(const [u,d,a,w,h,r] of [[1.39,5.6,.34,.658,.49,.438],[3.53,5.78,-.51,.764,.53,.484],
    [2.74,7.469,1.15,.617,.485,.552],[23.98,5.91,.12,.821,.496,.481]]){
    local(u,d,a,()=>{
      solid(pebble,0,.048,0,w,h,r,0x86878c);
      contact(0,.055,-r,w*1.927,r*2.073);
      sit(0,h+.047,0,w*.94);
      obstacle(0,0,w*1.73,r*1.64,h+.055);
    });
  }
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
  // Raised planters in the deeper recesses beside the college. The low
  // planting follows the frontage, leaving the neighbouring passage clear.
  const f=line(p[38],p[37]);
  orient(f);
  for(const u of [3.17,10.17,17.21,23.12]){
    const w=u>20?4.29:5.73;
    box(u,.318,1.51,w,.564,1.38,0x77716a);
    box(u,.629,1.51,w+.04,.106,1.418,stone);
    box(u,.684,1.51,w-.326,.045,1.084,soil);
    obstacle(u,1.51,w,1.41,.699);
    for(let z=-1;z<2;z++)for(let x=.29;x<w-.24;x+=.49){
      solid(bush,u-w/2+x,.766+rand()*.143,1.51+z*.316,
        .266+rand()*.22,.225+rand()*.211,.269,green[Math.floor(rand()*5)],shrub);
    }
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
