import {line} from './exterior.js';
import {bicycle,cycleGreen} from './bicycle.js';
import {road,end} from './pembroke-plan.js';
import {rows,pitch,parking,serviceRoad,courtLawn,verge,gate,gateIsland,badge as bay,badgePitch,badgeSlots} from './clinical-plan.js';

const pi=Math.PI,navy=0x172f61,iron=0x2f353b,silver=0xa6acae,white=0xeeeae2,yellow=0xe2b653;
function court(T,m,{patch,mark,place,art,sign}){
  patch([[71,-164.12],[114.28,-167.57],[119.14,-119.24],[128.89,-117.62],
    [129.56,-97.6],[76.24,-93.86]],.029,0xfff6ea,art.flags);
  patch(parking,.038,0xeeeef0,art.asphalt);
  for(const [i,{f,sides}] of rows.entries())for(const s of sides){
    const j0=i===0&&s<0?badgeSlots:0;
    mark(f.xy(j0*pitch,s*7.48),f.xy(11*pitch,s*7.48));
    for(let j=j0;j<=11;j++)mark(f.xy(j*pitch,s*2.93),f.xy(j*pitch,s*7.48));
  }
  const wheel=new T.RingGeometry(.268,.35,18,1,1.86,4.26).rotateX(-pi/2);
  const head=new T.CircleGeometry(.103,12).rotateX(-pi/2);
  const badge=(f,x,z,yaw)=>place(...f.xy(x,z),yaw,()=>{
    m.solid(wheel,-.089,.071,.11,1,1,1,yellow);
    m.solid(head,-.134,.072,-.464,1,1,1,yellow);
    m.box(-.123,.071,-.172,.085,.009,.418,yellow);
    m.box(.013,.071,-.2,.304,.01,.072,yellow);
    m.box(.047,.071,.019,.418,.009,.079,yellow);
    m.box(.246,.071,.166,.087,.009,.369,yellow);
    m.box(.326,.071,.329,.208,.01,.083,yellow);
  });
  // AccessAble measurements for Car Park 20. Include the transfer strip
  // on both sides of each space and the full run behind all four.
  const first=rows[0].f,back=-3.02,near=back-bay.access,front=near-bay.length;
  const span=bay.count*badgePitch+bay.access;
  function hatch(x,z,w,d){
    for(let t=.15;t<w+d;t+=.618)
      mark(first.xy(x+Math.max(0,t-d),z+Math.min(d,t)),
        first.xy(x+Math.min(w,t),z+Math.max(0,t-w)),.072,yellow,.058);
  }
  for(let i=0;i<=bay.count;i++){
    const x=i*badgePitch;
    hatch(x,front,bay.access,bay.length);
    for(const u of [x,x+bay.access])mark(first.xy(u,front),first.xy(u,near),.081,yellow,.063);
    if(i===bay.count)break;
    const a=x+bay.access,b=a+bay.width;
    patch([first.xy(a,front),first.xy(b,front),first.xy(b,near),first.xy(a,near)],.047,0x546781);
    badge(first,(a+b)/2,(front+near)/2,first.angle);
  }
  hatch(0,near,span,bay.access);
  for(const d of [front,near,back])mark(first.xy(0,d),first.xy(span,d),.081,yellow,.063);

  // A separate patient lay-by at the scanner wing, outside the staff rows.
  const f=line([117.53,-144.71],[119.12,-127.02]);
  patch([f.xy(0,0),f.xy(0,5.6),f.xy(14,5.6),f.xy(14,0)],.041,0xe7e8ed,art.asphalt);
  for(let j=0;j<=5;j++)mark(f.xy(.52+j*2.6,.72),f.xy(.52+j*2.6,5.48));
  mark(f.xy(.52,.72),f.xy(13.52,.72));
  place(...f.xy(.65,.29),f.angle,y=>{
    m.post(0,1.064,0,.04,2.097,silver);
    m.box(0,1.823,0,.775,.571,.065,navy);
    sign('patients',0,1.825,.037,.757,.557);
    m.obstacle(0,0,.112,.112,y+2.16,y);
  });
}

function barrier(T,m,{patch,mark,place,curb,art,sign}){
  const {box,post,obstacle,solid}=m;
  patch(serviceRoad,.044,0xd0cfd2,art.asphalt);
  for(let j=0;j<3;j++){
    curb(serviceRoad[j],serviceRoad[j+1]);
    curb(serviceRoad[9-j],serviceRoad[8-j]);
  }
  for(const d of [-1,1]){
    for(const k of [2.44,2.65])mark(gate.xy(0,d*k),gate.xy(5.94,d*k),.08,yellow,.065);
    mark(gate.xy(7.43,d*2.72),gate.xy(15.29,d*2.72),.089);
    if(d===1)for(let j=0;j<4;j++)mark(gate.xy(1.66*j,0),gate.xy(1.66*j+.81,0),.086);
  }
  patch(gateIsland,.157,0xfff8e9,art.flags);
  for(const [j,a] of gateIsland.entries())mark(a,gateIsland[(j+1)%gateIsland.length],.114,0xbcb9b0,.114,.117);
  for(const [i,s] of [-1,1].entries()){
    const u=9.81+3.28*i;
    mark(gate.xy(u-1.54*s,s*.62),gate.xy(u-1.54*s,s*2.72),.14,white,.065);
    mark(gate.xy(8.26,s*.7),gate.xy(14.71,s*.7),.09);
    mark(gate.xy(8.26,s*.7),gate.xy(7.1,0),.09);
    mark(gate.xy(14.71,s*.7),gate.xy(15.94,0),.09);
    place(...gate.xy(u,s*2.59),gate.angle,y=>{
      box(0,.682,0,.421,1.284,.442,navy);
      box(0,1.339,0,.447,.085,.461,iron);
      box(0,.17,0,.472,.246,.458,0x22282f);
      box(0,1.086,-s*1.352,.099,.108,2.391,white);
      for(let j=0;j<5;j++)box(0,1.086,-s*(.38+j*.472),.106,.112,.188,0xbd2e2d);
      box(0,.654,-s*2.346,.131,.989,.11,navy);
      obstacle(0,-s*1.18,.441,2.76,y+1.393,y);
    });
    place(...gate.xy(u+s*1.29,s*.266),gate.angle-(s<0?pi/2:-pi/2),y=>{
      post(0,.67,0,.093,1.075,iron);box(0,1.246,0,.312,.509,.241,navy);
      box(0,1.481,.019,.326,.067,.313,iron);
      box(0,1.335,.126,.217,.089,.02,0xb5d6c5);
      box(0,1.19,.126,.124,.068,.017,0x242634);
      obstacle(0,0,.321,.252,y+1.54,y);
    });
  }
  place(...gate.xy(11.45,0),gate.angle-pi/2,y=>{
    post(0,1.45,0,.039,2.67,silver);
    solid(new T.CircleGeometry(.325,24).rotateY(pi),0,2.59,0,1,1,1,silver);
    sign('speed',0,2.59,.014,.65,.65);
    obstacle(0,0,.123,.123,y+2.83,y);
  });
  place(110.87,-203.32,pi+.155,y=>{
    for(const s of [-1,1])post(s*.427,.943,0,.039,1.872,silver);
    box(0,1.366,0,1.202,1.164,.071,navy);sign('park',0,1.366,.042,1.2,1.149);
    obstacle(0,0,1.22,.116,y+1.96,y);
  });
  place(102.14,-192.65,pi*.478,y=>{
    box(0,1.22,0,2.124,.377,.076,silver);
    sign('elizabeth',0,1.222,.044,2.076,.344);
    for(const s of [-1,1])post(s*.77,.55,0,.041,1.098,iron);
    obstacle(0,0,2.1,.112,y+1.43,y);
  });
}

function cycleStand(T,m,mat,{place,sign,mark}){
  const {box,solid,rod,local,post,obstacle}=m,bike=bicycle(T,m);
  for(let j=0;j<6;j++)place(116.13+j*.137,-198.23+j*1.247,.103,y=>{
    for(const s of [-1,1]){
      rod(s*.482,.032,0,s*.482,.752,0,.035,silver);
      rod(s*.482,.752,0,s*.395,.84,0,.035,silver);
      post(s*.482,.065,0,.089,.039,iron);
    }
    rod(-.413,.84,0,.413,.84,0,.035,silver);
    if(j!==1)local(0,j%2?.23:-.23,j%2?pi:0,()=>bike([iron,0,cycleGreen,0x266055,cycleGreen,0x6a7680][j]));
    obstacle(0,0,j!==1?1.59:1.05,.46,y+1.04,y);
  });
  const bay=line([118.79,-197.71],[119.41,-192.57]);
  for(const d of [-1,1]){
    mark(bay.xy(0,d*.807),bay.xy(bay.len,d*.807),.067);
    const u=d<0?0:bay.len;
    mark(bay.xy(u,-.81),bay.xy(u,.81),.079);
  }
  place(118.87,-198.59,pi+.44,y=>{
    post(0,1.42,0,.046,2.82,silver);
    box(0,1.95,0,.516,.65,.08,navy);
    sign('cycles',0,1.95,.047,.501,.635);
    const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.81),geo=new T.BoxGeometry();
    solid(geo,0,2.842,0,.75,.491,.077,silver,undefined,null,q);
    solid(geo,0,2.88,.034,.702,.448,.02,0x253143,undefined,null,q);
    for(let i=-2;i<3;i++)solid(geo,i*.119,2.889,.044,.009,.446,.014,silver,undefined,null,q);
    obstacle(0,0,.13,.13,y+3,y);
  });
  place(120.66,-190.98,pi+.077,y=>{
    box(0,1.173,0,1.287,2.27,.194,0x223454);
    box(0,1.187,.103,1.211,2.176,.025,silver);
    sign('directory',0,1.184,.12,1.163,2.134);
    box(0,.128,0,1.334,.208,.253,iron);
    obstacle(0,0,1.308,.21,y+2.36,y);
  });
  for(const [x,z,yaw] of [[114.46,-190.51,pi+.5],[128.43,-184.64,.87]]){
    place(x,z,yaw,y=>{
      for(const s of [-1,1])post(s*.862,.746,0,.041,1.46,silver);
      box(0,1.138,0,2.02,.74,.092,white);
      m.face(-.238,1.299,.055,1.387,.362,mat.art.brand);
      sign('tech3',0,.94,.054,1.998,.318);
      local(0,0,pi,()=>{
        m.face(-.238,1.299,.055,1.387,.362,mat.art.brand);
        sign('tech3',0,.94,.054,1.998,.318);
      });
      obstacle(0,0,2.012,.138,y+1.54,y);
    });
  }
}

export function elizabethGround(T,m,mat,street){
  const {patch,place,art}=street;
  court(T,m,street);
  patch([road(98,5.52),road(111.19,5.5),road(end,5.5),[122.63,-203.41],[128.56,-190],
    [130.72,-160.1],[119.04,-124],[116.2,-122.34],[111.67,-164.1],[92,-163.8],
    [92.58,-182.94],[96,-198.99]],.034,0xfff4dc,art.flags);
  barrier(T,m,street);
  patch(courtLawn,.044,0xbdd199,true);patch(verge,.043,0xc8d8a6,true);
  patch([[113.72,-190.13],[115.88,-190.59],[118.32,-165.2],[115.64,-164.53]],.046,0xfff5e4,art.flags);
  for(const [i,a] of courtLawn.entries()){
    if(i>=3&&i<=5)continue;
    const f=line(a,courtLawn[(i+1)%courtLawn.length]),n=Math.ceil(f.len/1.27);
    for(let j=0;j<n;j++)place(...f.xy(f.len*(j+.5)/n,0),f.angle,y=>{
      const h=1.04+.036*Math.sin(j*3+i);
      m.box(0,h/2,0,f.len/n+.056,h,.83,0x536837,mat.shrub);
      m.box(0,h-.066,0,f.len/n+.102,.218,.787,0x627f43,mat.shrub);
      m.obstacle(0,0,f.len/n,.784,y+h,y-.17);
    });
  }
  const column=new T.CylinderGeometry(.081,.094,1,8);
  for(let j=0;j<7;j++)place(111.66+j*1.88,-201.54+j*.777,.21,y=>{
    m.solid(column,0,.564,0,1,1.073,1,0x22272b);
    m.post(0,1.014,0,.087,.044,0xac3a2c);
    m.post(0,1.107,0,.089,.042,0x38393d);
    m.obstacle(0,0,.188,.188,y+1.12,y);
  });
  for(const [x,z] of [[112.88,-191.19],[112.51,-193.37],[112.31,-195.35],[112.06,-197.54],
    [121.91,-195.18],[123.14,-193.04],[124.71,-190.98],[110.48,-200.6],[110.81,-198.16]]){
    place(x,z,0,y=>{
      m.post(0,.36,0,.151,.639,0xa6a095);m.post(0,.685,0,.137,.043,0xc2baaf);
      m.obstacle(0,0,.282,.282,y+.7,y);
    });
  }
  cycleStand(T,m,mat,street);
}
