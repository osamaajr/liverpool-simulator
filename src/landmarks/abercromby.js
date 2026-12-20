import {exterior,line} from './exterior.js';
import {campusArt} from './campus-art.js';
import {rng} from '../geom.js';

export function gardenDetails(T,buildings,plant,angle,curve,gates){
  const materials=campusArt(T),m=exterior(T,buildings,materials);
  const {sit,local,orient,box,post,rod,solid,profile,obstacle,contact,finish}=m;
  const pi=Math.PI,r=rng(1824),leaf=new T.IcosahedronGeometry(1),flower=new T.OctahedronGeometry(1),
    iron=0x242d31,limestone=0xb6ad98,bronze=0x44504a;
  const name=materials.canvas(768,193);
  name.fillStyle='#172e56';name.fillRect(0,0,768,193);
  name.fillStyle='#fffcf3';name.font='bold 62px Arial';name.fillText('Abercromby Square',29,123,710);
  name.fillRect(32,157,702,4);
  const sign=new T.MeshLambertMaterial({map:materials.texture(name),vertexColors:true});
  sign.userData.uv=true;
  for(const [x,z,a,half] of gates)local(x,z,a,()=>{
    box(-half-1.06,1.05,.074,1.88,.51,.075,iron);
    solid(new T.PlaneGeometry(),-half-1.06,1.05,.119,1.84,.477,1,0xffffff,sign);
  });
  orient(line(plant(0,0),plant(1,0)));
  for(let i=0;i<curve.length;i++){
    const a=curve[i],b=curve[(i+1)%curve.length],f=line(a,b);
    local(...a,f.angle,()=>{
      for(const side of [-1,1])box(f.len/2,.018,side*1.17,f.len+.12,.036,.071,0x978c73);
    });
  }
  // Large, staggered stone flags on the formal axes. Set back the first
  // course from the round paved apron so there are no seams on the bench.
  function walk(len){
    const count=Math.round(len/.74),d=len/count;
    for(let i=0;i<count;i++)for(let j=0;j<4;j++){
      const w=[.65,.865,.81,.915];
      const x=w.slice(0,j).reduce((a,b)=>a+b,0)+w[j]/2-1.62;
      box(i%2?x:-x,.018,(i+.5)*d,w[j]-.014,.037,d-.013,[0xb9b19f,0xb3ad9d,0xc5bca9,0xbab8ac][Math.floor(r()*4)]);
    }
  }
  local(1.29,-36.3,0,()=>walk(27.91));
  local(1.29,4.39,0,()=>walk(31.91));
  local(-51.4,-1.96,pi/2,()=>walk(46.23));
  for(let j=0;j<48;j++)local(1.29,-1.96,j*pi/24,()=>{
    box(0,.044,6.73,.875,.075,.144,0x968d81);
    box(0,.059,3.43,.445,.018,.087,0x878582);
  });
  function bench(x,z,a){
    local(x,z,a,()=>{
      for(const u of [-.808,.808]){
        for(const s of [-1,1])rod(u,.045,s*.27,u,.462,s*.19,.041,iron);
        rod(u,.35,-.22,u,.94,-.38,.04,iron);
        rod(u,.47,.22,u,.689,.2,.03,iron);rod(u,.69,.2,u,.69,-.31,.032,iron);
      }
      for(let j=0;j<5;j++){
        box(0,.47,.118*j-.22,2.23,.064,.108,0x9d6943);
        box(0,.565+j*.101,-.258-j*.027,2.23,.09,.064,0x92613f);
      }
      obstacle(0,0,2.26,.68,.94);
      sit(0,.502,.025,2.2);contact(0,.046,-.42,2.42,1.02);
      post(1.83,.42,0,.29,.84,iron);post(1.83,.815,0,.314,.054,0x45504b);
      post(1.83,.856,0,.22,.037,0x171c20);obstacle(1.83,0,.59,.59,.9);
    });
  }
  for(const [x,z,a] of [[-27,-30.5,0],[18,-30.1,0],[39.6,-13,-pi/2],[41,9,-pi/2],
      [-42.3,14,pi/2],[-21,30.2,pi],[24,28.1,pi]])bench(x,z,a);
  finish('Abercromby Square · stone walks, signs and benches',145);

  // Paired narrow rose borders on the west walk, low bedding either side
  // of the north/south walk. Leave the broad lawn east of the gazebo open.
  function border(x,z,a,len,w,tall){
    local(x,z,a,()=>{
      box(0,.031,0,len,.059,w,0x534331);
      for(const side of [-1,1])box(0,.046,side*w/2,len,.086,.059,0x84816a);
      for(let j=0;j<len/.39;j++){
        const u=j*.39-len/2+.18,v=(r()-.5)*w*.6,h=(tall?.32:.135)+r()*(tall?.38:.14);
        solid(leaf,u,h*.63,v,.351,h,.27+r()*.17,j%2?0x5b8232:0x466b35,materials.shrub);
        const color=[0xe64e49,0xf9eacc,0xd85078,0xe75c38,0xefa059][Math.floor(j/9)%5];
        for(let k=0;k<4;k++)solid(flower,u+r()*.37-.18,h*(1.14+r()*.44),v+r()*.4-.2,.083,.097,.089,color);
      }
      if(tall)for(const s of [-1,1]){
        const u=s*(len/2+.63);
        box(u,.185,0,1.21,.37,w+.16,limestone);
        box(u,.399,0,1.29,.112,w+.25,0xc6b99e);
        solid(leaf,u,.69,0,.495,.497,.47,0x6a863e,materials.shrub);
        obstacle(u,0,1.23,w+.16,.62);
      }
    });
  }
  for(const s of [-1,1]){
    border(-21.92,-1.96+s*3.17,0,29.6,1.33,true);
    border(1.29+s*3.37,-17.77,pi/2,15.92,.894,false);
    border(1.29+s*3.37,14.7,pi/2,17.52,.894,false);
    for(const z of [-23.8,-11.4,8.05,21.3]){
      const x=1.29+s*4.06;
      solid(leaf,x,.51,z,.469,.641,.48,0x628343,materials.shrub);
    }
  }
  for(const side of [-1,1])for(let j=0;j<64;j++){
    const x=r()*93-46.5,z=(32.3+r()*2.97)*side;
    if(Math.abs(x-1.29)<3.4)continue;
    solid(leaf,x,.44,z,1+r()*.76,.68+r()*.55,1.24,0x7e9e53,materials.shrub);
  }
  finish('Abercromby Square · rose beds and borders',115);

  // University sculpture trail, stops 12–14. Small-scale interpretations.
  local(60.3,-27.1,-pi/2,()=>{
    box(0,.119,0,2.76,.238,1.82,0x928d87);
    box(0,.412,0,2.34,.36,1.37,limestone);
    box(0,.634,0,1.54,.117,.89,iron);
    profile([[-.62,.69],[.53,.69],[.53,1.32],[.89,1.32],[.89,3.79],[-.89,3.79],[-.89,1.32],[-.62,1.32]],
      -.19,.38,0x374a47,[[.221,3.08,.324],[-.22,1.989,.306]]);
    box(0,.409,.704,.49,.139,.043,bronze);obstacle(0,0,2.76,1.82,3.79);
  });
  box(44.24,.042,-29.56,.93,.078,.93,limestone);post(44.24,.087,-29.56,.328,.023,bronze);
  for(let j=0;j<12;j++)solid(flower,44.24+.197*Math.sin(j*pi/6),.118,-29.07+.197*Math.cos(j*pi/6),.071,.049,.067,0xbe2726);
  local(-54.75,-35.23,-.83,()=>{
    box(0,.168,0,3.39,.336,1.55,0x504944);
    box(0,.373,0,3.16,.091,1.37,bronze);
    const head=new T.SphereGeometry(1,10,7);
    function figure(x,y,lean,kneel){
      const shoulder=x+lean;
      rod(x,y,0,shoulder,y+.593,0,.217,bronze);
      solid(head,shoulder,y+.781,0,.132,.176,.147,bronze);
      solid(head,shoulder,y+.889,0,.159,.074,.182,bronze);
      for(const s of [-1,1]){
        const knee=x+(kneel?s*.38:.086*s),ky=kneel?.548:.883;
        rod(x,y,s*.094,knee,ky,s*.165,.109,bronze);
        rod(knee,ky,s*.165,knee-(kneel?.41:.087),.483,s*.186,.087,bronze);
        rod(shoulder,y+.53,s*.176,shoulder-.18,y+.218,s*.269,.075,bronze);
        rod(shoulder-.18,y+.218,s*.269,x+.086,y+.059,s*.189,.067,bronze);
      }
    }
    figure(-.61,.882,-.234,true);figure(.02,.789,.248,true);figure(.801,1.301,-.139,false);
    obstacle(0,0,3.4,1.55,2.28);
  });
  finish('Abercromby Square · sculpture trail',120);
  return m.root;
}
