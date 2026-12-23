import {line} from './exterior.js';
import {streetPoint} from './pleasant-road.js';

// The site fence is a temporary frontage. It is separate from the
// permanent stonework and handrails behind it.
const steel=0xa9afb0,blue=0x213353,grey=0x454f54,yellow=0xe6b331,pi=Math.PI;
function notices(T,mat){
  const g=mat.canvas(1024,1024),black='#1b1e22',white='#f6f5ee';
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function text(s,x,y,h,w,c){
    g.fillStyle=c;g.font='bold '+h+'px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,w);
  }
  function arrow(x,y,s){
    g.save();g.translate(x,y);g.scale(s,1);
    g.strokeStyle=white;g.lineWidth=24;g.beginPath();
    g.moveTo(-81,0);g.lineTo(88,0);g.moveTo(10,-77);g.lineTo(88,0);g.lineTo(10,77);g.stroke();
    g.restore();
  }
  rect(0,0,1024,1024,black);rect(0,0,510,462,white);
  text('We are',255,106,96,442,black);
  text('open as',255,220,96,442,black);
  text('normal',255,334,96,442,black);
  text('Main',255,563,90,435,white);
  text('Entrance',255,670,90,435,white);
  arrow(255,861,-1);
  text('Accessible',768,102,79,445,white);
  text('Entrance',768,197,79,445,white);
  arrow(768,356,1);
  // Simplified plan on the black access sign, with the step-free route
  // leading from Mount Pleasant to the lift inside the car park.
  rect(547,496,445,487,'#303b44');
  rect(625,581,294,156,'#a5abab');
  rect(569,898,400,60,'#737b7d');
  rect(809,734,70,164,'#737b7d');
  rect(835,776,14,137,white);rect(690,909,159,14,white);
  text('Car park',772,647,38,258,black);text('Lift',840,706,29,103,black);
  text('Mount Pleasant',769,950,28,322,white);
  return new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true});
}

function siteFence(T,m,mat){
  const {box,orient,obstacle,solid,rod}=m;
  const art=notices(T,mat),plane=new T.PlaneGeometry();
  // Local +z always faces the public side of a panel.
  function wall(a,b,mesh=false,signs=false){
    const f=line(a,b),w=f.len,n=Math.ceil(w/1.08);
    orient(f);
    if(!mesh){
      box(w/2,1.124,0,w+.014,2.2,.083,blue);
      box(w/2,.127,.047,w,.163,.094,0x2e363c);
      box(w/2,2.212,.031,w,.045,.102,steel);
      for(let i=0;i<=n;i++)box(i*w/n,1.125,.052,.076,2.208,.032,steel);
      if(signs)for(let i=0;i<2;i++){
        const x=1.15+i*1.073;
        box(x,1.193,.089,1.014,1.882,.04,0x191f26);
        solid(plane,x,1.193,.112,1,1.86,1,0xffffff,art,[.003+i*.5,.002,.494,.996]);
      }
    }else{
      const rail=mesh==='street'?0xe4e4dd:steel;
      for(let j=0;j<=2;j++){
        box(j*w/2,.156,0,.55,.242,.37,grey);
        box(j*w/2,1.22,0,.065,2.16,.079,rail);
      }
      for(const y of [.211,2.244])box(w/2,y,0,w,.058,.06,rail);
      for(let i=.117;i<w;i+=.118)box(i,1.235,0,.013,2.02,.014,rail);
      for(let i=.334;i<2.22;i+=.197)box(w/2,i,0,w,.016,.014,rail);
      if(mesh==='street'){
        for(const s of [-1,1])rod((s+1)*w/2,.21,.03,w/2,2.244,.03,.045,rail);
        box(w/2,.029,-3.3,w+.2,.046,6.68,0x53575a);
      }else for(let i=0;i<3;i++){
        const u=(i+.5)*w/3;
        for(const y of [.25,1.01])rod(u-w/6+.04,y,.218,u+w/6-.04,y,.218,.037,0xba3729);
        for(let j=-4;j<=4;j++)box(u+j*w/27,.626,.218,.069,.817,.066,0xce4334);
        box(u,1.012,.218,w*.21,.092,.092,0xe6dfcf);
      }
    }
    obstacle(w/2,mesh ? .086 : 0,w,mesh ? .35 : .143,2.22);
  }
  const corner=[-60.16,256.82];
  const route=[corner,...[201,206,211,216,221,226,232,238,241,246,251].map(d=>streetPoint(d,7.21)),
    [-101.66,299.57],[-116.4,306.02],[-135.3,311.38],[-130.34,296.02],[-123.31,275.22]];
  for(let i=1;i<route.length;i++)wall(route[i],route[i-1],i===8?'street':false);
  const gate=[-66.6,253.06],back=[-72.72,250.56];
  wall(corner,gate,false,true);
  wall(gate,back,'drive');
  wall(back,[-84.93,247.04]);
}

function shelter(T,m,mat){
  const {orient,local,box,obstacle,solid,rod,sit}=m;
  const g=mat.canvas(256,512);
  g.fillStyle='#fffdf5';g.fillRect(0,0,256,512);
  for(let j=0;j<3;j++){
    const y=164*j+9;
    g.fillStyle='#243d62';g.fillRect(8,y,240,28);g.fillStyle='white';g.font='bold 19px Arial';
    g.fillText(['Mount Pleasant','Monday to Friday','Saturday / Sunday'][j],13,y+21,215);
    for(let k=0;k<9;k++){
      g.fillStyle=k%2?'#545e62':'#828e98';
      for(let i=0;i<10;i++)g.fillRect(13+23*i,y+42+k*12,i?14:20,4);
    }
  }
  const timetable=new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true});
  const poly=new T.MeshLambertMaterial({color:0x91a7a7,transparent:true,opacity:.44,side:T.DoubleSide,depthWrite:false});
  const centre=223.6;
  orient(line(streetPoint(centre+.1,6.94),streetPoint(centre-.1,6.94)));
  local(.1,0,0,()=>{
    const w=4.98,r=1.46,angle=.725;
    const roof=new T.CylinderGeometry(r,r,w,14,1,true,-angle,angle).rotateZ(pi/2).rotateX(-pi/2);
    solid(roof,0,1.267,.887,1,1,1,0xffffff,poly);
    const rib=new T.TorusGeometry(r,.035,5,15,2*angle).rotateZ(pi/2-angle).rotateY(pi/2);
    for(const x of [-2.48,-.834,.834,2.48]){
      solid(rib,x,1.267,.887,1,1,1,grey);
      box(x,1.24,0,.098,2.426,.105,yellow);
      box(x,.141,0,.131,.205,.138,grey);
    }
    for(const z of [-.077,1.85])box(0,2.355,z,w,.09,.085,grey);
    box(0,1.31,0,w,2.069,.069,steel);
    for(const y of [.285,1.01,2.321])box(0,y,.019,w,.081,.079,grey);
    for(const side of [-1,1]){
      box(side*2.466,1.233,.832,.09,2.395,.101,yellow);
      for(const y of [.284,.926,2.29])box(side*2.47,y,.399,.084,.068,.866,grey);
      local(side*2.464,.412,pi/2,()=>solid(new T.PlaneGeometry(),0,1.284,0,.828,1.973,1,0xffffff,poly));
      box(side*.963,.27,.302,.093,.488,.336,grey);
    }
    for(let j=0;j<4;j++)rod(-1.375,.507,.193+j*.086,1.375,.507,.193+j*.086,.045,yellow);
    box(-1.664,1.469,.09,.739,1.271,.11,yellow);
    solid(new T.PlaneGeometry(),-1.664,1.469,.149,.66,1.192,1,0xffffff,timetable,[0,0,1,1]);
    obstacle(0,0,w,.11,2.4);
    for(const s of [-1,1])obstacle(s*2.458,.412,.093,.866,2.4);
    obstacle(0,.32,2.77,.39,.55);
    sit(0,.548,.33,2.71,pi);
  });
}

export function pleasantSite(T,m,mat){
  siteFence(T,m,mat);
  shelter(T,m,mat);
  m.finish('Mount Pleasant · cathedral site fence and bus shelter',146);
}
