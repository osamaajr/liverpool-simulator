import {rng} from '../geom.js';
import {oxfordArt} from './oxford-art.js';
import {crossing,directory,lawn,wood,flowerTubs} from './oxford-plan.js';

const iron=0x25292b,steel=0x8d9597,blue=0x183e8d,cream=0xe0dbcd,pi=Math.PI;
export function oxfordFurniture(T,data,m,mat,{run}){
  const {solid,box,local,post,rod,obstacle,orient,contact}=m;
  const art=oxfordArt(T,data,mat),face=new T.PlaneGeometry(),stone=0x55524e;
  const panel=(x,y,z,w,h,tile)=>solid(face,x,y,z,w,h,1,0xffffff,art.material,tile);
  const rnd=rng(534380618),leaf=new T.IcosahedronGeometry(1,0);
  function railing(a,b,base=.177){
    run(a,b,w=>{
      const count=Math.ceil(w/.135);
      box(0,.035+base/2,0,w+.038,base,.192,stone);
      for(const y of [.287,1.07])box(0,y,0,w+.025,.048,.052,iron);
      for(let i=0;i<=count;i++){
        const x=w*(i/count-.5),size=i%13?.024:.056;
        box(x,.665,0,size,1.112,size,iron);
        box(x,1.204,0,size*1.55,.056,size*1.55,iron);
      }
      obstacle(0,0,w,.183,1.23);
    });
  }
  function marker(x,z,a,w,h,tile){
    local(x,z,a,()=>{
      box(0,h/2+.046,0,w,h,.161,blue);
      box(0,.113,0,w+.052,.148,.204,iron);
      for(const r of [0,pi])local(0,0,r,()=>panel(0,.101+h/2,.088,w,h-.112,tile));
      obstacle(0,0,w+.04,.22,h+.05);
      contact(0,.047,-.14,w+.51,.67);
    });
  }
  // Two different signs. Keep the directory on the lawn side and the
  // narrower blue sports marker at the first buttress.
  marker(...directory,-.086,1.806,2.542,art.directory);
  marker(-13.92,-7.81,.026,1.113,2.531,art.sports);
  railing(wood[0],wood[1],.049);
  railing(wood[1],[-1.61,-15.69],.052);
  railing([6.02,-11.52],[10.75,-11.61],.052);
  for(const x of [-1.76,5.75]){
    post(x,1.56,-10.48,.042,3,iron);
    box(x,2.825,-10.48,.377,.413,.042,blue);
    panel(x,2.825,-10.45,.376,.41,art.noCycles);
    obstacle(x,-10.48,.107,.11,3.02);
  }
  // Both long low hedges meet the edge of the landscaped area.
  for(const [a,b] of [[lawn[0],lawn[3]],[lawn[0],lawn[1]]])run(a,b,w=>{
    box(0,.356,0,w,.645,.597,0x40522a);
    for(let j=0;j<w*4;j++){
      solid(leaf,-w*.5+j*.25,.587+rnd()*.122,0,.343,.225,.379,j%3?0x577531:0x779249);
    }
    obstacle(0,0,w,.65,.839);
  });
  // Signal service boxes, ventilation grilles, removable access covers.
  for(const [x,z,w,h,d] of [[-3.54,-7.38,.823,1.288,.455],[-5.51,-7.11,.367,.829,.364]]){
    box(x,.056+h/2,z,w,h,d,0x858f90);
    box(x,h+.057,z,w+.029,.063,d+.029,0xb3b9b4);
    box(x,.155,z,w+.027,.177,d+.026,0x64686a);
    for(let i=0;i<6;i++)box(x,.221+i*.041,z+d/2,w*.68,.019,.022,0x586469);
    box(x-.068,h-.163,z+d/2,.119,.153,.023,blue);
    obstacle(x,z,w,d,h+.089);
  }
  for(const [x,z,a] of [[-10,-6.48,.03],[2.44,-8.07,-.12],[11.32,-6.1,0],[4.96,8.12,.08],[24.42,-5.88,0],[-31.87,-6.04,0]]){
    local(x,z,a,()=>{
      box(0,.046,0,.672,.013,.534,stone);
      box(0,.052,0,.617,.012,.481,0x898480);
      for(let i=-3;i<4;i++)box(0,.059,i*.058,.529,.007,.021,0x5c5b5a);
    });
  }
  // Black CCTV mast with a tapered base at the corner of the terrace.
  const dome=new T.SphereGeometry(1,12,8);
  local(7.31,-7.42,0,()=>{
    box(0,.629,0,.534,1.199,.543,iron);
    solid(new T.CylinderGeometry(.093,.38,.268,4).rotateY(pi/4),0,1.352,0,1,1,1,iron);
    post(0,4.25,0,.084,6.05,iron);
    rod(0,7.19,0,.16,7.36,0,.052,iron);
    box(.32,7.36,0,.342,.096,.132,iron);
    post(.432,7.26,0,.126,.096,cream);
    solid(dome,.432,7.18,0,.102,.124,.102,iron);
    obstacle(0,0,.557,.559,7.46);
  });
  for(const [x,z,s] of [[-34.31,-7.34,1],[22.94,-5.43,1],[-7.68,5.51,-1],[38.65,5.62,-1]]){
    post(x,3.905,z,.068,7.76,steel);
    post(x,.578,z,.101,1.09,steel);
    rod(x,7.719,z,x,7.78,z+.641*s,.046,steel);
    box(x,7.755,z+s*.78,.301,.114,.62,iron);
    box(x,7.681,z+s*.78,.241,.048,.537,cream);
    obstacle(x,z,.212,.212,7.8);
  }
  local(5.26,-15.84,pi/2,()=>{
    post(0,2.85,0,.067,5.661,iron);
    for(const y of [2.644,4.656])rod(-1.02,y,0,.062,y,0,.023,iron);
    for(const a of [0,pi])local(-.54,0,a,()=>panel(0,3.65,.018,.932,1.979,art.banner));
    box(0,5.7,.294,.196,.107,.71,iron);
    obstacle(0,0,.149,.149,5.75);
  });
  railing([-21.03,6.947],[-1.336,6.753]);
  railing([-21.03,6.947],[-21.025,8.395]);
  railing([-1.336,6.753],[-1.34,8.253]);
  local(-4.704,8.195,pi,()=>panel(0,5.154,.112,1.407,.241,art.oxford));
  for(const [i,[x,z]] of flowerTubs.entries()){
    post(x,.192,z,.657,.307,0x1e3552);post(x,.344,z,.67,.061,blue);
    post(x,.375,z,.617,.033,0x554031);
    for(let j=0;j<44;j++){
      const a=j*2.4,r=.272+rnd()*.304;
      solid(leaf,x+Math.sin(a)*r,.424+rnd()*.111,z+Math.cos(a)*r,.12,.086,.119,
        j%4===0?0x446729:j%5===0?0xffefe6:i%2?0xcc3454:0xeb5363);
    }
    obstacle(x,z,1.174,1.174,.56);
  }
  local(3.821,9.152,0,()=>{
    post(0,.577,0,.254,1.049,0x3b454c);
    for(const y of [.197,.827,1.089])post(0,y,0,.284,.057,steel);
    for(const a of [0,pi])local(0,0,a,()=>box(0,.953,.231,.259,.149,.038,iron));
    obstacle(0,0,.53,.53,1.12);
  });
  return art;
}
