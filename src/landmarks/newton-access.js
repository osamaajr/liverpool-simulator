import {line} from './exterior.js';
import {point,access,stall,visitors,flank,wallBays} from './newton-plan.js';
import {hillFront} from './brownlow-plan.js';

const iron=0x25272b,white=0xe6e3d7,yellow=0xdbb454;
export function engineeringAccess({m,p,orient,unit,mat,solid,fence}){
  const {box,post,rod,face,local}=m;
  const {mark,fill,edge,strip,tar,flags}=p;
  const lane=access.xy;
  m.matrix.identity();
  // The southern face of the cutting is oblique to the parking row.
  // Surface the entire apron through to the corner of Brownlow Street.
  fill(flank,tar,.052,0xe5e3dc);
  fill([[-181,23.12],[-132.5,17.31],[-127.3,16.97],[-119.37,21.72],
    [-119.39,26.03],[-173.21,31.86],[-181.86,30.47]],tar,.054,0xe5e3dc);
  fill([[-180.8,3.72],[-137.71,17.7],[-137.05,19.19],[-181.2,5.143]],flags,.059,0xd2cdc4);
  for(let i=0;i<=visitors.length;i++)mark(stall(i,.45),stall(i,5.13),.069,white,.078);
  for(const d of [.45,5.13])mark(stall(0,d),stall(visitors.length,d),.061,white,.078);
  for(const f of wallBays){
    for(const k of [0,.5,1])mark(f.xy(f.len*k,-1.145),f.xy(f.len*k,1.145),.064,white,.081);
    for(const s of [-1,1])mark(f.xy(0,s*1.145),f.xy(f.len,s*1.145),.058,white,.081);
  }
  // Drain covers in the valley and a patched turning strip off the parking row.
  for(const s of [7.6,18.18,30.41,42.16]){
    strip(lane(s-.374,-2.21),lane(s+.374,-2.21),.491,p.paint,.08,0x554d48);
    for(let i=-4;i<=4;i++)mark(lane(s+i*.079,-2.4),lane(s+i*.079,-2.02),.041,iron,.088);
  }
  for(let s=3.27;s<53;s+=5.12)mark(lane(s,0),lane(s+2.36,0),.102,white,.073);
  for(const k of [2.12,2.34])mark(lane(1,k),lane(53.8,k),.085,yellow,.081);
  // Flagstone margins and the curve of the high campus wall.
  const boundary=[point(-21.07,5.89),point(-17.2,5.89),point(1.8,5.89),point(20.8,5.89),
    [-179.47,23.24],[-178.31,25.73],[-176.9,26.54],[-174.61,26.73]];
  const curve=[point(24.89,3.42),[-181.93,26.21],[-180.88,27.22],lane(.47,-2.54)];
  fill([point(3,3.43),point(3,6.24),...boundary.slice(3),lane(.53,-2.47),...curve.slice().reverse()],flags,.058,0xd8d5cd);
  edge(curve,.175,.085);
  for(const d of [.25,.43]){
    const q=curve.map(([x,z],i)=>[x-d*(1-i/3),z+d*i/3]);
    for(let i=1;i<q.length;i++)mark(q[i-1],q[i],.078,yellow,.091);
  }
  // The open yard has a broad light setted field, narrow perimeter
  // gutters and a continuous diagonal margin against the old workshops.
  const apron=[[-114.42,4.72],[-80.16,16.98],[-61.3,16.1],[-61.06,22.15],[-49.23,21.36],[-47.92,23.26],
    [-47.32,37.12],[-81.92,42.31],[-83.16,31.46],[-114.77,34.94],[-116.01,26.57]];
  fill(apron,flags,.048,0xe5ebf2,.106);
  // Finish off the bay strip between the car park railings and Brownlow Street.
  fill([[-127.6,-6.62],[-121.65,-6.29],[-123.09,17.34],[-129.23,18.13]],tar,.044,0xd2cfca);
  const diagonal=line(apron[0],apron[1]);
  for(const d of [-.096,-.009]){
    mark(diagonal.xy(0,d),diagonal.xy(diagonal.len,d),.032,iron,.079);
  }
  for(let i=0;i<8;i++){
    const x=4.635*i+.89;
    mark(diagonal.xy(x,-.12),diagonal.xy(x,.082),.262,iron,.081);
  }
  for(const i of [1,2,3,4,5,6,7,8,9]){
    const a=apron[i],b=apron[i+1];
    strip(a,b,.22,p.stone,.062,0xcec8bb);
    mark(a,b,.057,iron,.074);
  }
  for(const x of [-106.12,-93.31,-75.81,-60.42]){
    const z=x< -80?32.14-(x+106.12)*.11:38.42-(x+75.81)*.147;
    strip([x-.374,z+.046],[x+.374,z-.046],.683,p.paint,.065,0x847f76);
    strip([x-.334,z+.044],[x+.334,z-.044],.613,p.stone,.072,0xe4dfcd);
  }
  m.finish('Engineering access · skew bays and yard drains');
  // Curving brick and large yellow sandstone blocks with a palisade above.
  function sandstone(a,b,h,rail){
    const f=line(a,b);orient(f);
    const n=Math.ceil(f.len/1.11),width=f.len/n;
    box(f.len/2,h/2,0,f.len,h,.269,0x7a6653);
    for(let j=0;j<7;j++)for(let i=0;i<n+j%2;i++){
      const u=Math.max(0,(i-j%2*.5)*width),v=Math.min(f.len,(i+1-j%2*.5)*width);
      box((u+v)/2,h*(j+.5)/7,0,v-u-.015,h/7-.019,.357+.022*Math.sin(j*74+i),
        [0xbd9f75,0xc4af88,0xbca47b,0xb29b77,0xa58965][(j*17+i*7)%5]);
    }
    solid(f.len/2,0,f.len,.374,h+rail);
    if(!rail)box(f.len/2,h+.078,0,f.len+.02,.158,.443,0x62564d);
    if(rail){
      for(let i=.06;i<f.len;i+=.153)box(i,h+rail/2,0,.038,rail,.054,iron);
      for(const y of [.06,rail-.14])box(f.len/2,h+y,0,f.len,.054,.088,iron);
    }
  }
  sandstone(point(-19.3,-5.79),point(1.51,-5.79),2.23,0);
  fence(point(1.5,-5.79),point(8.1,-5.79),2.188,0,0x8e4d39);
  fence(point(-29.13,-5.79),point(-19.3,-5.79),2.029,0,0x8e4d39);
  unit(point(4.79,-5.67),1.73);
  box(0,1.04,0,2.36,2.074,.093,0x303f50);
  for(let j=-8;j<=8;j++)box(j*.132,1.04,.067,.027,1.98,.039,0x253142);
  fence(point(-32.08,5.82),point(-25.2,5.82),0,2.7,0x793f32);
  for(let i=1;i<boundary.length;i++){
    if(i<3)sandstone(boundary[i-1],boundary[i],2.294,0);
    else fence(boundary[i-1],boundary[i],2.18,0,0x685359,.352);
  }
  fence(point(-25.24,5.82),boundary[0],2.385,0,0x975039);
  for(const z of [-31.67,-25.43]){
    unit(point(z,5.77));
    box(0,1.336,0,.457,2.664,.622,0x9a6146,mat.brick);
    for(let j=0;j<6;j++)box(-.249,j*.408+.29,0,.083,.399,.271,j%2?iron:yellow);
  }
  sandstone([-182.23,3.38],[-137.29,17.48],2.123,.65);
  fence([-137.29,17.48],[-129.3,18.21],2.03,.65,0x795043);
  fence([-129.3,18.21],[-127.68,-6.54],0,2.45);
  // The gate leaves sit parallel to the lanes beside the access island.
  const gate=(u,v)=>hillFront.xy(u,v);
  for(const d of [-40.52,-35.55])fence(gate(-26.16,d),gate(-23.36,d),0,2.41,iron,.09);
  unit(lane(3.42,3.33),access.angle-Math.PI/2);
  post(0,1.38,0,.047,2.76,0x858789);
  box(0,2.591,0,.576,.592,.047,0x474548);
  face(0,2.59,.04,.556,.555,mat.art.speed);
  solid(0,0,.092,.092,2.89);
  // The car park throat sits back from the through lane. Keep its reader
  // and hinge on the kerb so the delivery route stays open.
  unit(lane(21.04,-3.14),access.angle);
  box(0,.161,0,1.05,.22,1.68,0xaca398);
  box(0,.762,0,.593,1.13,.624,0x43494d);
  box(0,1.379,0,.642,.118,.673,0x74797b);
  box(.332,1.139,0,.092,.271,.29,0x26363a);
  local(.33,0,0,()=>m.barrierArm(1.14,3.46,m.matrix.elements[13]-.4,box=>{
    box(1.73,0,0,3.46,.128,.144,white);
    for(let j=0;j<6;j++)box(.3+.535*j,0,0,.248,.137,.152,0xb3473d);
  }));
  solid(0,0,1.05,1.64,1.44);
  for(const x of [18.11,24.8]){
    unit(lane(x,-3.69),access.angle);
    post(0,.583,0,.092,1.116,iron);
    post(0,1.024,0,.096,.082,yellow);
    solid(0,0,.187,.187,1.15);
  }
  // Surface drainage and lights down the working side of the lab.
  const rear=line(hillFront.xy(64.87,-23.8),hillFront.xy(3,-23.8));
  orient(rear);
  for(let i=0;i<3;i++){
    const x=i*10.312+1.947;
    box(x,4.91,.18,.257,.262,.2,0x505258);
    rod(x,4.925,.28,x,5.13,.67,.049,iron);
    box(x,5.13,.731,.792,.133,.436,0x62666b);
    box(x,5.05,.755,.699,.039,.387,0xfff4d4);
    box(x+.291,.523,.195,.347,1.013,.306,0x5d5d5a);
    for(let j=0;j<5;j++)box(x+.29,.92-.058*j,.358,.276,.027,.043,iron);
  }
  // Corrugated store against the workshop wall. Leave the adjacent
  // roller shutter and the crossing at the bend unobstructed.
  local(26.18,1.751,0,()=>{
    box(0,1.332,0,5.52,2.57,2.37,0x994837);
    for(let j=0;j<39;j++)box(j*.139-2.64,1.323,1.201,.062,2.38,.079,0x823e34);
    for(const y of [.135,2.547])box(0,y,0,5.63,.142,2.49,0x74372d);
    for(const side of [-1,1])local(side*2.763,0,side*Math.PI/2,()=>{
      for(const k of [-1,1]){
        box(.577*k,1.329,.029,1.109,2.278,.071,0x834134);
        for(const dx of [-.31,.31])post(.577*k+dx,1.319,.109,.029,2.346,0xa5a297);
        box(.577*k,1.074,.142,.59,.064,.051,0xb2aea5);
      }
    });
    solid(0,0,5.76,2.47,2.66);
  });
  // Ribbed upper return and the row of high lights over the older brick base.
  for(const [f,w] of [[line([-111.5,-2.9],[-110.2,3.3]),6.38],[line([-110.2,3.3],[-79.8,14.1]),13.92]]){
    orient(f);
    box(w/2,8.919,.193,w+.39,5.393,.465,0x4a4d50);
    for(let i=0;i<w/.151;i++)box(i*.151,8.931,.436,.057,5.277,.047,0x3f4247);
    for(const y of [6.241,11.62])box(w/2,y,.25,w+.594,.188,.605,0x34383e);
    if(w>10){
      box(w/2,10.113,.479,w,1.43,.11,0xadb0a8);
      for(let j=0;j<11;j++)m.glass((j+.5)*w/11,10.113,.541,w/11-.077,1.276,0x99a9b2);
      box(w/2,10.843,.503,w,.076,.178,iron);
    }
  }
  // Stands at the glazed workshop link and stainless steel end rails.
  unit([-49.97,24.97],-.139);
  for(let j=0;j<4;j++)local(0,j*1.082,0,()=>{
    for(const x of [-.413,.413]){
      rod(x,.08,0,x,.716,0,.031,0x989d9e);
      rod(x,.716,0,.323*Math.sign(x),.823,0,.031,0x989d9e);
    }
    rod(-.323,.823,0,.323,.823,0,.031,0x989d9e);
    solid(0,0,.812,.074,.817);
  });
  m.finish('Engineering · boundary walls, gate leaves and service fittings',222);
}
