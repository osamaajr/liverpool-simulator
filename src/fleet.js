import {hash} from './geom.js';
import {sportFleet} from './sport-fleet.js';
import {adventureFleet} from './adventure-fleet.js';
import {responseCars} from './response-cars.js';
import {motorcycles,buildMotorcycle} from './motorcycles.js';
import {campusCart,buildCampusCart} from './campus-cart.js';
import {doubleDecker,buildDoubleDecker} from './double-decker.js';
import {hillFront,busStops,kerbAt} from './landmarks/brownlow-plan.js';

const models=[...sportFleet,...adventureFleet];
const compact=models.filter(m=>m.length===1.94),standard=models.filter(m=>m.length===2.21);
const rally=compact.find(m=>m.drift);

// Substitute existing surveyed bays with clear approaches. Keep the emergency
// vehicles near the hospital and put both finishes of each two-wheeler in town.
const assigned=[
  [-211.83,-182.5,'police car'],[216.4,-168.67,'paramedic SUV'],
  [10.63,-77.17,'motorbike'],[336.01,448,'motorbike',1],
  [237.1,87.48,'moped'],[21.54,390.34,'moped',1],
  [136.21,-179.72,'scrambler'],[162.1,628.6,'scrambler',1],
  [127.91,187.26,'campus cart'],[141.54,-53.7,'campus cart',1]
];
const named=new Map([...responseCars,...motorcycles,campusCart].map(m=>[m.name,m]));

// Never advance the placement RNG. Colour and body choice are stable across
// reloads, and an ordinary compact space only takes a compact car.
export function fleetFinish(x,z,small){
  const bay=assigned.find(([u,v])=>Math.abs(x-u)<.17&&Math.abs(z-v)<.17);
  if(bay){
    const model=named.get(bay[2]),colour=model.colours?.[bay[3]??0];
    return {model,colour,special:!model.response};
  }
  const fraction=hash([Math.round(x*100),Math.round(z*100),'fleet']);
  // The extra rally colours only replace anonymous compact cars. Existing
  // sports cars, special vehicles and parking footprints stay in place.
  if(small&&fraction>=.18&&fraction<.29){
    return {model:rally,colour:rally.colours[fraction<.235?2:3]};
  }
  if(fraction>=.18)return null;
  const list=small?compact:standard;
  const choice=fraction/.18*list.length;
  const model=list[Math.floor(choice)];
  return {model,colour:model.colours[choice%1<.5?0:1]};
}

export function smallVehicle(T,paint,{model,colour}){
  if(model===campusCart)return [buildCampusCart(T,paint,colour),model];
  const spec={...model,colour,motorcycle:true,driver:0};
  const group=buildMotorcycle(T,paint,spec);
  group.userData.cabin=spec;
  return [group,spec];
}

// Westbound, towards the rear of the marked stop where the road is
// wider relative to the racing line. Keep both passing lanes clear.
export function hillBus(T,paint,draw,pool,heightAt){
  const stop=busStops.find(stop=>stop.side===-1);
  const u=stop.to-doubleDecker.length-1;
  const v=kerbAt(u,stop.side)-doubleDecker.width-.14;
  draw.orient(hillFront);
  draw.local(u,v,Math.PI,()=>{
    const [x,z]=hillFront.xy(u,v),base=heightAt(x,z),e=draw.matrix.elements;
    e[13]=base+.046;
    const {length,width,height,axle}=doubleDecker;
    e[1]=(heightAt(...hillFront.xy(u-axle,v))-heightAt(...hillFront.xy(u+axle,v)))/(2*axle);
    const body=draw.obstacle(0,0,2*length,2*width,base+height,base);
    pool.special(draw.matrix.clone(),body,buildDoubleDecker(T,paint),doubleDecker);
  });
}
