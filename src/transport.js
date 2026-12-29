import {CycleFleet} from './parked-instances.js';
import {bayKey} from './online-ride.js';
import {rollingCabin} from './car-cabin.js';
import {seatView} from './vehicle-views.js';
import {seatFrame} from './relief.js';
// Parking uses +X for the nose. The player and camera use -Z for forward.
import {exterior} from './landmarks/exterior.js';
import {bicycle} from './landmarks/bicycle.js';
import {vehicleShadow} from './vehicle-shadow.js';
import {beacons} from './response-cars.js';
import {performanceEffects} from './performance-effects.js';

// Keep cabins detailed over the same distance for parked and visiting cars.
export const cabinRangeSquared=48*48;

// One set of moving details is shared between the different body styles.
export function carDetails(T,car,paint){
  const wheels=[],stock=exterior(T,null,{paint});
  for(let i=0;i<3;i++)stock.piece(0,0,0,.394,.04,.012,0xc8d1d6,i*Math.PI/3);
  stock.finish('Standard wheel');
  const standard=stock.root.children[0].geometry;
  for(const side of [-1,1])for(const end of [-1,1]){
    const wheel=new T.Mesh(standard,paint);
    car.add(wheel);
    wheels.push({wheel,end,side});
  }
  const canvas=document.createElement('canvas');
  canvas.width=384;canvas.height=90;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#ffcd44';ctx.fillRect(0,0,384,90);
  ctx.fillStyle='#121c23';ctx.font='bold 75px sans-serif';ctx.textAlign='center';
  ctx.fillText('LV26 UOL',192,72,340);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const plate=new T.Mesh(new T.PlaneGeometry(.485,.118),new T.MeshBasicMaterial({map}));
  plate.rotation.y=-Math.PI/2;
  car.add(plate);
  return {
    load(length,{layout,spokes}){
      plate.position.set(-length-.052,spokes?.473:.484,0);
      for(const {wheel,end,side} of wheels){
        wheel.geometry=spokes??standard;
        wheel.position.set(end*(length-.62),layout.radius??.332,side*(spokes?.929:.936));
      }
    },
    roll(angle){for(const {wheel} of wheels)wheel.rotation.z=-angle}
  };
}

// Only the active cycle needs joints. Parked cycles still share one mesh.
export function movingBicycle(T,paint){
  const model=exterior(T,null,{paint}),parts={};
  bicycle(T,model,(name,x,y)=>{
    model.finish(name);
    const mesh=model.root.children.at(-1);
    mesh.geometry.translate(-x,-y,0);
    mesh.position.set(x,y,0);
    parts[name]=mesh;
  })();
  model.finish('Bicycle frame');
  const {crank,leftPedal,rightPedal}=parts;
  crank.attach(leftPedal);
  crank.attach(rightPedal);
  return {bike:model.root,animate:cycleAnimator(parts)};
}

// Bind each rider to their own joints, sharing the existing cycle buffers.
export function cycleAnimator({frontWheel,rearWheel,crank,leftPedal,rightPedal}){
  return function animate({roll,phase,steer}){
    rearWheel.rotation.z=frontWheel.rotation.z=-roll;
    frontWheel.rotation.y=steer*.32;
    crank.rotation.z=-phase*2*Math.PI;
    // The pedals orbit with the crank but remain flat under the shoes.
    leftPedal.rotation.z=rightPedal.rotation.z=-crank.rotation.z;
  }
}

export function motorPool(T,root,buildings,paint){
  const grid=buildings.grid,rides=buildings.rides=[];
  const axis=new T.Matrix4().makeRotationY(Math.PI/2),angles=new T.Euler();
  const pool={dirty:false,models:[],special,
    car(frame,body,mesh,trim,temporary=false){
      const {name,speed,turnRadius,acceleration,radius,height,length,response,sport,drift}=mesh.layout;
      const ride=register('car',frame,body,mesh,length??(trim===0?1.94:2.21),.91,
        {name,speed,turnRadius,acceleration,radius,response,height:height??[1.48,1.41,1.66][trim]},false,temporary);
      if(sport){
        ride.shiftAction=drift?'drift':'pops';
        ride.effects=effects;
      }
      return ride;
    }};
  const car=new T.Group(),lights=new T.Group(),lamps=new T.MeshBasicMaterial({color:0xff2920});
  const effects=performanceEffects(T,car,root);
  const cabin=rollingCabin(car,paint);
  const lightbar=beacons(T,car);
  const {geometry,material}=vehicleShadow(T);
  const shadow=new T.Mesh(geometry,material);
  shadow.name='Driven car shadow';
  shadow.position.y=.042;
  const headlights=new T.Group(),white=new T.MeshBasicMaterial({color:0xfff6da});
  car.add(lights,headlights,shadow);
  const details=carDetails(T,car,paint);
  for(const sign of [-1,1]){
    const lamp=new T.Mesh(new T.BoxGeometry(.02,.106,.41),lamps);
    lamp.position.set(0,0,.637*sign);
    lights.add(lamp);
    const front=new T.Mesh(lamp.geometry,white);
    front.position.copy(lamp.position);
    headlights.add(front);
  }
  const {bike,animate}=movingBicycle(T,paint);
  pool.bike=bike;
  for(const object of [bike,car]){
    object.traverse(o=>{o.userData.mobile=true});
    object.matrixAutoUpdate=false;
    object.visible=false;
    root.add(object);
  }
  const staticBike=exterior(T,null,{paint});
  bicycle(T,staticBike)();
  staticBike.finish('Cycle');
  const racks=buildings.bikes??[];
  const bikes=new CycleFleet('Campus · bicycles',racks.length);
  root.add(bikes);
  const hidden=new T.Matrix4().makeScale(0,0,0);
  for(const [i,{frame,body,accessories}] of racks.entries()){
    const e=frame.elements,base=buildings.heightAt(e[12],e[14]);
    // Some racks are built in a local frame, then lifted with the courtyard.
    if(Math.abs(e[13]-base)>.65)e[13]=base;
    e[13]=buildings.walks.level(e[12],e[14],e[13]);
    const ride=register('bike',frame,body,i,.855,.16);
    // Hire baskets and wheel guards travel with their own bike.
    if(accessories){
      const trim=exterior(T,null,{paint});
      accessories(trim);
      trim.finish('Hire bike fittings');
      const fittings=trim.root.children[0];
      fittings.matrixAutoUpdate=false;
      fittings.matrix=frame;
      fittings.userData.mobile=true;
      root.add(fittings);
      ride.fittings=fittings;
    }
    bikes.setMatrixAt(i,frame);
  }
  bikes.finish(staticBike.root.children[0].geometry,paint);

  // Unlike regular cars, a bus or machine keeps the same local meshes
  // while parked and in motion. The entire rig follows a single frame.
  function special(frame,body,model,spec){
    const ride=register('car',frame,body,model,spec.length,spec.width,spec,true);
    const shade=new T.Mesh(geometry,material);
    shade.scale.set(spec.contactLength??spec.length,1,spec.width);
    shade.position.set(spec.contactX??0,.042,0);
    model.add(shade);
    if(spec.lights){
      const [z,y,rear=spec.length+.035]=spec.lights,brakes=new T.Group();
      for(const side of [-1,1]){
        const light=new T.Mesh(new T.BoxGeometry(.026,.116,.16),lamps);
        light.position.set(-rear,y,side*z);
        brakes.add(light);
      }
      brakes.visible=false;
      model.add(brakes);
      ride.brakes=brakes;
    }
    model.name=spec.name;
    model.matrixAutoUpdate=false;
    model.matrix.copy(frame);
    model.traverse(o=>{o.userData.mobile=true});
    root.add(model);
    pool.models.push({model,ride});
  }

  function register(kind,frame,body,asset,length,width,spec={},custom=false,temporary=false){
    const isCar=kind==='car',moving=custom?asset:isCar?car:bike;
    seatFrame(frame,buildings.shift,length*.65,width);
    const point=new T.Vector3().setFromMatrixPosition(frame);
    const ride={...spec,kind,point,length,width,frame,body,temporary,active:false,
      bay:temporary?null:bayKey(kind,point),reserve,parkShared,resetBay,
      cabin:isCar?(custom?asset.userData.cabin:asset.layout):null,
      yaw:Math.atan2(-frame.elements[2],frame.elements[0])-Math.PI/2,pickup,place,park};
    // Layouts are shared between cars of the same trim. Keep bespoke bus
    // passenger seats and machine cameras supplied by their builders.
    if(ride.cabin)ride.cabin.views??=[seatView(ride.cabin)];
    if(isCar)ride.setLights=(on,state)=>{
      const brakes=custom?ride.brakes:lights;
      if(custom)asset.userData.setLights?.(on,state);
      else headlights.visible=on;
      if(ride.response)lightbar(ride.signals&&ride.cabin.top,ride.flashTime);
      if(brakes)brakes.visible=on||state.braking||state.speed<-.02;
    };
    if(!temporary){
      rides.push(ride);
      // The activity banner borrows existing meshes, never a second fleet.
      ride.preview=isCar?asset:staticBike.root;
    }
    // The pool's steering wheel, lamps and moving body belong to the local
    // driver. A guest removes only their own parked instance and footprint.
    let home;
    function takeOut(){
      if(!home&&!temporary)home={frame:frame.clone(),body:ride.body,yaw:ride.yaw};
      if(ride.body){
        const xs=ride.body.rings[0].map(p=>p[0]),zs=ride.body.rings[0].map(p=>p[1]);
        grid.remove(ride.body,Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs));
        ride.body=null;
      }
      if(isCar)pool.dirty=true;
      else bikes.setMatrixAt(asset,hidden);
    }
    function reserve(driver){
      if(ride.active||temporary)return;
      takeOut();
      ride.sharedDriver=driver;
      if(custom)moving.visible=false;
      if(ride.fittings)ride.fittings.visible=false;
    }
    function pickup(){
      takeOut();
      ride.active=true;
      ride.effects?.reset();
      if(isCar){
        if(ride.response){ride.signals=0;ride.flashTime=0}
        if(!custom){
          cabin.load(asset);
          details.load(length,asset);
          shadow.scale.set(length,1,width);
          lights.position.set(-length-(asset.spokes?.041:.024),asset.spokes?asset.layout.belt-.139:.675,0);
          lights.scale.y=asset.spokes?.54:1;
          const y=asset.spokes?(asset.layout.sport?.56:asset.layout.belt-.192)+.016:.675;
          headlights.position.set(length+(asset.spokes?.032:.024),y,0);
          headlights.scale.y=asset.spokes?.32:1;
        }
      }
      moving.visible=true;
    }
    function place(pos,yaw,state){
      ride.yaw=yaw;
      point.copy(pos);
      frame.makeRotationFromEuler(angles.set(state.pitch,yaw,state.bank,'YXZ'));
      frame.multiply(axis);
      frame.setPosition(pos.x,pos.y+(isCar?.046:.013),pos.z);
      moving.matrix.copy(frame);
      moving.matrixWorldNeedsUpdate=true;
      if(isCar){
        if(!custom){
          details.roll(state.roll);cabin.steer(state.steer);
        }
        else moving.userData.animate?.(state);
        lamps.color.setHex(state.braking?0xff251c:state.speed<-.02?0xfff7dd:0xc91b13);
      }else{
        if(ride.fittings)ride.fittings.matrixWorldNeedsUpdate=true;
        animate(state);
      }
    }
    function park(){
      ride.effects?.reset();
      ride.active=false;
      moving.visible=custom;
      if(temporary)return; // A race loan never occupies a parking bay or the collision grid.
      if(custom)asset.userData.setLights?.(false);
      if(ride.response){ride.signals=0;lightbar(0)}
      if(ride.brakes)ride.brakes.visible=false;
      putBack();
    }
    function parkShared(pose){
      if(ride.active||temporary)return;
      if(!ride.sharedDriver)takeOut();
      if(pose){
        point.fromArray(pose);
        ride.yaw=pose[3];
        frame.makeRotationY(ride.yaw+Math.PI/2);
        frame.setPosition(point.x,point.y+(isCar?.046:.013),point.z);
      }
      putBack();
    }
    function resetBay(){
      if(!home||ride.active)return;
      takeOut();
      frame.copy(home.frame);
      point.setFromMatrixPosition(frame);
      ride.yaw=home.yaw;
      putBack(home.body);
      home=null;
    }
    function putBack(original){
      ride.sharedDriver=null;
      if(custom){
        moving.matrix.copy(frame);
        moving.matrixWorldNeedsUpdate=moving.visible=true;
      }
      if(ride.fittings)ride.fittings.matrixWorldNeedsUpdate=ride.fittings.visible=true;
      if(isCar)pool.dirty=true;
      else bikes.setMatrixAt(asset,frame);
      const ring=original?.rings[0]??[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{
        const p=new T.Vector3(u*length,0,v*width).applyMatrix4(frame);
        return [p.x,p.z];
      });
      const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
      ride.body=original??{absolute:true,rings:[ring],base:point.y-.08,top:point.y+(ride.height??1.07)};
      grid.add(ride.body,Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs));
    }
    return ride;
  }
  return pool;
}
