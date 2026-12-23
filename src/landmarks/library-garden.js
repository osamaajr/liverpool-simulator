// Western light well and the tree-lined approach from Chatham Street.
// The corner tree is in the paving, outside the return of the fence.
import {bridgeNorth,bridgeSouth} from './library-steps.js';
import {bicycle} from './bicycle.js';
import {rng} from '../geom.js';
import {rampHeight} from './library-entry.js';

const lawnEnd=-5.15,railX=-9.44;
const avenue=[[-7.45,-2.45,3,1.22,1.28],
  ...[15,21.75,28.6,35.4,42.25,49.2,56.1].map((z,i)=>[-3.79+.022*(z-15),z,2,1.04+.07*(i%3),1.18+.12*(i%2)])];
const standards=[-36.25,-30.61,-25.25,-19.51,-13.87,-8.38].flatMap((z,i)=>[
  [-7.66,z,2,.484+.029*(i%3),.553+.018*(i%2)],
  [-3.53,z+.21,2,.473+.022*(i%2),.527+.018*(i%3)]
]);
const linkTrees=[[23.73,4.14,.39,.48],[23.28,7.95,.45,.53],[22.17,11.97,.39,.54],
  [20.18,18.93,.55,.76],[19.79,23.71,.57,.71],[17.96,28.35,.49,.69]]
  .map(([x,z,w,h])=>[x,z,2,w,h]);
export const planting=[[-6.3,-66,0,1,1.07],...avenue,...standards,...linkTrees];

export function libraryGarden(T,m,materials,turf){
  const {local,box,solid,post,finish,obstacle,contact}=m;
  const leaf=new T.IcosahedronGeometry(1,1),r=rng(264340151);
  const iron=0x252c2c,edge=0x878477,soil=0x524839,pi=Math.PI;
  const grass=new T.PlaneGeometry().rotateX(-pi/2);
  const width=-.5-railX,length=lawnEnd-bridgeSouth;
  solid(grass,railX+width/2,.023,lawnEnd-length/2,width,1,length,0xd5e3c4,turf,[0,0,width,length]);
  // The bank comes right up to the slate edging on the open side.
  for(const [x,z] of linkTrees){
    const y=rampHeight(z);
    post(x,y+.017,z,.39,.023,soil);
    obstacle(x,z,.18,.18,y+2.25);
    for(let i=0;i<9;i++){
      const a=i*.698;
      solid(leaf,x+.45*Math.cos(a),y+.108,z+.45*Math.sin(a),.28,.124+r()*.12,.248,
        i%2?0x879648:0x6a8049,materials.shrub);
    }
  }
  // Small wayfinding panel on the grass, clear of the open ramp edge.
  local(19.91,16.45,-.34,()=>{
    const y=rampHeight(16.45);
    post(0,y+.983,0,.042,1.988,0xaeb3ae);
    box(0,y+1.654,.051,.515,.865,.049,0x273f73);
    box(0,y+1.965,.08,.51,.232,.013,0xe0e4df);
    box(0,y+1.839,.08,.511,.039,.015,0x82639a);
    m.rod(0,y+1.385,.09,0,y+1.683,.09,.019,0xebeee8);
    for(const s of [-1,1])m.rod(0,y+1.683,.09,s*.099,y+1.58,.09,.019,0xebeee8);
    obstacle(0,0,.102,.094,y+2.1);
  });
  // The hedge follows the retaining wall and stops at the bridge abutments.
  for(const [a,b] of [[-70,bridgeNorth],[bridgeSouth,lawnEnd]]){
    for(let z=a+.59;z<b-.23;z+=.79){
      solid(leaf,-1.46,.57,z,.87,.67+r()*.12,.81,0x789657,materials.shrub);
      solid(leaf,-1.99,.32,z,.64,.36+r()*.17,.57,0x98ad62,materials.shrub);
    }
    obstacle(-1.53,(a+b)/2,1.89,b-a,1.23);
  }
  for(const [x,z] of standards){
    post(x,.034,z,.58,.017,soil);
    for(let j=0;j<6;j++){
      const a=j*pi/3;
      solid(leaf,x+.46*Math.cos(a),.134,z+.46*Math.sin(a),.31,.16+r()*.13,.28,
        j%2?0x97a353:0x758f41,materials.shrub);
    }
  }
  function fence(x,z,a,len){
    local(x,z,a,()=>{
      const n=Math.round(len/2.16),bay=len/n;
      box(len/2,.037,0,len,.074,.195,edge);
      for(const y of [.195,1.209])box(len/2,y,0,len,.047,.034,iron);
      for(let i=0;i<=n;i++){
        const u=bay*i;
        box(u,.721,0,.072,1.442,.072,iron);
        box(u,1.444,0,.089,.027,.089,iron);
        if(i<n)for(let j=1;j<15;j++)box(u+bay*j/15,.735,0,.022,1.26,.022,iron);
      }
      obstacle(len/2,0,len,.107,1.42);
    });
  }
  box(-9.55,.021,(bridgeSouth+lawnEnd)/2,.127,.042,length,0xaaa397);
  fence(railX,bridgeSouth,-pi/2,length);
  fence(railX,lawnEnd,0,width);
  const cycle=bicycle(T,m);
  for(const [x,angle,paint] of [[-6.21,.056,0xaeb4b5],[-3.78,-.044,0x373b44]]){
    local(x,lawnEnd+.337,angle,()=>{
      cycle(paint);
      contact(0,.037,-.25,1.87,.52);
      obstacle(0,0,1.694,.376,1.06);
    });
  }
  finish('Sydney Jones · west lawn, iron railings and bicycles',145);

  for(const [x,z] of avenue){
    local(x,z,0,()=>{
      // Flat metal grilles with an open centre and narrow drainage slots.
      const w=z<0?2.47:1.55;
      box(0,.022,0,w,.032,w,0x706e64);
      for(const side of [-1,1]){
        box(w*side/2,.04,0,.046,.018,w+.04,edge);
        box(0,.04,w*side/2,w,.018,.046,edge);
      }
      const n=Math.floor(w/.064);
      for(let i=1;i<n;i++){
        const u=w*(i/n-.5);
        box(u,.041,0,.027,.007,w-.08,iron);
      }
      for(let i=-2;i<=2;i++)box(0,.047,i*w/6,w-.05,.01,.032,edge);
      post(0,.047,0,.429,.018,iron);
      post(0,.059,0,.386,.009,soil);
      if(z>0){
        post(1.01,.031,0,.134,.026,edge);
        post(1.01,.047,0,.096,.008,0xeee7ce);
      }
      obstacle(0,0,.418,.418,2.67);
    });
  }
  // Cycle parking on the opposite side of the avenue. Leave a clear
  // lane between the Sheffield stands and the line of street trees.
  for(const [x,z,n] of [[-7.92,33.63,13],[-6.89,53.94,3]]){
    for(let i=0;i<n;i++){
      const v=z+(i-(n-1)/2)*1.08;
      for(const u of [-.4,.4])post(x+u,.44,v,.028,.84,0x81858a);
      box(x,.858,v,.837,.059,.057,0x81858a);
      if(i%4===1||i===3)local(x,v+.18,.067,()=>cycle(i===3?0xa33e30:0x41536c));
    }
    obstacle(x,z,1.82,n*1.08,1.05);
  }
  finish('Chatham Street · tree grilles, cycle parking and recessed lights',105);
}
