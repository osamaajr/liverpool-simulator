import {busStops,shelterWidth,lampSites,planeTree,kerbAt,loadingBay} from './brownlow-plan.js';
import {rng} from '../geom.js';

const pi=Math.PI,silver=0xa7adac,steel=0x707879,ink=0x262b30,amber=0xf5c337;

// Flagstones laid along the buildings, with a finer course by the channel.
// The base street slab continues under these flags into the arch and yards.
function flags(T,m,mat){
  const g=mat.canvas(1024,512),random=rng(2341);
  g.fillStyle='#726d67';g.fillRect(0,0,1024,512);
  for(let j=0;j<16;j++)for(let i=-1;i<16;i++){
    const x=64*i+32*(j%2),z=32*j,band=i===7||i===8||i===9;
    const l=(band?64:72)+random()*7+(i===4&&j===11?6:0);
    g.fillStyle='hsl('+(band?'207, 4':'36, '+(13+random()*8))+'%, '+l+'%)';g.fillRect(x,z,63,31);
    g.fillStyle='#ffffff42';g.fillRect(x,z,63,1.2);g.fillRect(x,z,1.2,31);
  }
  const img=g.getImageData(0,0,1024,512);
  for(let i=0;i<img.data.length;i+=4){
    const v=19*(random()-.5);
    for(let j=0;j<3;j++)img.data[i+j]+=v;
  }
  g.putImageData(img,0,0);
  const material=new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true});
  const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-pi/2);
  m.solid(new T.PlaneGeometry(),64.5,.029,3.45,181,7.3,1,0xffffff,material,[0,0,181/9.6,7.3/4.8],q);
  // Narrow water channel below the foot of the brickwork.
  m.box(68.9,.031,.451,131.96,.008,.215,0x958e81);
  for(let i=0;i<146;i++)m.box(3.45+i*.903,.037,.444,.895,.008,.193,0xbab5aa);
  m.contact(68.9,.046,.03,131.8,.86);
}

export function hillFurniture(T,m,mat){
  const {local,box,face,solid,rod,post,obstacle,glass,contact,sit}=m;
  const {art}=mat;
  const X=new T.Vector3(1,0,0),flat=new T.Quaternion().setFromAxisAngle(X,-pi/2);
  const globe=new T.SphereGeometry(1,16,8);
  flags(T,m,mat);
  function lamp(x,z,side){
    local(x,z,side===1?0:pi,()=>{
      const charcoal=0x343a3e;
      solid(new T.CylinderGeometry(.055,.102,9.12,10),0,4.56,0,1,1,1,charcoal);
      post(0,.683,0,.133,1.36,charcoal);
      for(const y of [.132,1.23,1.336,8.21,8.71,9.079])post(0,y,0,y<2?.142:.08,.053,ink);
      solid(new T.ConeGeometry(.067,.47,10),0,9.342,0,1,1,1,ink);
      box(0,.714,.131,.095,.327,.02,0x545a5c);
      box(0,1.785,.096,.08,.148,.015,0xe9e6ce);
      rod(0,8.21,0,0,8.675,.86,.033,charcoal);
      rod(0,8.595,0,0,8.739,1.29,.05,charcoal);
      solid(globe,0,8.752,1.496,.241,.137,.528,charcoal);
      solid(globe,0,8.675,1.536,.223,.062,.463,ink);
      solid(globe,0,8.637,1.569,.194,.057,.373,0xfff2cb);
      if(x<50)for(const y of [4.59,6.13])box(.37,y,0,.846,.047,.06,steel);
      contact(0,.048,-.15,.34,.45);obstacle(0,0,.248,.248,9.36);
    });
  }
  for(const site of lampSites)lamp(...site);
  function shelter(index){
    const half=shelterWidth/2,bay=shelterWidth/3;
    const supports=[-half,-bay/2,bay/2,half];
    // The glass back and advertising boxes are by the kerb. Passengers
    // enter on the building side. Only the end panel projects back.
    for(const x of supports){
      post(x,1.207,.558,.057,2.41,silver);
      post(x,.131,.558,.082,.209,steel);
      for(const y of [.285,2.1,2.284])post(x,y,.558,.065,.085,ink);
      rod(x,2.047,.558,x,2.343,-.577,.041,steel);
      box(x,2.342,0,.091,.087,1.49,silver);
    }
    glass(0,1.188,.557,bay-.094,2.243,0xd7eeeb);
    box(0,2.255,.558,shelterWidth,.081,.113,steel);
    box(0,.147,.558,bay,.069,.069,steel);
    for(const s of [-1,1]){
      const x=s*bay;
      box(x,1.167,.563,1.264,1.971,.149,ink);
      box(x,1.166,.564,1.214,1.91,.162,0x474d4e);
      for(const direction of [1,-1])local(x,.564,direction===1?0:pi,()=>{
        face(0,1.166,.084,1.152,1.822,art.ads[index+(s===1?2:0)]);
        box(0,2.096,.089,.19,.016,.012,silver);
      });
      box(x,1.164,.562-s*.028,1.32,2.01,.052,steel);
      box(s*.514,.29,.284,.079,.531,.076,steel);
      rod(s*.514,.119,.526,s*.514,.437,.051,.039,steel);
    }
    obstacle(0,.561,shelterWidth,.174,2.35);
    local(-half,0,-pi/2,()=>{
      glass(-.029,1.251,0,1.092,2.054,0xdbf1ee);
      post(-.621,1.208,0,.055,2.419,silver);
      for(const y of [.197,2.268])box(-.032,y,0,1.165,.056,.076,steel);
      for(const y of [.85,.918])box(-.032,y,0,1.083,.032,.021,amber);
      obstacle(-.03,0,1.255,.116,2.34);
      for(const x of [-.426,.426])post(x,2.596,0,.03,.478,steel);
      box(0,2.891,0,1.376,.331,.097,ink);
      for(const angle of [0,pi])local(0,0,angle,()=>face(0,2.891,.052,1.333,.294,art.flags[index]));
    });
    for(const y of [.954,1.427])rod(-.684,y,.442,.684,y,.442,.037,amber);
    for(let i=0;i<4;i++)box(0,.5,.094+i*.095,1.221,.075,.086,amber);
    obstacle(0,.236,1.22,.389,.54);
    sit(0,.54,.184,1.19,0);
    contact(0,.048,-.21,shelterWidth,1.051);
    // Shallow, bowed translucent roof panels with bolted aluminium end ribs.
    const roof=new T.PlaneGeometry(),ribs=[-2.214,-.68,.68,2.214];
    for(let i=0;i<10;i++){
      const a=-.82+.164*i,b=a+.164,h=2.542-.273*a*a,k=2.542-.273*b*b;
      const q=new T.Quaternion().setFromAxisAngle(X,-pi/2+Math.atan2(k-h,.164));
      solid(roof,0,(h+k)/2,(a+b)/2,4.46,Math.hypot(.164,k-h),1,0xb4d6ca,mat.panes,m.full,q);
      for(const x of ribs)rod(x,h,a,x,k,b,.036,silver);
    }
    for(const s of [-1,1]){
      box(0,2.341,.817*s,4.49,.121,.079,steel);
      box(0,2.389,.823*s,4.504,.035,.092,silver);
      for(const x of ribs)box(x,2.336,.86*s,.068,.064,.025,ink);
    }
    obstacle(0,0,4.45,1.64,2.56,2.305);
  }
  for(const [i,{x,z,side,from,to}] of busStops.entries()){
    local(x,z,side===1?0:pi,()=>shelter(i));
    const mid=(from+to)/2;
    local(mid,kerbAt(mid,side)+side*1.427,-side*pi/2,()=>{
      solid(new T.PlaneGeometry(),0,.052,0,1.58,5.36,1,0xe6c360,mat.decals,art.bus,flat);
    });
  }
  const [a,b]=loadingBay,mid=(a+b)/2;
  local(mid,kerbAt(mid,-1)-1.1,-pi/2-Math.atan2(kerbAt(b,-1)-kerbAt(a,-1),b-a),()=>{
    solid(new T.PlaneGeometry(),0,.051,0,1.39,7.26,1,0xf6f1dc,mat.decals,art.loading,flat);
  });
  const [tx,tz]=planeTree;
  box(tx,.037,tz,3.45,.019,2.69,0x958979);
  box(tx,.05,tz,3.26,.027,2.49,0x584a39);
  // Flared, mottled plane trunk and lateral roots meet the existing crown.
  local(tx,tz,0,()=>{
    solid(new T.CylinderGeometry(.26,.46,3.64,13),0,1.87,0,1,1,1,0x72614e);
    for(let i=0;i<10;i++){
      const a=i*2.4,x=Math.cos(a),z=Math.sin(a);
      rod(.246*x,.62,.246*z,(.81+i*.043)*x,.041,.88*z,.104,i%2?0x695545:0x817061);
      const y=.48+i*.295,r=.464-.056*y;
      solid(globe,r*x,y,r*z,.059,.157+.21*(i%2),.073,i%2?0xafa386:0x5b5643);
      if(i<5)rod(0,2.29+i*.13,0,x*1.72,6.49,z*1.72,.149,0x70604c);
    }
    obstacle(0,0,.79,.79,3.91);
  });
  // Match the pale cast seats east of the arch.
  const bx=127.2,bz=3.35;
  box(bx,.168,bz,3.53,.28,.47,0x76645b);
  box(bx,.402,bz,3.91,.31,.66,0xd2c0aa);
  obstacle(bx,bz,3.91,.66,.557);sit(bx,.557,bz,3.9);
  contact(bx,.043,bz-.42,3.92,1.21);
}
