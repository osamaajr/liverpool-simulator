import {hillFront,courtWall,westGround,westBays,newtonCentre,kerbAt} from './brownlow-plan.js';
import {doverSurfaces} from './dover-surfaces.js';
import {line} from './exterior.js';

const pi=Math.PI,white=0xeae5d7,ochre=0xe4be55,iron=0x2b2e32,metal=0x91979a;
const at=hillFront.xy,world=points=>points.map(p=>at(...p));
const newton=(v,d)=>[newtonCentre(v)+d,v];
const kerb=x=>[x,kerbAt(x,1)];
const turn=[newton(5.92,3.42),[-27.57,6.76],kerb(-26.55)];
const westTurn=[newton(5.98,-3.42),[-35.12,7.12],kerb(-35.8)];
const lane=[newton(-40.6,0),[3,-40.37],[3,-35.36],newton(-35.4,0)];
const apron=[[-26.18,-29.46],[-26.4,-35.4],[3,-35.4],[3,-29.97]];
export const newtonMap=[[world(lane),'#b9b8b4'],[world(apron),'#d9d6ce'],
  [world(westGround),'#b9b8b4'],[world([[-7.63,-7.52],[3,-7.52],[3,0],[-7.63,0]]),'#79838a']];

function paving(p){
  const fill=(pts,mat,h,c)=>p.fill(world(pts),mat,h,c,hillFront.angle);
  const mark=(a,b,w=.083,c=white,h=.058)=>p.mark(at(...a),at(...b),w,c,h);
  const edge=pts=>p.edge(world(pts),.174,.063);
  // The public footway turns in on both sides of the mouth of the side street.
  fill([[-75.31,2.25],[-41,-.1],[-39.07,-41],newton(-41,-3.41),...westTurn,kerb(-66),[-75.31,9.21]],p.flags,.028,0xe9e1d5);
  fill([newton(-35.4,3.42),...turn,kerb(-12.933),[-12.933,-.31],[-20,-6],[-22,-35.4]],p.flags,.027,0xe5dcd0);
  fill([newton(-41,-3.42),...westTurn,...turn.slice().reverse(),newton(-41,3.42)],p.tar,.039);
  fill(lane,p.tar,.04);
  fill(apron,p.flags,.035,0xded6c8);
  fill([[-9.28,-35.6],[-1.43,-35.6],[-1.83,-29.33],[-9,-29.33]],p.tar,.047);
  fill(westGround,p.tar,.041,0xf4efea);
  edge([newton(-41,-3.42),...westTurn]);
  edge([[-9.34,-35.43],newton(-35.43,3.42),...turn]);
  edge([[-1.27,-35.43],[3,-35.43]]);
  edge([newton(-40.6,3.42),[3,-40.37]]);
  // Double yellows turn with the kerb. Leave the entrance to the campus free.
  for(const s of [-1,1])for(const d of [.273,.473]){
    const end=s===1?-35.42:-41;
    const a=newton(5.94,s*(3.42-d)),b=kerb(s===1?-26.55:-35.8);
    const bend=[a[0]+s*.37,b[1]-.34+d];
    mark(newton(end,s*(3.42-d)),a,.081,ochre);
    mark(a,bend,.081,ochre);mark(bend,[b[0],b[1]+d],.081,ochre);
  }
  // Short double give-way line and hollow triangle in the outgoing lane.
  for(const z of [6.563,6.93])for(let i=0;i<4;i++){
    const x=newtonCentre(z)+.23+i*.777;
    mark([x,z],[x+.51,z-.019],.159);
  }
  for(let i=0;i<4;i++)mark(newton(6.86,-.19-i*.8),newton(6.86,-.67-i*.8),.108);
  const tri=[newton(5.47,.71),newton(5.4,2.71),newton(2.18,1.71)];
  tri.forEach((a,i)=>mark(a,tri[(i+1)%3],.132));
  for(let z=-13;z<=6;z+=4.26)mark(newton(z,0),newton(z+1.53,0),.099);
  fill([newton(-22.28,-3.15),newton(-22.28,3.15),newton(-18.48,3.15),newton(-18.48,-3.15)],p.tar,.044,0xc4bdbc);
  for(const s of [-1,1])for(const d of [.87,2.23]){
    const z=-20.38+1.77*s;
    fill([newton(z,d*s-.43),newton(z,d*s+.43),newton(z-1.43*s,d*s)],p.paint,.058,white);
  }
  for(const {point,cars} of westBays){
    for(let j=-.5;j<cars.length;j++)mark(point(j,-2.41),point(j,2.41),.071,0xd6cdb3);
    for(const d of [-2.41,2.41])mark(point(-.5,d),point(cars.length-.5,d),.072,0xd6cdb3);
  }
  // The keep-clear box angles slightly towards the pleated workshop door.
  const hatch=(u,v)=>[u-12.89,v-10.47-.023*u];
  const w=14.36,h=3.13;
  for(const v of [0,h])mark(hatch(0,v),hatch(w,v),.107,ochre);
  for(const u of [0,w])mark(hatch(u,0),hatch(u,h),.107,ochre);
  for(let i=-h+.6;i<w;i+=1.38){
    const a=Math.max(-i,0),b=Math.min(w-i,h);
    for(const sign of [0,1])mark(hatch(i+a,sign?h-a:a),hatch(i+b,sign?h-b:b),.074,ochre);
  }
  for(const x of [-23.25,-16.12,-.33]){
    fill([[x-1.59,-34.96],[x+1.59,-34.96],[x+1.59,-31.13],[x-1.59,-31.13]],p.stone,.05,0x807966);
  }
}

export function engineeringWest(T,m,mat,buildings){
  const {box,local,face,post,obstacle,rod,contact}=m;
  m.matrix.identity();
  paving(doverSurfaces(T,m,mat,buildings.heightAt));
  m.orient(hillFront);
  const coping=0xb3a99d,wall=0x66535a;
  function along(a,b,fn){
    const f=line(a,b);
    local(...a,f.angle,()=>fn(f.len));
  }
  function boundary(a,b,h){
    along(a,b,w=>{
      box(w/2,h/2,0,w+.067,h,.348,wall,mat.brick);
      box(w/2,h-.061,0,w+.082,.113,.419,0x524348);
      box(w/2,h+.035,0,w+.087,.084,.441,coping);
      box(w/2,.174,0,w+.07,.324,.41,0x463d41,mat.brick);
      obstacle(w/2,0,w+.045,.41,h+.077);
      contact(w/2,.063,.161,w,.34);
    });
  }
  function pier(x,z,h){
    box(x,h/2,z,.594,h,.594,wall,mat.brick);
    box(x,h-.12,z,.65,.107,.65,0x48383c);
    box(x,h+.032,z,.688,.133,.688,coping);
    obstacle(x,z,.6,.6,h+.09);
  }
  for(let i=1;i<courtWall.length;i++)boundary(courtWall[i-1],courtWall[i],i===courtWall.length-1?2.04:1.72);
  for(const [a,b] of [[courtWall[0],[-9,-29.72]],[[-1.82,-29.88],[3,-29.97]]]){
    boundary(a,b,1.49);pier(...a,1.86);pier(...b,1.86);
  }
  for(const i of [1,9,10])pier(...courtWall[i],2.054);
  // Recessed utility enclosure. The louvred cover and guard rail are visible
  // over the wall, while the extent of the void beneath it is unknown.
  box(-2.38,.536,-3.75,10.55,1.07,7.22,0x797677);
  box(-2.38,1.08,-3.75,10.44,.105,7.11,0x353d42);
  obstacle(-2.38,-3.75,10.55,7.22,2.16);
  for(const z of [-.46,-7.13]){
    box(-2.38,1.2,z,10.51,.34,.189,coping);
    for(let i=0;i<=10;i++)post(-7.51+i*1.027,1.795,z,.032,1.06,iron);
    for(const y of [1.72,2.305])box(-2.39,y,z,10.32,.048,.045,iron);
  }
  for(let i=0;i<47;i++)box(-7.39+i*.217,1.15,-3.77,.104,.061,6.48,metal);
  for(const z of [-2.3,-4.8])box(-2.39,1.176,z,10.29,.098,.134,0x617176);
  for(let j=0;j<63;j++)box(2.91-j*.166,2.666,.01,.028,1.13,.031,iron);
  for(const y of [2.29,3.121])box(-2.24,y,.01,10.39,.048,.052,iron);
  for(let j=0;j<=6;j++){
    post(-7.58,1.752,-.45-1.101*j,.032,1.07,iron);
    post(-7.58,2.011,-.45-1.101*j,.046,.071,metal);
  }
  for(const y of [1.72,2.28])box(-7.58,y,-3.75,.054,.049,6.72,iron);
  function directory(x,z,angle){
    local(x,z,angle,()=>{
      box(0,1.37,0,1.29,2.66,.198,0x11274b);
      for(const d of [-.63,.63])box(d,1.38,0,.031,2.65,.212,metal);
      box(0,.113,0,1.345,.178,.29,iron);
      for(const a of [0,pi])local(0,0,a,()=>face(0,1.565,.103,1.2,1.93,mat.art.directory));
      obstacle(0,0,1.33,.251,2.69);contact(0,.062,.052,1.38,.43);
    });
  }
  directory(-20.77,1.37,-.24);
  directory(-20.08,-33.12,pi);
  local(-25.995,-5.056,-pi/2,()=>{
    for(const x of [-.48,.48])post(x,.568,0,.032,1.14,iron);
    box(0,1.053,0,1.36,.865,.071,iron);
    face(0,1.053,.04,1.328,.831,mat.art.newton);
    obstacle(0,0,1.36,.11,1.494);
  });
  local(-27.02,2.73,-.05,()=>{
    post(0,1.602,0,.048,3.19,metal);
    box(0,2.806,0,.655,.803,.083,iron);
    for(const i of [0,1])local(0,0,i*pi,()=>face(0,2.806,.046,.641,.794,mat.art.speed[i]));
    obstacle(0,0,.112,.112,3.23);
  });
  // A narrow access island, with the barrier raised clear of the two lanes.
  box(-27.58,.109,-37.96,2.14,.157,.78,coping);
  box(-28.08,.682,-37.96,.43,1.14,.45,0x364551);
  box(-28.08,1.244,-37.96,.46,.142,.49,0xeca441);
  obstacle(-27.58,-37.96,2.14,.78,1.38);
  local(-27.03,-37.96,-pi/2,()=>{
    post(0,1.041,0,.052,2.01,metal);
    box(0,1.73,0,.683,.667,.096,0x1f4f83);
    box(0,1.76,.056,.094,.427,.036,white);
    for(const s of [-1,1])m.piece(s*.095,1.848,.063,.087,.288,.038,white,s*.78);
    obstacle(0,0,.62,.094,2.07);
  });
  rod(-28.34,1.13,-37.94,-28.34,3.31,-37.91,.063,white);
  for(let j=0;j<4;j++)post(-28.34,1.45+.466*j,-37.93,.068,.214,0xb72e29);
  for(const x of [-25.51,-22.28,-18.76,-13.58,-11.22,-1.48,1.83]){
    post(x,.424,-34.86,.149,.786,coping);
    post(x,.739,-34.86,.153,.055,iron);
    obstacle(x,-34.86,.298,.298,.819);
  }
  m.finish('Great Newton Street · Engineering wall, parking and west gate',285);
  cornerTerrace(T,m,mat);
}

// The six plots immediately west of the corner are on a second alignment.
// Keep the two existing mapped runs and their gap for the side passage.
function cornerTerrace(T,m,mat){
  const {box,post,obstacle,orient,solid,profile,overhang,local}=m;
  const lintel=0xe5d7b8,slate=0x45454a,roof=new T.BoxGeometry();
  function pairRow(start,end,n,depth){
    const f=line(start,end),pitch=f.len/n;
    orient(f);
    const b=f.len/2;
    box(b,2.985,-depth/2,f.len,5.97,depth,0xb76a54,mat.brick);
    box(b,.263,.028,f.len,.508,.109,0x715656,mat.brick);
    const incline=Math.atan2(2.41,depth/2),ridge=8.37;
    for(const s of [-1,1]){
      const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),s*incline);
      solid(roof,b,7.17,-depth/2+s*depth/4,f.len+.34,.155,Math.hypot(2.41,depth/2)+.32,slate,mat.paint,null,q);
      for(let k=0;k<15;k++)box(b,8.428-.161*k,-depth/2+s*(.07+k*depth/30),f.len+.33,.05,.086,0x393a3f);
      box(b,5.971,-depth/2+s*(depth/2+.169),f.len+.37,.169,.149,iron);
      local(b+s*b,-depth/2,s*pi/2,()=>{
        profile([[-depth/2,5.962],[0,ridge],[depth/2,5.962]],-.127,.128,0xa85b46);
        for(const k of [-1,1])m.piece(k*depth/4,7.168,.067,Math.hypot(2.41,depth/2)+.34,.165,.132,lintel,-k*incline);
        box(0,4.5,.02,.736,1.076,.125,lintel);
        box(0,4.5,.091,.62,.929,.042,0x526671,mat.glazing);
      });
    }
    box(b,ridge,-depth/2,f.len+.35,.193,.194,0x644b41);
    for(let j=0;j<n;j++){
      const x=pitch*(j+.5),s=j%2?1:-1,door=x-s*1.42;
      box(x,3.096,.028,pitch-.022,5.719,.084,j%2?0xbb7054:0xb8654d,mat.brick);
      for(const a of [0,pi])local(x,a?-depth:0,a,()=>{
        for(const [u,y,w] of [[s*.846,1.779,2.025],[s*.946,4.407,1.808],[-s*1.351,4.414,1.218]]){
          box(u,y,.095,w+.142,1.496,.176,lintel);
          box(u,y,.194,w,1.329,.066,0x4d6471,mat.glazing);
          box(u,y-.776,.193,w+.239,.105,.317,lintel);
          box(u,y+.291,.231,w,.06,.054,lintel);
          for(const k of [-1,1])box(u+k*w*.218,y,.239,.054,1.353,.051,lintel);
        }
        box(-s*1.42,1.272,.103,1.276,2.43,.19,lintel);
        box(-s*1.42,1.265,.218,1.038,2.26,.085,[0x244239,0x364859,0x643a31][j%3]);
        box(-s*1.42,1.777,.269,.655,.88,.036,0x70818a,mat.glazing);
        box(-s*1.42,.914,.274,.363,.085,.068,metal);
        box(-s*1.42,2.551,.389,1.83,.169,.971,slate);
        overhang(-s*1.42,2.46,.28,1.76,.492);
        box(-s*1.42,.098,.391,1.511,.184,.841,0xa19a90);
      });
      if(j%2===0)post(x-pitch/2+.104,3,.263,.06,5.94,iron);
      // Low masonry returns frame each path without closing the openings.
      const wall=x+s*.741,width=pitch-1.552;
      box(wall,.371,3.076,width,.731,.237,0xb15a41,mat.brick);
      box(wall,.751,3.076,width+.062,.078,.298,lintel);
      obstacle(wall,3.076,width,.261,.786);
      box(wall,.486,2.637,width-.182,.905,.591,0x44562b);
      for(let i=0;i<8;i++)box(wall+(i-3.5)*.455,.871,2.638,.471,.23+.17*Math.sin(i*5+j),.62,0x4f6636);
      box(door,.047,1.94,1.369,.04,2.657,0xbab2a3);
    }
  }
  pairRow([-221.3,75.2],[-210.4,73.4],2,8.26);
  pairRow([-209,73],at(-41,.1),4,8.04);
  m.orient(hillFront);
  for(const [a,b] of [[[-43,6.94],[-36.48,6.645]],[[-36.48,6.645],[-35.67,5.67]],[[-35.67,5.67],[-36.08,-3.14]]]){
    const f=line(a,b);
    local(...a,f.angle,()=>{
      for(const y of [.162,1.034])box(f.len/2,y,0,f.len,.044,.048,iron);
      const n=Math.ceil(f.len/.132);
      for(let i=0;i<=n;i++)box(i*f.len/n,.544,0,.023,1.02,.022,iron);
      obstacle(f.len/2,0,f.len,.08,1.072);
    });
  }
  m.finish('Brownlow Hill · Great Newton corner houses');
}
