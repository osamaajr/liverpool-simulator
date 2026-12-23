// Sydney Jones south forecourt. All positions are in the library frame.
// Chatham Street crosses the long stair at right angles to the door steps.
import {glazingZ,returnX} from './library-doors.js';
import {deck} from './library-steps.js';
import {rng} from '../geom.js';

import {entry,lower,entranceLevel,fade,libraryEntrance} from './library-entry.js';
export {lower};

const cafeEdge=2.94,corner=10.2;
const {rise,west:front}=entry,mid=rise*2,crest=rise*4;
const nosings=[.78,1.18,2.54,cafeEdge],end=52,tail=60;
const first=nosings[0];
// Surveyed footpath from Chatham Street, between the first two rails
// and towards the doors. Also drawn on the campus map.
export const plazaApproach=[[-5.48,16.02],[-.44,15.93],[3.96,15.85],[11.4,15.71],[11.99,10.52],[12.12,8.91],[12.83,.53]];
// The two pairs share a wide strip paved with square flags. Allow a
// slight crossfall between the upper pair and the library entrance.
const grade=x=>crest+(lower-crest)*Math.min(1,(x-cafeEdge)/(front-cafeEdge));
export function plazaFloor(x,z){
  if(z< -1.55||z>tail||x<first||x>entry.link)return 0;
  if(x>=returnX&&z<glazingZ)return 0;
  if(x>=front)return entranceLevel(x,z);
  if(x>=cafeEdge&&z<=corner)return deck;
  if(z<corner)return 0;
  if(x>=cafeEdge)return grade(x)*fade(z);
  return (x<nosings[1]?rise:x<nosings[2]?mid:3*rise)*fade(z);
}

const silver=0xb2b4b0,dark=0x393b40,slate=0x504e51,steel=0x878888;
const pi=Math.PI;
function flagstone(T,materials){
  const r=rng(964),c=materials.canvas(512,512);
  c.fillStyle='#888379';c.fillRect(0,0,512,512);
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
    c.fillStyle=['#dbd6cc','#d3cfc6','#dad4c8','#d6d1c6','#d3ccc1'][Math.floor(r()*5)];
    c.fillRect(i*64+1,j*64+1,63,63);
    c.fillStyle='#fff9ef85';c.fillRect(i*64+1,j*64+1,63,1);
  }
  const pixels=c.getImageData(0,0,512,512);
  for(let i=0;i<pixels.data.length;i+=4){
    const n=(r()-.5)*19;
    for(let k=0;k<3;k++)pixels.data[i+k]+=n;
  }
  c.putImageData(pixels,0,0);
  const flags=new T.MeshLambertMaterial({map:materials.texture(c),vertexColors:true});
  flags.userData.uv=true;
  return flags;
}

export function libraryPlaza(T,m,materials,clear,turf,aggregate){
  const {box,rod,post,solid,obstacle,local,profile,finish}=m;
  const flags=flagstone(T,materials),sheet=new T.PlaneGeometry();
  // Each paved strip, including the feathered south end, uses the same
  // corner heights as the walking surface. Keep the joints in register.
  function band(x,X,z,Z,h,H=h,tint=0xfff8ef,scale=.454){
    const geo=new T.PlaneGeometry(X-x,Z-z).rotateX(-pi/2);
    const {position,uv}=geo.attributes;
    for(let i=0;i<position.count;i++){
      const u=position.getX(i)+(x+X)/2,v=position.getZ(i)+(z+Z)/2;
      const y=h+(H-h)*(u-x)/(X-x);
      position.setXYZ(i,u,y*fade(v)+.005,v);
      uv.setXY(i,(u-1.18)/(8*scale),(v-corner)/(8*scale));
    }
    geo.computeVertexNormals();
    solid(geo,0,0,0,1,1,1,tint,flags);
  }
  // The library-side lawn stops short of the corner tree. A flush paved
  // area joins Chatham to the approach from Abercromby Square.
  band(-9.605,cafeEdge,-5.15,corner,.022,.022,0xfff6df,.58);
  // Join the red setts coming north from Myrtle Street without
  // burying them beneath the pale apron.
  band(-9.605,first,corner,37.4,.022,.022,0xf3e5cf,.58);
  band(-1.36,first,37.4,end,.022,.022,0xf3e5cf,.58);
  band(-1.36,first,end,tail,.022,.022,0xf3e5cf,.58);
  for(const x of [-7.03,-1.52]){
    box(x,.029,5.82,.085,.009,21.94,0xc9c5b7);
  }
  for(const z of [3.34,8.85,14.36])box(-4.88,.031,z,10.75,.008,.086,0xc9c5b7);
  // The black wall meets the first riser. Keep the space west of that
  // wall at ground level all the way around to the flower trough.
  band(cafeEdge,front,corner,end,crest,lower);
  band(cafeEdge,front,end,tail,crest,lower);
  for(let i=0;i<nosings.length;i++){
    const x=nosings[i],h=(i+1)*rise;
    if(i<3){
      band(x,nosings[i+1],corner,end,h);
      band(x,nosings[i+1],end,tail,h);
    }
    // Narrow slip strips follow both pairs, with separate vertical risers.
    local(x,corner,-pi/2,()=>{
      // Give the exposed faces the speckled finish of the stone nosing.
      solid(sheet,(end-corner)/2,h-rise/2,.011,end-corner,rise,1,0xccc4b9,aggregate,[0,0,end-corner,rise]);
      profile([[end-corner,0],[tail-corner,0],[end-corner,h]],-.012,.024,0xbcb3a4);
      box((end-corner)/2,h+.004,-.026,end-corner,.012,.053,0x605e58);
      profile([[end-corner,h],[tail-corner,0],[tail-corner,.011],[end-corner,h+.011]],-.053,.053,0x605e58);
      for(let j=.43;j<end-corner;j+=.456)box(j,h-.078,.014,.009,.154,.008,0x878379);
    });
  }

  // Corduroy paving across the approach and below the main entrance.
  function tactile(x,z,length,angle,y){
    local(x,z,angle,()=>{
      box(length/2,y+.008,0,length,.008,.78,0xc7bfb3);
      for(let i=-7;i<=7;i++)box(length/2,y+.015,i*.051,length,.009,.019,0xe2dcd2);
      for(let u=.4;u<length;u+=.4)box(u,y+.017,0,.007,.009,.78,0xa49c91);
    });
  }
  tactile(.16,corner,end-corner,-pi/2,.024);
  // A flush upper strip follows the slight fall of the plaza.
  for(let j=-7;j<=7;j++){
    const x=3.61+j*.051;
    box(x,grade(x)+.009,(corner+end)/2,.021,.008,end-corner,0xbbb6a9);
  }
  libraryEntrance(T,m,materials,aggregate,turf,tactile);
  // Close the open end of the first pair against the end of the trough.
  box(1.47,.17,corner,1.478,.34,.061,0xaca598,aggregate);
  box(2.34,1.227,corner,1.189,2.454,.252,slate,aggregate);
  solid(sheet,2.34,2.552,corner,1.187,.195,1,0xb4c7c9,clear);
  rod(1.76,2.64,corner,cafeEdge,2.64,corner,.034,silver);
  post(1.76,2.543,corner,.026,.194,silver);
  const railPoints=[[.44,0],[.78,0],[1.46,mid],[2.21,mid],[2.94,crest],[3.32,crest]];
  function handrail(z,wall=false){
    const col=wall?silver:0x37435c;
    for(const offset of wall?[0]:[-.088,.088]){
      const v=z+offset;
      for(let k=1;k<railPoints.length;k++){
        const [x,y]=railPoints[k-1],[X,Y]=railPoints[k];
        rod(x,.93+y,v,X,.93+Y,v,.035,col);
      }
    }
    if(wall){
      post(.48,.473,z,.028,.92,silver);
      for(const [u,h] of [[2.46,1.387],[3.12,1.61]]){
        rod(u,h,z,u,h,corner+.11,.027,steel);
        box(u,h,corner+.14,.094,.18,.034,steel);
      }
    }else{
      for(const [u,h] of [[.44,0],[3.32,crest]])rod(u,.93+h,z-.088,u,.93+h,z+.088,.035,col);
      for(const [u,h] of [[.56,0],[1.86,mid],[3.18,grade(3.18)]]){
        post(u,h+.44,z,.026,.88,steel);
        rod(u,h+.904,z-.1,u,h+.904,z+.1,.025,dark);
      }
    }
    obstacle(1.88,z,2.9,.19,crest+.97);
  }
  handrail(corner+.29,true);
  for(const z of [16.9,22.4,27.9,33.4])handrail(z);
  // Ribbed illuminated bollards stand on the broad intermediate tread.
  for(const z of [14.46,19.96,25.46,30.96,36.46,41.96,47.46]){
    post(1.87,mid+.355,z,.122,.71,steel);
    post(1.87,mid+.893,z,.119,.362,0xedead9);
    for(let i=0;i<10;i++)post(1.87,mid+.733+.036*i,z,.133,.013,0x7e807e);
    post(1.87,mid+1.08,z,.139,.034,silver);
    obstacle(1.87,z,.26,.26,mid+1.1);
  }
  function bin(x,z,h){
    post(x,h+.495,z,.283,.99,0x303335);
    for(const y of [.124,.803,.969])post(x,h+y,z,.299,.046,0x424340);
    post(x,h+1,z,.25,.028,0x202324);
    if(x===7.38){
      box(x,h+.562,z+.281,.178,.295,.018,0x30815e);
      for(const y of [.52,.55,.58])box(x,h+y,z+.292,.129,.011,.007,0xe4ebdc);
    }
    obstacle(x,z,.58,.58,h+1.02);
  }
  bin(.33,9.16,0);bin(7.38,11.87,grade(7.38));bin(5.59,31.92,grade(5.59));

  // Dark stone panels turn around the corner. Recessed glass panels in
  // both faces overlook the two staircases.
  function parapet(x,z,length,angle,opening){
    local(x,z,angle,()=>{
      const rail=deck+1.14,cap=deck+.965,sill=deck+.19;
      const fill=(a,b,y,Y)=>{
        for(let i=a;i<b-.001;i+=1.03){
          const w=Math.min(1.03,b-i);
          box(i+w/2,(y+Y)/2,0,w,Y-y,.254,0x5f5d60,aggregate);
        }
      };
      fill(0,length,0,sill);
      if(opening){
        const [a,b]=opening;
        fill(0,a,sill,cap);fill(b,length,sill,cap);
        solid(sheet,(a+b)/2,(sill+rail)/2,.042,b-a,rail-sill,1,0xcce6ed,clear);
        for(const u of [a,(a+b)/2,b])post(u,(sill+rail)/2,0,.024,rail-sill,silver);
      }else solid(sheet,length/2,(sill+rail)/2,.042,length,rail-sill,1,0xcce6ed,clear);
      const n=Math.ceil(length/1.08);
      for(let i=0;i<=n;i++){
        const u=i*length/n;
        if(opening&&u>opening[0]&&u<opening[1])continue;
        const h=opening?cap:sill;
        for(const v of [-.13,.13])box(u,h/2,v,.014,h,.009,0x38373a);
        post(u,(h+rail)/2,0,.024,rail-h,silver);
      }
      rod(0,rail,0,length,rail,0,.034,silver);
      obstacle(length/2,0,length,.26,rail);
    });
  }
  parapet(cafeEdge,corner,corner-.54,pi/2,[2.22,6.08]);
  parapet(cafeEdge,corner,5.66,0,[1.36,4.19]);
  parapet(8.53,corner,corner-entry.head,pi/2,[.26,1.06]);
  // Long flower trough at pavement level along the west face.
  const r=rng(418),leaf=new T.IcosahedronGeometry(1,0);
  box(1.91,.217,5.48,1.81,.434,9.41,0xaaa8a0,aggregate);
  box(1.91,.442,5.48,1.834,.043,9.43,0xc1beb6);
  box(1.91,.47,5.48,1.59,.037,9.28,0x574335);
  obstacle(1.91,5.48,1.81,9.41,.62);
  for(let i=0;i<70;i++)for(const row of [-1,0,1]){
    const z=.94+i*.131,x=1.91+.47*row+(r()-.5)*.18;
    solid(leaf,x,.53,z,.307,.147,.182,0x57813c,materials.shrub);
    for(let k=0;k<3;k++)solid(leaf,x+(r()-.5)*.27,.636+r()*.085,z+r()*.08,.065,.058,.062,
      [0xefe3ca,0xd85041,0xe68f88,0xc73c41][Math.floor(i/8)%4]);
  }
  finish('Sydney Jones · Chatham flights, terrace and entry ramp',175);
}
