import {grade,station as carStation} from './landmarks/chatham-grade.js';
import {chathamCars} from './landmarks/chatham-lane-plan.js';
import {terraceCars} from './landmarks/paddington-mount.js';
import {gnsCars,gnsLot} from './landmarks/newton-plan.js';
import {brownlowLots} from './landmarks/brownlow-street-plan.js';
import {courtCars as boilerCars,courtId} from './landmarks/boiler-plan.js';
import {engineeringCars} from './landmarks/engineering-plan.js';
import {hillFront,westLot,westCars,westGround,toStreet} from './landmarks/brownlow-plan.js';
import {inPembrokeYards} from './landmarks/pembroke-plan.js';
import {streetLots,doverFleet} from './landmarks/waterhouse-plan.js';
import {towerCars} from './landmarks/chadwick-tower-plan.js';
import {axis as chathamAxis} from './landmarks/chatham-plan.js';
import {gateCars,kerbCars} from './landmarks/myrtle-gate-plan.js';
import {myrtleCars} from './landmarks/myrtle-plan.js';
import {smith,smithBays} from './landmarks/paddington-plan.js';
import {hill} from './landmarks/brownlow-east.js';
import {courtCars} from './landmarks/life-plan.js';
import {derbyCars} from './landmarks/west-derby-plan.js';
import {cars as clinicalCars} from './landmarks/clinical-plan.js';
import {peach,peachCars} from './landmarks/peach-plan.js';
import {worksCars} from './landmarks/beach-plan.js';
import {cambridgeLot,parkCars,cambridgeCars} from './landmarks/cambridge-plan.js';
import {rathboneLot,rathboneCars} from './landmarks/bedford-plan.js';
import {bedfordCars} from './landmarks/rendall-plan.js';
import {groveCars,streetCars} from './landmarks/grove-plan.js';
import {courtLot,courtCars as dentalCars} from './landmarks/dental-plan.js';
import {lotCars,laneCars} from './landmarks/mulberry-plan.js';
import {motorPool} from './transport.js';
import {lots} from './parking-sites.js';
import {exterior,line} from './landmarks/exterior.js';
import {Grid,toPts,inside,rng,closest} from './geom.js';

// The Brett courtyard is now a garden. Car park 2 has surveyed rows.
const activeLots=lots.filter(([id])=>id!==264339740)
  .map(lot=>lot[0]===westLot?[westLot,toStreet(westGround)]:lot);
export const parkingAreas=activeLots.map(([,r])=>({k:'parking',rings:[r]}));

// A single reusable mesh per trim. The nose points along +x.
export function vehicle(T,paint,colour,type){
  const {root,finish,box,profile,solid,rod}=exterior(T,null,{paint});
  const black=0x161b21,glass=0x263b4b,silver=0xaab2b6;
  const hatch=type===0,suv=type===2,L=hatch?1.94:2.21,h=suv?1.66:hatch?1.48:1.41;
  const rear=hatch||suv?-L+.39:-1.09,front=.54;
  profile([[-L+.08,.21],[L-.08,.21],[L,.38],[L-.04,.7],[L-.32,.81],[1.31,.93],[-L+.19,.99],[-L,.77],[-L,.38]],-.879,1.758,colour);
  profile([[-L+.23,.94],[1.36,.91],[front,h-.045],[rear,h-.045]],-.787,1.574,glass);
  profile([[rear-.05,h-.08],[front+.06,h-.08],[front-.09,h],[rear+.09,h]],-.808,1.616,colour);
  const wheel=new T.CylinderGeometry(1,1,1,12).rotateX(Math.PI/2);
  for(const s of [-1,1]){
    rod(1.35,.928,s*.793,front,h-.056,s*.793,.047,colour);
    rod(-L+.22,.95,s*.793,rear,h-.055,s*.793,.07,colour);
    box(-.23,1.19,s*.797,.098,h-.97,.033,black);
    box(0,.913,s*.88,2*L-.48,.042,.018,silver);
    box(0,.265,s*.884,2*L-1.93,.109,.04,black);
    box(1.02,1,s*.929,.189,.128,.214,colour);
    for(const x of [-1.11,-.1])box(x,.814,s*.889,.193,.043,.028,silver);
    for(const t of [-1,1]){
      const x=t*(L-.62);
      solid(wheel,x,.332,s*.806,.334,.334,.223,black);
      solid(wheel,x,.332,s*.922,.222,.222,.019,silver);
      solid(wheel,x,.332,s*.936,.114,.114,.022,0x535a63);
      box(t*(L-.01),.683,s*.637,.082,.155,.421,t===1?0xe1edf3:0x9e1424);
      box(t*(L+.033),.653,s*.588,.008,.031,.235,t===1?0xfff5cd:0xffbcb0);
    }
    box(s*L,.451,0,.04,.222,s>0?1.33:.64,black);
    box(s*(L-.073),.269,0,.14,.073,1.61,black);
    if(s===1)for(const y of [.395,.446,.497])box(L+.024,y,0,.012,.014,1.27,0x50545b);
    box(-.223,.566,s*.882,.013,.578,.012,0x414145);
    box(1.15,.611,s*.882,.012,.434,.012,0x414145);
    box(s*(L+.032),.484,0,.034,.128,.496,s>0?0xf0f0e9:0xf4b633);
  }
  box(0,.012,0,L*1.89,.018,1.81,0x393939);
  finish('Parked car');
  return root.children[0].geometry;
}

// Test the whole bay against nearby walls, mapped paths and carriageways.
function accessGrid(data){
  const grid=new Grid(10);
  for(const {p,w} of data.paths)for(let j=2;j<p.length;j+=2){
    const [a,b,c,d]=p.slice(j-2,j+2),r=w/2+.14;
    grid.add({a,b,c,d,r},Math.min(a,c)-r,Math.min(b,d)-r,Math.max(a,c)+r,Math.max(b,d)+r);
  }
  return grid;
}
export function parking(T,data,buildings){
  const paint=new T.MeshLambertMaterial({vertexColors:true});
  const draw=exterior(T,buildings,{paint}),{root,box,finish,local,obstacle}=draw;
  const access=accessGrid(data),stats=[];
  const variants=[0x34496a,0xd8d6cf,0x262933,0x949ca2,0x891f28,0x414c52,0xf4f3ec,0x1b242c,0x426079].map((c,i)=>({
    geometry:vehicle(T,paint,c,i%3),matrices:[]
  }));
  const pool=motorPool(T,root,buildings,paint);
  function store(i,body){
    const variant=variants[i];
    variant.matrices.push(pool.car(draw.matrix.clone(),body,variant.geometry,i%3));
  }
  for(const [id,flat] of activeLots){
    if(id===courtLot){stats.push([id,dentalCars.length]);continue}
    if(id===westLot){
      stats.push([id,westCars.length]);
      continue;
    }
    if(lotCars.has(id)){
      stats.push([id,lotCars.get(id).length]);
      continue;
    }
    if(id===85620207)continue;
    // north-ashton.js places cars and bay markings on the measured slope
    // along Ashton Street and between the laboratory wings.
    // Cathedral House has its own setts, driveway, ramp and parked cars.
    if(id===264210367)continue;
    if(id===264210358||id===264210360||id===444307477)continue;
    if(id===cambridgeLot){stats.push([id,parkCars.length]);continue}
    if(id===rathboneLot){stats.push([id,rathboneCars.length]);continue}
    if(id===47122739){stats.push([id,gateCars.length]);continue}
    if(id===264341905)continue; // Myrtle Parade uses the dedicated 16-space layout.
    // The two ward courts and Dover Street share explicit bay centres.
    if(id===courtId){
      stats.push([id,boilerCars.length]);
      continue;
    }
    if(id===gnsLot){stats.push([id,gnsCars.length]);continue}
    if(brownlowLots.has(id)){
      stats.push([id,brownlowLots.get(id).length]);
      continue;
    }
    if(streetLots.has(id)){
      stats.push([id,streetLots.get(id).length]);
      continue;
    }
    const ring=toPts(flat),random=rng(id);
    let best=[];
    const longest=ring.map((p,i)=>line(p,ring[(i+1)%ring.length])).sort((a,b)=>b.len-a.len)[0];
    // Try both directions and several offsets to fit rows between service roads.
    for(let turn=0;turn<2;turn++){
      const a=longest.angle+turn*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
      const us=ring.map(([x,z])=>x*c-z*s),vs=ring.map(([x,z])=>x*s+z*c);
      const low=Math.min(...us),high=Math.max(...us),start=Math.min(...vs),end=Math.max(...vs);
      const project=(u,v)=>[u*c+v*s,v*c-u*s];
      function clear(u,v){
        const [x,z]=project(u,v),y=buildings.heightAt(x,z);
        if(!inside([data.edge],x,z))return false;
        for(const du of [-1.06,0,1.06])for(const dv of [-2.33,-1.15,0,1.15,2.33]){
          const [X,Z]=project(u+du,v+dv);
          // The two Pembroke Place forecourts have their own surveyed rows.
          if((id===196563451||id===386249593)&&inPembrokeYards(X,Z))return false;
          // Keep the Nuffield steps, Physiology doors and their approaches
          // clear.
          if(id===24729742 && Z< -52 && (Math.abs(X-125)<4 || Math.abs(X-153)<3.5))return false;
          if(!inside([ring],X,Z)||Math.abs(buildings.heightAt(X,Z)-y)>.12)return false;
          for(const t of access.at(X,Z))if(closest(X,Z,t.a,t.b,t.c,t.d)[2]<t.r*t.r)return false;
          for(const t of buildings.grid.at(X,Z)){
            if(t.base>y+1.96||t.top<y+.12)continue;
            if(inside(t.rings,X,Z))return false;
            // Narrow posts and tree trunks can fall between the samples.
            if(!t.id&&t.rings[0].some(([px,pz])=>Math.abs(px*c-pz*s-u)<1.08&&Math.abs(px*s+pz*c-v)<2.31))return false;
          }
        }
        return true;
      }
      const rows=[];
      for(let v=start+2.4;v<end-2.31;v+=.55){
        const row=[];
        // A narrow verge may have room for just one parallel bay across.
        const first=high-low<5.1?(low+high)/2:low+1.31;
        for(let u=first;u<high-1.12;u+=2.59)if(clear(u,v))row.push({u,v,a,p:project(u,v)});
        if(row.length)rows.push(row);
      }
      const selected=[];
      for(const row of rows.sort((x,y)=>y.length-x.length)){
        const v=row[0].v;
        const near=selected.filter(r=>Math.abs(r[0].v-v)<10.1);
        if(near.some(r=>Math.abs(r[0].v-v)<4.93)||near.length>1)continue;
        if(near.length&&selected.some(r=>r!==near[0]&&Math.abs(r[0].v-near[0][0].v)<10.1))continue;
        selected.push(row);
      }
      const bays=selected.flat();
      if(bays.length>best.length)best=bays;
    }
    let count=0;
    for(const {a,p:[x,z]} of best){
      const y=buildings.heightAt(x,z);
      draw.matrix.makeRotationY(a).setPosition(x,y,z);
      if(Math.abs(y)<.001){
        for(const s of [-1,1])box(1.27*s,.034,0,.055,.012,4.76,0xd6d4c5);
      }
      if(count&&random()<.24)continue;
      local((random()-.5)*.14,(random()-.5)*.18,(random()<.51?1:-1)*Math.PI/2,()=>{
        const i=Math.floor(random()*variants.length);
        store(i,obstacle(0,0,i%3===0?3.9:4.43,1.82,y+1.51,y));
      });
      count++;
    }
    stats.push([id,count]);
  }
  // The front of the accommodation has one parallel bay. The short
  // perpendicular rows at the eastern doors are off Elm Grove.
  draw.orient(hillFront);
  for(const car of westCars)parked(...car);
  draw.orient(chathamAxis);
  for(const car of towerCars)parked(...car);
  draw.orient(smith);
  function parked(x,z,a,i){
    local(x,z,a,()=>{
      draw.matrix.elements[13]=.044;
      store(i,obstacle(0,0,i%3===0?3.9:4.43,1.82,1.57));
    });
  }
  smithBays.forEach((u,j)=>parked(u,-4.29,0,[4,1,0,5,3,1,2][j]));
  draw.orient(line([0,0],[1,0]));
  for(const cars of lotCars.values())for(const car of cars)parked(...car);
  for(const [x,z,angle,i] of chathamCars)local(x,z,angle,()=>{
    const [u,v]=carStation(x,z),y=grade(u,v);
    // The two parallel cars face uphill, with the nearside wheels
    // higher than the other pair. Perpendicular bays are level.
    if(v>0)draw.matrix.multiply(new T.Matrix4().makeRotationX(
      Math.atan2(grade(u,v+.806)-grade(u,v-.806),1.612)));
    draw.matrix.elements[13]=y+.003;
    store(i,obstacle(0,0,i%3===0?3.9:4.43,1.82,y+1.53,y));
  });
  for(const car of laneCars)parked(...car);
  for(const car of engineeringCars)parked(...car);
  for(const car of myrtleCars)parked(...car);
  for(const car of gateCars)parked(...car);
  for(const car of kerbCars)parked(...car);
  for(const [x,z,a,i] of [[477.03,78.02,-.19,4],[476.4,83.02,.03,2],[476.4,88.18,.03,1],
    [484.7,67.46,-1.24,0],[487.11,68.47,-1.22,3],[489.54,69.36,-1.21,5],
    [491.14,94.8,-1.42,1],[496.18,95.8,-1.32,4],[395.36,124.14,1.61,3]])parked(x,z,a,i);
  for(const bay of [...groveCars,...streetCars,...worksCars,...bedfordCars,...rathboneCars,...cambridgeCars])parked(...bay);
  stats.push([85620207,groveCars.length]);
  // Parallel parking outside Alsop. Leave the recessed entrances in view.
  draw.orient(hill);
  for(const [u,i] of [[10.25,5],[16.69,1],[23.11,4],[42.41,0]]){
    local(u,5.173,Math.PI,()=>{
      draw.matrix.elements[13]=.036;
      store(i,obstacle(0,0,i%3===0?3.9:4.43,1.815,1.58));
    });
  }
  draw.orient(peach);
  for(const [x,z,yaw,i] of peachCars)local(x,z,yaw,()=>{
    store(i,obstacle(0,0,i%3===0?3.9:4.43,1.82,1.51));
  });
  draw.matrix.identity();
  for(const [row,offset] of [[terraceCars,4.051],[gnsCars,.057],[courtCars,null],[derbyCars,.024],[clinicalCars,.038],[doverFleet,.024],[boilerCars,.033],...Array.from(brownlowLots.values(),row=>[row,.038])])for(const [x,z,yaw,i] of row)local(x,z,yaw,()=>{
    const y=buildings.heightAt(x,z);
    draw.matrix.elements[13]=y+(offset??(z<-90?.042:.045));
    // Match both axles to the local slope.
    const {elements:e}=draw.matrix,dx=e[0],dz=e[2];
    const rise=(u,v)=>(buildings.heightAt(x+u,z+v)-buildings.heightAt(x-u,z-v))*.5;
    e[1]=rise(dx,dz);e[9]=rise(-dz,dx);
    const base=row===terraceCars?y+4:y;
    store(i,obstacle(0,0,i%3===0?3.9:4.43,1.82,base+1.56,base));
  });
  finish('Parking bay markings');
  const fleets=[];
  for(const {geometry,matrices} of variants){
    const cars=new T.InstancedMesh(geometry,paint,matrices.length);
    fleets.push({cars,matrices});
    cars.userData.mobile=true;
    cars.frustumCulled=false;
    cars.name='Parked vehicles';root.add(cars);
  }
  // Refresh only when the camera has moved a block. Keep the foreground
  // and the shadow camera covered without drawing every campus car.
  const last=new T.Vector3(Infinity,0,0);
  root.userData.update=camera=>{
    if(!pool.dirty&&last.distanceToSquared(camera)<25*25)return;
    pool.dirty=false;
    last.copy(camera);
    for(const {cars,matrices} of fleets){
      let n=0;
      for(const car of matrices)if(!car.active&&car.point.distanceToSquared(camera)<250*250)
        cars.setMatrixAt(n++,car.frame);
      cars.count=n;cars.instanceMatrix.needsUpdate=true;
    }
  };
  root.userData.update(new T.Vector3());
  root.userData.occupancy=stats;
  return root;
}
