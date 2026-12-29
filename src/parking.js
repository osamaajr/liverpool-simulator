import {refreshParkedBounds} from './parked-instances.js';
import {buildCar,nearbyCars} from './car-cabin.js';
import {bayFinish,buildPerformanceCar,models} from './performance-cars.js';
import {fleetFinish,smallVehicle,hillBus} from './fleet.js';
import {clearGlass} from './landmarks/glazing.js';
import {grade,station as carStation} from './landmarks/chatham-grade.js';
import {chathamCars} from './landmarks/chatham-lane-plan.js';
import {courtCars as collegeCars,courtLot as collegeLot} from './landmarks/college-court.js';
import {libraryBays,libraryRear,inLibraryCourt} from './landmarks/cohen-plan.js';
import {electronicsApron,bays as labBays,frontage as labFront} from './landmarks/electronics-plan.js';
import {yardLot,yardCars,roadCars} from './landmarks/donnan-plan.js';
import {clinicLot,clinicCars,serviceCars} from './landmarks/grove-court-plan.js';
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
import {smith,smithBays,practiceBays} from './landmarks/smithdown-plan.js';
import {hill} from './landmarks/brownlow-east.js';
import {courtCars} from './landmarks/life-plan.js';
import {derbyCars} from './landmarks/west-derby-plan.js';
import {cars as clinicalCars} from './landmarks/clinical-plan.js';
import {peach,peachCars,southPeach,kioskLot,kioskCars,kioskParking,world as peachWorld} from './landmarks/peach-plan.js';
import {worksCars} from './landmarks/beach-plan.js';
import {cambridgeLot,parkCars,cambridgeCars} from './landmarks/cambridge-plan.js';
import {rathboneLot,rathboneCars} from './landmarks/bedford-plan.js';
import {bedfordCars} from './landmarks/rendall-plan.js';
import {groveCars,streetCars} from './landmarks/grove-plan.js';
import {courtLot,courtCars as dentalCars} from './landmarks/dental-plan.js';
import {lotCars,laneCars} from './landmarks/mulberry-plan.js';
import {motorPool,cabinRangeSquared} from './transport.js';
import {vehicleShadow} from './vehicle-shadow.js';
import {mathsLot,mathsCars,mathsParkingRing} from './landmarks/maths-parking-plan.js';
import {lots} from './parking-sites.js';
import {exterior,line} from './landmarks/exterior.js';
import {Grid,toPts,inside,rng,closest} from './geom.js';

// The Brett courtyard is now a garden. Car park 2 has surveyed rows.
const activeLots=lots.filter(([id])=>id!==264339740)
  .map(lot=>{
    if(lot[0]===mathsLot)return [mathsLot,mathsParkingRing];
    if(lot[0]===westLot)return [westLot,toStreet(westGround)];
    if(lot[0]===kioskLot)return [kioskLot,peachWorld(kioskParking).flat()];
    return lot;
  });
export const parkingAreas=activeLots.map(([,r])=>({k:'parking',rings:[r]}));

// A single reusable mesh per trim. The nose points along +x.
export function vehicle(T,paint,colour,type){
  const {root,finish,box,profile,solid}=exterior(T,null,{paint});
  const black=0x161b21,glass=0x263b4b,silver=0xaab2b6;
  const hatch=type===0,suv=type===2,L=hatch?1.94:2.21,h=suv?1.66:hatch?1.48:1.41;
  const axle=L-.62,rear=hatch||suv?-L+.42:-1.09,front=.54;
  const tail=hatch||suv?-L+.19:-L+.47,cowl=1.28,belt=.945,top=h-.065;
  // Recess the arches around the tyres. The dark inner sill closes the
  // wheel wells without running outside the body or down to the road.
  const outline=[[-L+.1,.21]];
  for(const x of [-axle,axle]){
    outline.push([x-.36,.21]);
    for(let j=0;j<=8;j++)outline.push([x-.36*Math.cos(j*Math.PI/8),.332+.36*Math.sin(j*Math.PI/8)]);
    outline.push([x+.36,.21]);
  }
  outline.push([L-.1,.21],[L,.36],[L,.74],[L-.18,.823],[cowl,belt],[-L+.13,belt],[-L,.819],[-L,.36]);
  profile(outline,-.879,1.758,colour);
  box(0,.455,0,2*L-.45,.53,1.59,black);
  // Glazing, painted pillars and roof meet at the same four corners.
  // Trimming to the sill ends keeps the bright strip off the sloped bonnet.
  profile([[tail,belt],[cowl,belt],[front,top],[rear,top]],-.79,1.58,glass);
  profile([[rear,top],[front,top],[front-.107,h],[rear+.1,h]],-.81,1.62,colour);
  const wheel=new T.CylinderGeometry(1,1,1,16).rotateX(Math.PI/2);
  for(const s of [-1,1]){
    const z=s*.8-.01;
    profile([[cowl-.13,belt],[cowl,belt],[front,top],[front-.1,top]],z,.02,colour);
    profile([[tail,belt],[tail+.16,belt],[rear+.135,top],[rear,top]],z,.02,colour);
    box(-.23,(belt+top)/2,s*.794,.098,top-belt,.024,black);
    box((tail+cowl)/2,belt-.026,s*.88,cowl-tail,.023,.012,silver);
    box(0,.263,s*.878,2*axle-.75,.105,.032,black);
    box(.953,.989,s*.86,.103,.065,.16,black);
    profile([[.877,.976],[.985,.976],[1.014,1.025],[.975,1.076],[.877,1.076]],s*.976-.085,.17,colour);
    box(.875,1.026,s*.976,.008,.076,.139,glass);
    for(const x of [-1.08,-.07])box(x,.814,s*.886,.174,.035,.026,silver);
    for(const t of [-1,1]){
      const x=t*axle;
      solid(wheel,x,.332,s*.806,.334,.334,.223,black);
      solid(wheel,x,.332,s*.922,.222,.222,.019,silver);
      solid(wheel,x,.332,s*.936,.114,.114,.022,0x535a63);
      box(t*(L-.013),.671,s*.637,.058,.139,.421,t===1?0xe1edf3:0x9e1424);
      box(t*(L+.018),.653,s*.588,.008,.031,.235,t===1?0xfff5cd:0xffbcb0);
    }
    box(s*L,.451,0,.04,.222,s>0?1.33:.64,black);
    box(s*(L-.073),.269,0,.14,.073,1.61,black);
    if(s===1)for(const y of [.395,.446,.497])box(L+.024,y,0,.012,.014,1.27,0x50545b);
    box(-.23,.612,s*.88,.012,.585,.008,0x414145);
    box(.923,.612,s*.88,.012,.585,.008,0x414145);
    box(s*(L+.032),.484,0,.034,.128,.496,s>0?0xf0f0e9:0xf4b633);
  }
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
    colour:c,type:i%3,geometry:vehicle(T,paint,c,i%3),detail:buildCar(paint,c,i%3,i),matrices:[]
  }));
  const pool=motorPool(T,root,buildings,paint),premium=new Map();
  function sports(model,colour){
    const key=model.name+'-'+colour;
    if(!premium.has(key))premium.set(key,buildPerformanceCar(paint,model,colour));
    return premium.get(key);
  }
  // Use the normal driving rig and a separate mesh for the computer.
  // Reuse the same pair across restarts without moving any campus cars.
  let racers;
  buildings.raceCars=()=>{
    const coupe=models.find(model=>model.name==='sports coupé');
    return racers??={
      player:pool.car(new T.Matrix4(),null,sports(coupe,0xffb309).detail,1,true),
      rival:sports(coupe,0x057ad4),
      paint
    };
  };
  function store(i,body){
    const frame=draw.matrix.clone(),e=frame.elements;
    const small=i%3===0;
    const finish=inside([data.edge],e[12],e[14])&&
      (bayFinish(e[12],e[14],small)??fleetFinish(e[12],e[14],small));
    let variant=variants[i];
    if(finish?.special){
      const [model,spec]=smallVehicle(T,paint,finish);
      // Shrink the bay collider to the actual bike or cart. In particular
      // leave the area next to a parked bike clear for mounting on foot.
      const xs=body.rings[0].map(p=>p[0]),zs=body.rings[0].map(p=>p[1]);
      buildings.grid.remove(body,Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs));
      const base=body.base;
      const bounds=obstacle(0,0,2*spec.length,2*spec.width,base+spec.height,base);
      pool.special(frame,bounds,model,spec);
      return;
    }
    if(finish){
      const {model,colour}=finish;
      variant=sports(model,colour);
      body.top=e[13]+model.height;
    }
    variant.matrices.push(pool.car(frame,body,variant.detail,i%3));
  }
  // Landmark builders supply the surveyed bay and the original paint.
  // Keep common cars instanced and retain the cab and decals of special models.
  for(const {frame,body,spec,model} of buildings.vehicles??[]){
    if(model){pool.special(frame,body,model,spec);continue}
    const {colour,type}=spec;
    let variant=variants.find(v=>v.colour===colour&&v.type===type);
    if(!variant){
      variant={colour,type,geometry:vehicle(T,paint,colour,type),detail:buildCar(paint,colour,type,variants.length),matrices:[]};
      variants.push(variant);
    }
    variant.matrices.push(pool.car(frame,body,variant.detail,type));
  }
  for(const [id,flat] of activeLots){
    if(id===kioskLot){stats.push([id,kioskCars.length]);continue}
    if(id===collegeLot){stats.push([id,collegeCars.length]);continue}
    if(id===mathsLot){stats.push([id,mathsCars.length]);continue}
    if(id===yardLot){stats.push([id,yardCars.length]);continue}
    if(id===clinicLot){stats.push([id,clinicCars.length+serviceCars.length]);continue}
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
    const pembrokeLot=id===196563451||id===386249593;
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
          if(pembrokeLot&&inPembrokeYards(X,Z))return false;
          // Keep the Nuffield steps, Physiology doors and their approaches
          // clear.
          if(id===24729742&&(electronicsApron(X,Z)||inLibraryCourt(X,Z)))return false;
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
        // The boundary divides these lots. Keep both ends of the painted
        // lines inside it as well as the centre of the car.
        if(pembrokeLot){
          for(const du of [-1.3,1.3])for(const dv of [-2.38,2.38])
            if(!inside([data.edge],...project(u+du,v+dv)))return false;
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
    if(id===24729742){
      draw.orient(libraryRear);
      for(const {x,z,angle,model} of libraryBays)if(model!==null){
        parked(x,z,angle,model);
        count++;
      }
      draw.orient(labFront);
      for(const [u,v,dir,i] of labBays)if(i!==null){
        parked(u,v,dir*Math.PI/2,i);
        count++;
      }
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
  practiceBays.forEach((u,j)=>parked(u,4.44,Math.PI,[2,6,1,4,7,3][j]));
  smithBays.forEach((u,j)=>parked(u,-4.29,0,[4,1,0,5,3,1,2][j]));
  draw.orient(line([0,0],[1,0]));
  for(const cars of lotCars.values())for(const car of cars)parked(...car);
  for(const car of [...yardCars,...roadCars])parked(...car);
  for(const car of [...clinicCars,...serviceCars])parked(...car);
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
  for(const car of collegeCars)parked(...car);
  for(const car of [[491.14,94.8,-1.42,1],[496.18,95.8,-1.32,4]])parked(...car);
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
  draw.orient(southPeach);
  for(const car of mathsCars)parked(...car);
  draw.orient(peach);
  for(const car of kioskCars)parked(...car);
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
  hillBus(T,paint,draw,pool,buildings.heightAt);
  // Only extend the draw list after bay allocation. Adding finishes must
  // never change the random model indices or the size of an existing bay.
  variants.push(...premium.values());
  // Batch all paint variants together for the contact pass. The
  // active vehicle carries its own copy, so nothing stays in the old bay.
  const {geometry:plane,material:shade}=vehicleShadow(T);
  const contacts=new T.InstancedMesh(plane,shade,variants.reduce((n,v)=>n+v.matrices.length,0));
  contacts.name='Parked car shadows';
  contacts.userData.mobile=true;
  contacts.frustumCulled=false;
  root.add(contacts);
  const frame=new T.Matrix4(),scale=new T.Vector3();
  const fleets=[],windows=clearGlass(T,1,1.4);
  // A remote driver borrows existing buffers and reserves one physical bay.
  buildings.rideLibrary={rides:buildings.rides,paint,windows,bike:pool.bike,
    scooters:buildings.interactions?.filter(item=>item.kind==='scooter')??[],
    scooter:buildings.scooterPreview,raceCars:buildings.raceCars};
  for(const {geometry,matrices,detail} of variants){
    if(!matrices.length)continue;
    detail.distant=geometry;
    const near=nearbyCars(root,paint,windows,detail,matrices.length);
    const cars=new T.InstancedMesh(geometry,paint,matrices.length);
    fleets.push({cars,near,matrices});
    cars.userData.mobile=true;
    cars.name='Parked vehicles';root.add(cars);
  }
  // Keep a detailed cabin within walking distance and a lightweight
  // silhouette beyond it. Refresh on movement or a change of vehicle.
  const last=new T.Vector3(Infinity,0,0);
  let previousRange=0;
  root.userData.update=(camera,range=0)=>{
    if(!pool.dirty&&last.distanceToSquared(camera)<9*9&&Math.abs(previousRange-range)<25&&!!range===!!previousRange)return;
    previousRange=range;
    const reach=Math.max(250,range)**2;
    pool.dirty=false;
    last.copy(camera);
    let count=0;
    for(const {cars,near,matrices} of fleets){
      let n=0,detailed=0;
      for(const car of matrices)if(!car.active&&!car.sharedDriver){
        const p=car.point;
        const d=range?(p.x-camera.x)**2+(p.z-camera.z)**2:p.distanceToSquared(camera);
        if(d<reach){
          if(d<cabinRangeSquared)near.add(detailed++,car.frame);
          else cars.setMatrixAt(n++,car.frame);
          frame.copy(car.frame).scale(scale.set(car.length,1,car.width));
          frame.elements[13]+=.042;
          contacts.setMatrixAt(count++,frame);
        }
      }
      near.flush(detailed);
      refreshParkedBounds(cars,n);
      if(n)cars.instanceMatrix.needsUpdate=true;
    }
    for(const {model,ride} of pool.models){
      const p=ride.point;
      model.visible=!ride.sharedDriver&&(ride.active||(p.x-camera.x)**2+(p.z-camera.z)**2<reach);
    }
    contacts.count=count;contacts.instanceMatrix.needsUpdate=true;
  };
  root.userData.update(new T.Vector3());
  root.userData.occupancy=stats;
  return root;
}
