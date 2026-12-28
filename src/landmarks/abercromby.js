import {line} from './exterior.js';
import {rng} from '../geom.js';
import {squareMemorials} from './square-memorials.js';
import {gardenWalks} from './garden-walks.js';

export function gardenDetails(T,m,materials,plan){
  const {sit,local,box,post,rod,solid,obstacle,contact,finish}=m;
  const {gates,curve,centre}=plan;
  const pi=Math.PI,r=rng(1824),leaf=new T.IcosahedronGeometry(1),flower=new T.OctahedronGeometry(1),
    iron=0x242d31;
  const flags=gardenWalks(T,m,materials,plan);
  const name=materials.canvas(512,284);
  name.fillStyle='#172e56';name.fillRect(0,0,512,284);
  name.fillStyle='#f7f7ef';name.fillRect(0,0,512,85);
  name.font='bold 26px Georgia';name.fillStyle='#1a3552';name.fillText('UNIVERSITY OF LIVERPOOL',25,55);
  name.fillStyle='#fff';name.font='bold 68px Arial';
  name.fillText('Abercromby',24,171);name.fillText('Square',24,244);
  const sign=new T.MeshLambertMaterial({map:materials.texture(name),vertexColors:true});
  sign.userData.uv=true;
  const plate=new T.PlaneGeometry();
  for(const [x,z,a,half] of gates)local(x,z,a,()=>{
    box(-half-1.193,1.383,.077,1.113,.631,.062,iron);
    solid(plate,-half-1.193,1.383,.112,1.096,.606,1,0xffffff,sign);
    box(0,.045,0,.094,.024,.224,iron);
    for(const s of [-1,1]){
      box(half*s,.054,.089,.26,.092,.432,0x948778);
      box(half*s,.462,-.11,.089,.064,.308,0x47494a);
    }
  });
  // Slatted timber memorial seats on little paved recesses. Offset them
  // from the actual curve so the sand path always stays usable.
  function bin(x,z,a){
    local(x,z,a,()=>{
      box(0,.474,0,.559,.875,.523,iron);
      box(0,.971,0,.582,.137,.561,0x383b3c);
      box(0,1.056,0,.458,.058,.461,iron);
      for(const y of [.128,.69,.922])box(0,y,0,.57,.013,.536,0xbd9c5d);
      for(const s of [-1,1]){
        box(0,.804,.268*s,.41,.167,.031,0x101213);
        for(const u of [-1,1])box(u*.191,.398,.265*s,.009,.44,.008,0xb99050);
        box(0,.529,.267*s,.133,.064,.009,0xd7ce9c);
      }
      obstacle(0,0,.567,.54,1.08);
    });
  }
  function bench(index,side){
    const i=index*7,edge=line(curve[i-1],curve[(i+1)%curve.length]);
    local(...curve[i],edge.angle,()=>{
      const z=-2.03;
      for(let j=-2;j<=2;j++)for(let k=0;k<2;k++)
        box(j*.538,.032,z+.529*k, .532,.049,.52,0xb9b4ac,flags);
      local(0,z+.04,0,()=>{
        for(const u of [-.846,.846]){
          for(const s of [-1,1])box(u,.286,s*.23,.066,.484,.066,0x60443a);
          rod(u,.32,-.22,u,1.01,-.37,.041,0x63483a);
          box(u,.515,.23,.056,.346,.06,0x644238);
          box(u,.701,-.005,.084,.056,.618,0x89604a);
          box(u,.426,0,.078,.11,.55,0x5e4035);
        }
        for(let j=0;j<4;j++)box(0,.488,.129*j-.18,1.806,.055,.118,0x92634d);
        for(let j=0;j<3;j++)box(0,.663+j*.129,-.257-j*.03,1.812,.112,.069,0x976b55);
        box(0,.919,-.277,.337,.078,.017,0xb6b1a3);
        obstacle(0,0,1.831,.616,1);
        sit(0,.518,.033,1.756);contact(0,.061,-.38,1.97,.911);
      });
      if(side)bin(1.558*side,z+.038,0);
    });
  }
  for(const [i,s] of [[2,1],[4,-1],[6,1],[9,0],[11,-1],[13,1],[17,0],[20,1],[23,-1],[27,1]])bench(i,s);
  for(const a of [-.89,pi-.89])local(...centre,a,()=>bin(0,6.28,pi));
  finish('Abercromby Square · signs and benches',168);

  // Paired narrow rose borders on the west walk, low bedding either side
  // of the north/south walk. Leave the broad lawn east of the gazebo open.
  const blooms=rng(2451);
  // Rose heads have a whorl of cupped petals around a smaller centre.
  function rose(x,y,z,radius,col){
    const angle=blooms()*pi,tilt=blooms()*.56;
    for(let j=0;j<5;j++){
      const t=j*pi*.4+angle;
      solid(flower,x+radius*.49*Math.cos(t),y+radius*tilt*Math.sin(t),
        z+radius*.49*Math.sin(t),radius*.69,radius*.56,radius*.69,col);
    }
    solid(flower,x,y+radius*.4,z,radius*.47,radius*.42,radius*.47,0xf7b55e);
  }
  function border(x,z,a,len,w,tall){
    local(x,z,a,()=>{
      box(0,.031,0,len,.059,w,0x534331);
      for(const side of [-1,1])box(0,.046,side*w/2,len,.046,.033,0x5a533e);
      for(let j=0;j<len/.39;j++){
        const u=j*.39-len/2+.18,v=(r()-.5)*w*.6,h=(tall?.34:.092)+r()*(tall?.32:.069);
        solid(leaf,u,h*.63,v,.351,h,.27+r()*.17,j%2?0x5b8232:0x466b35,materials.shrub);
        const color=[0xb93c51,0xfce9d7,0xeaa0aa,0xf5d1ce,0xf0aba2][tall?Math.floor(j/9)%5:(j%4)+1];
        for(let k=0;k<4;k++){
          const px=u+r()*.37-.18,py=h*(1.22+r()*.46),pz=v+r()*.4-.2;
          if(tall&&k===0){
            rod(u,h*.54,v,px,py+.095,pz,.011,0x42552b);
            rose(px,py+.095,pz,.084,color);
          }else rose(px,py,pz,tall?.061:.053,color);
        }
      }
    });
  }
  border(-21.63,-5.17,0,27.21,1.36,true);
  border(-18.24,1.25,0,21.12,1.41,true);
  const cone=new T.CylinderGeometry(.131,.409,.85,10);
  for(const side of [-1,1])for(const [z,len] of [[-19.43,13.74],[15,14.89]]){
    const x=centre[0]+side*3.12;
    border(x,z,pi/2,len,.868,false);
    solid(cone,x,.523,z,1,1,1,0x587b41,materials.shrub);
    solid(leaf,x,.93,z,.176,.23,.181,0x547a40,materials.shrub);
  }
  // Four short crescents outside the roundel. Tapering blades are folded
  // along a raised spine to catch the sun from either side of the walk.
  const blade=new T.BufferGeometry();
  blade.setAttribute('position',new T.Float32BufferAttribute([
    0,0,0, -.044,.58,.14, 0,.6,.177, .044,.58,.14, 0,1,.385],3));
  blade.setIndex([0,1,2,0,2,3,1,4,2,2,4,3,2,1,0,3,2,0,2,4,1,3,4,2]);
  // Split the two sides before lighting the folds to avoid cancelling normals.
  const leaves=blade.toNonIndexed();
  leaves.computeVertexNormals();
  for(let quadrant=0;quadrant<4;quadrant++){
    const angle=pi/4+pi/2*quadrant;
    for(let j=0;j<16;j++)local(...centre,angle+(j-7.5)*.034,()=>{
      box(0,.029,7.782,.288,.031,.918,0x504231);
      for(let k=-1;k<=1;k++){
        const u=(r()-.5)*.15,v=7.774+k*.262+(r()-.5)*.105;
        solid(leaf,u,.13,v,.237,.146,.202,0x749146,materials.shrub);
        for(let n=0;n<3;n++)rose(u+r()*.27-.13,.243+r()*.076,v+r()*.2-.1,.064,n?0xfff5eb:0xffe6d8);
      }
      if(j===1)for(let k=0;k<28;k++){
        const t=k/28;
        local(0,7.791,k*2.4,()=>solid(leaves,0,.14,0,1.34,.33+t*.811,1.68-t*1.51,
          [0x842f31,0xa44e3a,0x5f232a,0x672631][k%4]));
      }
    });
  }
  for(const side of [-1,1])for(let j=0;j<64;j++){
    const x=r()*93-46.5,z=(33.31+r()*1.96)*side;
    if(Math.abs(x-1.29)<3.4)continue;
    solid(leaf,x,.44,z,1+r()*.76,.68+r()*.55,1.24,0x7e9e53,materials.shrub);
  }
  // Keep both east gate paths open. Group the understory in drifts
  // around the mature trees and leave the central lawn uninterrupted.
  for(const [x,z,n] of [[-46,-15,17],[-45,-7,14],[-45,4,12],[-44,9,9],[-46,23,12],[46,-18,13],
                        [48,1,12],[45,13,10],[44,29,9],[48,-7.3,7]]){
    for(let j=0;j<n;j++){
      const t=j*2.4,d=Math.sqrt(j)*.711,h=.38+r()*.55;
      const u=x+d*Math.cos(t),v=z+1.37*d*Math.sin(t);
      solid(leaf,u,h*.58,v,.86,h,.923,[0x50753d,0x749149,0x87a34d][j%3],materials.shrub);
      if(j%4===0)for(let k=0;k<6;k++)
        rose(u+.44*Math.sin(k),h*1.34,v+.43*Math.cos(k),.082,j%8?0xfff3da:0xf9cbbb);
    }
  }
  finish('Abercromby Square · rose beds and borders',177);

  squareMemorials(T,m,materials);
}
