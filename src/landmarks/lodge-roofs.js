import {rng} from '../geom.js';
import {lodgeWings} from './lodge-plan.js';

const silver=0xb7bcba,lead=0x656b6e,iron=0x383f42;

// The north and south light-industrial roofs are very different in plan.
// Use a seamless gravel texture across the steps in the flat portion.
function finishes(T,mat){
  const random=rng(3721);
  const surface=g=>{
    const material=new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true});
    material.userData.uv=true;
    return material;
  };
  const g=mat.canvas(256,256);
  g.fillStyle='#b2aa9e';g.fillRect(0,0,256,256);
  for(let j=0;j<14000;j++){
    const w=j<430?8:1.7;
    g.fillStyle=['#392d231c','#f7fbe343','#665a4b3c','#716b3141'][j%4];
    g.fillRect(random()*256,random()*256,w*random()+.72,w*random()+.72);
  }
  const zinc=mat.canvas(256,256);
  for(let i=0;i<16;i++){
    const b=187+random()*15;
    zinc.fillStyle='rgb('+[b+3,b+5,b+4]+')';zinc.fillRect(i*16,0,16,256);
    zinc.fillStyle='#838987';zinc.fillRect(i*16,0,2,256);
    zinc.fillStyle='#e8e9e3';zinc.fillRect(i*16+2,0,2,256);
  }
  // A damp, mossy border on the broad west roof. Keep this separate
  // from the repeated gravel so the stains only follow the perimeter.
  const edge=mat.canvas(256,256);
  for(let j=0;j<5400;j++){
    const x=random()*256,y=random()*256;
    if(Math.min(x,y,256-x,256-y)>5+random()*32)continue;
    edge.fillStyle=['#5e522855','#3f3c3673','#66662f7a','#baa97047'][j%4];
    edge.fillRect(x-3,y-2,1+random()*9,1+random()*7);
  }
  const moss=surface(edge);
  moss.transparent=true;moss.depthWrite=false;
  return [surface(g),surface(zinc),moss];
}

export function lodgeRoofs(T,m,mat,pave){
  const {box,solid,post,rod,profile,face,local,finish,obstacle}=m;
  const [gravel,zinc,moss]=finishes(T,mat);
  for(const [i,tint] of [[6,0xe2ded6],[7,0xb0ae97],[9,0xe3dcb4],[10,0xb2b5c1]]){
    const {h,ring}=lodgeWings[i];
    pave(ring,h+.019,gravel,tint,5.71);
    for(let j=0;j<ring.length;j++){
      const [x,z]=ring[j],[u,t]=ring[(j+1)%ring.length];
      rod(x,h+.102,z,u,h+.102,t,.098,lead);
      rod(x,h+.19,z,u,h+.19,t,.045,silver);
    }
  }
  solid(new T.PlaneGeometry().rotateX(-Math.PI/2),-52.12,6.157,150.52,18.86,1,13.91,0xffffff,moss);
  // One hip facing Architecture, the other end abuts the taller lab.
  const {ring:[[a,n],[b,N],[,s],[d]],h}=lodgeWings[5],ridge=h+1.83;
  const A=[a,h+.045,n],B=[b,h+.045,N],C=[b,h+.045,s],D=[d,h+.045,s];
  const E=[a+4.64,ridge,(n+s)/2],F=[b,ridge,(N+s)/2];
  function pitch(points,end=false){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
    g.setAttribute('uv',new T.Float32BufferAttribute(points.flatMap(([x,y,z])=>[(end?z:x)/4.8,y/2]),2));
    g.setIndex(end?[0,1,2]:[0,1,2,0,2,3]);
    g.computeVertexNormals();
    solid(g,0,0,0,1,1,1,0xffffff,zinc);
  }
  pitch([B,A,E,F]);pitch([D,C,F,E]);pitch([A,D,E],true);
  for(const p of [A,D,F])rod(...p,...E,.104,0xdfdfda);
  for(const [p,q] of [[A,B],[C,D],[D,A]])rod(...p,...q,.113,lead);

  // A raised, gabled bank of glazing above the plant room.
  const x=-30.26,z=154.12,w=2.72,length=7.46;
  box(x,3.076,z+length/2,w*2+.21,.53,length+.27,lead);
  profile([[x-w,3.34],[x,4.28],[x+w,3.34]],z,length,0x405369);
  for(const side of [-1,1]){
    for(let j=0;j<=10;j++){
      const t=z+length*j/10;
      rod(x,4.3,t,x+side*w,3.37,t,j===0||j===10?.063:.033,silver);
    }
    box(x+side*w,3.36,z+length/2,.12,.096,length+.14,silver);
  }
  box(x,4.325,z+length/2,.168,.107,length+.14,0xe2e3de);

  function cooler(x,y,z,court=false){
    box(x,y+.12,z,2.64,.24,2.93,iron);
    box(x,y+.86,z,2.38,1.39,2.62,0x989fa1);
    box(x,y+1.58,z,2.47,.103,2.72,silver);
    for(const i of [-1,1]){
      local(x,z,i*Math.PI/2,()=>face(0,y+.87,1.204,2.43,1.18,mat.art.louvres));
      for(const j of [-1,1]){
        const u=x+i*.57,t=z+j*.62;
        post(u,y+1.66,t,.476,.078,lead);
        post(u,y+1.705,t,.397,.036,0x29323a);
        post(u,y+1.738,t,.102,.047,silver);
        for(let k=-2;k<=2;k++)box(u+k*.124,y+1.74,t,.017,.024,.78-k*k*.04,lead);
      }
    }
    if(court)obstacle(x,z,2.64,2.93,y+1.71);
  }
  cooler(-40.59,6.16,146.57);
  cooler(-36.24,.048,162.51,true);
  const duct=(x,z,X,Z,y)=>{
    const d=Math.abs(Z-z),w=Math.abs(X-x),n=Math.ceil((d+w)/1.54);
    box((x+X)/2,y,(z+Z)/2,w+.63,.55,d+.63,silver);
    for(let i=0;i<=n;i++){
      box(x+(X-x)*i/n,y,z+(Z-z)*i/n,w?.065:.689,.61,d?.065:.689,0x909491);
    }
  };
  for(const [t,y] of [[149.13,7.09],[150.52,6.68]]){
    duct(-41.43,t,-25.83,t,y);
    duct(-41.43,t,-41.43,147.83,y);
    duct(-25.83,t,-25.83,147.69,y);
  }
  for(const u of [-40,-36,-32,-28])box(u,6.36,149.85,.23,.396,2.25,iron);
  box(-27.35,6.73,146.03,3.88,1.17,4.86,0xa8a8a2);
  for(let j=0;j<21;j++)box(-29.21+.187*j,7.32,146.03,.046,.075,4.81,silver);
  for(const [u,t,y] of [[-35.36,146.3,6.15],[-19.57,153.64,4.7],[-14.4,151.22,4.7]]){
    box(u,y+.28,t,1.46,.56,1.38,lead);
    post(u,y+.85,t,.492,.74,0x959697);
    post(u,y+1.23,t,.54,.146,iron);
    post(u,y+1.39,t,.658,.153,silver);
  }
  finish('Oliver Lodge · metal roof, glazed ridge and air handling',199);
}
