import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {exterior} from './landmarks/exterior.js';
import {steeringAngle,tilt,grip} from './driver.js';
import {clearGlass} from './landmarks/glazing.js';

// Car coordinates are in metres. +X is forward, +Z is the UK driver's
// side. The cushions, hand targets and wheel use the same reference points.
const rubber=0x151b21,trim=0x252b31,alloy=0xbac3c9;
const fabrics=[
  [0x383e47,0x727e88,0x99b1b8],
  [0x4f4036,0xb28a63,0xe3c7a3],
  [0x282e34,0x454d57,0x92979c],
  [0x45464a,0xb3aca0,0xe0d6bd]
];
const finishes=[
  // Upholstery, windscreen, front side windows, privacy glass
  [1,.14,.17,.25],[2,.17,.25,.54],[3,.19,.31,.68],
  [0,.16,.20,.29],[1,.14,.18,.31],[2,.17,.26,.58],
  [2,.17,.23,.44],[3,.14,.16,.26],[0,.16,.22,.38]
];

function glazing({rear,front,tail,cowl,belt,top},finish){
  const [,windscreen,side,privacy]=finish,points=[],rgba=[],indices=[];
  // Use a separate skin. There must be no end cap between the glass
  // and the interior. Both the near and far window can be seen at once.
  function pane(a,b,c,d,opacity){
    const i=points.length/3;
    points.push(...a,...b,...c,...d);
    const tint=new T.Color(opacity>.4?0x49535d:0xbfdeea);
    for(let j=0;j<4;j++)rgba.push(tint.r,tint.g,tint.b,opacity);
    indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  const z=.786;
  pane([cowl,belt,z],[cowl,belt,-z],[front,top,-z],[front,top,z],windscreen);
  pane([tail,belt,-z],[tail,belt,z],[rear,top,z],[rear,top,-z],Math.min(privacy,.42));
  for(const s of [-z,z]){
    for(const [a,b,c,d,alpha] of [[tail,-.306,-.306,rear,privacy],[-.306,cowl,front,-.306,side]]){
      const quad=[[a,belt,s],[b,belt,s],[c,top,s],[d,top,s]];
      if(s<0)quad.reverse();
      pane(...quad,alpha);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgba,4));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function seats(m,layout,fabric){
  const {box,profile,rod}=m;
  const {hip,driver,rearSeat}=layout,[leather,cloth,piping]=fabric;
  function back(x,y,z,width,front){
    const h=front?.51:.44;
    const shape=[[x-.17,y-.09],[x-.054,y-.09],[x-.141,y+h-.057],[x-.18,y+h],[x-.254,y+h-.024]];
    profile(shape,z-width/2,width,leather);
    profile([[x-.09,y],[x-.04,y],[x-.126,y+h-.085],[x-.19,y+h-.043]],z-width*.35,width*.7,cloth);
    for(const s of [-1,1]){
      const edge=z+s*width*.425;
      rod(x-.045,y,edge,x-.157,y+h-.05,edge,.038,leather);
      box(x-.194,y+h+.035,z+s*.061,.017,.108,.016,alloy);
    }
    const w=front?.135:.112;
    profile([[x-.249,y+h+.072],[x-.14,y+h+.072],[x-.126,y+h+.199],[x-.154,y+h+.23],
      [x-.218,y+h+.23],[x-.249,y+h+.207]],z-w,2*w,leather);
    box(x-.135,y+h+.152,z,.018,.119,w*1.77,cloth);
    box(x-.25,y+h+.108,z,.005,.008,w*1.85,piping);
  }
  for(const z of [-driver,driver]){
    box(.15,hip-.143,z,.535,.13,.525,leather);
    box(.17,hip-.078,z,.45,.042,.38,cloth);
    for(const s of [-1,1])box(.171,hip-.09,z+s*.223,.45,.091,.082,leather);
    back(.003,hip,z,.526,true);
    box(.04,hip+.006,z*.377,.068,.055,.042,0xbd3934);
  }
  if(rearSeat!=null){
    box(rearSeat+.117,hip-.135,0,.52,.174,1.423,leather);
    for(const j of [-1,0,1])back(rearSeat,hip-.035,j*.476,.466,false);
  }
  // Centre tunnel, parking brake, gear selector and stitched arm rest.
  box(.249,hip-.052,0,.997,.24,.212,trim);
  box(.029,hip+.091,0,.345,.112,.204,leather);
  box(.363,hip+.073,0,.189,.022,.137,alloy);
  box(.363,hip+.09,0,.15,.022,.106,rubber);
  box(.363,hip+.136,0,.027,.11,.029,alloy);
  box(.364,hip+.195,0,.081,.056,.056,trim);
}

function dashboard(m,{belt,cowl,top,front,driver,wheelY}){
  const {profile,box,rod,solid}=m;
  profile([[.776,belt-.34],[1.1,belt-.34],[cowl,belt],[.958,belt+.047],[.72,belt-.021]],-.764,1.528,trim);
  box(.727,belt-.073,0,.056,.038,1.453,0x82878a);
  box(.769,belt-.235,0,.209,.299,.316,rubber);
  box(.707,belt+.026,0,.057,.18,.311,rubber);
  box(.675,belt+.026,0,.008,.138,.263,0x305574);
  for(let i=0;i<3;i++)box(.67,belt+.066-i*.033,-.049,.009,.01,.117,0x9bcce2);
  box(.669,belt+.027,.078,.01,.089,.058,0x5a9dba);
  for(const z of [-.61,-.243,.619]){
    box(.701,belt-.039,z,.024,.084,.121,rubber);
    for(let j=-1;j<=1;j++)box(.686,belt-.042+j*.018,z,.008,.006,.105,0x70757a);
  }
  box(.733,belt+.039,driver,.127,.146,.344,rubber);
  const dial=new T.CylinderGeometry(.049,.049,.015,12).rotateZ(Math.PI/2);
  for(const z of [driver-.077,driver+.077]){
    solid(dial,.668,belt+.042,z,1,1,1,0x93a7b0);
    solid(dial,.659,belt+.042,z,.95,.84,.84,trim);
    rod(.65,belt+.043,z,.65,belt+.068,z-.023,.004,0xf36343);
  }
  rod(.728,belt-.057,driver,.484,wheelY,driver,.043,rubber);
  rod(front+.025,top-.011,0,front+.098,top-.088,0,.014,trim);
  box(front+.1,top-.102,0,.052,.082,.259,rubber);
  box(front+.072,top-.102,0,.009,.062,.232,0x758899);
}

function wheelGeometry(paint){
  const {box,solid,finish,root}=exterior(T,null,{paint});
  const rim=new T.TorusGeometry(grip,.018,6,28).rotateY(Math.PI/2);
  solid(rim,0,0,0,1,1,1,rubber);
  box(0,-.012,0,.068,.101,.144,trim);
  box(-.036,-.009,0,.009,.021,.04,alloy);
  box(0,0,0,.031,.035,.319,rubber);
  box(0,-.104,0,.027,.129,.038,0x616871);
  for(const s of [-1,1])box(-.018,0,s*.105,.009,.009,.055,alloy);
  finish('Steering wheel');
  return root.children[0].geometry;
}

export function buildCar(paint,colour,type,style){
  const m=exterior(T,null,{paint}),{box,solid,profile}=m;
  const L=type===0?1.94:2.21,axle=L-.62,h=[1.48,1.41,1.66][type],top=h-.065;
  const belt=type===2?.938:.866,cowl=1.28,front=.54;
  const tail=-L+(type===1?.47:.19),rear=type===1?-1.09:-L+.42;
  const hip=h-.955,driver=.385,rearSeat=type===1?-.794:-.878;
  const layout={rear,front,cowl,tail,top,belt,driver,hip,rearSeat,wheelY:hip+.424,wheelX:.484};
  const spec=finishes[style%finishes.length],fabric=fabrics[spec[0]];

  // Hollow body with a floor, two inner door cards, wheel wells and
  // solid bonnet and boot. Extruding across the cabin would bury the seats.
  const outline=[[-L+.1,.21]];
  for(const x of [-axle,axle]){
    outline.push([x-.36,.21]);
    for(let j=0;j<=8;j++)outline.push([x-.36*Math.cos(j*Math.PI/8),.332+.36*Math.sin(j*Math.PI/8)]);
    outline.push([x+.36,.21]);
  }
  outline.push([L-.1,.21],[L,.36],[L,.74],[L-.18,.815],[cowl,belt],[-L+.13,belt],[-L,.8],[-L,.36]);
  box(0,.254,0,L*2-.346,.112,1.602,rubber);
  profile([[.925,.28],[L-.07,.28],[L,.36],[L,.74],[L-.18,.815],[cowl,belt],[1,belt]],-.779,1.558,colour);
  profile([[-L,.36],[-1.115,.28],[-1.115,belt],[-L+.13,belt],[-L,.8]],-.779,1.558,colour);
  profile([[rear,top],[front,top],[front-.107,h],[rear+.1,h]],-.812,1.624,colour);
  box((rear+front)/2,top-.009,0,front-rear,.024,1.553,0x5b5b58);
  const tyre=new T.CylinderGeometry(1,1,1,16).rotateX(Math.PI/2);
  for(const s of [-1,1]){
    profile(outline,s*.829-.05,.1,colour);
    box(0,belt-.187,s*.763,2.17,.374,.045,trim);
    box(.16,belt-.079,s*.737,1.828,.075,.039,fabric[1]);
    for(const x of [-.587,.424])box(x,belt-.112,s*.703,.186,.025,.047,alloy);
    // A, B and C pillars enclose actual openings.
    profile([[cowl-.124,belt],[cowl,belt],[front,top],[front-.09,top]],s*.786-.032,.064,colour);
    profile([[tail,belt],[tail+.166,belt],[rear+.114,top],[rear,top]],s*.786-.032,.064,colour);
    box(-.306,(belt+top)/2,s*.786,.094,top-belt,.056,rubber);
    box((tail+cowl)/2,belt,s*.789,cowl-tail,.036,.059,rubber);
    box((tail+cowl)/2,belt-.026,s*.88,cowl-tail,.023,.012,alloy);
    box(0,.263,s*.878,2*axle-.75,.105,.032,rubber);
    box(.953,belt+.042,s*.86,.103,.065,.16,rubber);
    profile([[.877,belt+.031],[.985,belt+.031],[1.014,belt+.08],[.975,belt+.131],[.877,belt+.131]],s*.976-.085,.17,colour);
    box(.875,belt+.081,s*.976,.008,.076,.139,0x658195);
    for(const x of [-1.08,-.154])box(x,belt-.103,s*.886,.174,.035,.026,alloy);
    for(const t of [-1,1]){
      const x=t*axle;
      solid(tyre,x,.332,s*.806,.334,.334,.223,rubber);
      solid(tyre,x,.332,s*.922,.222,.222,.019,alloy);
      solid(tyre,x,.332,s*.936,.114,.114,.022,0x535a63);
      box(t*(L-.013),.671,s*.637,.058,.139,.421,t===1?0xe1edf3:0x9e1424);
      box(t*(L+.018),.653,s*.588,.008,.031,.235,t===1?0xfff5cd:0xffbcb0);
    }
    box(s*L,.451,0,.04,.222,s>0?1.33:.64,rubber);
    box(s*(L-.073),.269,0,.14,.073,1.61,rubber);
    if(s===1)for(const y of [.395,.446,.497])box(L+.024,y,0,.012,.014,1.27,0x50545b);
    for(const x of [-.306,.923])box(x,.552,s*.88,.012,belt-.292,.008,0x414145);
    box(s*(L+.032),.484,0,.034,.128,.496,s>0?0xf0f0e9:0xf4b633);
  }
  return finishCabin(m,paint,layout,fabric,glazing(layout,spec));
}

// All passenger cars use the same seat, dashboard and steering rig.
export function finishCabin(m,paint,layout,fabric,glass,spokes){
  const {root,finish}=m,{driver}=layout;
  seats(m,layout,fabric);
  dashboard(m,layout);
  finish('Cabin and body');
  const shell=root.children[0].geometry,wheel=wheelGeometry(paint);
  const parkedWheel=wheel.clone().rotateZ(-tilt).translate(layout.wheelX,layout.wheelY,driver);
  const fixed=[parkedWheel];
  if(spokes)for(const s of [-1,1])for(const t of [-1,1])
    fixed.push(spokes.clone().translate(t*layout.axle,layout.radius,s*.929));
  const parked=mergeGeometries([shell,...fixed]);
  for(const part of fixed)part.dispose();
  return {shell,wheel,parked,layout,glass,spokes};
}

// The occupied car shares the parked model except for a moving wheel.
export function rollingCabin(parent,paint){
  const shell=new T.Mesh(undefined,paint),glass=new T.Mesh(undefined,clearGlass(T,1,1.4));
  const wheel=new T.Mesh(undefined,paint);
  parent.add(shell,glass,wheel);
  function steer(input){
    wheel.rotation.set(-steeringAngle(input),0,-tilt,'ZXY');
  }
  function load(detail){
    shell.geometry=detail.shell;
    glass.geometry=detail.glass;
    wheel.geometry=detail.wheel;
    const {wheelX,wheelY,driver}=detail.layout;
    wheel.position.set(wheelX,wheelY,driver);
    steer(0);
  }
  return {load,steer};
}

// The occupied slots change on pickup, parking and LOD transitions.
// Bound the refreshed prefix, including the shear of sloping bays, before
// Three.js tests this batch against each camera's frustum.
export function refreshParkedBounds(mesh,count){
  mesh.count=count;
  mesh.visible=count>0;
  if(!count)return;
  mesh.computeBoundingBox();
  mesh.boundingSphere??=new T.Sphere();
  mesh.boundingBox.getBoundingSphere(mesh.boundingSphere);
}

// Batch nearby cars in two passes per finish, irrespective of the number
// of vehicles. Both passes must use the exact same transforms on slopes.
export function nearbyCars(root,paint,windows,detail,capacity){
  const bodies=new T.InstancedMesh(detail.parked,paint,capacity);
  const panes=new T.InstancedMesh(detail.glass,windows,capacity);
  panes.instanceMatrix=bodies.instanceMatrix;
  bodies.name='Parked car interiors';
  panes.name='Parked car windows';
  for(const mesh of [bodies,panes]){
    mesh.userData.mobile=true;
    root.add(mesh);
  }
  return {
    add(index,matrix){bodies.setMatrixAt(index,matrix)},
    flush(count){
      refreshParkedBounds(bodies,count);
      refreshParkedBounds(panes,count);
      if(count)bodies.instanceMatrix.needsUpdate=true;
    }
  };
}
