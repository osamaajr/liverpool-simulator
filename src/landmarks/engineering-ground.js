import {workshopYard} from './engineering-yard.js';
import {difTerrace} from './dif-terrace.js';
import {runner} from './dover-plan.js';
import {doverSurfaces,wheelchair} from './dover-surfaces.js';
import {yard,approach,brodieEast,labParking} from './engineering-plan.js';
import {line} from './exterior.js';
import {rng} from '../geom.js';

export function engineeringGroundworks(T,buildings,m,materials){
  const paving=doverSurfaces(T,m,materials,buildings.heightAt);
  const {fill,strip,edge,mark,tar,flags,pavers,setts}=paving;
  const {box,post,rod,obstacle,solid,finish,local}=m;
  const yellow=0xd7b450,white=0xdfdbca,ink=0x272b2e,steel=0x585c5f,silver=0x9c9fa2;
  // The former map roadway was a narrow stripe between two grass verges.
  // Continue the carriageway around the lecture theatre into the service court.
  fill(approach,tar,.028);
  fill(yard,tar,.029);
  fill([[-108,-70.9],[-62,-67.09],[-48,-69.9],[-51.6,-55.2],[-97.64,-55.48],[-107.82,-67.8]],tar,.032);
  const kerb=[[-39.67,-17.99],[-56,-16.78],[-60.34,-15.87],[-67.47,-16.74],[-71.9,-20.06],
    [-74.47,-24.49],[-75.31,-30.04],[-74.12,-34.56],[-74.42,-39.18],[-72.65,-40.77],[-74,-56.6]];
  fill([...kerb,[-61,-56],[-54,-34],[-39.8,-25.05]],flags,.042,0xb4b0aa);
  edge(kerb,.18,.066);
  const moat=[[-40.85,-21.09],[-55.56,-19.96],[-60.41,-18.24],[-66.35,-18.99],
    [-70.27,-21.84],[-73.13,-25.31],[-73.89,-30.37],[-72.71,-34.12],[-73.09,-38.54]];
  fill([...moat,[-52,-35],[-39.9,-25.6]],setts,.048,0x756b64);
  const verge=[[-112,-13.12],[-79.47,-10.28],[-77.89,-10.32],[-77.04,-20.21],[-75.98,-24.11],
    [-75.88,-33],[-75.18,-42.94],[-76.86,-45.59],[-95,-47.08]];
  fill([...verge,[-104,-48.27],[-112.61,-14.9]],flags,.043,0xb3b3b2);
  edge(verge,.168,.061);
  fill([[-42.42,-4.04],[-42.57,-11.3],[-42.2,-17.87],[-35.25,-18.39],[-35,-4.19]],pavers,.047,0xe1dbd3);
  for(const x of [-42.45,-35.39])strip([x,-4.43],[x-.27,-17.86],.27,setts,.054);
  fill([[-42.36,-17.5],[-42.46,-24.73],[-34,-25.21],[-34.21,-17.83]],flags,.052);
  // Stone approach through the vaulted passage, into the garden.
  fill([[-41.49,-21.46],[-34.29,-21.94],[-35.77,-36.45],[-42.48,-36.18]],flags,.061,0xb8afa5);
  // Painted parking rectangles, shared access strips and the yellow grid
  // by the loading doors. Empty spaces keep the kerb and entrance legible.
  function bay(p,w,h,col){
    const q=[[0,0],[w,0],[w,h],[0,h],[0,0]].map(t=>p.xy(...t));
    for(let i=1;i<q.length;i++)mark(q[i-1],q[i],.083,col,.055);
  }
  function hatch(p,w,h,cross=false){
    bay(p,w,h,yellow);
    for(let a=.7;a<w+h;a+=cross?1.71:.81){
      const lo=Math.max(0,a-h),hi=Math.min(a,w);
      mark(p.xy(lo,a-lo),p.xy(hi,a-hi),.078,yellow,.057);
      if(cross)mark(p.xy(lo,h-a+lo),p.xy(hi,h-a+hi),.078,yellow,.057);
    }
  }
  function accessBay(row,x,z,w,d){
    const patch=(a,b)=>({xy:(u,v)=>row.xy(x+a+u,z+b+v)});
    bay(patch(0,0),w,d,yellow);
    for(const a of [-1.22,w])hatch(patch(a,0),1.22,d+1.21,true);
    hatch(patch(0,d),w,1.21,true);
    wheelchair(mark,(u,v)=>row.xy(x+w/2+u,z+d/2-v),yellow);
    const stop=(a,b,width,col,h)=>mark(row.xy(x+w/2+a,z+.397),row.xy(x+w/2+b,z+.397),width,col,h);
    stop(-.98,.98,.197,ink,.063);
    for(const u of [-.7,0,.7])stop(u-.137,u+.137,.159,white,.068);
  }
  for(const x of [0,2.91,5.82,13.72])bay({xy:(u,v)=>labParking.xy(x+u,v)},2.91,4.75,white);
  accessBay(labParking,9.95,0,2.55,4.75);
  bay(line([-67.2,-8.86],[-61.1,-8.97]),5.9,2.98,white);
  bay({xy:(u,v)=>brodieEast.xy(u+.816,v+.49)},2.98,4.79,white);
  accessBay(brodieEast,5.016,.49,2.58,4.79);
  // Open apron from the access strip to the recessed doors.
  fill([[.17,.34],[9.04,.34],[9.04,5.41],[.17,5.41]].map(t=>brodieEast.xy(...t)),tar,.05);
  hatch(line([-91.54,-6.38],[-80,-6.56]),11.3,3.01,true);
  for(const [x,z] of [[-43.56,-16.42],[-54.12,-16],[-72.55,-21.98],[-75,-35.3],[-83.7,-7.51],[-82.36,-56.18]]){
    box(x,.051,z,.47,.019,.35,ink);
    for(let j=-2;j<=2;j++)box(x,.063,z+j*.067,.435,.017,.022,steel);
  }
  // Buff forecourt flares south around the curved Whelan boundary.
  const bend=[[-73.32,-23.2],[-73.83,-24.97],[-74.3,-27.59],[-74.48,-30.37],
    [-73.47,-34.26],[-73.79,-38.54]];
  fill([[-78.49,-22.58],[-76.73,-20.99],[-74.13,-21.23],...bend,
    [-76.96,-39.13]],flags,.069,0xffe6bf,-.086);
  for(let i=1;i<bend.length;i++)strip(bend[i-1],bend[i],.23,setts,.074);
  finish('Engineering · lanes, footways and marked bays');
  function rail(a,b,h){
    const e=line(a,b),n=Math.ceil(e.len/.137);
    local(...a,e.angle,()=>{
      for(const y of [.16,h-.13])box(e.len/2,y,0,e.len,.061,.081,ink);
      for(let j=0;j<=n;j++)box(e.len*j/n,h/2,0,j%10?.031:.079,h,.047,ink);
      obstacle(e.len/2,0,e.len,.102,h);
    });
  }
  function waste(x,z){
    post(x,.49,z,.283,.94,ink);post(x,.98,z,.3,.083,steel);
    post(x,1.031,z,.206,.039,ink);obstacle(x,z,.49,.49,1.03);
  }
  waste(-37.47,-37.36);waste(-77.08,-22.54);waste(-42.96,-18.59);
  // Rear service enclosures sit below the sill of the first tower floor.
  // Leave a continuous lane between the fence and the Whelan return.
  fill([[-95.03,-49.72],[-78.59,-48.34],[-77.97,-57.06],[-94.32,-58.37]],setts,.051,0xc4c2bd);
  // The low store returns on the east side, leaving a recessed loading
  // apron to the south. The fence stops before the lane to the lab.
  local(-85.18,-55.15,-.084,()=>{
    for(const [x,z,w,d] of [[0,-.72,11.48,2.52],[3.56,2.11,4.36,3.14]]){
      box(x,1.53,z,w,3.06,d,0x775043,materials.brick);
      obstacle(x,z,w,d,3.14);
      box(x,3.123,z,w+.1,.221,d+.06,steel);
      box(x,3.254,z,w-.18,.061,d-.17,0x85817c);
    }
    for(const [x,z] of [[-2.15,.59],[3.56,3.73]]){
      box(x,1.365,z,3.93,2.69,.152,0x52595b);
      for(let i=0;i<15;i++)box(x,.25+i*.149,z+.091,3.84,.047,.077,0x363e40);
    }
  });
  rail([-94.19,-58.34],[-78.62,-57.03],2.04);
  rail([-78.62,-57.03],[-79.14,-50.11],2.04);
  rail([-94.19,-58.34],[-94.84,-50.89],2.04);
  for(const [x,z] of [[-93.31,-56.19],[-93.48,-54.83],[-93.6,-53.51]]){
    box(x,.68,z,1.43,1.11,1.01,0x344942);
    box(x,1.26,z,1.51,.113,1.13,0x273c32);
    for(const s of [-1,1])box(x+s*.51,.14,z,.127,.28,.87,ink);
    obstacle(x,z,1.41,1,1.37);
  }
  for(const [x,z] of [[-72.74,-40.1],[-76.22,-57.87],[-93.46,-61.67]]){
    post(x,2.47,z,.072,4.94,steel);box(x+.29,4.98,z,.76,.11,.28,ink);
    box(x+.4,4.906,z,.49,.046,.225,white);obstacle(x,z,.18,.18,4.99);
  }
  finish('Brodie · service court and stores',155);
  difTerrace(T,m,paving);
  workshopYard(m,paving);
  // A flush pad of grey flags, with a small irregular bronze footplate.
  // The figure looks diagonally across the path towards the glazed link.
  const bronze=0x786853,patina=0x88775e;
  const sphere=new T.SphereGeometry(1,12,9);
  const cast=materials.canvas(128,128),noise=rng(1931);
  const grain=cast.createImageData(128,128);
  for(let j=0;j<grain.data.length;j+=4){
    const c=152+102*noise();
    grain.data.set([c,c+6,c+4,255],j);
  }
  cast.putImageData(grain,0,0);
  const metal=new T.MeshPhongMaterial({map:materials.texture(cast),specular:0x6b604f,shininess:17,vertexColors:true});
  metal.userData.uv=true;
  local(...runner,-.082,()=>{
    box(0,.055,0,2.44,.067,2.44,0xc0bcb3);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      box((i-1.5)*.61,.08,(j-1.5)*.61,.598,.031,.598,[0x777b85,0x82838a,0x7e828a][(i+2*j)%3]);
    }
    local(0,0,.44,()=>{
      m.slab([[-.44,-.35],[.29,-.38],[.4,-.14],[.41,.34],[.18,.43],[-.49,.34],[-.54,.18]],.15,.057,bronze);
    });
    m.contact(0,.098,-.37,1.09,.91);
  });
  local(...runner,1.31,()=>{
    obstacle(0,-.138,.62,.79,2.36);
    // Vary the profile of the cast surface slightly around each joint.
    function form(geo,x,y,z,sx,sy,sz,col,q){
      const p=geo.attributes.position;
      for(let j=0;j<p.count;j++){
        const f=1+.018*Math.sin(27*p.getX(j)+16*p.getY(j)+11*p.getZ(j));
        p.setXYZ(j,p.getX(j)*f,p.getY(j)*f,p.getZ(j)*f);
      }
      geo.computeVertexNormals();
      solid(geo,x,y,z,sx,sy,sz,col,metal,null,q);
    }
    const mass=(a,x,y,z,c=bronze)=>form(sphere.clone(),...a,x,y,z,c);
    const up=new T.Vector3(0,1,0);
    function limb(a,b,r,R){
      const v=new T.Vector3(...b).sub(new T.Vector3(...a));
      const geo=new T.CylinderGeometry(R,r,v.length(),11,4);
      form(geo,...a.map((x,i)=>(x+b[i])/2),1,1,1,bronze,new T.Quaternion().setFromUnitVectors(up,v.normalize()));
    }
    mass([0,1.25,0],.247,.219,.171);
    mass([0,1.53,.025],.231,.364,.161);
    mass([0,1.773,.029],.283,.257,.178);
    limb([0,1.87,0],[0,2.084,.011],.124,.093);
    mass([0,2.167,.037],.131,.167,.153,patina);
    mass([0,2.107,.103],.098,.105,.093);
    mass([0,2.155,.202],.028,.046,.032,patina);
    for(const s of [-1,1]){
      const front=s>0;
      const knee=front?[.12,.766,.303]:[-.13,.714,-.342];
      const calf=front?[.104,.542,.191]:[-.15,.818,-.569];
      const ankle=front?[.083,.233,.08]:[-.152,.936,-.904];
      limb([s*.105,1.23,0],knee,.147,.098);
      mass(knee,.102,.103,.113);
      limb(knee,calf,.094,.102);limb(calf,ankle,.101,.052);
      mass(ankle,.066,.065,.073);
      const toe=front?[.089,.185,.32]:[-.166,.75,-.985];
      limb(ankle,toe,.069,.046);mass(toe,.076,.042,.054);
      const shoulder=[s*.241,1.861,.033],elbow=[s*.318,1.49,front?-.148:.048];
      const hand=front?[.219,1.134,-.18]:[-.247,1.439,.426];
      mass(shoulder,.096,.12,.102);
      limb(shoulder,elbow,.096,.069);mass(elbow,.079,.084,.074);
      limb(elbow,hand,.078,.044);mass(hand,.058,.062,.101,patina);
      for(let j=-1;j<=1;j++)limb([hand[0]+j*.027,hand[1],hand[2]],
        [hand[0]+j*.03,hand[1]-(front?.117:.048),hand[2]+(front?-.02:.142)],.019,.012);
      mass([s*.063,2.191,.161],.056,.027,.03);
      mass([s*.122,2.143,.036],.021,.041,.024);
    }
  });
  finish('Whelan · Front Runner',144);
}
