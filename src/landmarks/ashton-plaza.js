import {studyGarden} from './ashton-study.js';
import {line} from './exterior.js';
import {rng} from '../geom.js';

export function plaza(T,model,{art,shrub,decals}){
  const {sit,orient,local,rod,post,box,solid,obstacle,contact,face,arc}=model;
  const pi=Math.PI,steel=0xbcc3c0,ink=0x263035,yellow=0xffce32,navy=0x293359,r=rng(471);
  const head=new T.SphereGeometry(1,12,6);
  function lamp(x,z,a,banner=false){
    local(x,z,a,()=>{
      post(0,3.79,0,.084,7.58,0x414e51);
      post(0,1.02,0,.124,2.03,ink);
      rod(0,6.91,0,-1.11,7.12,0,.049,ink);
      solid(head,-1.229,7.111,0,.369,.142,.201,ink);
      solid(head,-1.229,7.036,0,.309,.106,.17,0xffebaf);
      solid(new T.CylinderGeometry(.015,.084,.724,8),0,7.922,0,1,1,1,ink);
      if(banner){
        box(0,1.048,0,.316,2.086,.311,yellow);
        for(const y of [.107,2.026])box(0,y,0,.332,.064,.326,0xd79519);
        for(const y of [.153,1.995])box(0,y,.16,.042,.042,.023,0xb2832f);
        for(const y of [3.458,6.39]){
          post(0,y,0,.116,.152,steel);
          rod(-1.139,y,0,1.139,y,0,.03,ink);
        }
        for(const s of [-1,1]){
          // A shallow bow gives the fabric a profile from the side.
          const radius=2.45,angle=.455/radius;
          arc(s*.647,-2.408,radius,angle,3.489,6.372,.016,navy,undefined,null,10);
          arc(s*.647,-2.408,radius+.005,angle,3.489,6.372,.01,0xffffff,decals,art.flag,10);
          local(s*.647,-2.408,pi,()=>{
            arc(0,0,-radius+.021,-angle,3.489,6.372,.01,0xffffff,decals,art.flag,10);
          });
        }
      }
      obstacle(0,0,.282,.282,7.61);
    });
  }
  // The three parallel display blades sit behind the bollards. Keep the
  // broad faces towards Brownlow Hill traffic and the thin edges towards
  // the crossing. Rotate the plinth, shadow and collision with each blade.
  const road=line([50.8,50.9],[112.9,45.7]);
  const bollards=[58.65,61.53,62.87,64.27,65.74];
  function sign(x,i){
    const z=41.01-(x-bollards[0])*Math.tan(road.angle);
    local(x,z,road.angle+pi*.39,()=>{
      box(0,1.585,0,.917,3.169,.143,steel);
      box(0,1.674,0,.864,2.853,.184,0x817c77);
      box(0,.15,0,.782,.28,.21,0x7f8180);
      for(const s of [-1,1]){
        box(s*.447,1.627,0,.034,3.07,.178,0xe7e4dc);
        local(0,0,s<0?pi:0,()=>face(0,1.704,.098,.873,2.925,art.totem[i]));
      }
      contact(0,.035,0,1.03,.59);
      obstacle(0,0,.931,.217,3.16);
    });
  }
  // Leave a walkable gap at the gallery tower. Keep the direction post
  // behind the middle bollard, in line with the centre display.
  model.matrix.identity();
  [60.05,bollards[2],bollards[4]].forEach(sign);
  local(bollards[2],41.94,.15,()=>{
    post(0,1.866,0,.081,3.732,steel);
    for(const [i,s] of ['University Square','Harold Cohen Library','The Quadrangle','Victoria Gallery'].entries()){
      local(0,0,[-.477,1.56,2.51,3.117][i],()=>{
        const y=3.574-.193*i;
        box(.735,y,0,1.354,.177,.046,navy);
        post(0,y,0,.105,.138,0xeeeeea);
        for(const side of [1,-1])local(.735,0,side===1?0:pi,()=>{
          face(0,y,.028,1.222,.102,art.text(side===1?s+'    →':'←    '+s));
        });
      });
    }
    obstacle(0,0,.207,.217,3.38);
  });
  for(const x of bollards){
    const z=42.83-(x-61)*.064;
    post(x,.497,z,.062,.954,ink);post(x,.912,z,.064,.053,steel);
    post(x,.991,z,.063,.033,0x66706f);obstacle(x,z,.137,.137,1.016);
  }
  lamp(64.31,35.58,road.angle,true);
  lamp(62.42,16.41,-.14);lamp(69.89,3.33,pi);lamp(59.48,-15.23,0);
  lamp(93.36,42.277,pi/2);lamp(117.55,40.159,pi/2);
  const leaf=new T.IcosahedronGeometry(1);
  function bed(x,z,len,w,h,yaw){
    local(x,z,yaw,()=>{
      box(0,.099,0,len,.192,w,0x7d7667);
      box(0,.184,0,len-.136,.083,w-.14,0x493729);
      obstacle(0,0,len,w,h+.23);
      for(let i=0;i<len*w*8;i++){
        const u=(r()-.5)*(len-.22),v=(r()-.5)*(w-.21);
        const f=(.42+.63*r())*h;
        solid(leaf,u,.177+f*.376,v,.23+r()*.2,f*.59,.224+r()*.202,
          [0xbed883,0x92bc86,0xb8cb7a,0x85b07c,0xacc2a3][i%5],shrub);
      }
    });
  }
  bed(61.889,11.966,6.99,2.261,1.114,1.509);
  bed(67.881,6.29,6.75,2.365,.942,1.54);
  studyGarden(T,model,{shrub});
  for(const [x,z,a] of [[63.51,11.15,-1.63],[66.184,5.988,1.531]]){
    local(x,z,a,()=>{
      for(const s of [-1,1]){
        box(s*.813,.334,-.219,.071,.668,.071,0x26876b);
        box(s*.813,.238,.172,.071,.476,.071,0x378966);
      }
      for(let i=0;i<5;i++)box(0,.477,.09*i-.18,2.319,.076,.08,0x94735a);
      for(let i=0;i<3;i++)box(0,.609+i*.099,-.207,2.319,.082,.062,0x785640);
      obstacle(0,0,2.346,.511,.87);
      sit(0,.515,.025,2.3);
    });
  }
  // Dotted crossing studs, charcoal blister paving and signalled poles.
  orient(road);
  const floor=new T.PlaneGeometry().rotateX(-pi/2);
  for(const side of [-1,1]){
    const x=15+side*5.36;
    for(let j=0;j<19;j++)box(x,.049,3.562-j*.393,.118,.008,.104,0xf7f4e7);
    local(x+side*.195,-4.64,side*pi/2,()=>{
      post(0,1.932,0,.077,3.864,ink);
      post(0,.235,0,.103,.469,ink);
      for(const y of [.946,1.328]){
        box(0,y,-.084,.197,.352,.163,yellow);
        box(0,y,-.179,.146,.298,.029,ink);
        box(0,y,-.2,.087,.073,.015,0xd69d32);
      }
      box(0,3.28,0,.247,.92,.293,ink);
      for(let j=0;j<3;j++){
        const y=3.564-j*.282;
        rod(0,y,.135,0,y,.183,.105,j===2?0x4ad99d:0x101719);
        box(0,y+.121,.223,.243,.034,.181,ink);
      }
      rod(0,3.718,0,.439,3.894,0,.025,ink);
      box(.422,3.937,0,.268,.153,.139,0x3d4343);
      obstacle(0,0,.21,.19,3.95);
    });
  }
  for(const side of [-1,1])for(let i=0;i<18;i++)for(let j=0;j<(i<2?4:2);j++)
    solid(floor,9.985+i*.59,.04,side*(4.59+.592*j),.591,.592,1,0xffffff,decals,art.tactile);
}
