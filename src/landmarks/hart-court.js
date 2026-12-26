import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {line} from './exterior.js';
import {hart} from './mount-pleasant.js';
import {vehicle} from '../parking.js';
import {streetPoint as roadPoint} from './pleasant-road.js';
import {hartGarden} from './hart-garden.js';
import {bays,bayWidth,bayDepth,rowFront,rowBack,hatches,transfer,gate} from './hart-plan.js';

export const hartTrees=[-18,135.2,-24.2,132.1,-28.8,127.7,-19.8,148.7,
  -13.5,153.3,-10.2,158.9,-6.4,154.23,-3.1,156.11,-32.2,167.4,-52.4,181.8,-57.3,194.2];

// Flush ground markings, including the diagonal accessible-bay hatches.
export function stripe(m,x,z,u,v,width,colour){
  const len=Math.hypot(u-x,v-z);
  if(len<.001)return;
  m.local((x+u)/2,(z+v)/2,Math.atan2(z-v,u-x),()=>{
    m.box(0,.053,0,len,.007,width,colour);
  });
}

export function hartCourt(T,m,materials){
  const {orient,local,box,post,rod,obstacle,finish}=m;
  const {paint}=materials;
  const ivory=0xe7e4ce,gold=0xe9bf44,charcoal=0x323639,steel=0xadb5b5,pi=Math.PI;
  hartGarden(T,m,materials);
  orient(hart);
  const middle=(rowFront+rowBack)/2;
  const cars=[];
  for(const [i,x] of bays.entries()){
    const disabled=i>=3,w=bayWidth,colour=disabled?gold:ivory;
    for(const s of [-1,1]){
      if(i>0&&!disabled&&s<0)continue;
      box(x+s*w/2,.05,middle,.068,.009,bayDepth,colour);
    }
    box(x,.05,rowBack,w,.009,.068,colour);
    if(disabled)local(x,rowFront+1.61,0,()=>{
      // Painted wheelchair stencil on the lane side.
      for(let k=0;k<12;k++){
        const a=k*.39,b=a+.39;
        stripe(m,.19+.41*Math.cos(a),.17+.41*Math.sin(a),
          .19+.41*Math.cos(b),.17+.41*Math.sin(b),.065,gold);
      }
      post(.01,.056,-.49,.112,.009,gold);
      for(const [a,b,c,d] of [[.01,-.34,.12,.1],[.12,.1,-.3,.1],[-.3,.1,-.51,.53],[-.51,.53,-.63,.48],[.05,-.1,-.21,-.1]])
        stripe(m,a,b,c,d,.071,gold);
    });
    if(i<3)local(x,middle,i===2?-pi/2:pi/2,()=>{
      const car=vehicle(T,paint,[0x455465,0xe5e6dd,0x9b9ca3][cars.length],i%3);
      cars.push(car.translate(0,.044,0).applyMatrix4(m.matrix));
      obstacle(0,0,i===0?3.95:4.47,1.84,1.68);
    });
  }
  const parked=new T.Mesh(mergeGeometries(cars),paint);
  parked.name='Hart · staff parking';
  parked.userData.limit=140;
  m.root.add(parked);
  for(const start of hatches){
    for(let j=0;j<6;j++){
      const z=rowFront+.077+j*.61;
      stripe(m,start+.063,z,start+transfer-.063,z+1.27,.064,gold);
    }
    for(const z of [rowFront,rowBack])box(start+transfer/2,.053,z,transfer,.01,.071,gold);
  }
  box(hatches[0],.054,middle,.067,.01,bayDepth,gold);
  box(hatches.at(-1)+transfer,.054,middle,.067,.01,bayDepth,gold);
  // Parking signs face drivers entering the staff court.
  for(const x of bays.slice(3))local(x,rowBack+.65,pi,()=>{
    post(0,.856,0,.034,1.61,steel);
    box(0,1.504,0,.51,.642,.054,ivory);
    box(0,1.538,.032,.46,.509,.029,0x205088);
    // Draw the parking glyph in the same batch as the wheelchair.
    box(-.15,1.554,.056,.029,.226,.014,ivory);
    for(const y of [1.538,1.656])box(-.112,y,.056,.092,.026,.014,ivory);
    for(let i=0;i<8;i++){
      const a=(i-4)*pi/8,b=a+pi/8;
      rod(-.071+.059*Math.cos(a),1.597+.059*Math.sin(a),.056,
        -.071+.059*Math.cos(b),1.597+.059*Math.sin(b),.056,.014,ivory);
    }
    m.solid(new T.CircleGeometry(.024,10),.077,1.624,.057,1,1,1,ivory);
    rod(.077,1.601,.059,.082,1.49,.059,.011,ivory);
    rod(.082,1.49,.059,.147,1.49,.059,.011,ivory);
    rod(.147,1.49,.059,.18,1.417,.059,.011,ivory);
    for(let j=0;j<10;j++){
      const a=j*.5+.81,b=a+.5;
      rod(.073+.066*Math.cos(a),1.457+.066*Math.sin(a),.059,
        .073+.066*Math.cos(b),1.457+.066*Math.sin(b),.059,.009,ivory);
    }
    obstacle(0,0,.095,.095,1.84);
  });
  // The mapped gate spans the 6.10 m driveway in streets.js. Align
  // its arm with the street and continue the two kerbs up to the pivot.
  orient(line(gate,roadPoint(45.45,0)));
  for(const side of [-1,1]){
    box(.485,.096,side*3.052,1.01,.152,.158,0xbab4a7);
    for(const d of [2.63,2.84])box(.265,.059,d*side,.52,.01,.073,gold);
  }
  box(0,.68,2.82,.49,1.29,.438,charcoal);
  box(0,1.358,2.82,.504,.16,.469,0x55575a);
  box(.231,1.048,2.82,.08,.258,.27,0x1d2427);
  box(.28,1.09,2.82,.029,.066,.161,0x92cf98);
  box(0,1.187,-.05,.11,.13,5.86,ivory);
  for(let i=0;i<10;i++)box(0,1.187,2.37-i*.535,.116,.122,.275,0xd83e31);
  post(0,.55,-2.824,.068,1.074,steel);
  obstacle(0,-.05,.22,5.86,1.27);
  obstacle(0,2.82,.5,.46,1.46);
  for(const s of [-1,1])for(const x of [1.13,2.82,4.51]){
    const z=s*3.69;
    post(x,.562,z,.068,1.083,steel);
    post(x,.934,z,.072,.072,ivory);
    obstacle(x,z,.14,.14,1.1);
  }
  finish('Hart · permit bays, lift gate and return lane',165);
}
