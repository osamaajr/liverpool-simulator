import {siteVehicle} from './site-vehicles.js';
import {excavator} from './laboratory-yard.js';
import {dental,ambulance,courtCars,serviceCars,eastFence,boundary} from './dental-plan.js';
import {line} from './exterior.js';
import {bicycle} from './bicycle.js';
import {rng} from '../geom.js';

const steel=0xaeb3b3,grey=0x676e72,white=0xe6e3d8,blue=0x16468b,red=0xb02f35,iron=0x282f34,pi=Math.PI;
export function hospitalGround(T,m,mat,heightAt){
  const {matrix,post,box,rod,glass,obstacle,local,finish,label,solid}=m;
  const random=rng(322),cycle=bicycle(T,m);
  function place(f,u,v,a=0,y=.067){
    const [x,z]=f.xy(u,v);
    matrix.makeRotationY(f.angle+a).setPosition(x,heightAt(x,z)+y,z);
  }
  function block(x,z,w,d,h){
    const y=matrix.elements[13];
    obstacle(x,z,w,d,y+h,y-.23);
  }
  function segment(a,b,fn){
    const f=line(dental.xy(...a),dental.xy(...b));
    place(f,f.len/2,0);
    matrix.elements[1]=(heightAt(...f.xy(f.len,0))-heightAt(...f.xy(0,0)))/f.len;
    fn(f.len);
  }
  const colours=[0x304c76,0xdddedd,0x282934,0x778898,0x992932,0xbfc4c7,0xf4f3eb,0x1d3442,0x436289];
  for(const [f,row] of [[ambulance,courtCars],[dental,serviceCars],[dental,[[77.5,-1.942,1.529,0],[80.46,-1.864,1.527,2],
    [-28.82,-36.88,pi/2,3],[-23.36,-36.88,-pi/2,2],[-12.45,-36.88,pi/2,1],[9.37,-36.88,-pi/2,4]]]]){
    for(const [u,v,a,i] of row){
      place(f,u,v,a,.062);
      const M=matrix.elements;
      const slope=(x,z)=>heightAt(M[12]+x/2,M[14]+z/2)-heightAt(M[12]-x/2,M[14]-z/2);
      M[1]=slope(M[0],M[2]);M[9]=slope(M[8],M[10]);
      m.parkCar(colours[i],i%3);
    }
  }

  // Compact grey portable kiosk, inset lights and stainless surrounds.
  place(ambulance,5.45,-4.69);
  box(0,1.259,0,1.537,2.325,1.51,0xbabcb6);
  box(0,.112,0,1.564,.153,1.531,iron);
  for(let j=0;j<4;j++)local(0,0,j*pi/2,()=>{
    box(0,1.491,.762,1.01,1.286,.09,white);
    box(0,1.491,.819,.874,1.142,.044,iron);
    glass(0,1.491,.85,.81,1.07,0x839299);
    box(0,.843,.832,1.036,.062,.252,steel);
    for(const h of [.293,.619,2.234])box(0,h,.779,1.127,.052,.052,0x969c9a);
    for(const x of [-.706,.706])box(x,1.26,.777,.052,2.174,.058,white);
  });
  for(let i=0;i<5;i++)box(0,2.385+i*.058,0,1.696-i*.061,.067,1.685-i*.061,white);
  block(0,0,1.648,1.594,2.66);
  place(ambulance,0,-5.64);
  box(4.183,.578,0,.276,1.183,.346,red);
  box(4.183,1.184,0,.295,.081,.351,iron);
  for(const x of [-4.16,4.18]){
    box(x,.086,0,.454,.159,.479,grey);
    block(x,0,.331,.383,1.21);
  }
  for(const x of [-4.29,-4.04]){
    post(x,.568,0,.042,1.169,0xe5ad27);
    for(const h of [.364,.821])post(x,h,0,.044,.094,red);
  }
  local(4.183,0,pi,()=>m.barrierArm(.984,8.343,matrix.elements[13]-.23,box=>{
    box(4.183,0,0,8.49,.114,.091,white);
    for(let j=-5;j<=5;j++)box(4.183+j*.744,0,0,.369,.116,.096,red);
  }));
  place(ambulance,4.23,-2.383,.07);
  post(0,1.728,-.093,.047,3.422,grey);block(0,0,.116,.116,3.47);
  for(const [i,s] of ['No Parking','Ambulances','Only'].entries()){
    const h=3.095-i*.319;
    box(0,h,0,1.089,.323,.073,i?blue:red);
    label(s,0,h,.054,i===2?.517:.975,.159,white,false);
  }
  // Separate Sheffield stands, clear of the accessible pedestrian route.
  for(let i=0;i<5;i++){
    place(ambulance,5.141+i*1.057,-10.17,pi/2);
    for(const s of [-1,1]){
      post(s*.444,.436,0,.036,.81,steel);
      rod(s*.444,.842,0,s*.345,.943,0,.037,steel);
    }
    box(0,.942,0,.703,.064,.069,steel);
    block(0,0,1.166,.097,.997);
    if(i%2===0)local(0,.167,0,()=>cycle(i===2?red:iron));
  }
  for(const x of [82.56,85.33,86.74,88.15,89.56,90.97,92.38,93.79,95.2,96.61,98.02]){
    place(dental,x,1.41+.139*(x-82.56));
    post(0,.542,0,.082,1.093,steel);post(0,.957,0,.086,.059,white);block(0,0,.169,.169,1.098);
  }
  // Street side rails return towards the ticket booth, with an opening
  // between the drive and the approach to the controlled crossing.
  function fence(a,b){
    segment(a,b,w=>{
      const n=Math.ceil(w/1.963);
      for(let j=0;j<=n;j++)post(w*(j/n-.5),.52,0,.031,1.051,grey);
      for(const h of [.147,1.041])box(0,h,0,w,.049,.057,steel);
      for(let j=.122;j<w;j+=.139)box(j-w/2,.593,0,.022,.862,.026,steel);
      block(0,0,w,.069,1.073);
    });
  }
  fence([72.37,4.44],[73.45,.57]);
  fence([72.37,4.44],[74.21,5.173]);
  fence([74.21,5.173],[91.88,6.53]);
  for(const [u,v] of [[60.12,-1.89],[64.33,-17.32],[65.21,-28.07],[69.27,-43.88],[49.51,-62.14],
    [23.13,-62.14],[-5.83,-62.21],[-31.41,-61.92],[82.84,-5.08],[86.03,-26.61],[94.33,-61.99],[121.37,-58.19]]){
    place(dental,u,v,v< -50?0:-pi/2);
    post(0,3.016,0,.064,6.1,grey);
    box(0,6.083,.251,.246,.117,.676,grey);box(0,6.028,.352,.193,.019,.385,0xfff5cd);
    block(0,0,.141,.141,6.11);
  }
  finish('Edwards Building · ambulance entrance and street furniture',144);

  const leaf=new T.IcosahedronGeometry(1,0);
  // Narrow raised bed against the blank wall and second bed beside the
  // steps. Leave space around the existing large tree at the corner.
  for(const [u,v,w,d] of [[60.11,-5.15,2.19,4.54],[64.574,-23.82,1.31,9.963],[85.19,-16.43,1.364,14.22]]){
    place(dental,u,v);
    box(0,.294,0,w,.622,d,0x805048,mat.brick);
    box(0,.619,0,w+.046,.081,d+.039,grey);
    box(0,.663,0,w-.242,.063,d-.24,0x534236);
    for(let j=0;j<d/.433;j++){
      const z=(j+.5)*.422-d/2;
      if(u<61&&z>-.69)continue;
      solid(leaf,(random()-.5)*.35,.769,z,.61,.369+random()*.246,.629,
        [0x566a2e,0x666d3d,0x44572b,0x7b823c][j%4]);
    }
    block(0,0,w,d,.88);
  }
  place(dental,61.352,-6.18,pi/3);
  for(const x of [-.566,.566])post(x,.94,0,.046,1.87,blue);
  box(0,1.581,0,1.249,.87,.043,white);
  solid(new T.CircleGeometry(.317,24),0,1.577,.034,1,1,1,red);
  box(0,1.563,.054,.417,.038,.014,white);
  m.piece(0,1.582,.067,.558,.044,.02,white,-.793);
  block(0,0,1.244,.114,1.93);
  for(const [a,b] of [[[-37.3,-47.95],[-37.3,-34.12]],[[-37.31,-47.96],[-31.38,-47.96]],
    [[17.48,-47.89],[17.48,-38.34]],[[64.78,-32.84],[69.89,-33.78]]])fence(a,b);
  for(const [u,v] of [[-35.92,-45.51],[-35.92,-43.8],[14.82,-44.88],[14.82,-43.26],[14.82,-41.64]]){
    place(dental,u,v);
    box(0,.639,0,1.11,1.124,1.297,0x335557);
    box(0,1.2,0,1.187,.147,1.346,iron);
    for(const s of [-1,1])box(.257*s,.664,.653,.336,.321,.021,white);
    block(0,0,1.11,1.31,1.26);
  }
  // Edge of the new hospital park under construction. The old wards in
  // the aerial image had already gone in the September street imagery.
  function panels(points){
    for(let j=1;j<points.length;j++)segment(points[j-1],points[j],w=>{
      const n=Math.ceil(w/2.44);
      for(let k=0;k<n;k++){
        const x=w*((k+.5)/n-.5);
        box(x,1.171,0,w/n-.018,2.46,.15,k%6?0x144495:0x1a4992);
        box(x-w/n/2,1.664,0,.063,3.58,.19,grey);
        if(k%9===3){
          box(x,1.488,.092,1.271,.737,.063,white);
          box(x,1.656,.129,.872,.147,.016,blue);
          for(let i=0;i<3;i++)box(x,1.432-.081*i,.129,1.058,.044,.015,grey);
        }
      }
      box(0,2.46,0,w,.079,.138,steel);
      for(let i=0;i<5;i++)box(0,2.628+i*.184,0,w,.026,.029,grey);
      block(0,0,w,.189,3.44);
    });
  }
  // Leave a haul gate onto the link road, east of the zebra crossing.
  panels([[-8.26,-135],...boundary.slice(0,2),[46,-68.73]]);
  panels([[53,-68.55],...boundary.slice(2),[160,-48.06]]);
  panels(eastFence.slice().reverse().concat([[70.04,-43.14],[71.9,-50.82]]));
  finish('Royal Liverpool · lane, beds and construction boundary',258);
  // Irregular strips of compacted substrate and stockpiled aggregate.
  // Low rows of angular spoil, clear of both the haul routes and cabins.
  // Vary the ridge and toe independently so adjacent banks never repeat.
  for(const [u,v,w,d,h,a] of [[30,-99,29,12,2.85,.09],[49,-115,23,9,1.7,.24],
    [21,-119,18,8,1.2,.18],[85,-113,8,34,2.4,-.11],[100,-99,18,9,1.74,.12],
    [138,-111,24,14,2.6,.06],[143,-85,13,6,1.31,.37],[94,-37,14,3,.76,.13]]){
    place(dental,u,v,a);
    const points=[],faces=[];
    for(let j=0;j<=16;j++){
      const f=j/16,cap=Math.min(1,f*6,(1-f)*6);
      const ridge=h*cap*(.65+.4*random());
      for(let i=0;i<4;i++){
        const k=(j*4+i);
        const z=([-.5,-.13,.15,.5][i]+(random()-.5)*.1)*d;
        points.push((f-.5)*w,i===0||i===3?-.41:ridge*(.8+random()*.25)-.12,z);
        if(i&&j)faces.push(k-5,k-4,k-1,k-1,k-4,k);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.setIndex(faces);g.computeVertexNormals();
    solid(g,0,0,0,1,1,1,v< -104?0x8b8075:0x9d8d77);
  }
  for(const [u,v,a] of [[23,-76,.04],[30,-76,.04],[119,-73,-.16],[128,-72,-.16],[140,-70,-.16]]){
    place(dental,u,v,a);
    for(let j=0;j<2;j++){
      const y=1.343+j*2.636;
      box(0,y,0,6.65,2.618,2.89,j?0xbfc0b8:0x8c989e);
      for(const s of [-1,1]){
        box(s*1.429,y,.015+1.445,1.452,1.051,.06,iron);
        glass(s*1.429,y,1.505,1.363,.965,0x98a8af);
        box(s*3.27,y,1.487,.103,2.636,.148,white);
      }
      box(0,y+1.267,0,6.714,.147,3.049,0x535a63);
    }
    block(0,0,6.639,2.89,5.29);
  }
  // Inside the blue panels, clear of the stacked offices and spoil.
  place(dental,39.5,-74.1,-.024,.012);siteVehicle(T,m,'dumper');
  place(dental,12.6,-80.4,-.16,.012);siteVehicle(T,m,'loader');
  place(dental,87.4,-44.4,.08,.012);excavator(T,m);
  finish('Royal Liverpool · works beyond the link road',301);
}
