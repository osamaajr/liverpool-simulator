import {grade,station,section,laneSurface,end,recess} from './chatham-grade.js';
import {chatham,mouth,gates,posts,bays,aisle,approach} from './chatham-lane-plan.js';
import {line} from './exterior.js';

const dark=0x32383e,metal=0xa8adaf,kerb=0xc6c1b1,paint=0xdad6c6;
const yellow=0xe8b435,red=0xc54437,white=0xf4f3ec;

// The rail on the east turns across the cycle recess. On the opposite
// side it follows the raised path past the first barrier.
// Vertical transforms affect the visible batch. Grid obstacles also
// carry their own absolute base and top for player and vehicle collisions.
function atLevel(m,y,draw){
  const old=m.matrix.elements[13];
  m.matrix.elements[13]=old+y;
  draw();
  m.matrix.elements[13]=old;
}
function entryFurniture(m,art){
  const {box,rod,post,face,obstacle,local,contact}=m;
  const steel=0xc0c4c6;
  function rail(a,b,n,y){
    const f=line(a,b);
    local(...a,f.angle,()=>{
      box(f.len/2,(y+.037)/2,0,f.len,y-.037,.168,kerb);
      for(let i=0;i<=n;i++){
        const x=i*f.len/n;
        post(x,y+.527,0,.023,1.067,steel);
        post(x,y+.031,0,.056,.062,metal);
      }
      for(const h of [.404,1.054])rod(-.034,y+h,0,f.len+.034,y+h,0,h>.6?.034:.022,steel);
      obstacle(f.len/2,0,f.len,.155,y+1.085);
    });
  }
  rail([10.48,-6.497],[10.48,-1.87],3,.195);
  rail([11.03,4.402],[21.13,4.402],7,.214);

  // Galvanised hoops, louvred service doors and a small orange guard.
  atLevel(m,recess,()=>{
    for(const u of [11.63,13.18,14.73]){
      const v=-5.683,r=.403;
      for(const s of [-1,1])post(u,.211,v+s*r,.029,.385,metal);
      for(let j=0;j<10;j++){
        const a=j*Math.PI/10,b=(j+1)*Math.PI/10;
        rod(u,.4+r*Math.sin(a),v+r*Math.cos(a),u,.4+r*Math.sin(b),v+r*Math.cos(b),.029,metal);
      }
      obstacle(u,v,.07,.879,.854+recess,recess);
    }
    local(14.47,-4.039,-.125,()=>{
      for(const x of [-.79,.79]){
        box(x,.083,0,.126,.089,.557,dark);
        box(x,.462,0,.099,.761,.109,0xe65329);
      }
      for(const y of [.262,.833])box(0,y,0,1.826,.163,.112,0xe65329);
      for(let j=-3;j<=3;j++)box(j*.201,.548,0,.082,.468,.092,0xe65329);
      for(const z of [-.059,.059])for(const x of [-.6,0,.6])box(x,.836,z,.286,.101,.012,white);
      obstacle(0,0,1.816,.28,.912+recess,recess);
    });
  });
  // Two-post sign on the pavement, clear of the tactile approach.
  local(8.625,-7.76,-Math.PI/2+.085,()=>{
    for(const x of [-.565,.565]){
      post(x,1.136,0,.05,2.194,steel);
      post(x,.078,0,.087,.079,metal);
    }
    box(0,1.608,0,1.08,1.455,.087,metal);
    face(0,1.608,.048,1.064,1.446,art.crownParking);
    contact(0,.046,-.137,1.31,.345);
    obstacle(0,0,1.21,.122,2.337);
  });
}

// Build the sloping ends from the very triangles the player walks on.
// Stations and offsets are measured in the same frame as the barriers.
export function entryPaving(T,m,{patch,court,check,decals,art}){
  // The east terrace drops immediately behind the transverse rail. The
  // west pavement stays high and the exposed wall grows as the road falls.
  m.solid(laneSurface(T,m.walks,'soil'),0,0,0,1,1,1,0x5c5246);
  for(const type of ['court','check'])
    m.solid(laneSurface(T,m.walks,type),0,0,0,1,1,1,white,type==='court'?court:check);
  m.local(...chatham.xy(0,0),chatham.angle,()=>{
    const wall=0x898989;
    m.box(10.538,-.396,-4.69,.134,.906,6.02,wall);
    m.profile([[8.6,.037],[10.6,-.044],[10.6,.044],[8.6,.044]],4.33,.069,wall);
    m.profile([[8.6,.037],[10.6,-.057],[10.6,.044],[8.6,.044]],-1.74,.069,wall);
    const lower=section.filter(([u])=>u>=mouth.end);
    m.profile([...lower.map(([u,,,h])=>[u,h-.037]),[end,.061],[mouth.end,.061]],4.311,.125,wall);
    m.box(46.17,.068,4.36,49.06,.076,.194,kerb);
    for(let i=0;i<49;i++)m.box(22.39+i,.107,4.36,.014,.005,.191,wall);
    // The low curb continues past the end of the steel rail.
    m.obstacle(44.3,4.36,46.3,.124,.102,-.8);
    m.box(10.59,-.04,-4.69,.085,.227,6.02,0x9a9993);
    // Finish the outside of the uncut flags and the return at the far end.
    m.box(71.422,-.019,-1.69,.048,.131,12.1,wall);
  });
  // Continue the walking mesh onto the flat stones at both ends.
  // The forecourt is concave, so use the same triangulation as ShapeGeometry.
  function flat(ring,h){
    const vertices=ring.map(([x,z])=>[x,h,z]);
    const points=ring.map(([x,z])=>new T.Vector2(x,z));
    for(const [i,j,k] of T.ShapeUtils.triangulateShape(points,[]))
      m.walks.triangle(vertices[i],vertices[j],vertices[k],false);
  }
  for(const [,y,ring] of [approach[0],approach[4]])flat(ring,y);
  const apron=[[71.4,-7.7],[76.4,-7.7],[72.87,-2.12],[71.4,4.35]].map(p=>chatham.xy(...p));
  patch(apron,check,.044,white);flat(apron,.044);

  const point=(u,v,y)=>{const [x,z]=chatham.xy(u,v);return [x,y,z]};
  const xyz=[],uv=[];
  function tri(a,b,c){
    for(const [u,v,h] of [a,b,c]){
      xyz.push(...point(u,v,h));uv.push(u*1.28,-v*1.28);
    }
    m.walks.triangle(point(...a),point(...b),point(...c),false);
  }
  const strip=[[mouth.end,.049],[14,.134],[19.53,.14],[22.39,.048]];
  for(let i=1;i<strip.length;i++){
    const [u,h]=strip[i-1],[v,k]=strip[i];
    const a=[u,4.35,h],b=[u,7.37,h],c=[v,7.37,k],d=[v,4.35,k];
    tri(a,b,c);tri(a,c,d);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();
  m.solid(g,0,0,0,1,1,1,0xe2e3df,court);

  // Slate flags continue right up to the darker dropped crossings.
  const flags=[
    [[2.1,-10.61],[3.986,mouth.east],[mouth.end,mouth.east],[mouth.end,-10.61]],
    [[5.18,mouth.west],[7.56,16.35],[15.1,16.35],[13,7.35],[mouth.end,7.35],[mouth.end,mouth.west]]
  ];
  for(const outline of flags){
    const ring=outline.map(p=>chatham.xy(...p));
    patch(ring,court,.032,0xf0f0ef);flat(ring,.032);
  }
  const plate=new T.PlaneGeometry().rotateX(-Math.PI/2);
  m.local(...chatham.xy(0,0),chatham.angle,()=>{
    for(const v of [-3.036,5.746]){
      const a=point(7.834,v-.968,.057),b=point(9.494,v-.968,.057);
      const c=point(9.494,v+.968,.057),d=point(7.834,v+.968,.057);
      m.walks.triangle(a,b,c,false);m.walks.triangle(a,c,d,false);
      m.box(8.664,.042,v,1.661,.027,1.937,0x67686c);
      for(let i=-1;i<=1;i++)for(let j=-2;j<=2;j++)
        m.solid(plate,8.664+i*.54,.057,v+j*.381,.54,1,.381,white,decals,art.blisters);
    }
    // The west rail stands on the narrow exposed edge of the ramp.
    m.profile([[10.6,.039],...strip,[22.39,.039]],4.35,.038,kerb);
    m.profile([[10.6,.039],...strip,[22.39,.039]],7.34,.035,kerb);
  });
}

export function chathamLane(m,{bed,lamp,art}){
  const {box,post,local,obstacle,contact,finish}=m;
  function stripe(a,b,width,col=kerb,h=.056){
    const f=line(a,b),y=grade(...a),dy=grade(...b)-y;
    local(...a,f.angle,()=>m.piece(f.len/2,y+dy/2+h-.052,0,Math.hypot(f.len,dy),
      .018,width,col,Math.atan2(dy,f.len)));
  }
  // Opposed arms and readers share one narrow central refuge. The two
  // footways pass outside the barrier ends, independent of vehicle access.
  function barrier([u,v,end]){
    const s=Math.sign(end-v),hinge=.25,d=Math.abs(end-v)-hinge-.05;
    box(u,.61,v,.41,1.095,.38,0x243341);
    box(u-.211,1.001,v,.022,.264,.232,dark);
    box(u-.226,1.048,v,.014,.056,.147,0x99bdb2);
    box(u-.226,.937,v,.014,.058,.061,yellow);
    box(u,1.177,v,.424,.063,.401,metal);
    box(u,.162,v,.432,.172,.416,dark);
    box(u,1.022,v+s*.222,.29,.265,.105,dark);
    local(u,v+s*hinge,-s*Math.PI/2,()=>{
      m.barrierArm(1.036,d,grade(u,v),box=>{
        box(d/2,0,0,d,.102,.073,white);
        for(let i=0;i<4;i++)box(.48-hinge+i*.633,.004,0,.298,.071,.079,red);
      });
    });
    const x=u+s*1.18;
    box(x,.64,v,.164,1.153,.159,dark);
    box(x,1.199,v,.275,.458,.243,metal);
    box(x,1.217,v+s*.127,.229,.368,.035,dark);
    box(x,1.282,v+s*.151,.167,.064,.016,0x8fc9b5);
    box(x,1.123,v+s*.151,.078,.078,.019,yellow);
    obstacle(x,v,.261,.25,1.44+grade(u,v),grade(u,v));
  }
  local(...chatham.xy(0,0),chatham.angle,()=>{
    entryFurniture(m,art);
    // Bank between the low service doors and the higher inbound lane.
    for(let i=0;i<18;i++){
      const u=13.15+i*.505;
      const a=[u-.2525,-1.76],b=[u+.2525,-1.76];
      stripe(a,b,.144,kerb,.135);
      box(u,grade(u,-1.76)+.039,-1.76,.514,.153,.143,0xaca897);
      box(u,recess+.104,-3.5,.516,.189,.121,metal);
    }
    for(const u of [12.9,21.99]){
      const rise=grade(u,-1.76)-grade(u,-3.5);
      local(u,-3.5,-Math.PI/2,()=>m.piece(.87,recess+rise/2+.047,0,
        Math.hypot(1.74,rise),.123,.122,kerb,Math.atan2(rise,1.74)));
    }
    for(const [u,v] of [[15.22,4.02],[32.63,4.03],[49.2,3.85],[62.18,-1.66],[70.51,3.54]]){
      const h=grade(u,v);
      box(u,h+.009,v,.536,.026,.298,dark);
      for(let j=-4;j<=4;j++)box(u+j*.056,h+.024,v,.021,.009,.265,metal);
    }
    const y=grade(24.95,1.36),angle=Math.atan2(grade(27.6,1.36)-grade(22.3,1.36),5.3);
    m.piece(24.95,y+.052,1.36,5.29,.145,.51,metal,angle);
    m.piece(24.95,y+.13,1.36,5.23,.023,.426,dark,angle);
    for(const gate of gates)atLevel(m,grade(...gate)-.043,()=>barrier(gate));
    obstacle(24.95,1.36,5.29,.51,y+1.17,y-.11);
    // The light bay divisions fade to short tees on the aisle side.
    for(const [i,u] of bays.entries()){
      const access=i>=aisle-1&&i<=aisle+1,col=access?yellow:paint;
      stripe([u,-6.13],[u,-1.64],.072,col);
      const left=i===0?0:.264,right=i===bays.length-1?0:.264;
      stripe([u-left,-1.64],[u+right,-1.64],.087,col);
    }
    const a=bays[aisle],b=bays[aisle+1];
    for(let j=0;j<6;j++)stripe([a,-5.93+j*.648],[b,-4.91+j*.648],.084,yellow);
    const centre=(bays[aisle-1]+a)/2;
    // Stencilled wheel, back and footrest on the clear bay.
    {
      const wheel=t=>[centre+.381*Math.cos(t)-.109,-3.92+.381*Math.sin(t)-.209];
      for(let j=2;j<20;j++)stripe(wheel(j*.294),wheel((j+1)*.294),.077,yellow);
      post(centre-.139,recess+.012,-3.369,.129,.012,yellow);
      const paintLine=([x,z],[u,v])=>stripe([centre+x,-3.92+z],[centre+u,-3.92+v],.09,yellow);
      paintLine([-.146,.406],[-.06,-.112]);
      paintLine([-.092,.206],[.248,.206]);
      paintLine([-.095,-.087],[.332,-.087]);
      paintLine([.299,-.062],[.48,-.472]);
      paintLine([.443,-.449],[.615,-.39]);
    }
    // Discreet recessed reflectors before the diagonal granite threshold.
    for(const v of [-1.21,-.01,1.19,2.39])box(71.51-.245*v,.054,v,.144,.017,.132,paint);
  });
  for(const [x,z] of posts){
    post(x,.571,z,.073,1.061,metal);
    post(x,1.109,z,.075,.034,white);
    post(x,.888,z,.075,.114,dark);
    post(x,.091,z,.092,.106,dark);
    contact(x,.062,z-.125,.35,.274);
    obstacle(x,z,.16,.16,1.129);
  }
  for(const [u,v] of [[12.14,-2.367],[26.01,-2.138],[21.8,4.79],[39.16,4.74],[59.25,4.64],[73.49,-2.58]]){
    const y=v>=mouth.west||u>=end?.041:grade(u,v);
    atLevel(m,y-.012,()=>lamp(...chatham.xy(u,v),5.94));
  }
  finish('Crown Place · Chatham Street gates, parking and pedestrian threshold',185);

  function border(from,to,w,h,bloom=false){
    bed(chatham.xy(...from),chatham.xy(...to),w,h,bloom);
  }
  bed(chatham.xy(13.15,-2.64),chatham.xy(21.82,-2.64),1.122,.684,false,
    (x,z)=>grade(...station(x,z))+.056);
  border([24.21,5.21],[29.47,5.21],1.08,.611);
  border([40.97,4.94],[60.32,4.83],.77,.433,true);
  border([69.27,-3.04],[74.06,-3.61],1.4,.58,true);
  border([71.29,-4.58],[75.34,-5.77],1.18,.711);
  border([74.58,-3.15],[75.64,-5.27],1.08,.533,true);
  finish('Crown Place · Chatham Street borders',128);
}
