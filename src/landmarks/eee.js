// Block A, Ashton Street. Local x runs across the entrance towards Brownlow Hill.
// Local z measures the projection out from the wall towards the Victoria Building.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rng} from '../geom.js';

const rise=.19, run=.38, steps=5, level=steps*rise;
const half=3.16, landingEnd=8.32, toe=landingEnd+steps*run;
const turnX=-5.56, turnZ=7.47, radius=4.87, rampHalf=1.01;
const rampStart=11.55, straight=rampStart-turnZ, turnEnd=straight+Math.PI*radius/2;
const flat=turnEnd+.82, rampEnd=turnEnd-turnX-half;

// Arc length along the centre line is shared by the paving, glass and walking surface.
function ramp(s,across=0){
  const y=level*Math.min(1,s/flat);
  if(s<straight)return [turnX-radius+across,y,rampStart-s];
  if(s>turnEnd)return [turnX+s-turnEnd,y,turnZ-radius+across];
  const a=(s-straight)/radius;
  return [turnX-(radius-across)*Math.cos(a),y,turnZ-(radius-across)*Math.sin(a)];
}
function surface(x,z){
  if(Math.abs(x)<=half+.03&&z>0&&z<=toe)
    return z<=landingEnd?level:rise*Math.ceil((toe-z)/run);
  if(x>turnX&&x<-half&&Math.abs(z-turnZ+radius)<=rampHalf)
    return ramp(turnEnd+x-turnX)[1];
  if(x<=turnX&&z<=turnZ&&Math.abs(Math.hypot(x-turnX,z-turnZ)-radius)<=rampHalf)
    return level*(straight+radius*Math.atan2(turnZ-z,turnX-x))/flat;
  if(z>turnZ&&z<=rampStart&&Math.abs(x-turnX+radius)<=rampHalf)
    return level*(rampStart-z)/flat;
  return 0;
}

function graphics(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=2048;
  const g=canvas.getContext('2d'),r=rng(235);
  function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
  function words(s,x,y,font,w,color='#fff',align='left'){
    g.font=font;g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;g.fillText(s,x,y,w);
  }
  function tile(x,y,w,h,paint){
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();paint(w,h);g.restore();
    return [(x+1)/2048,1-(y+h-1)/2048,(w-2)/2048,(h-2)/2048];
  }
  const header=tile(0,0,2048,188,(w,h)=>{
    const gradient=g.createLinearGradient(0,0,0,h);
    gradient.addColorStop(0,'#eeeae5');gradient.addColorStop(.43,'#fffefa');gradient.addColorStop(1,'#d9d6cc');
    rect(0,0,w,h,gradient);
    words('Electrical Engineering & Electronics',1024,92,'bold 127px Arial',1838,'#212428','center');
  });
  const panels=[0,1].map(i=>tile(i*1024,192,1020,430,(w,h)=>{
    const grad=g.createLinearGradient(0,0,w,h);
    grad.addColorStop(0,i?'#1b5683':'#822336');grad.addColorStop(1,i?'#3595bb':'#b43a50');
    rect(0,0,w,h,grad);
    for(let j=0;j<34;j++){
      const x=r()*w,y=r()*h,p=24+r()*168;
      g.lineWidth=1.5+r()*3;g.strokeStyle=j%2?'#101a3f53':'#d0e9ff31';
      g.beginPath();g.arc(x,y,6,0,Math.PI*2);g.moveTo(x+6,y);g.lineTo(x+p,y);
      g.lineTo(x+p+56,y-56);g.lineTo(x+p+157,y-56);g.stroke();
    }
    g.fillStyle='#10203542';g.beginPath();g.moveTo(520,h);g.bezierCurveTo(480,190,850,265,910,-18);
    g.lineTo(1100,-18);g.lineTo(1100,h);g.fill();
    const x=i?42:122;
    words(i?'WE’RE A COMPLETE':'AN ADVANCED',x,143,'bold 86px Arial',875);
    words(i?'CIRCUIT':'WORLD',x,228,'bold 92px Arial',692);
    rect(x,296,394,3,'#e5cd8e');
    words('Electrical Engineering & Electronics',x,347,'bold 31px Arial',726,'#eeeae4');
  }));
  const navy='#10285a';
  const directory=tile(0,630,720,969,(w,h)=>{
    g.beginPath();g.roundRect(0,0,w,h,32);g.clip();
    rect(0,0,w,h,'#e1e0dd');rect(0,492,w,h,'#082a64');rect(0,476,w,16,'#bd913c');
    // Reuse the university crest from the title screen.
    g.save();g.translate(42,40);g.scale(.72,.72);
    const path=q=>new Path2D(document.querySelector(q).getAttribute('d'));
    g.fillStyle=navy;g.fill(path('#rb-a path'));g.fillStyle='#fff';
    g.fill(path('#rb-a path:nth-child(2)'));
    for(const [x,y,k] of [[0,0,1],[45,0,1],[17,67.5,1.2575]]){
      g.save();g.translate(x,y);g.scale(k,k);g.fill(path('#rb-b'));g.restore();
    }
    g.restore();
    words('U N I V E R S I T Y   O F',126,64,'20px Arial',238,navy);
    rect(126,78,258,2,navy);words('LIVERPOOL',125,104,'43px Georgia',277,navy);
    words('Electrical Engineering',92,289,'52px Arial',594,navy);
    words('and Electronics',92,349,'52px Arial',588,navy);
    words('235',92,431,'54px Arial',204,'#917036');
    words('Electrical Lecture',92,620,'57px Arial',583);
    words('Theatre (ELT)',92,690,'57px Arial',584);
    words('NORTH CAMPUS',664,883,'40px Georgia',540,'#f8f8f8','right');
    words('Map ref   D7',655,929,'22px Arial',260,'white','right');
  });
  const brick=tile(730,630,680,440,(w,h)=>{
    rect(0,0,w,h,'#736962');
    for(let i=0;i<6;i++)for(let j=0;j<9;j++){
      const a=206+Math.floor(32*r());
      rect(i*w/6,j*h/9,w/6-2.6,h/9-3,'rgb('+[a,a-1,a-6]+')');
    }
    for(let i=0;i<9200;i++)rect(r()*w,r()*h,1.7,2,'#52493123');
  });
  const mat=tile(1418,630,628,304,(w,h)=>{
    rect(0,0,w,h,'#322f2e');for(let j=0;j<w;j+=6)rect(j,0,2,h,'#7f7873');
  });
  const frosted=tile(731,1080,622,158,(w,h)=>{
    words('U N I V E R S I T Y   O F',w/2,28,'35px Arial',451,'#d5e2e2','center');
    rect(58,57,w-116,3,'#ced8df');words('LIVERPOOL',w/2,103,'84px Georgia',526,'#c7d2db','center');
  });
  const notice=tile(1430,950,355,456,(w,h)=>{
    rect(0,0,w,h,'#f1eee2');rect(0,0,w,76,navy);
    words('Welcome',w/2,41,'bold 44px Arial',303,'#fff','center');
    for(let j=0;j<10;j++)rect(25,113+j*24,145+r()*156,7,'#536076');
    rect(24,378,299,38,'#e5bd4b');
  });
  const swipe=tile(729,1250,642,288,(w,h)=>{
    rect(0,0,w,h,'#26394d');words('Out of Hours',w/2,93,'bold 73px Arial',560,'white','center');
    words('Swipe card access',w/2,189,'64px Arial',573,'white','center');
  });
  const tactile=tile(0,1612,2043,420,(w,h)=>{
    rect(0,0,w,h,'#b8a394');
    for(let i=0;i<10;i++){
      rect(0,i*42,w,8,'#8f7967');rect(0,i*42+8,w,17,'#dbc6af');
    }
    for(let i=1;i<10;i++)rect(i*w/10,0,4,h,'#917d74');
  });
  const reflection=tile(1440,1410,592,192,(w,h)=>{
    const sky=g.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#486479');sky.addColorStop(.39,'#9daeb7');sky.addColorStop(.64,'#354450');sky.addColorStop(1,'#302b2b');
    rect(0,0,w,h,sky);
    for(let i=0;i<19;i++){
      const x=i*32,y=63+Math.sin(i*2)*9;
      rect(x,y,33,h-y,'#172029c9');
      for(let j=0;j<4;j++)rect(x+5,y+8+j*16,13,8,'#84a9b828');
    }
    for(let i=0;i<7;i++)rect(i*88,80+i,40,1.6,'#e5eeee7b');
  });
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  return {map,header,panels,directory,brick,mat,frosted,notice,swipe,tactile,reflection};
}

export function electricalEntrance({group,m,box,buildings,mid}){
  const art=graphics(),rngStone=rng(4235),metal=[],printed=[],clear=[],stone=[];
  const steel=0xb6bec0,white=0xe8e5de,slate=0x343d43;
  const paving=[0xc6b09b,0xbaa694,0xb9a18d,0xcdbba9,0xb69a85,0xc9b7a3];
  const pick=()=>paving[Math.floor(rngStone()*paving.length)];
  m.multiply(new T.Matrix4().makeTranslation(mid,0,0));
  const inv=m.clone().invert(),v=new T.Vector3();
  buildings.electricalFloor=(x,z)=>{
    if(x<68||x>86||z<7||z>36)return 0;
    v.set(x,0,z).applyMatrix4(inv);
    return surface(v.x,v.z);
  };
  function boundary(x,z,X,Z,thickness,height){
    const l=Math.hypot(x-X,z-Z),a=(Z-z)/l*thickness/2,b=(x-X)/l*thickness/2;
    const points=[[x+a,z+b],[X+a,Z+b],[X-a,Z-b],[x-a,z-b]].map(([u,t])=>{
      v.set(u,0,t).applyMatrix4(m);return [v.x,v.z];
    });
    const xx=points.map(p=>p[0]),zz=points.map(p=>p[1]);
    buildings.grid.add({rings:[points],base:0,top:height},Math.min(...xx),Math.min(...zz),Math.max(...xx),Math.max(...zz));
  }
  function poster(x,y,z,w,h,tile,angle=0,flat=false){
    const geo=new T.PlaneGeometry(w,h).rotateX(flat?-Math.PI/2:0).rotateY(angle).translate(x,y,z);
    const uv=geo.attributes.uv;
    for(let j=0;j<4;j++)uv.setXY(j,tile[0]+tile[2]*uv.getX(j),tile[1]+tile[3]*uv.getY(j));
    printed.push(geo.applyMatrix4(m));
  }
  const rug=(x,y,z,w,d,tile)=>poster(x,y,z,w,d,tile,0,true);
  const up=new T.Vector3(0,1,0);
  function tube(a,b,r=.034){
    const A=new T.Vector3(...a),B=new T.Vector3(...b),axis=B.clone().sub(A);
    const g=new T.CylinderGeometry(r,r,axis.length()+.009,14);
    // Cool sky highlight and a darker reflected paving line on the steel.
    const n=g.attributes.normal,c=new Float32Array(n.count*3);
    for(let i=0;i<n.count;i++){
      const y=n.getZ(i),light=Math.abs(n.getY(i))>.5 ? .45 : .27+1.28*Math.exp(-18*(y-.34)**2)+.63*Math.exp(-12*(y+.81)**2);
      c.set([light,light*.998,light*.966],i*3);
    }
    g.setAttribute('color',new T.BufferAttribute(c,3));
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,axis.normalize()));
    metal.push(g.translate(...A.lerp(B,.5).toArray()).applyMatrix4(m));
  }
  function post(x,z,bottom,top,r=.028){
    tube([x,bottom,z],[x,top,z],r);
    tube([x,bottom,z],[x,bottom+.047,z],r*1.9);
  }
  function quad(a,b,c,d,colour=null){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));
    g.applyMatrix4(m);g.computeVertexNormals();
    if(colour===null){clear.push(g);return}
    const rgb=new T.Color(colour),arr=new Float32Array(18);
    for(let i=0;i<6;i++)rgb.toArray(arr,3*i);
    g.setAttribute('color',new T.BufferAttribute(arr,3));stone.push(g);
  }
  const lift=([x,y,z],h)=>[x,y+h,z];
  function balustrade(a,b,low=.13,high=1.11){
    quad(lift(a,low),lift(b,low),lift(b,high),lift(a,high));
    tube(lift(a,high),lift(b,high),.034);
    tube(lift(a,low),lift(b,low),.019);
    tube(lift(a,low),lift(a,high),.009);
    boundary(a[0],a[2],b[0],b[2],.091,Math.max(a[1],b[1])+high);
  }
  // The raised approach is a narrow bridge between two lower light wells.
  // Leave the left side open where the curved ramp meets the landing.
  box(0,(level-.075)/2,landingEnd/2,2*half,level-.075,landingEnd,0x685d56);
  box(0,level-.04,landingEnd/2,2*half+.019,.075,landingEnd,0x928176);
  for(let j=0;j<16;j++){
    const size=landingEnd/16;
    for(let i=0;i<(j%2?9:8);i++){
      const x1=Math.max(-half,-half+(i-(j%2)*.5)*half/4),x2=Math.min(half,-half+(i+1-(j%2)*.5)*half/4);
      box((x1+x2)/2,level-.016,(j+.5)*size,x2-x1-.009,.032,size-.009,pick());
    }
  }
  for(const s of [-1,1]){
    const x=s*(half-.09);
    for(let j=0;j<5;j++)poster(s*(half+.014),.48,(j+.5)*landingEnd/5,landingEnd/5+.008,.95,art.brick,s*Math.PI/2);
    // Stone facing, the coping, and the clear panels are separate layers.
    function parapet(start,end){
      const len=end-start,z=(start+end)/2;
      box(x,level+.147,z,.259,.308,len,0xd5cfc1);
      box(x,level+.312,z,.298,.073,len+.009,white);
      const count=Math.ceil(len/1.34);
      for(let i=0;i<count;i++){
        const a=start+len*i/count,b=start+len*(i+1)/count;
        poster(x-s*.137,level+.13,(a+b)/2,b-a,.282,art.brick,-s*Math.PI/2);
        balustrade([x,level,a],[x,level,b],.333,1.163);
      }
    }
    if(s<0){parapet(.12,turnZ-radius-rampHalf);parapet(turnZ-radius+rampHalf,landingEnd)}
    else parapet(.12,landingEnd);
    // Low retaining walls and metal perimeter rails beside the raised plinth.
    const outerEnd=s<0?9.07:11.49,span=outerEnd-half;
    const front=landingEnd-.035;
    box(s*(half+span/2),.328,front,span,.662,.227,0x4c4942);
    for(let j=0;j<6;j++){
      const w=span/6;
      box(s*(half+(j+.5)*w),.346,front+.113,w-.014,.613,.022,j%3?0x524f4c:0x57534e);
    }
    box(s*(half+span/2),.674,front,span,.073,.284,0x777368);
    boundary(s*half,front,s*outerEnd,front,.239,1.209);
    tube([s*half,1.217,front],[s*outerEnd,1.217,front]);
    for(let i=0;i<7;i++)post(s*(half+i*span/6),front,.688,1.218);
    if(s>0){
      box(11.456,.328,4.19,.212,.666,8.283,0x615b53);
      boundary(11.456,0,11.456,8.29,.211,1.214);
      tube([11.456,1.217,0],[11.456,1.217,front]);
      for(let i=0;i<7;i++)post(11.456,i*1.368,.678,1.218);
      box(7.359,.031,4.175,8.3,.035,8.148,0x766d62);
    }
  }
  // Five 190 mm risers, three lanes and ribbed strips on both approaches.
  rug(0,level+.006,landingEnd-.297,5.904,.557,art.tactile);
  rug(0,.031,toe+.327,6.244,.583,art.tactile);
  for(let i=0;i<steps;i++){
    const h=level-i*rise,z=landingEnd+(i+.5)*run;
    box(0,h/2-.015,z,2*half,h-.03,run,0x7f6d5e);
    for(let t=0;t<6;t++)box((t-2.5)*half/3,h-.024,z,half/3-.007,.048,run+.011,pick());
    box(0,h-.038,z+run/2+.006,2*half,.046,.033,0x524840);
    for(const k of [.037,.069])box(0,h+.002,z+run/2-k,2*half,.005,.014,0x584f46);
  }
  for(const x of [-3.096,-1.042,1.042,3.096]){
    const first=landingEnd+.069,last=toe-.052;
    post(x,first,level,level+.941);post(x,last,.024,.973);
    tube([x,level+.941,first],[x,.973,last],.039);
    boundary(x,first,x,last,.078,level+.973);
    if(Math.abs(x)>3){
      quad([x,level-.125,first],[x,.046,last],[x,.937,last],[x,level+.932,first]);
    }
  }
  // Tessellate the curved ramp from common section cuts. The glazing,
  // handrails and edge beams run continuously into the flat landing.
  const cuts=[0];
  for(const [a,b,n] of [[0,straight,9],[straight,turnEnd,18],[turnEnd,rampEnd,5]])
    for(let i=1;i<=n;i++)cuts.push(a+(b-a)*i/n);
  for(let i=1;i<cuts.length;i++){
    const start=cuts[i-1],end=cuts[i];
    for(let j=0;j<3;j++){
      const x=rampHalf*(j*2/3-1),X=x+2*rampHalf/3;
      quad(ramp(start,x),ramp(start,X),ramp(end,X),ramp(end,x),0x836d5a);
      const top=(s,t)=>lift(ramp(s,t),.006);
      quad(top(start+.005,x+.006),top(start+.005,X-.006),top(end-.005,X-.006),top(end-.005,x+.006),pick());
    }
    for(const s of [-1,1]){
      const a=ramp(start,s*rampHalf),b=ramp(end,s*rampHalf);
      quad(lift(a,-.216),lift(b,-.216),lift(b,.076),lift(a,.076),0xa9a498);
      balustrade(a,b,.073,1.027);
      if(i%5===0&&end<turnEnd){
        const [x,y,z]=ramp(end,.837*s);box(x,(y-.1)*.5,z,.158,y-.1,.158,slate);
      }
    }
  }
  // A shallow glazed vestibule with separate exterior and interior doors.
  const zDoor=1.51,doorW=5.066,cap=4.24;
  box(0,level-.026,-.998,5.422,.115,2.122,0x988676);
  box(0,2.708,-2.316,5.48,3.56,.143,0x283841);
  box(0,4.242,-.347,5.39,.164,3.774,0x58534b);
  box(0,4.275,.686,doorW+.167,.474,1.917,0xdbdbd6);
  poster(0,4.275,1.653,doorW+.103,.445,art.header);
  box(0,4.016,1.57,doorW+.125,.055,.19,0x595858);
  box(0,4.021,1.673,.423,.046,.145,white);
  box(0,level+.019,.392,3.768,.048,2.179,0x42403a);
  rug(-1.874,level+.007,1.963,.848,.762,art.mat);
  for(const s of [-1,1]){
    box(s*2.31,2.462,-1.612,.614,2.926,1.368,0x835941);
    box(s*1.711,2.584,-2.169,.924,1.976,.096,s<0?0x267f9d:0x995334);
    box(s*1.82,1.664,-1.66,.934,.295,.803,0x8c7060);
    box(s*1.786,2.99,-1.646,1.013,.082,.42,0xe4dacc);
    box(s*1.348,4.136,.211,.161,.058,1.79,0xffe6bb);
    box(s*.482,2.13,-.951,.899,2.306,.092,0x354858);
    for(const x of [.018,.955,1.82])box(s*x,2.571,-.869,.063,3.165,.133,steel);
    box(s*.52,2.379,-.842,.938,.115,.072,0xb9ced1);
    box(s*doorW/2,2.544,.749,.128,3.181,1.632,0xbac2c0);
    for(const z of [.194,zDoor])box(s*doorW/2,2.499,z,.135,3.126,.144,white);
    for(let i=0;i<3;i++)poster(s*(doorW/2+.071),1.475+i*1.015,.831,1.422,1.026,art.brick,s*Math.PI/2);
    box(s*3.886,4.837,.389,.242,.369,.184,slate);
    box(s*3.886,4.84,.493,.174,.309,.156,0xc3c1b6);
    box(s*3.886,4.675,.474,.186,.026,.15,0xfff1cc);
    // The coloured window vinyl leaves the existing bronze mullions exposed.
    const step=mid*2/3,k=(step-.54)/5;
    for(let i=0;i<5;i++){
      const tile=art.panels[s>0?1:0];
      const cropped=[tile[0]+tile[2]*(i+.007)/5,tile[1],tile[2]*.197,tile[3]];
      poster(s*step+(i-2)*k,2.462,.165,k-.114,2.482,cropped);
    }
    box(s*step,3.742,.185,step-.47,.089,.077,0x5a272a);
    box(s*step,1.182,.189,step-.47,.096,.089,0x5a272a);
  }
  boundary(-2.584,zDoor-.668,2.584,zDoor-.668,1.586,4.35);
  // The outer glass reflects the opposite side of Ashton Street. Keep the
  // second pair of doors and reception fittings visible through the glass.
  const screen=new T.PlaneGeometry(doorW,3.072).translate(0,2.484,zDoor).applyMatrix4(m);
  const uv=screen.attributes.uv,[u,v0,du,dv]=art.reflection;
  for(let i=0;i<4;i++)uv.setXY(i,u+uv.getX(i)*du,v0+uv.getY(i)*dv);
  group.add(new T.Mesh(screen,new T.MeshLambertMaterial({map:art.map,transparent:true,opacity:.426,depthWrite:false})));
  for(const s of [-1,1]){
    box(s*1.44,1.36,-1.262,.557,.711,.608,0x695741);
    box(s*1.445,1.728,-1.263,.602,.061,.686,0x9e8e78);
    box(s*1.726,2.566,-1.562,.626,.88,.086,0x253040);
    poster(s*1.726,2.567,-1.508,.56,.796,art.notice);
    box(s*1.206,3.693,-1.696,.727,.042,.528,0xffedbc);
    box(s*1.392,3.177,-.727,.803,.067,.079,0x8c8275);
    box(s*2.249,2.191,-1.206,.235,2.399,.169,0x3e403f);
  }
  for(const x of [-2.477,-1.274,-.385,.509,1.556,2.466]){
    box(x,2.081,zDoor+.06,.084,2.254,.135,white);
    if(x!==-.385)box(x,3.609,zDoor+.052,.056,.897,.113,white);
  }
  for(const y of [1.001,3.114,3.259,4.018])box(0,y,zDoor+.05,doorW,.073,.141,white);
  box(-.381,3.116,zDoor+.146,.379,.056,.104,0x171c20);
  for(const x of [-1.921,-.835,.062,1.059]){
    poster(x,2.302,zDoor+.029,.739,.193,art.frosted);
  }
  for(const x of [-1.558,.814])poster(x,2.646,zDoor+.036,.157,.211,art.notice);
  poster(2.012,2.508,zDoor+.044,.599,.269,art.swipe);
  box(1.59,2.02,zDoor+.137,.109,.267,.113,slate);
  box(1.59,2.076,zDoor+.203,.074,.089,.035,0x52a993);
  tube([1.738,1.816,zDoor+.208],[1.738,2.449,zDoor+.208],.024);
  for(const y of [1.821,2.447])tube([1.738,y,zDoor+.062],[1.738,y,zDoor+.208],.021);
  // A green grit bin by the door and a two-post North Campus directory.
  box(-2.552,1.167,2.119,.612,.431,.647,0x1c685a);
  box(-2.552,1.404,2.119,.674,.085,.702,0x104f4a);
  box(-2.552,1.476,2.119,.566,.079,.598,0x227568);
  boundary(-2.852,2.119,-2.244,2.119,.629,1.51);
  const dirX=-4.537,dirZ=8.514;
  for(const s of [-1,1]){
    const x=dirX+s*.824;
    post(x,dirZ,.023,2.418,.043);
    for(const y of [1.062,2.257])tube([x,y-.09,dirZ],[x,y+.09,dirZ],.061);
    for(const y of [1.062,2.257])tube([x,y,dirZ],[dirX+s*.68,y,dirZ],.033);
  }
  box(dirX,1.731,dirZ,1.399,1.953,.056,0x475260);
  box(dirX,1.731,dirZ,1.452,1.84,.062,0x475260);
  poster(dirX,1.731,dirZ+.039,1.487,1.997,art.directory);
  boundary(dirX-.879,dirZ,dirX+.879,dirZ,.107,2.722);

  function batch(parts,material,name){
    const mesh=new T.Mesh(mergeGeometries(parts),material);
    mesh.name=name;group.add(mesh);
    parts.forEach(geo=>geo.dispose());
  }
  batch(metal,new T.MeshPhongMaterial({color:steel,vertexColors:true,shininess:61,specular:0x9d9f9e}),'EEE · brushed steel rails');
  batch(printed,new T.MeshLambertMaterial({map:art.map,alphaTest:.36}),'EEE · signs, windows and tiles');
  batch(stone,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'EEE · ramp');
  batch(clear,new T.MeshPhongMaterial({color:0x92bdbe,specular:0xd6eeff,shininess:67,
    opacity:.236,transparent:true,depthWrite:false,side:T.DoubleSide}),'EEE · balustrades');
}
