import {CycleFleet} from '../parked-instances.js';
import {bayKey} from '../online-ride.js';
import {seatFrame} from '../relief.js';
import {entryScooters} from './chatham-lane-plan.js';
import {crossing,flagsY,scooters as oxfordScooters} from './oxford-plan.js';
import {streetPoint} from './pleasant-road.js';
import {engineeringScooters,hillFront} from './brownlow-plan.js';
import {squareScooters} from './square-bay.js';
import {cycleScooters} from './clinical-plan.js';
import {scooterRow} from './pembroke-plan.js';
import {cycleGreen} from './bicycle.js';
import {exterior,line} from './exterior.js';

// Parked scooters share the same local frame. The deck runs towards +x,
// with the stand and brake cable on the rider’s left.
function scooterFrame(T,paint){
  const green=cycleGreen,lime=0x87ee6b;
  const bike=exterior(T,null,{paint});
  const {solid,box,piece,rod}=bike;
  const rubber=0x191e23,metal=0x384447,silver=0xbac2bd;
  const pi=Math.PI,tyre=new T.TorusGeometry(.101,.035,6,16);
  const hub=new T.CylinderGeometry(1,1,1,14).rotateX(pi/2);
  const guard=new T.TorusGeometry(.142,.016,4,13,pi*.94).rotateZ(.16);
  const cable=new T.TubeGeometry(new T.CatmullRomCurve3([
    new T.Vector3(.235,1.184,-.172),new T.Vector3(.368,1.039,-.099),
    new T.Vector3(.354,.927,-.056),new T.Vector3(.315,.895,-.015)
  ]),10,.006,4,false);
  function disc(x,y,r,d,col){solid(hub,x,y,0,r,d,r,col)}
  for(const u of [-.456,.456]){
    solid(tyre,u,.159,0,1,1,1,rubber);
    disc(u,.159,.082,.055,metal);
    disc(u,.159,.061,.066,silver);
    disc(u,.159,.047,.073,metal);
    for(const s of [-1,1]){
      rod(u,.159,.044*s,u*.665,.141,.055*s,.022,green);
      if(u>0)rod(u,.16,.047*s,.41,.321,.034*s,.023,metal);
    }
    disc(u,.159,.017,.129,silver);
  }
  box(0,.132,0,.729,.082,.151,green);
  box(0,.182,0,.73,.028,.157,rubber);
  box(0,.151,0,.491,.027,.157,0xc9f4c6);
  solid(guard,-.456,.159,0,1,1,2.665,metal);
  box(-.587,.233,0,.032,.04,.082,0xff4139);
  for(let k=-2;k<=2;k++)box(-.042,.198,.025*k,.503,.005,.008,metal);
  piece(.36,.232,0,.219,.077,.106,green,.912);
  rod(.441,.235,0,.238,1.19,0,.039,green);
  rod(.418,.32,0,.402,.405,0,.043,rubber);
  rod(.321,.796,0,.28,.994,0,.044,metal);
  rod(.274,1.023,0,.259,1.094,0,.041,lime);
  rod(.252,1.137,0,.233,1.227,0,.052,rubber);
  solid(cable,0,0,0,1,1,1,rubber);
  box(.255,1.195,0,.123,.082,.12,metal);
  box(.295,1.159,0,.033,.035,.068,green);
  disc(.259,1.196,.016,.143,silver);
  box(.318,1.195,0,.012,.046,.074,0xe0edd6);
  piece(.212,1.228,0,.112,.027,.083,rubber,.32);
  rod(.228,1.193,-.285,.228,1.193,.285,.017,rubber);
  for(const s of [-1,1]){
    rod(.228,1.193,s*.172,.228,1.193,s*.293,.025,rubber);
    rod(.243,1.184,s*.137,.279,1.17,s*.242,.009,metal);
  }
  rod(-.171,.138,-.052,-.241,.023,-.17,.012,rubber);
  bike.finish('Scooter frame');
  return bike.root.children[0].geometry;
}

function crownCorner(){
  // Two staggered ranks alongside the lawn, with an aisle between them.
  // Leave the approach to the directory open between the groups.
  const places=[],rail=line([241.01,19.12],[253.81,17.93]);
  const turn=[-.08,.03,.07,-.05,.06,-.02,.09,-.07];
  for(const row of [0,1])for(let i=0;i<11;i++){
    const u=1.49+i*.704+.21*row,v=1.03+row*2.63+.087*Math.sin(i*2+row);
    places.push([...rail.xy(u,v),rail.angle-Math.PI/2+(row?-.14:.18)+turn[(i+3*row)%8]]);
  }

  // Use the gaps in the Sheffield stands along Crown Street. Keep the
  // entire strip of grey paving between the stands and the road free.
  const stands=line([251.23,10.82],[255.03,17.46]);
  for(let i=0;i<9;i++){
    places.push([...stands.xy((i-1.5)*1.092,-.17+.08*Math.sin(i*2)),
      stands.angle+Math.PI/2+turn[i%8]]);
  }

  // Splay the handlebars around the end of the rail, inside the corner.
  // The gap between the arcs connects the directory to the cycle stands.
  for(const [radius,start,step] of [[2.04,.04,.35],[4.46,.64,.168]]){
    for(let i=0;i<6;i++){
      const a=start+i*step,r=radius+.075*Math.sin(3*i+start);
      places.push([253.6+r*Math.cos(a),17.79+r*Math.sin(a),-a+turn[i]]);
    }
  }
  return places;
}

export function scooters(T,model,{art,decals,canvas,texture,paint},buildings){
  const {local,orient,solid,box,obstacle,post,face}=model;
  const metal=0x384447,silver=0xbac2bd;
  const plane=new T.PlaneGeometry(),tilt=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2);
  const shade=canvas(128,64);
  shade.scale(2,1);
  const grad=shade.createRadialGradient(32,32,8,32,32,32);
  grad.addColorStop(0,'#190d0d69');grad.addColorStop(.7,'#1e161533');grad.addColorStop(1,'#1e161500');
  shade.fillStyle=grad;shade.fillRect(0,0,64,64);
  const shadow=new T.MeshBasicMaterial({map:texture(shade),transparent:true,depthWrite:false});
  const fan=[
    [-14.65,6.05,.28],[-13.41,5.78,.67],[-12.52,6.08,.97],[-11.453,5.701,.504],
    [-10.98,4.124,.12],[-10.19,5.47,.97],[-9.27,5.63,1.22],[-8.41,5.64,1.02],
    [-7.36,5.94,.84],[-6.73,5.47,1.16],[-5.68,5.83,.7],[-4.57,5.35,1.15],
    [-2.59,5.64,.78],[-1.16,5.07,.34],[.28,5.44,1.24],[1.29,5.39,.98],
    [4.42,5.18,1.16],[5.35,5.26,1.4],[6.07,5.21,1.31],[8.52,5.03,.37],
    [12.47,5.19,1.14],[14.81,4.95,.79],[15.69,5.21,.93],[16.61,5.32,1.17],
    [20.26,5.46,1.51],[22.8,5.17,1.37],[23.58,5.18,1.13]
  ];
  const west=Array.from({length:9},(_,i)=>[-47.89-.12*Math.sin(i),73.52+i*.711,.28*Math.sin(i*3.6)]);
  const victoria=[11,11.86,12.68,15.78,16.56,17.41,18.15,19.07,20.02,33.4].map((x,i)=>[x,1.18+.052*Math.sin(i),.927+.235*Math.cos(i*3)]);
  // Along the Sphinx hedge, keep the outer half of the pavement clear.
  const sphinx=[99.1,99.91,100.73,101.56,103.28,104.21,105.13].map((d,i)=>
    [...streetPoint(d,-6.41),-.39+.115*Math.cos(3*i)]);
  // Each parking position drives the rendered instance, soft shadow and
  // player collision. The wheel and cable geometry is uploaded only once.
  const hillParking=[[290.28,34.36,-.36]];
  const streetParking=[...scooterRow,...cycleScooters,...hillParking,...crownCorner(),...entryScooters];
  const count=fan.length+squareScooters.length+west.length+victoria.length+
    engineeringScooters.length+sphinx.length+oxfordScooters.length+streetParking.length;
  const bikes=new CycleFleet('Campus · green scooters',count);
  buildings.scooterPreview={parked:scooterFrame(T,paint)};
  const shadows=new T.InstancedMesh(plane,shadow,count);
  const offset=new T.Matrix4().compose(new T.Vector3(0,.032,0),tilt,new T.Vector3(1.789,.638,1));
  const frame=new T.Matrix4(),shadeFrame=new T.Matrix4(),slope=new T.Matrix4();
  const hidden=new T.Matrix4().makeScale(0,0,0);
  shadows.userData.mobile=true;
  function scooter(index,matrix){
    const point=new T.Vector3();
    const body={absolute:true};
    let home,parked=false;
    const target={kind:'scooter',point,pickup,ride,park,reserve,parkShared,resetBay};
    // Move the original instance and its shadow together, even far from the rack.
    function place(transform){
      point.setFromMatrixPosition(transform);
      target.yaw=Math.atan2(-transform.elements[2],transform.elements[0])-Math.PI/2;
      bikes.setMatrixAt(index,transform);
      shadows.setMatrixAt(index,shadeFrame.multiplyMatrices(transform,offset));
      shadows.instanceMatrix.needsUpdate=true;
      shadows.boundingSphere=null;
    }
    function park(){
      target.active=false;
      parked=true;
      bikes.getMatrixAt(index,frame);
      const ring=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{
        const p=new T.Vector3(.538*u,0,.116*v).applyMatrix4(frame);
        return [p.x,p.z];
      });
      const {x,y,z}=point;
      Object.assign(body,{rings:[ring],base:y,top:y+1.25});
      buildings.grid.add(body,x-.56,z-.56,x+.56,z+.56);
    }
    function pickup(){
      target.active=true;
      detach();
    }
    function detach(){
      if(!parked)return;
      if(!home){home=new T.Matrix4();bikes.getMatrixAt(index,home)}
      const {x,z}=point;
      buildings.grid.remove(body,x-.56,z-.56,x+.56,z+.56);
      parked=false;
    }
    function reserve(driver){
      if(target.active)return;
      detach();
      target.sharedDriver=driver;
      bikes.setMatrixAt(index,hidden);
      shadows.setMatrixAt(index,hidden);
      shadows.instanceMatrix.needsUpdate=true;
    }
    function parkShared(pose){
      if(target.active)return;
      detach();
      if(pose)place(frame.makeRotationY(pose[3]+Math.PI/2).setPosition(pose[0],pose[1],pose[2]));
      else place(frame.makeRotationY(target.yaw+Math.PI/2).setPosition(point));
      target.sharedDriver=null;
      park();
    }
    function resetBay(){
      if(target.active||!home)return;
      detach();
      place(home);
      target.sharedDriver=null;
      park();
      home=null;
    }
    function ride(pos,yaw,grounded=true){
      frame.makeRotationY(yaw+Math.PI/2);
      const x=pos.x-.12*Math.sin(yaw),z=pos.z-.12*Math.cos(yaw);
      frame.setPosition(x,pos.y,z);
      let pitch=0;
      if(grounded&&buildings.surface){
        const dx=.456*frame.elements[0],dz=.456*frame.elements[2];
        const front=buildings.surface(x+dx,z+dz,pos.y),rear=buildings.surface(x-dx,z-dz,pos.y);
        // Do not follow the far end of a drop while jumping off a kerb.
        if(Math.abs(front-rear)<.27&&Math.abs(pos.y-(front+rear)*.5)<.15){
          pitch=Math.atan2(front-rear,.912);
          frame.multiply(slope.makeRotationZ(pitch));
          frame.elements[13]=(front+rear)*.5;
        }
      }
      place(frame);
      return pitch;
    }
    // Seat both tyres and the contact shadow at the raised rack level.
    if(buildings.walks){
      const {x,y,z}=point.setFromMatrixPosition(matrix);
      matrix=matrix.clone().setPosition(x,buildings.walks.level(x,z,y),z);
    }
    seatFrame(matrix,buildings.shift,.45,.15);
    place(matrix);
    park();
    target.bay=bayKey('scooter',point);
    (buildings.interactions??=[]).push(target);
  }
  let slot=0;
  function row(positions){
    for(const [x,z,a] of positions)local(x,z,a,()=>{
      scooter(slot++,model.matrix);
    });
  }
  model.matrix.identity();
  row(squareScooters);
  orient(line([83.9,33.4],[125.4,29.7]));
  row(fan);
  const parking=model.matrix.clone();
  model.matrix.identity();row(west);
  orient(line([-12.9,49],[54.1,41.3]));row(victoria);
  orient(hillFront);row(engineeringScooters);
  model.matrix.identity();row(sphinx);
  orient(crossing);model.matrix.elements[13]=flagsY;row(oxfordScooters);
  for(const [x,z,yaw] of streetParking){
    model.matrix.makeRotationY(yaw).setPosition(x,buildings.heightAt(x,z)+.035,z);
    scooter(slot++,model.matrix);
  }
  bikes.finish(buildings.scooterPreview.parked,paint);
  model.root.add(bikes,shadows);model.matrix.copy(parking);
  // Parking marker, solar panel and two service cabinets.
  local(-10.206,3.197,-.312,()=>{
    post(0,1.411,0,.043,2.828,metal);box(0,1.666,0,.491,.456,.052,metal);
    face(0,1.666,.029,.487,.451,art.hire);
    const rot=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.709);
    solid(new T.BoxGeometry(),0,2.911,0,.81,.54,.068,silver,undefined,null,rot);
    solid(plane,0,2.942,.036,.801,.531,1,0xffffff,decals,art.solar,rot);
    obstacle(0,0,.196,.156,3.13);
  });
  for(const [x,z,w,h] of [[-12,4.13,.397,2.315],[2.887,4.448,.88,1.253]]){
    box(x,h/2,z,w,h,.396,x<0?0x172c74:0x3a4249);
    box(x,h*.906,z,w+.014,h*.198,.41,x<0?0xefeee5:metal);
    box(x,.123,z,w+.108,.234,.47,metal);
    for(let j=0;j<6;j++)box(x,.397+j*.037,z+.2,w*.75,.017,.013,0x17202b);
    obstacle(x,z,w,.448,h);
  }
  post(-9.136,.438,4.316,.29,.89,0x465059);
  post(-9.136,.93,4.316,.311,.109,0x283036);
  post(-9.136,1.027,4.316,.372,.102,0x556066);
  obstacle(-9.136,4.316,.561,.552,1.063);
}
