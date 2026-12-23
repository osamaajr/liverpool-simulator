import {line,exterior} from './exterior.js';
import {campusArt} from './campus-art.js';
import {entrances,streetPoint} from './pleasant-road.js';
import {bicycle} from './bicycle.js';
import {rng} from '../geom.js';

const pi=Math.PI,navy=0x192f50,steel=0xaeb6b7,iron=0x263340,red=0xd63236;
const white=0xf4f1e8,yellow=0xe4bf51,stone=0xb7b5b2;

// Canopy groups on the two grass verges. Individual stems are estimated
// from the street views, leaving the cross-campus path and aisles open.
export const driveTrees=[
  [-4.9,201.3,0,1.51,1.87],[-9.52,207.42,0,1.7,2.04],[-4.25,211.64,0,1.24,1.69],
  [-12.23,213.25,0,1.44,1.8],[1.4,203.6,0,1.19,1.63],[6.7,205.8,0,1.36,1.85],
  [8.7,213.4,0,1.61,2.17],[15.65,211.5,0,1.26,1.66],[19.7,215.52,0,1.15,1.59],
  [-23.88,232.67,0,1.34,1.8],[-27.57,238.55,0,1.65,2.02],[-20.93,242.35,0,1.35,1.8],
  [-32.88,244.46,0,1.36,1.96],[-26.8,249.42,0,1.76,2.11],[-38.28,253.07,0,1.59,1.97],
  [-16.68,249.01,0,1.3,1.68],[-7.75,248.42,0,1.4,1.86],[3.62,249.2,0,1.63,2.12]
];

// Both driveways are measured inward from the road centre. They meet
// Mount Pleasant at different angles and have different barrier setbacks.
export function pleasantDrives(T,buildings,road,paving,data){
  const mat=campusArt(T),signs=driveSigns(T,mat,data);
  const m=exterior(T,buildings,{...mat,decals:signs.decals});
  const {root,matrix,orient,local,box,solid,post,rod,face,obstacle,finish}=m;
  const random=rng(502),leaf=new T.IcosahedronGeometry(1,0);
  function patch(points,batch=paving,y=.039){
    const path=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    const geo=new T.ShapeGeometry(path).rotateX(-pi/2).translate(0,y,0).applyMatrix4(matrix);
    const {position:p,uv}=geo.attributes,k=batch===road ? .22 : 1;
    for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)*k,-p.getZ(i)*k);
    batch.push(geo);
  }
  function strip(a,b,w,c,y=.059,h=.007){
    const f=line(a,b);
    local(...a,f.angle,()=>box(f.len/2,y,0,f.len+.009,h,w,c));
  }
  function hedge(a,b,h=.86,w=.83){
    const f=line(a,b),n=Math.ceil(f.len/.53),d=f.len/n;
    local(...a,f.angle,()=>{
      box(f.len/2,.095,0,f.len,.16,w*.91,0x514535);
      for(let i=0;i<n;i++){
        const x=(i+.5)*d,y=h+random()*.055;
        box(x,y/2+.075,0,d+.01,y-.13,w,0x789355,mat.shrub);
        for(const s of [-1,1]){
          solid(leaf,x+.09*s,y-.02,w*.21*s,.46,.19,w*.42,0x95ac68,mat.shrub);
          solid(leaf,x,.41+random()*.21,w*.45*s,.42,.37,.15,0x7c9955,mat.shrub);
        }
      }
      obstacle(f.len/2,0,f.len,w,h);
    });
  }
  function board(x,z,angle,w,h,y,art){
    local(x,z,angle,()=>{
      for(const s of [-1,1])post(s*w*.43,y/2,0,.046,y,steel);
      box(0,y,0,w,h,.086,navy);
      face(0,y,.046,w-.02,h-.02,art);
      obstacle(0,0,w,.12,y+h/2);
    });
  }
  for(const {d,to,drive,width} of entrances){
    if(!drive)continue;
    const service=drive==='service',start=streetPoint(d),frame=line(start,to);
    const c=Math.cos(frame.angle),s=Math.sin(frame.angle);
    function relative([x,z]){
      x-=start[0];z-=start[1];
      return [x*c-z*s,x*s+z*c];
    }
    orient(frame);
    // Sample the end of each kerb and both lines on the actual road
    // ribbon. Quadratic returns share its tangent at the street.
    function edge(side,offset){
      const station=d+side*width/2;
      const [x,z]=relative(streetPoint(station,-4.18+offset));
      const [u,v]=relative(streetPoint(station-side*.1,-4.18+offset));
      const end=side*(3.42-offset),control=x+(end-z)*(u-x)/(v-z);
      return Array.from({length:11},(_,i)=>{
        const t=i/10,r=1-t;
        return [r*r*x+2*r*t*control+t*t*8.8,r*r*z+(1-r*r)*end];
      });
    }
    const left=edge(-1,0),right=edge(1,0);
    const tail=service?[[31,-3.42],[40,-1.92],[42,2.1],[42,7],[37.4,7],[36.8,4.58],[31,3.42]]:
      [[17,-3.42],[21,-3.96],[21,2.64],[17,3.42]];
    // Overlap the footway's inside edge, including the small bow between
    // the two kerb ends. A straight chord leaves a sliver of paving.
    const seam=Array.from({length:13},(_,i)=>relative(streetPoint(d+width*(.5-i/12),-3.95)));
    patch([...left,...tail,...right.slice().reverse(),...seam],road,.046);
    for(const side of [-1,1]){
      for(const offset of [0,.26,.47]){
        const pts=edge(side,offset);
        pts.push([service?31:16.8,side*(3.42-offset)]);
        for(let j=1;j<pts.length;j++){
          if(offset)strip(pts[j-1],pts[j],.084,yellow);
          else strip(pts[j-1],pts[j],.2,stone,.064,.12);
        }
      }
      // Dropped crossing pads in grey blister paving.
      const z=side*4.14;
      box(7.93,.046,z,1.6,.014,1.17,0x757878);
      for(let i=-5;i<=5;i++)for(let j=-3;j<=3;j++)box(7.93+i*.14,.057,z+j*.14,.05,.009,.05,0x929492);
    }
    const limit=service?31:17;
    patch([...left,[limit,-3.42],[limit,-5.83],[8.6,-5.83],relative(streetPoint(d-width/2,-7.2))]);
    patch([...right,[service?10:limit,3.42],[service?10:limit,5.39],[7.2,5.39],relative(streetPoint(d+width/2,-7.2))],paving,.041);
    // Broken give-way line across the exit lane, triangle and splitter.
    for(let i=-5;i<5;i++){
      const z=(i+.5)*.624;
      for(const x of i<0?[5.34]:[5.34,5.68])box(x,.06,z,.12,.008,.38,white);
    }
    for(const side of [-1,1])strip([6.38,1.66],[8.62,1.66+.68*side],.115,white);
    strip([8.62,.93],[8.62,2.39],.115,white);
    strip([5.36,0],[10.24,0],.103,white);
    const gate=service?26:14.94;
    // Clip the two families of diagonals to the yellow box.
    const a=service?12.2:16.87,b=service?30:20.25;
    for(const sign of [-1,1]){
      strip([a,sign*2.78],[b,sign*2.78],.09,yellow);
      strip([sign<0?a:b,-2.78],[sign<0?a:b,2.78],.09,yellow);
      for(let i=a-5.56;i<b-.01;i+=2.31){
        const lo=Math.max(i,a),hi=Math.min(i+5.56,b);
        if(hi-lo>.01)strip([lo,sign*(lo-i-2.78)],[hi,sign*(hi-i-2.78)],.078,yellow);
      }
      if(!service)strip([10.24,0],[gate-1.95,sign*.55],.11,white);
    }
    barrier(m,gate,signs);
    if(service){
      // The only hinged gate here is the pedestrian wicket in the privet.
      hedge([8.54,-6.08],[18.21,-6.08]);
      hedge([19.68,-6.08],[28.9,-6.08]);
      for(const x of [18.21,19.68])post(x,.59,-6.08,.065,1.18,iron);
      for(const y of [.2,1.05])box(18.945,y,-6.08,1.47,.06,.06,iron);
      for(let i=1;i<11;i++)box(18.21+i*.134,.61,-6.08,.03,1,.038,iron);
      obstacle(18.945,-6.08,1.46,.08,1.15);
      for(let i=0;i<=6;i++)post(9+i*1.48,.42,-5.56,.032,.84,iron);
      obstacle(13.44,-5.56,8.93,.062,.84);
      for(const y of [.42,.76])rod(9,y,-5.56,17.88,y,-5.56,.012,steel);
      board(10.4,-5.39,-1.36,1.17,1.5,1.57,signs.campus);
      post(12.46,.47,-5.17,.306,.94,iron);
      for(const y of [.69,.91])post(12.46,y,-5.17,.312,.031,0xd0ab58);
      obstacle(12.46,-5.17,.59,.59,.94);
      hedge([20.1,4.15],[32.1,4.15],.78,1.04);
      hedge([10.85,4.18],[14.08,4.18],.56);
      const letters=new T.PlaneGeometry().rotateX(-pi/2).rotateY(-pi/2);
      solid(letters,10.76,.067,1.53,1.65,1,2.55,white,signs.decals,signs.noEntry);
    }else{
      // Path from the map board to the south door of the cycle store.
      patch([[6.97,-4.57],[7.83,-12.29],[10.74,-11.66],[12.38,-12.39],[16,-11.02],[17,-4.5]],paving,.042);
      local(8.78,-8.08,-1.47,()=>{
        box(0,.245,0,1.62,.49,.35,0x787f82);
        box(0,1.6,0,1.59,2.28,.24,steel);
        face(0,1.61,.125,1.5,2.18,signs.map);
        obstacle(0,0,1.62,.32,2.74);
      });
      for(const z of [-6.28,-8,-9.72]){
        post(12.25,.52,z,.071,1.04,steel);
        post(12.25,.87,z,.073,.125,yellow);
        obstacle(12.25,z,.15,.15,1.04);
      }
      board(14.85,-4.47,-pi/2,1.41,1.43,1.64,signs.parking);
      post(15.64,2.04,-4.11,.055,4.08,steel);
      rod(15.64,4.08,-4.11,15.64,4.08,-3.49,.045,steel);
      box(15.64,3.94,-3.49,.37,.19,.17,white);
      post(15.64,3.79,-3.49,.088,.113,iron);
      obstacle(15.64,-4.11,.12,.12,4.08);
      hedge([8.13,5.69],[16.48,5.69],.91,1.01);
      hedge([8.13,5.69],[6.28,22],.91,1.01);
      local(10.38,4.95,-pi/2,()=>{
        post(0,1.29,0,.048,2.58,steel);
        box(0,2.44,.08,.81,.39,.075,red);
        face(0,2.44,.121,.79,.375,signs.access);
        const disc=new T.CylinderGeometry(.315,.315,.036,32).rotateX(pi/2);
        solid(disc,0,1.87,.068,1,1,1,steel);
        face(0,1.87,.09,.65,.65,signs.speed);
        obstacle(0,0,.12,.12,2.62);
      });
    }
  }
  finish('Mount Pleasant · service and visitor entrances',174);
  matrix.identity();
  patch([[-16.64,218.21],[-15.99,215.89],[25.1,218.48],[24.92,220.89]],paving,.043);
  patch([[-.47,218.13],[-.02,211.8],[2.37,211.99],[2.02,218.29]],paving,.044);
  local(1.32,209.49,-.079,()=>store(T,m));
  finish('Mount Pleasant · secure cycle store',126);
  return root;
}

function barrier(m,x,art){
  const {box,post,face,local,obstacle}=m;
  local(x,0,0,()=>{
    box(0,.099,0,3.42,.19,.86,stone);
    for(const s of [-1,1]){
      post(s*1.71,.099,0,.43,.19,stone);
      const u=s*.44;
      box(u,.73,0,.43,1.12,.394,navy);
      box(u,1.269,0,.454,.136,.419,steel);
      box(u,1.085,s*1.784,.084,.119,2.975,white);
      for(let j=0;j<6;j++)box(u,1.085,s*(.57+j*.473),.09,.124,.241,red);
      box(u,1.085,s*.247,.177,.174,.112,iron);
      obstacle(u,1.8*s,.105,3,1.15,.99);
      const reader=s*1.34;
      box(reader,.82,0,.406,1.3,.52,0x265880);
      box(reader,1.49,0,.429,.128,.55,0x579cc0);
      box(reader,1.24,s*.267,.29,.361,.054,iron);
      box(reader,1.32,s*.298,.213,.103,.014,0x84cec3);
      box(reader,1.164,s*.298,.152,.037,.019,white);
      box(reader,.905,s*.267,.098,.102,.045,yellow);
    }
    obstacle(0,0,4.23,.86,1.56);
    local(-1.27,0,-pi/2,()=>{
      post(0,1.801,0,.044,.7,iron);
      box(0,2.144,0,.828,.301,.12,iron);
      face(0,2.144,.063,.794,.268,art.spaces);
    });
  });
}

// OSM n919280764. Barrel roof, mesh gables and card-controlled doors.
// Two banks of stands leave a straight inspection aisle down the centre.
function store(T,m){
  const {box,rod,post,local,solid,obstacle}=m;
  const cycle=bicycle(T,m),r=2.59,depth=5.68;
  box(0,.032,0,5.74,.064,6.08,0x93968e);
  const cover=new T.MeshLambertMaterial({color:0x88a9b6,transparent:true,opacity:.39,
    side:T.DoubleSide,depthWrite:false});
  const roof=new T.CylinderGeometry(r,r,depth,32,1,true,-pi/2,pi).rotateX(-pi/2);
  solid(roof,0,.095,0,1,1,1,white,cover);
  const arch=new T.TorusGeometry(r,.063,6,32,pi);
  for(let i=-3;i<=3;i++)solid(arch,0,.095,i*depth/6,1,1,1,navy);
  for(let i=0;i<=6;i++){
    const a=i*pi/6;
    box(r*Math.cos(a),.095+r*Math.sin(a),0,.068,.072,depth,navy);
  }
  for(const s of [-1,1]){
    const z=s*depth/2;
    for(let j=-20;j<=20;j++){
      const x=j*.125,h=Math.sqrt(r*r-x*x);
      box(x,.095+h/2,z,.022,h,.026,iron);
    }
    for(let i=1;i<17;i++){
      const y=i*.152;
      box(0,y+.095,z,2*Math.sqrt(r*r-y*y),.019,.03,iron);
    }
    for(const x of [-.72,.72])post(x,1.31,z,.058,2.48,navy);
    for(const y of [.14,1.06,2.25])box(0,y,z,1.47,.069,.085,navy);
    box(.614,1.23,z,.154,.255,.153,iron);
    box(.614,1.29,z+.081*s,.08,.026,.017,0x8cdb8c);
    obstacle(0,z,5.19,.1,2.48);
    obstacle(s*2.54,0,.124,depth,1.96);
    for(let i=0;i<5;i++){
      const v=(i-2)*1.012;
      const x=1.44*s;
      for(const t of [-1,1])post(x+.412*t,.443,v,.025,.767,steel);
      rod(x-.412,.829,v,x+.412,.829,v,.025,steel);
      if(i!==2&&i!==2+s)local(x,v+.135,s<0?pi:0,()=>cycle([0x297699,0xbc4533,iron,0xe5a438,0x56a99f][i]));
    }
    obstacle(1.5*s,0,1.71,5.02,1.07);
  }
}

// One shared texture. The directory uses the same footprints as the game.
function driveSigns(T,mat,data){
  const g=mat.canvas(1024,1024),blue='#172f55',pale='#f7f6ee';
  const tile=(x,y,w,h,draw)=>{
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();
    draw();g.restore();
    return [(x+1)/1024,1-(y+h-1)/1024,(w-2)/1024,(h-2)/1024];
  };
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function text(s,x,y,size,width,c=pale){
    g.font='bold '+size+'px Arial';g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,width);
  }
  function disc(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()}
  const map=tile(0,0,512,744,()=>{
    rect(0,0,512,744,blue);rect(0,0,512,115,pale);
    text('UNIVERSITY OF LIVERPOOL',201,32,24,365,blue);
    text('Campus map',155,81,39,272,blue);
    rect(18,141,476,467,'#e4e2d7');
    g.save();g.beginPath();g.rect(18,141,476,467);g.clip();
    g.translate(263,401);g.scale(.68,.68);
    function trace(p){
      g.beginPath();
      for(let i=0;i<p.length;i+=2)g.lineTo(p[i]-120,p[i+1]-42);
    }
    for(const a of data.areas)if(['park','grass','wood'].includes(a.k)){
      trace(a.rings[0]);g.fillStyle='#9db87c';g.fill();
    }
    for(const path of data.paths){
      trace(path.p);g.lineWidth=path.w;g.strokeStyle='white';g.stroke();
    }
    for(const b of data.buildings){
      trace(b.rings[0]);g.fillStyle=b.name?'#68829a':'#a2aaad';g.fill();
    }
    disc(-140,176,14,'white');disc(-140,176,10,'#d51b45');g.restore();
    disc(40,647,9,'#d51b45');text('You are here',160,647,27,200);
    text('Mount Pleasant',169,698,32,270);text('N ↑',444,648,28,67);
  });
  const campus=tile(514,0,240,312,()=>{
    rect(0,0,240,312,blue);rect(0,0,240,93,pale);
    text('UNIVERSITY OF',120,26,17,211,blue);text('LIVERPOOL',120,59,32,216,blue);
    text('Teaching Hub',120,140,26,221);text('502   ↑',120,186,38,211);text('←   The Guild',120,263,26,216);
  });
  const parking=tile(756,0,268,274,()=>{
    rect(0,0,268,274,blue);rect(0,0,268,58,pale);
    text('UNIVERSITY OF LIVERPOOL',134,30,17,240,blue);
    text('P',134,108,77,112);text('Visitor parking',134,168,31,230);
    text('Mount Pleasant',134,209,24,226);text('Pay on exit',134,243,20,212);
  });
  const speed=tile(514,316,250,250,()=>{
    disc(125,125,123,'#c61a2d');disc(125,125,100,'white');text('15',125,133,146,151,'#121820');
  });
  const access=tile(766,316,256,120,()=>{
    rect(0,0,256,120,'#b42329');text('Vehicle',128,34,44,221);text('access',128,85,44,221);
  });
  const spaces=tile(516,571,504,168,()=>{
    rect(0,0,504,168,'#121c21');text('SPACES',252,88,102,429,'#91f46f');
  });
  const noEntry=tile(0,748,512,276,()=>{
    text('NO',256,72,146,348);text('ENTRY',256,209,144,506);
  });
  const decals=new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true,alphaTest:.42,side:T.DoubleSide});
  return {map,campus,parking,speed,access,spaces,noEntry,decals};
}
