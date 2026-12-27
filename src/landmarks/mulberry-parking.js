import {aisle,westLot,eastLot,lane,angled,laneBays,parkingRows} from './mulberry-plan.js';
import {line} from './exterior.js';

const iron=0x293238,blue=0x153059,white=0xeeeae1,gold=0xe5bc4c,grey=0xaba8a1;
const pi=Math.PI;
export function carParks(T,m,mat,ground){
  const {orient,local,box,post,rod,obstacle,finish,label}=m;
  // The western entrance is already drawn in the curved street frame.
  // Extend its throat to the first row without covering the cycle path.
  for(const r of [westLot,eastLot,lane,angled])ground(r,.049,0xf5f3ed,mat.asphalt);
  const patch=(a,b,c,d,h,col,t)=>ground([[a,b],[c,b],[c,d],[a,d]].map(p=>aisle.xy(...p)),h,col,t);
  patch(-39.16,15.33,-3,16.23,.052,0xcdcac3,mat.flags);
  patch(-40.4,-10.19,-3,-8.32,.052,0xd0ccc0,mat.flags);
  patch(3,-11.32,55.44,-8.43,.052,0xdfd9c9,mat.flags);
  patch(3,-12.16,4.83,16.65,.054,0xbcb8ac,mat.flags);
  patch(54.92,-8.43,57.76,16.84,.052,0xd0cbc2,mat.flags);
  patch(-5.11,16.24,-3,57.8,.052,0xd3cfc7,mat.flags);
  patch(-12.09,32.1,-5.11,55.46,.051,0xc1bcb5,mat.flags);
  patch(-11.14,55.46,-8.78,92.46,.052,0xc1bcb5,mat.flags);
  patch(-9.14,92.46,-3,106.8,.048,0xb9b5af,mat.flags);
  patch(3,16.84,5.12,107,.048,0xc6c2b9,mat.flags);
  patch(-4.6,106.9,4.7,110.7,.052,0xe3dcd3,mat.flags);
  orient(aisle);
  function mark(x,z,u,v,w=.081,c=white){
    const f=line([x,z],[u,v]);
    local((x+u)*.5,(z+v)*.5,f.angle,()=>box(0,.066,0,f.len+.006,.006,w,c));
  }
  function hatch(x,z,w,d){
    for(const s of [-1,1]){
      mark(x,z+d*(s+1)/2,x+w,z+d*(s+1)/2,.082,gold);
      mark(x+w*(s+1)/2,z,x+w*(s+1)/2,z+d,.082,gold);
      for(let t=-d+1.14;t<w;t+=1.47){
        const a=Math.max(0,t),b=Math.min(w,t+d);
        mark(x+a,z+d/2+s*(a-t-d/2),x+b,z+d/2+s*(b-t-d/2),.072,gold);
      }
    }
  }
  // A double row on the lawn edge, and an oblique row under the
  // overhang on the sports side. The central cross-aisle stays open.
  for(const [i,[u,v,pitch,cars]] of parkingRows.entries()){
    const x=u-pitch/2,end=x+cars.length*pitch,skew=i===5?1.37:0;
    for(let j=0;j<=cars.length;j++){
      const a=x+j*pitch;
      mark(a+skew,v-2.39,a-skew,v+2.39,.064);
    }
    const k=i===0||i===2||i===3?-1:1;
    mark(x-skew*k,v+k*2.39,end-skew*k,v+k*2.39,.071);
  }
  for(const v of [-2.95,-.315,2.33,4.94])mark(49.66,v,54.54,v,.068);
  hatch(-8.52,-7.98,4.61,5.04);hatch(-8.52,2.24,4.61,9.32);
  hatch(-40.7,2.21,5.14,9.44);hatch(5.12,11.58,7.45,4.98);
  hatch(49.66,5.08,4.8,6.35);hatch(-3,-16.24,6,8.57);
  for(const z of laneBays)for(const s of [-1,1])mark(-8.18,z+.32+s*1.46,-3.21,z-1.69+s*1.46,.064);
  for(const v of [57.6,92.34])mark(-8.65,v,-3.14,v-2.27,.12,gold);
  for(const x of [-2.84,2.84]){
    for(const z of [0,.164]){
      const u=x-Math.sign(x)*z;
      if(x>0)mark(u,16.84,u,106.89,.073,gold);
      else for(const [a,b] of [[15.28,57.36],[92.06,106.8]])mark(u,a,u,b,.073,gold);
    }
    for(const [a,b] of [[-7.95,-3.24],[2.08,10.36],[15.38,50.77],[55.01,57.6],[92.62,106.75]]){
      const u=x<0?-3:3;
      box(u,.077,(a+b)/2,.152,.132,b-a,grey);
    }
  }
  for(const [x,z,w] of [[-21.55,-8.32,36.9],[-21.52,15.34,36.89],[29.77,-8.46,49.99]]){
    box(x,.08,z,w,.145,.174,grey);
  }
  // Short marked crossing opposite the gap between the hall and lodge.
  for(let i=-3;i<=3;i++)box(.81*i,.067,52.94,.403,.009,3.45,white);
  for(const s of [-1,1]){
    const v=52.94+s*1.99;
    for(let i=0;i<12;i++)mark(-2.98+i*.5,v,-2.73+i*.5,v,.1);
    box(s*3.58,.069,52.94,1.17,.022,3.46,0xc7b49c);
    for(let i=-3;i<=3;i++)for(let j=-10;j<=10;j++)
      box(s*3.58+i*.144,.083,52.94+j*.155,.052,.014,.052,0xe1cfb0);
    for(const z of [27.6,48.66,76.3,96.04]){
      const x=2.49*s;
      box(x,.072,z,.37,.012,.69,iron);
      for(let i=-3;i<=3;i++)box(x,.08,z+i*.091,.36,.01,.028,grey);
    }
  }
  finish('Mount Pleasant · parking courts and crossing',210);

  function bollard(x,z){
    post(x,.53,z,.062,1.021,iron);
    post(x,.89,z,.069,.113,white);
    post(x,.113,z,.097,.18,iron);
    obstacle(x,z,.145,.145,1.045);
  }
  for(let x=-36.4;x<=-4;x+=1.81)bollard(x,-8.62);
  for(const x of [-3.55,3.52])for(const [a,b] of [[-7.95,-2.99],[2.55,10.45],[11.89,15.03]]){
    for(const z of [a,(a+b)/2,b])bollard(x,z);
    for(const y of [.38,.79])rod(x,y,a,x,y,b,.029,iron);
    obstacle(x,(a+b)/2,.063,b-a,.87);
  }
  for(const x of [-2.63,-1.02,.61,2.23])bollard(x,106.51);
  for(const [x,z] of [[-22.1,-8.61],[-37.28,16.83],[-5.01,16.92],[17.63,-8.99],
    [38.44,-9.08],[55.5,9.46],[-4.97,39.48],[-8.47,75.86],[-5.07,94.13]]){
    post(x,3.23,z,.068,6.41,iron);post(x,.702,z,.114,1.28,iron);
    const t=z<0?1:-1;
    box(x,6.418,z+t*.337,.254,.124,.806,iron);
    box(x,6.354,z+t*.474,.223,.023,.451,0xf8f2db);
    obstacle(x,z,.23,.23,6.4);
  }
  function notice(x,z,a,title){
    local(x,z,a,()=>{
      for(const k of [-.812,.812]){
        post(k,.798,0,.038,1.54,iron);
        obstacle(k,0,.089,.089,1.61);
      }
      box(0,1.06,0,1.58,.751,.067,blue);
      label(title,0,1.188,.05,1.315,.137,white,false);
      label('University of Liverpool',0,.92,.05,1.289,.101,white,false);
      obstacle(0,0,1.63,.073,1.48);
    });
  }
  notice(-3.61,7.02,-pi/2,'Visitor parking');
  notice(3.61,7.04,pi/2,'Permit holders only');
  // Pay station visible beyond the exit barrier, with a slim steel canopy.
  local(5.61,-4.88,-pi/2,()=>{
    for(const k of [-1,1]){
      box(1.49*k,1.27,-.49,.074,2.51,.074,iron);
      box(1.49*k,1.27,.53,.074,2.51,.074,iron);
      local(k*1.49,.02,k*pi/2,()=>m.glass(0,1.603,0,.954,1.306));
      box(1.49*k,.47,0,.071,.849,1.04,blue);
    }
    box(0,2.51,0,3.38,.173,1.44,blue);
    label('Pay here',0,2.52,.731,1.36,.134,white,false);
    box(0,.97,-.135,.73,1.862,.571,blue);box(0,1.354,.163,.56,.412,.064,iron);
    box(0,1.381,.198,.442,.218,.012,0x719caa);box(0,1.014,.19,.181,.056,.029,gold);
    box(0,.55,-.46,2.98,1.01,.058,blue);
    obstacle(0,0,3,1.08,2.46);
  });
  for(const x of [-3.64,3.56])local(x,13.37,x>0?-pi/2:pi/2,()=>{
    post(0,1.38,0,.049,2.696,iron);
    const disc=new T.CircleGeometry(.412,24);
    m.solid(disc,0,2.475,.083,1,1,1,0xc33332);
    box(0,2.475,.135,.628,.125,.04,white);
  });
  finish('Loverose Way · parking rails, signs and pay station',149);
}
