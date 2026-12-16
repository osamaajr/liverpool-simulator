// Harold Cohen Library, looking east from Ashton Street.
// The treads, rails, tactile strip and walking surface share a common centre.
import * as T from 'three';
import {rng} from '../geom.js';

const rise=.17, count=4, tread=.405, level=count*rise;
const pivot=-5.69, radius=9.46, spread=.5, outer=radius+(count-1)*tread;
const wing=radius*Math.sin(spread), depth=pivot+radius*Math.cos(spread);
const rampEnd=wing+10.24, leftSlope=level/(rampEnd-wing);
const at=(a,r,h)=>[r*Math.sin(a),h,pivot+r*Math.cos(a)];
function floor(x,z){
  if(z<0)return 0;
  if(z<=depth&&x<-wing&&x>=-rampEnd)return (x+rampEnd)*leftSlope;
  if(Math.abs(x)<=wing&&z<=depth)return level;
  const d=Math.hypot(x,z-pivot);
  if(d>outer||Math.abs(Math.atan2(x,z-pivot))>spread)return 0;
  return level-rise*Math.max(0,Math.ceil((d-radius)/tread));
}

export function cohenEntrance({group,buildings,m,mid,add,box,pane,glass}){
  m.multiply(new T.Matrix4().makeTranslation(mid,0,0));
  const inv=m.clone().invert(),v=new T.Vector3(),rand=rng(1938);
  const cream=0xe2dbcc,stone=0xc7baab,iron=0x222934,black=0x131d26,
    steel=0x9aa3a6,chalk=0xf4f0e7,slate=0x4b545c;
  buildings.cohenFloor=(x,z)=>{
    if(x<65||x>75||z< -45||z> -21)return 0;
    v.set(x,0,z).applyMatrix4(inv);
    return floor(v.x,v.z);
  };
  function wall(a,b,thickness,top){
    const dx=b[0]-a[0],dz=b[2]-a[2],k=thickness/(2*Math.hypot(dx,dz));
    const points=[[a,1],[b,1],[b,-1],[a,-1]].map(([p,s])=>{
      v.set(p[0]+s*k*dz,0,p[2]-s*k*dx).applyMatrix4(m);
      return [v.x,v.z];
    });
    const X=points.map(p=>p[0]),Z=points.map(p=>p[1]);
    buildings.grid.add({rings:[points],base:0,top},Math.min(...X),Math.min(...Z),Math.max(...X),Math.max(...Z));
  }

  // Build the segmented paving and coping in one batch. Wind the top
  // faces towards the sky and keep the grout visible between slabs.
  const positions=[],colors=[],color=new T.Color();
  function quad(a,b,c,d,col){
    color.set(col);
    for(const p of [a,b,c,a,c,d]){
      positions.push(...p);
      colors.push(color.r,color.g,color.b);
    }
  }
  const lift=([x,y,z],h)=>[x,y+h,z];
  function cap(a,b,c,d,col,h,edgeCol){
    quad(a,b,c,d,col);
    if(!h)return;
    for(const [u,w] of [[a,b],[b,c],[c,d],[d,a]])quad(u,lift(u,-h),lift(w,-h),w,edgeCol);
  }
  function sector(a,b,r0,r1,y,c,h=0,side=c){
    cap(at(a,r0,y),at(a,r1,y),at(b,r1,y),at(b,r0,y),c,h,side);
  }
  function beam(a,b,r=.026,c=iron){
    const dir=new T.Vector3().subVectors(new T.Vector3(...b),new T.Vector3(...a));
    const geom=new T.CylinderGeometry(r,r,dir.length()+.009,9);
    geom.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()));
    add(geom,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,c);
  }
  function rail(a,b,n,guard=true){
    for(let i=0;i<=n;i++){
      const p=a.map((x,j)=>x+(b[j]-x)*i/n);
      beam(lift(p,-.059),lift(p,1.02),.031);
      beam(p,lift(p,.055),.058,black);
    }
    for(const h of [.249,.503,.752,.967,1.035])
      beam(lift(a,h),lift(b,h),h>1?.039:.021);
    if(guard)wall(a,b,.081,Math.max(a[1],b[1])+1.04);
  }
  const pavers=[0xddd5c6,0xd0c8bb,0xe0d9cf,0xc7bfb5,0xd7cebe,0xe4ded6];
  const pick=()=>pavers[Math.floor(rand()*pavers.length)];
  const sections=24;
  // Level top landing between the doors and the first curved riser.
  box(0,(level-.034)/2,depth/2,2*wing,level-.034,depth,0x898179);
  for(let i=0;i<14;i++)for(let j=0;j<5;j++){
    box((i-6.5)*wing/7,level-.02,(j+.5)*depth/5,wing/7-.008,.04,depth/5-.009,pick());
  }
  for(let j=0;j<sections;j++){
    const a=spread*(2*j/sections-1),b=a+2*spread/sections;
    // Clip each radial course against the back edge of the fan. That
    // keeps the ends flush with the rectangular landing and ramp.
    const paving=(angle,d,h)=>at(angle,Math.max((depth-pivot)/Math.cos(angle),d),h);
    for(let i=0;i<3;i++){
      const r=radius-tread*(4-i);
      quad(paving(a,r,level),paving(a,r+tread,level),paving(b,r+tread,level),paving(b,r,level),
        i===2?0xc2ac92:pick());
    }
    for(let i=0;i<count;i++){
      const h=level-i*rise,r=radius+i*tread;
      sector(a,b,r-tread,r-.007,h-.021,0x6e655d,rise,0x765848);
      const near=r-tread+.003,A=a+.00053,B=b-.00053;
      cap(paving(A,near,h),at(A,r+.017,h),at(B,r+.017,h),paving(B,near,h),
        pick(),.061,0xc1b5a4);
      sector(a,b,r-.006,r+.002,h-.072,0x615047,.045,0x493d36);
      if(i)sector(a,b,near,near+.035,h+.001,0xa09689);
    }
    // Dark ribbed guidance strip set flush into the pavement.
    sector(a,b,outer+.124,outer+.681,.024,0x6b7073);
    for(let i=0;i<8;i++){
      const u=outer+.148+i*.068;
      sector(a+.00055,b-.00055,u,u+.035,.031,0x8c9092);
    }
  }
  // Two narrow stone dividers run up the flight with black rails either
  // side. Each lane has independent collision clearance.
  for(const s of [-1,1]){
    const centre=s*.177,delta=.016;
    const start=radius-.276,end=outer+.386;
    cap(at(centre-delta,start,level+.057),at(centre-delta,end,.091),
        at(centre+delta,end,.091),at(centre+delta,start,level+.057),cream,.194,stone);
    for(const angle of [centre-.023,centre+.023]){
      const head=at(angle,start,level),foot=at(angle,end,.025);
      rail(head,foot,2,false);
    }
    wall(at(centre,start,level),at(centre,end,.025),.52,level+1.04);
    const a=at(s*spread,radius,level),b=at(s*spread,outer+.23,.025);
    rail(a,b,2);
    const out=s*(spread+.016),inward=s*(spread-.006);
    cap(at(inward,radius,level+.023),at(inward,outer+.17,.075),
        at(out,outer+.17,.075),at(out,radius,level+.023),stone,.205,0x958577);
  }
  // Accessible route from the left, keeping a clear space at the lobby.
  for(let i=0;i<20;i++){
    const slab=(j,z)=>[-rampEnd+j*(rampEnd-wing)/20,j*level/20,z];
    cap(slab(i,.117),slab(i,depth),slab(i+1,depth),slab(i+1,.117),pick(),.157,stone);
  }
  for(const z of [.382,depth-.089]){
    rail([-rampEnd,.018,z],[-wing,level,z],9);
    if(z>1){
      quad([-rampEnd,0,z],[-rampEnd,.017,z],[-wing,level,z],[-wing,0,z],0xbab1a6);
      beam([-rampEnd,.04,z],[-wing,level+.041,z],.039,stone);
    }
  }
  // The low guard wall continues beyond the right-hand flight.
  const end=15.88;
  box((wing+end)/2,.181,depth,end-wing,.362,.251,0x9f978c);
  box((wing+end)/2,.359,depth,end-wing+.018,.082,.299,stone);
  rail([wing,.34,depth],[end,.34,depth],10);
  rail([end,.34,depth],[end,.34,.18],2);
  wall([wing,0,.076],[wing,0,depth],.102,level+.047);
  box(wing,.34,depth*.5,.145,.68,depth,stone);

  const body=new T.BufferGeometry();
  body.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  body.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  body.computeVertexNormals();body.applyMatrix4(m);
  const mesh=new T.Mesh(body,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  mesh.name='Harold Cohen Library · Ashton Street steps';group.add(mesh);

  // The canopy, doors and small balcony are visible from every tread.
  // Use shallow arcs rather than a rectangular overhang above the stairs.
  function bow(y,rx,rz,h,c){
    const g=new T.CylinderGeometry(rx,rx,h,48,1,false,-Math.PI/2,Math.PI);
    add(g.scale(1,1,rz/rx),0,y,0,c);
  }
  for(const [y,x,z,h,c] of [[5.02,3.72,2.064,.146,cream],[5.105,3.759,2.1,.039,steel],
    [5.173,3.756,2.097,.099,chalk],[5.239,3.781,2.116,.043,stone],[5.324,3.775,2.121,.141,chalk],
    [5.568,1.15,.76,.373,stone],[5.779,1.43,.952,.133,cream],[5.903,1.539,1.065,.141,stone],
    [6.016,1.587,1.116,.113,cream]])bow(y,x,z,h,c);
  for(const [y,t] of [[6.138,.034],[6.22,.019],[7.128,.035]]){
    add(new T.TorusGeometry(1.53,t,6,40,Math.PI).rotateX(Math.PI/2).scale(1,1,.688),0,y,0,iron);
  }
  const balcony=(a,h)=>[Math.sin(a)*1.53,h,Math.cos(a)*1.051];
  for(let j=0;j<12;j++){
    const a=(j/12-.5)*Math.PI,d=Math.PI/12;
    beam(balcony(a,6.071),balcony(a,7.136),.021);
    for(const s of [-1,1]){
      const pt=(u,y)=>balcony(a+d*(.5+s*u),y);
      beam(pt(.46,6.197),pt(.29,6.529),.017);
      beam(pt(.29,6.529),pt(0,6.58),.017);
      beam(pt(.46,6.548),pt(.29,6.963),.017);
      beam(pt(.29,6.963),pt(0,7.052),.017);
    }
  }
  // Inset glazing and mullions in front of the existing opening.
  const front=1.24,inside=-1.496;
  box(0,level-.027,-.975,6,.055,2.5,0x928779);
  box(0,2.821,-2.233,5.998,4.351,.166,slate);
  box(0,4.969,-.785,5.983,.144,2.241,0x847c75);
  box(0,level+.016,.852,2.54,.024,1.079,0x46474a);
  for(const s of [-1,1]){
    const x=2.767*s;
    box(x,2.83,.373,.532,4.299,1.076,cream,1);
    box(2.289*s,2.803,-.308,.418,4.303,1.268,stone,1);
    box(2.153*s,2.83,.509,.119,4.215,1.108,0xc9d4d1);
    box(2.001*s,2.226,inside,.844,2.926,.462,0x786650);
    box(1.698*s,1.548,-.96,1.072,.841,.771,0x8f7357);
    box(1.698*s,1.99,-.96,1.148,.078,.851,cream);
    box(1.701*s,2.639,inside+.317,.58,.941,.09,s<0?0x17415a:0xb39975);
    for(let i=0;i<4;i++)box(1.685*s,2.817-i*.082,inside+.374,.407,.024,.032,chalk);
    box(s*.688,2.237,-1.967,1.244,3.077,.071,0x151e20);
    glass(s*.688,2.132,-1.883,1.147,2.692,0xb9c5bd);
    for(const y of [1.951,3.377,4.187])box(s*.686,y,-1.829,1.279,.062,.064,steel);
    for(const z of [-1.261,.405])box(s*.775,4.793,z,.916,.047,.265,0xffffe5);
    // The two glass wings angle back to the stone jambs.
    const near=1.113,far=2.11,dz=.223,width=far-near,angle=s*Math.atan2(dz,width);
    const center=(near+far)*.5*s;
    pane(center,2.834,front-dz*.5,Math.hypot(width,dz),4.197,angle);
    pane(far*s,2.831,.556,.912,4.2,s*Math.PI/2);
    for(const y of [.724,3.524,4.885])
      beam([near*s,y,front],[far*s,y,front-dz],.035,0x8f9b98);
    for(const t of [0,.792,1]){
      const u=s*(near+t*width),z=front-dz*t;
      box(u,2.821,z,.056,4.196,.067,t===0?iron:0xc1cecc);
      for(const y of [1.049,2.016,3.214,3.721,4.64])box(u,y,z+.046,.085,.059,.044,steel);
    }
    for(const z of [.687,1.165])box(s*1.768,2.90,z,.057,4.057,.064,0x9bbab9);
    box(s*.556,.757,front,1.088,.107,.087,slate);
    box(s*.035,2.01,front,.035,2.58,.049,slate);
    box(s*1.443,2.167,1.232,.164,.205,.03,chalk);
    add(new T.TorusGeometry(.056,.008,4,16),s*1.443,2.188,1.254,0x972c30);
    beam([s*1.443-.048,2.231,1.255],[s*1.443+.048,2.139,1.255],.007,0xb44234);
    for(const offset of [5.904,12.943]){
      box(s*offset,5.154,.355,.456,.073,.519,black);
      box(s*offset,5.107,.417,.39,.033,.329,chalk);
    }
  }
  // Keep the light from the lobby visible behind the reflection on the doors.
  const reflection=document.createElement('canvas');reflection.width=384;reflection.height=512;
  const ctx=reflection.getContext('2d'),sky=ctx.createLinearGradient(0,0,0,512);
  sky.addColorStop(0,'#cfe6ea');sky.addColorStop(.4,'#6c8a8c');
  sky.addColorStop(.61,'#203834');sky.addColorStop(1,'#87968a');
  ctx.fillStyle=sky;ctx.fillRect(0,0,384,512);
  for(let i=0;i<4;i++){
    const x=i*103-14,y=209+i*5;
    ctx.fillStyle='#63413285';ctx.fillRect(x,y,106,217);
    for(let j=0;j<2;j++){
      ctx.fillStyle='#1a2c339c';ctx.fillRect(x+16,y+23+91*j,73,64);
      ctx.strokeStyle='#dad7c375';ctx.lineWidth=3;ctx.strokeRect(x+16,y+23+91*j,73,64);
      ctx.fillStyle='#dedaca88';ctx.fillRect(x+50,y+23+91*j,4,64);ctx.fillRect(x+16,y+44+91*j,73,3);
    }
  }
  for(let j=0;j<130;j++){
    ctx.fillStyle=j%2?'#21372469':'#67833e5e';ctx.beginPath();
    ctx.arc(rand()*384,154+rand()*159,6+rand()*22,0,Math.PI*2);ctx.fill();
  }
  const reflected=new T.CanvasTexture(reflection);reflected.colorSpace=T.SRGBColorSpace;
  group.add(new T.Mesh(new T.PlaneGeometry(2.207,4.151).translate(0,2.806,front).applyMatrix4(m),
    new T.MeshLambertMaterial({map:reflected,opacity:.46,transparent:true,depthWrite:false})));

  for(const y of [3.321,4.898])box(0,y,front,2.243,.106,.158,0x829592);
  box(0,3.457,front-.038,3.353,.176,.182,0xc6d0cb);
  box(0,3.325,front+.077,.344,.076,.117,black);
  for(const x of [-.994,-.781,.487,.716]){
    box(x,2.155,front+.043,.179,.164,.017,0xe3e0d2);
    for(let j=0;j<4;j++)box(x,2.199-j*.027,front+.056,.135,.008,.011,0x657583);
  }
  wall([-2.159,0,.646],[2.159,0,.646],1.256,4.941);
  for(const s of [-1,1])wall([s*2.231,0,.474],[s*3.038,0,.474],.911,5.018);

  // Small blue and white university directory fixed to the left jamb.
  const plate=document.createElement('canvas');plate.width=320;plate.height=420;
  const g=plate.getContext('2d');
  g.fillStyle='#dddfe0';g.fillRect(0,0,320,420);
  g.fillStyle='#102751';g.fillRect(0,237,320,183);g.font='bold 37px Arial';
  g.fillText('Harold Cohen',24,91);g.fillText('Library',24,138);
  g.fillStyle='#e8b844';g.fillRect(0,233,320,6);
  g.fillStyle='#fff';g.font='bold 20px Arial';g.fillText('UNIVERSITY OF LIVERPOOL',19,289,278);
  g.font='17px Arial';g.fillText('NORTH CAMPUS',141,396);
  const map=new T.CanvasTexture(plate);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  box(-2.768,2.463,.946,.459,.601,.071,slate);
  group.add(new T.Mesh(new T.PlaneGeometry(.453,.595).translate(-2.768,2.463,.99).applyMatrix4(m),new T.MeshLambertMaterial({map})));
  box(2.617,.92,1.272,.551,.476,.507,0x19534c);
  box(2.617,1.166,1.272,.603,.073,.567,0x0e4641);
  box(2.617,1.23,1.272,.502,.09,.453,0x21665b);
  wall([2.331,0,1.272],[2.883,0,1.272],.518,1.277);
}
