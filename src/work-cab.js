import {grip,tilt,steeringAngle,leverShift,pedal} from './driver.js';
import {clearGlass} from './landmarks/glazing.js';
import {exterior} from './landmarks/exterior.js';

const iron=0x303b43,black=0x141b22,alloy=0x9caab1,rubber=0x222b31,trim=0x465968;

// Only cabin fittings pick up the warm ceiling light at dusk. Keep them in
// one batch, using the existing night shader without extra point lights.
export function passengerCabin(T,model,draw){
  const paint=new T.MeshLambertMaterial({vertexColors:true});
  paint.userData.night='saloon';
  const inside=exterior(T,null,{paint});
  draw(inside);
  inside.finish('Passenger cabin');
  model.add(...inside.root.children);
}

// Windscreen, rear window and two door panes, with an open footwell.
export function cabWindows(T,m,x,z,half,depth,floor,ceiling,paint){
  const pane=new T.PlaneGeometry(),glass=clearGlass(T,.218,1.55);
  const sill=floor+.327;
  m.local(x,z,0,()=>{
    for(const side of [-1,1]){
      function wall(width){
        m.box(0,(floor+sill)/2,0,width,sill-floor,.054,paint);
        m.box(0,sill,0,width,.049,.062,black);
        m.box(0,ceiling-.018,0,width,.052,.064,iron);
        m.solid(pane,0,(sill+ceiling)/2,0,width,ceiling-sill,1,0xc3e3ec,glass);
      }
      m.local(0,side*depth,side>0?0:Math.PI,()=>wall(2*half));
      m.local(side*half,0,side*Math.PI/2,()=>wall(2*depth));
    }
  });
}

// The visible controls and the avatar use the same seat, grips and pedals.
// Coordinates are chassis-local, including for a cab mounted off centre.
export function operatorSeat(m,cab,cloth=trim){
  const {x,hip,driver:z,floor}=cab;
  const {box,piece}=m;
  const base=hip-floor-.202;
  box(x+.015,floor+base/2,z,.34,base,.386,iron);
  box(x+.061,hip-.15,z,.444,.116,.489,rubber);
  box(x+.074,hip-.085,z,.455,.113,.484,cloth);
  piece(x-.169,hip+.235,z,.126,.632,.48,rubber,.135);
  piece(x-.106,hip+.234,z,.055,.576,.427,cloth,.135);
  box(x-.211,hip+.614,z,.133,.184,.319,rubber);
}

// The box vans and lorry use an upright screen. The shorter panel vans
// have a raked one. Stop the cargo body at the partition behind the seats.
export function deliveryCab(T,m,{rear,front,rake=0,half,sill,top,floor,seat,colour,speed}){
  const {box,solid,rod}=m;
  const roof=front-rake,depth=front-rear,mid=(front+rear)/2;
  const hip=floor+.49,driver=half*.465;
  const cab={x:seat,hip,driver,floor,top,wheelX:.487,wheelY:hip+.411,reach:.711};
  const glass=clearGlass(T,.176,1.4),tint=0xc3e3ec;
  const height=top-sill,centre=sill+height/2;
  const screen=new T.PlaneGeometry(half*2,height).rotateY(Math.PI/2);
  const side=new T.PlaneGeometry(depth,height);
  for(const i of [0,1])screen.attributes.position.setX(i,-rake);
  side.attributes.position.setX(1,depth/2-rake);
  screen.computeVertexNormals();
  solid(screen,front,centre,0,1,1,1,tint,glass);
  box(mid,(floor+.26)/2,0,depth,floor-.26,2*half,iron);
  box(rear+.018,(floor+top)/2,0,.04,top-floor,half*2,trim);
  box(front-.14,sill-.181,0,.28,.362,2*half-.05,black);
  box(front-.203,sill-.04,0,.395,.068,2*half-.075,trim);
  box(roof,top-.014,0,.073,.061,2*half,iron);
  for(const s of [-1,1]){
    const z=half*s;
    solid(side,mid,centre,z,1,1,1,tint,glass);
    box(mid,(floor+sill)/2,z,depth,sill-floor,.067,colour);
    box(mid,sill-.13,z-s*.055,depth,.264,.061,black);
    box(seat+.154,sill-.16,z-s*.103,.287,.046,.049,alloy);
    box(rear+.045,centre,z,.093,height,.076,colour);
    rod(front,sill-.035,z,roof,top,z,.056,colour);
    rod(front-.03,sill-.01,z-s*.031,roof-.03,top,z-s*.031,.039,iron);
    operatorSeat(m,{...cab,driver:s*driver});
  }
  return workControls(T,m,cab,speed);
}

// Finish the stationary cabin before drawing each independently moving part.
export function workControls(T,m,cab,limit,passengers=[]){
  const {box,solid,piece,rod,post,root}=m;
  const {x,driver:z,hip,top,wheelY:y,wheelX,levers,floor,reach=.758}=cab;
  const pad=x+reach+pedal.offset;
  for(const s of [-1,1]){
    box(pad,floor+.026,z+s*.119,.121,.051,.099,iron);
    piece(pad,floor+pedal.rise-.014,z+s*.119,.123,.021,.101,black,pedal.pitch);
    for(const dx of [-.04,0,.04])box(pad+dx,floor+pedal.rise-.004+dx*Math.tan(pedal.pitch),z+s*.119,.008,.008,.094,alloy);
  }
  const wx=x+wheelX,dx=wx+(levers?.251:.148),dy=y+(levers?.023:.035);
  const glow=new T.MeshBasicMaterial({vertexColors:true});
  const disc=new T.CylinderGeometry(1,1,1,24).rotateX(Math.PI/2);
  // Recessed binnacle. The two clocks share a surround but only the
  // speedometer needle moves. Keep the switch lamps readable after dark.
  const dial=-.086;
  m.local(dx,z,-Math.PI/2,()=>{
    box(0,dy-.01,-.084,.537,.228,.154,rubber);
    box(0,dy+.108,-.042,.559,.024,.199,iron);
    box(0,dy,0,.494,.179,.024,black);
    for(const u of [dial,.086]){
      solid(disc,u,dy,.016,.078,.078,.009,alloy);
      solid(disc,u,dy,.023,.071,.071,.011,black);
      for(let j=-5;j<=5;j++){
        const a=j*.412;
        solid(disc,u+.059*Math.sin(a),dy+.059*Math.cos(a),.03,.004,.004,.004,j>3?0xff6741:0xe2f3ee,glow);
      }
      if(u>0)solid(new T.BoxGeometry(.005,.047,.005).rotateZ(.65),u-.012,dy+.016,.033,1,1,1,0xed833f,glow);
      solid(disc,u,dy,.038,.011,.011,.007,iron);
    }
    for(const s of [-1,1])for(let j=-1;j<=1;j++){
      box(s*.204,dy+j*.045,.024,.041,.032,.026,iron);
      box(s*.204,dy+j*.045+.005,.039,.021,.006,.006,j<0?0xe6ae3f:0x45cfcf,glow);
    }
  });
  if(levers){
    for(const s of [-1,1]){
      box(x+.099,hip+.015,z+s*levers,.511,.199,.121,iron);
      box(x+.004,hip+.124,z+s*levers,.305,.052,.122,black);
      box(wx,hip+.078,z+s*levers,.201,.093,.117,rubber);
    }
  }else rod(wx,y,z,dx+.09,y-.283,z,.042,rubber);
  m.finish('Cabin and instruments');
  box(0,.024,0,.005,.051,.005,0xff6233,glow);
  m.finish('Speed needle');
  const needle=root.children.at(-1);
  needle.position.set(dx-.034,dy,z+dial);
  let wheel;
  const sticks=[];
  if(levers){
    for(const side of [-1,1]){
      post(0,-.087,0,.014,.206,iron);
      post(0,0,0,.031,.106,rubber);
      post(0,.054,0,.021,.015,0xea5f1d);
      m.finish('Travel lever');
      const lever=root.children.at(-1);
      lever.position.set(wx,y,z+side*levers);
      sticks.push({side,lever});
    }
  }else{
    solid(new T.TorusGeometry(grip,.019,7,28).rotateY(Math.PI/2),0,0,0,1,1,1,black);
    box(0,0,0,.034,.041,.328,iron);
    box(0,-.083,0,.034,.169,.04,iron);
    box(0,0,0,.054,.074,.111,black);
    box(-.03,0,0,.01,.019,.061,alloy);
    m.finish(passengers.length?'Bus steering wheel':'Steering wheel');
    wheel=root.children.at(-1);
    wheel.position.set(wx,y,z);
  }
  root.userData.cabin={...cab,views:[
    {name:'Driver',x:x+.02,y:Math.min(hip+.718,top-.143),z,pitch:-.207},...passengers
  ]};
  function animate({speed=0,steer=0}){
    needle.rotation.x=4.12*(Math.min(1,Math.abs(speed)/limit)-.5);
    if(wheel)wheel.rotation.set(-steeringAngle(steer),0,-tilt,'ZXY');
    else for(const {side,lever} of sticks){
      const slide=leverShift(side,steer);
      lever.position.x=wx+slide;
      lever.rotation.z=-Math.atan2(slide,.184);
    }
  }
  animate({});
  return animate;
}
