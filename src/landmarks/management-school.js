import {line,exterior} from './exterior.js';
import {managementArt} from './management-art.js';
import {chatham} from './management-chatham.js';
import {rng} from '../geom.js';

const frame=0x212c35,alloy=0x879295,stone=0xc6b49b,red=0xb87858;
const pi=Math.PI;
const names={chatham:'Chatham Building',main:'Management School',extension:'Management School Extension'};

export function managementSchool(T,buildings,points,kind){
  const mats=managementArt(T),{art}=mats,m=exterior(T,buildings,mats);
  const {box,face,local,solid,obstacle}=m,rand=rng(427);
  const disc=new T.CylinderGeometry(1,1,1,12);
  function plant(x,y,z,w,d){
    const h=Math.min(w*.39,1.119);
    box(x,y+h/2,z,w,h,d,0x9da2a2);
    box(x,y+h,z,w+.08,.085,d+.08,0xbcbfb9);
    obstacle(x,z,w,d,y+h+.105,y-.08);
    for(const side of [-1,1])local(x,z+side*(d/2+.01),side>0?0:pi,()=>face(0,y+h/2,0,w*.86,h*.68,art.screen));
    for(const side of [-1,1]){
      const r=Math.min(w*.19,d*.4);
      solid(disc,x+side*w*.238,y+h+.061,z,r,.059,r,0x405058);
      solid(disc,x+side*w*.238,y+h+.1,z,r*.67,.033,r*.67,0x2a3234);
    }
  }
  function windows(a,b,y,h,count,z=0,plain=false){
    const w=(b-a)/count;
    box((a+b)/2,y+h/2,z-.084,b-a,h,.168,frame);
    for(let i=0;i<count;i++){
      const x=a+w*(i+.5);
      face(x,y+h/2,z+.009,w-.035,h-.074,art.office[plain?6:Math.floor(rand()*8)]);
      if(i>0)box(x-w/2,y+h/2,z+.049,.055,h,.123,frame);
    }
    for(const v of [y,y+h])box((a+b)/2,v,z+.026,b-a,.082,.152,frame);
  }
  // Correct the height used by flight mode for the current roof deck.
  const id={chatham:'w85621318',main:'w44724315',extension:'w442504077'}[kind];
  const record=buildings.records?.find(b=>b.id===id);
  if(record)record.top={chatham:10.829,main:10.37,extension:8.295}[kind];
  if(kind==='chatham')chatham(T,m,points,mats,buildings,plant);
  else if(kind==='main')originalWing(m,points,mats,windows,plant);
  else groveWing(T,m,points,mats,windows,plant,record);
  m.finish(names[kind]);
  return m.root;
}

// The original school has two teaching floors, deep buff lintels and a
// continuous dark louvre band tucked beneath the projecting metal roof.
function originalWing(m,p,{brick,art},windows,plant){
  const {orient,slab,box,face,overhang,contact,obstacle}=m;
  slab(p,10.37,.25,0x898f92);
  for(let i=0;i<p.length;i++){
    const f=line(p[(i+1)%p.length],p[i]),w=f.len;
    orient(f);
    const link=i===0||i===8||i===9,shared=i===3;
    if(link){
      windows(.022,w-.022,.09,10.115,Math.round(w/1.43),.015,true);
      for(const y of [3.63,7.07])box(w/2,y,.111,w,.315,.198,0x424e56);
      box(w/2,10.231,.003,w+.02,.276,.315,frame);
      continue;
    }
    box(w/2,4.092,-.239,w+.015,8.236,.478,red,brick);
    box(w/2,.278,.011,w+.017,.574,.081,stone);
    box(w/2,7.807,.049,w+.03,.697,.443,stone);
    box(w/2,9.21,-.095,w,2.156,.212,frame);
    box(w/2,10.219,0,w+.081,.304,.224,0x58646a);
    // Edge 3 is read south to north. Only its southern end is exposed.
    const span=shared?w-15.71:w,center=span/2;
    const n=Math.max(1,Math.round(span/5.377)),s=span/n;
    for(let j=0;j<n;j++){
      const x=(j+.5)*s;
      face(x,9.131,.029,s,1.935,art.screen);
      const tall=(i===2&&(j===0||j===n-1))||(i===7&&j===0)||i===6&&j===1;
      const width=s*(tall?.598:.613);
      if(tall){
        windows(x-width/2,x+width/2,.103,7.432,3,.045,true);
        for(const y of [2.454,4.551,6.37])box(x,y,.118,width,.085,.153,frame);
        if(i===6||i===7){
          box(x,1.118,.184,.084,2.184,.074,frame);
          for(const t of [-.137,.137])box(x+t,1.023,.215,.036,.421,.048,alloy);
        }
      }else{
        for(const [y,h] of [[.835,2.024],[4.527,2.585]]){
          windows(x-width/2,x+width/2,y,h,3,.033);
          box(x,y+h-.68,.091,width,.066,.139,frame);
          box(x,y-.057,.058,width+.138,.113,.28,stone);
          box(x,y+h+.094,.043,width+.162,.123,.186,0x8a6950);
        }
      }
      if(i===7||i===5||i===4){
        const u=x-s*.418;
        box(u,4.031,.213,.399,7.997,.527,red,brick);
        box(u,.323,.212,.417,.646,.577,stone);
        box(u,7.793,.299,.572,.67,.806,stone);
        obstacle(u,.229,.405,.466,8.167);
      }
      if(j>0&&j%2===1){
        box(x-s/2,6.766,.143,.352,.197,.293,frame);
        box(x-s/2,6.715,.282,.29,.066,.063,0xfff2cf);
      }
    }
    const projection=(i===1||shared)?.46:1.385;
    box(center,10.114,projection*.46,span+projection*1.843,.25,projection+.212,0x313a41);
    box(center,10.277,projection,span+projection*1.89,.247,.19,0x64717b);
    for(const u of [.25,.71])box(center,9.971,u*projection,span,.065,.081,alloy);
    overhang(center,9.986,.066,span,2.408);
    contact(center,.057,.056,span,.661);
  }
  // Rectangular atrium rooflight towards the south-west corner.
  orient(line(p[3],p[2]));
  const x=30.469,z=-20.317,w=6.68,d=11.724;
  box(x,10.617,z,w+.65,.549,d+.65,0x626e72);
  box(x,10.931,z,w,.161,d,0x66818d);
  obstacle(x,z,w+.65,d+.65,11.072,10.36);
  for(let j=0;j<=4;j++)box(x-w/2+j*w/4,11.056,z,.072,.132,d+.154,0xbdc5c4);
  for(let j=0;j<=7;j++)box(x,11.069,z-d/2+j*d/7,w+.133,.124,.079,0xbec4c1);
  plant(21.322,10.372,-12.672,3.63,3.07);
  for(const offset of [6.217,17.3,37.821])box(offset,10.382,-14.689,.043,.019,28.7,0x778084);
}

// North faces the car park. The east ribbon wraps the corner on Grove
// Street. Behind the high pavilion a lower roof continues to the glass link.
function groveWing(T,m,p,{art,shrub},windows,plant,record){
  const {orient,local,box,face,contact,overhang,obstacle,solid,glass}=m;
  const f=line(p[5],p[4]),length=f.len,depth=line(p[5],p[0]).len;
  const w=23.58,tall=16.04,h=18.055,mid=13.02,cut=4.51,inset=3.224,door=28.683;
  const rand=rng(2016),colors=[0xe9e0dc,0xebdcd3,0xf3ebe7,0xfff4ea,0xe5dbd7];
  orient(f);
  // The cadastral outline includes the upper cantilever. Trim only the
  // ground collision so players can walk under the corner by the lab.
  if(record)record.rings=[p.slice(0,5).concat([f.xy(door+1.38,0),f.xy(door+1.38,-.868),
    f.xy(door-1.38,-.868),f.xy(door-1.38,0),f.xy(cut,0),f.xy(cut,-inset),f.xy(0,-inset)])];
  obstacle(tall/2,-depth/2,tall,depth,h,mid-.12);
  obstacle(w/2,-depth/2,w,depth,mid,8.29);
  obstacle(cut/2,-inset/2,cut,inset,8.295,7.22);
  function panels(a,b,bottom,top,z=0,stagger=false){
    const n=(b-a)/1.284,x=(b+a)/2,y=(top+bottom)/2;
    box(x,y,z-.133,b-a,top-bottom,.266,0x3b3333);
    for(let i=stagger?-.5:0;i<n-.001;i++){
      const lo=Math.max(a,a+i*1.284),hi=Math.min(b,a+(i+1)*1.284);
      if(hi-lo>.003)face((lo+hi)/2,y,z+.008,hi-lo,top-bottom,art.bronze,colors[Math.floor(rand()*colors.length)]);
    }
  }
  function reveal(a,b,bottom,top,n,z=.025,d=.303){
    const width=b-a,x=(a+b)/2,y=(top+bottom)/2;
    windows(a,b,bottom,top-bottom,n,z-d);
    for(const u of [a,b])box(u,y,z-d/2,.064,top-bottom,d+.016,0x42393a);
    for(const v of [bottom,top])box(x,v,z-d/2,width,.065,d+.036,frame);
    overhang(x,top-.021,z-d+.1,width,.761);
  }
  function curtain(a,b,y,h,n,z){
    glass((a+b)/2,y+h/2,z,b-a,h,0xbfd7df);
    for(let i=0;i<=n;i++)box(a+(b-a)*i/n,y+h/2,z,.071,h,.14,frame);
    for(const v of [y,y+h])box((a+b)/2,v,z,b-a,.094,.172,frame);
  }
  // North elevation, dimensioned from the 18½ panel grid. The stacked
  // double-height opening has a dark glazed spandrel at the floor line.
  panels(cut,13.5,0,3.063);
  box(11.49,1.272,.041,1.515,2.484,.043,0x503f39);
  face(11.49,1.264,.071,1.47,2.412,art.bronze);
  box(11.49,2.701,.095,.439,.168,.133,0xefe6d0);
  windows(13.5,19.97,.074,2.963,6,-.224);
  for(const u of [13.56,14.527,15.496])box(u,1.264,-.123,.069,2.476,.157,frame);
  box(14.519,1.146,-.084,1.956,.142,.045,0xab3e40);
  panels(cut,w,3.064,4.248);
  panels(cut,13.5,4.248,7.223,0,true);panels(19.923,w,4.248,7.223,0,true);
  panels(0,13.5,7.223,8.411);panels(19.923,w,7.223,8.411);
  panels(0,1.924,8.411,11.395,0,true);panels(cut,13.5,8.411,11.395,0,true);panels(19.923,w,8.411,11.395,0,true);
  reveal(1.924,cut,8.411,11.395,2);
  reveal(13.5,19.923,4.248,11.395,6,.021,1.177);
  box(16.71,7.857,-1.016,6.393,1.191,.063,0x527384);
  for(let j=0;j<=5;j++)box(13.52+j*1.277,7.853,-.951,.057,1.201,.1,frame);
  panels(0,w,11.395,12.595);
  panels(tall,w,12.595,mid);
  panels(0,13.5,12.595,15.592,0,true);panels(15.382,tall,12.595,15.592,0,true);
  reveal(13.5,15.382,12.595,15.592,2,.026,.944);
  panels(0,tall,15.592,h);
  // Soffit and returns of the cantilever.
  box(cut/2,7.297,-inset/2,cut,.15,inset,0x55473f);
  local(cut,-inset,-pi/2,()=>{
    panels(0,inset,0,3.063);panels(0,inset,3.063,4.239);panels(0,inset,4.239,7.223);
  });
  curtain(0,cut,.09,2.677,4,-inset);
  panels(0,cut,2.767,4.239,-inset);panels(0,cut,4.239,7.223,-inset);
  // The glazed ground-floor corner reveals rows of monitors and desks.
  const room=depth-inset-8.66;
  local(0,-inset-room/2,0,()=>{
    box(2.28,.053,0,4.57,.106,room,0x756e65);
    box(2.28,2.847,0,4.57,.16,room,0xe6e6d9);
    box(4.535,1.404,0,.091,2.816,room,0x9d9a88);
    box(2.292,1.478,-room/2,4.607,2.979,.148,0xcec4b1);
    for(let i=0;i<6;i++){
      const z=room/2-1.472-i*2.729;
      box(2.081,2.722,z,2.857,.049,.113,0xfff9d6);
      box(2.376,.742,z,3.65,.087,.731,0xb08c63);
      for(const u of [.721,4.02])box(u,.359,z,.081,.713,.563,frame);
      for(let j=0;j<3;j++){
        const x=1.12+j*1.21;
        box(x,1.114,z,.633,.389,.072,frame);
        box(x,1.117,z+.046,.59,.351,.022,(i+j)%3?0x34546b:0x65869a);
        box(x,.864,z,.082,.199,.093,frame);
        box(x,.522,z+.81,.474,.864,.093,0x485865);
        box(x,.459,z+.568,.474,.115,.452,frame);
      }
    }
  });
  // Grove Street, seen from the Myrtle Street direction.
  local(0,-depth,-pi/2,()=>{
    panels(0,8.66,0,3.063);
    curtain(8.66,depth-inset,.084,2.936,13,.009);
    panels(0,depth-inset,3.064,4.248);
    reveal(0,7.701,4.248,7.223,7,.026,.116);
    panels(7.701,depth-inset,4.248,7.223,0,true);
    panels(0,depth,7.223,8.411);
    panels(0,2.54,8.411,11.395,0,true);reveal(2.54,23.733,8.411,11.395,18);
    panels(23.733,depth,8.411,11.395,0,true);
    panels(0,depth,11.395,12.595);
    panels(0,17.238,12.595,15.592,0,true);reveal(17.238,23.733,12.595,15.592,6);
    panels(23.733,depth,12.595,15.592,0,true);panels(0,depth,15.592,h);
    contact((depth-inset)/2,.059,.026,depth-inset,1.053);
  });
  // Vine Court side. The living wall wraps around to the glass link.
  const leaf=new T.IcosahedronGeometry(1,0);
  function living(span){
    box(span/2,1.683,.036,span,3.363,.24,0x354329);
    for(let i=0;i<span/.464;i++)for(let j=0;j<7;j++){
      const col=[0x76944b,0xb2d77c,0x97b552,0x899a65][Math.floor(rand()*4)];
      solid(leaf,.22+i*.464,.181+j*.49+rand()*.118,.183,.449,.496,.128+.18*rand(),col,shrub);
    }
    obstacle(span/2,.147,span,.421,3.32);
  }
  local(w,-depth,pi,()=>{
    living(10.78);
    windows(10.78,16.55,.046,3.318,5,.026);
    panels(16.55,w,0,3.379);
    panels(0,w,3.379,4.248);
    reveal(0,10.776,4.248,7.223,9);panels(10.776,w-2.185,4.248,7.223);
    reveal(w-2.185,w,4.248,7.223,2,.025,.116);
    panels(0,w,7.223,8.411);
    panels(0,1.293,8.411,11.395);reveal(1.293,w-1.858,8.411,11.395,16);panels(w-1.858,w,8.411,11.395);
    panels(0,w,11.395,mid);
    panels(w-tall,w,mid,15.592,0,true);panels(w-tall,w,15.592,h);
  });
  local(w,0,pi/2,()=>{
    windows(.721,18.06,.054,3.318,15,.02);
    panels(0,depth,3.379,4.248);
    reveal(0,depth,4.248,7.223,21);
    panels(0,depth,7.223,8.411);
    reveal(0,depth-2.466,8.411,11.395,22);panels(depth-2.466,depth,8.411,11.395);
    panels(0,depth,11.395,mid);
  });
  // Reorient the short west return at the rear corner.
  local(w,-18.06,pi/2,()=>living(depth-18.06));
  local(tall,0,pi/2,()=>{
    panels(0,1.93,mid,15.592);reveal(1.93,depth-2.918,mid,15.592,20);panels(depth-2.918,depth,mid,15.592);
    panels(0,depth,15.592,h);
  });
  // Entrance in the lower white channel-glass link.
  for(const [a,b] of [[19.97,door-1.38],[door+1.38,length]])
    box((a+b)/2,1.469,-.683,b-a,2.993,1.219,0xc7d7dd);
  for(let i=0;i<31;i++){
    const x=19.984+i*.358;
    if(x<door-1.432||x>door+1.432)box(x,1.47,-.023,.023,2.926,.118,0x94a9ac);
  }
  face(23.651,1.681,.057,5.02,1.053,art.name);
  box(door,1.486,-3.477,3.534,2.988,.146,0x556271);
  windows(door-1.063,door+1.063,.068,2.376,2,-3.286);
  for(const s of [-1,1])box(door+1.321*s,1.375,-2.012,.091,2.755,2.661,0x9da39d);
  box(door,.044,-1.632,2.733,.088,3.203,0x686869);
  box(door,2.732,-1.63,2.78,.354,3.61,frame);
  box(door,2.519,-1.642,1.653,.08,.117,0xfff7d7);
  curtain(door-1.06,door+1.06,.068,2.445,2,-.868);
  for(const s of [-1,1]){
    box(door+1.324*s,1.432,-.358,.183,2.832,.943,0x94a6ae);
    face(door+1.322*s,1.615,.121,.195,.276,art.access);
    box(door+1.172*s,1.275,-.886,.209,2.456,.074,frame);
    for(const y of [1.032,1.476])box(door+.527*s,y,-.779,1.021,.026,.022,0xe4eff0);
  }
  box(door-1.584,.442,.671,.156,.918,.163,alloy);
  obstacle(door-1.584,.671,.156,.163,.944);
  box(door-1.584,.859,.767,.103,.104,.027,0x56687b);
  curtain(w+.126,length-.033,3.008,5.189,6,.322);
  box((w+length)/2,5.6,-3.614,length-w,5.25,.191,0xb4bab4);
  box((w+length)/2,3.236,-1.469,length-w,.437,3.677,0x767974);
  for(let i=0;i<6;i++){
    box(w+.72+1.156*i,7.944,-1.331,.061,.077,2.384,0xfff4d4);
    box(w+.691+1.156*i,4.037,-1.594,.058,1.191,.057,alloy);
  }
  box((w+length)/2,4.631,-1.594,length-w,.081,.079,frame);
  box(w+2.03,5.026,-3.431,.541,3.409,.171,0x91b147);
  for(const y of [2.921,8.233])box((w+length)/2,y,.164,length-w+.112,.177,.751,frame);
  for(const u of [w+.088,length-.056])box(u,5.566,.166,.136,5.29,.632,frame);
  local(length,.286,pi/2,()=>{
    box(1.412,1.466,-.072,2.831,2.942,.187,0xc1d1d6);
    for(let j=0;j<8;j++)box(.17+j*.342,1.48,.036,.027,2.924,.048,0x94a9ac);
    curtain(.03,2.786,3.007,5.189,2,0);
  });
  overhang(door,2.909,.166,2.883,1.419);
  local(length,-18.055,pi,()=>windows(0,length-w,.057,8.169,6,0,true));
  box((w+length)/2,8.169,-9.027,length-w,.251,18.055,0x68747a);
  // Plant deck steps down towards the older school.
  for(const [a,b,y] of [[0,tall,h],[tall,w,mid]]){
    box((a+b)/2,y-.126,-depth/2,b-a,.25,depth,0x85827d);
    for(const u of [a+.08,b-.08])box(u,y+.048,-depth/2,.159,.161,depth,0x545355);
    for(const v of [-.081,-depth+.081])box((a+b)/2,y+.059,v,b-a,.17,.162,0x545355);
  }
  for(const x of [5.44,9.11,12.78])for(const z of [-2.261,-4.746])plant(x,h,z,2.678,1.996);
  for(const z of [-8.427,-12.185,-15.943])plant(11.723,h,z,3.253,2.198);
  for(const z of [-6.512,-21.862])plant(19.496,mid,z,5.133,9.938);
  for(const [x,z,count] of [[2.822,-9.899,3],[7.618,-17.223,3],[12.971,-21.084,3]])
    for(let i=0;i<count;i++)plant(x,h,z-i*2.483,1.83,1.627);
}
