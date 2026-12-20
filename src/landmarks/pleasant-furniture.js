import {exterior,line} from './exterior.js';
import {surfaces} from './surfaces.js';
import {bicycle} from './bicycle.js';
import {streetPoint,eastFlare} from './pleasant-road.js';
import {reception} from './mount-pleasant.js';

// Positions are measured along Mount Pleasant, positive offset on the
// cathedral side. Orient each fitting from its own piece of the curve.
export const stopsAlongHill=[[57.1,'Mountford Hall'],[246.5,'Cathedral']];
export function pleasantFurniture(T,buildings){
  const mat=surfaces(T),m=exterior(T,buildings,mat);
  const {box,post,rod,local,orient,obstacle,finish,solid,contact,sit}=m;
  const black=0x222930,grey=0x536069,silver=0xb7bdba,yellow=0xf4c63d,white=0xf4f2e7,pi=Math.PI;
  const frame=d=>line(streetPoint(d),streetPoint(d+.1));
  const bulb=new T.SphereGeometry(1,12,6);
  for(const [d,side] of [[53,-1],[68,1],[85,-1],[101,1],[121,-1],[137,1],[158,-1],
    [176,1],[198,-1],[214,1],[231,-1],[252,1],[268,-1],[280,1]]){
    orient(frame(d));
    local(0,side*4.71-(side<0?eastFlare(d):0),side<0?0:pi,()=>{
      solid(new T.CylinderGeometry(.054,.105,7.48,10),0,3.74,0,1,1,1,grey);
      post(0,.69,0,.131,1.38,black);
      for(const y of [.17,1.27,1.38])post(0,y,0,.14,.046,grey);
      rod(0,7.22,0,0,7.49,1.05,.048,grey);
      solid(bulb,0,7.48,1.34,.21,.12,.46,black);
      solid(bulb,0,7.427,1.34,.176,.094,.4,0xffefc9);
      obstacle(0,0,.26,.26,7.59);
    });
  }
  finish('Mount Pleasant · street lighting',168);

  // Yellow stop flags and timetable cases. The stops share a small
  // texture for both named stops.
  const g=mat.canvas(768,512);
  g.textAlign='center';g.textBaseline='middle';
  for(const [i,[d,name]] of stopsAlongHill.entries()){
    const y=i*256;
    g.fillStyle='#23394a';g.fillRect(0,y,768,256);
    g.fillStyle='#fbc532';g.fillRect(6,y+6,756,148);
    g.fillStyle='#192f42';g.font='bold 103px Arial';g.fillText('Bus Stop',448,y+87);
    g.fillRect(49,y+38,108,83);g.fillStyle='#ffdd5a';g.fillRect(60,y+50,86,39);
    for(const x of [68,138]){
      g.beginPath();g.arc(x,y+106,8,0,2*pi);g.fill();
    }
    g.fillStyle='white';g.font='bold 67px Arial';g.fillText(name,384,y+205,712);
  }
  const flag=new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true});
  const panel=new T.PlaneGeometry();
  for(const [i,[d]] of stopsAlongHill.entries()){
    orient(frame(d));
    local(0,4.74,0,()=>{
      post(0,1.64,0,.048,3.28,grey);
      box(0,3,0,.066,.329,.887,black);
      for(const s of [-1,1])local(0,0,s*pi/2,()=>{
        solid(panel,0,3,.035,.867,.296,1,0xffffff,flag,[.002,.503-.5*i,.996,.494]);
        box(0,1.597,.059,.328,.636,.054,grey);
        box(0,1.597,.089,.292,.587,.012,white);
        for(let j=0;j<17;j++)box(0,1.846-j*.031,.098,.258,j%6?.006:.021,.003,j%6?grey:0x387599);
      });
      obstacle(0,0,.2,.33,3.3);
    });
  }
  finish('Mount Pleasant · Mountford Hall and Cathedral stops',125);

  // Sheffield stands on the wider part of the shop apron. The rails
  // lie across the direction of travel, clear of the ramp and the hedge.
  const cycle=bicycle(T,m);
  orient(frame(53.95));
  local(0,-8.59,0,()=>{
    box(0,.028,0,6.65,.022,1.99,0x8c8980);
    for(let i=0;i<11;i++)box((i-5)*.6,.04,0,.593,.01,1.942,0xaaa599);
    for(let j=-2;j<=2;j++)local(j*1.27,0,pi/2,()=>{
      for(const s of [-1,1]){
        post(s*.417,.357,0,.031,.652,silver);
        post(s*.417,.065,0,.076,.049,grey);
        for(let k=0;k<5;k++){
          const a=k*pi/10,b=a+pi/10;
          rod(s*(.278+.139*Math.cos(a)),.683+.139*Math.sin(a),0,
            s*(.278+.139*Math.cos(b)),.683+.139*Math.sin(b),0,.032,silver);
        }
      }
      rod(-.285,.822,0,.285,.822,0,.031,silver);
      rod(-.417,.355,0,.417,.355,0,.023,grey);
      obstacle(0,0,.914,.089,.86);
      if(j===-1||j===2)local(0,.164,j===2?pi:0,()=>{
        cycle();obstacle(0,0,1.742,.298,1.09);
      });
    });
  });
  // A slatted seat looks towards the Guild across the ramp, with iron
  // supports and a clear landing for the player on the building side.
  orient(frame(58.83));
  local(0,-8.42,pi,()=>{
    for(const x of [-.793,.793]){
      for(const s of [-1,1])rod(x,.05,s*.25,x,.495,s*.175,.037,black);
      rod(x,.452,.213,x,.918,.31,.035,black);
      rod(x,.47,-.225,x,.47,.23,.036,black);
    }
    for(let i=0;i<5;i++)box(0,.49,.103*i-.206,2.05,.052,.093,0xaa7352,mat.timber);
    for(let i=0;i<3;i++)box(0,.645+i*.122,.245+i*.026,2.05,.112,.044,0xa56a48,mat.timber);
    obstacle(0,.027,2.06,.574,.95);
    sit(0,.516,0,2.02);
    contact(0,.044,-.27,2.1,.66);
  });
  orient(reception);
  for(const [x,z] of [[38.52,8.24],[16.02,7.13]]){
    box(x,.53,z,.551,.991,.55,grey);
    box(x,1.044,z,.598,.074,.585,black);
    for(const s of [-1,1]){
      box(x,.847,z+s*.278,.414,.175,.014,black);
      box(x,.953,z+s*.307,.46,.026,.081,silver);
    }
    obstacle(x,z,.57,.57,1.09);
  }
  finish('Guild · cycle stands, street seat and bins',112);

  // Crossing at the north end, centred on OSM node 6815624900.
  orient(frame(-28.84));
  for(const s of [-1,1]){
    for(let j=0;j<19;j++)box(s*1.782,.046,(j-9)*.435,.155,.012,.115,white);
    box(0,.041,s*4.903,3.56,.022,1.25,0x97675b);
    for(let j=0;j<22;j++)for(let k=0;k<7;k++)
      box((j-10.5)*.16,.058,s*(4.42+.16*k),.058,.012,.058,0xc99379);
    local(s*1.985,s*4.64,s*pi/2,()=>{
      post(0,1.989,0,.078,3.978,black);
      box(0,3.325,.096,.36,1.085,.228,black);
      for(let j=0;j<3;j++){
        const y=3.665-.34*j;
        rod(0,y,.211,0,y,.246,.122,j===0?0xe6473d:0x0f1416);
        box(0,y+.134,.269,.269,.032,.16,black);
      }
      box(.105,1.158,0,.218,.445,.228,yellow);
      box(.221,1.158,0,.021,.371,.18,black);
      rod(.219,1.066,0,.247,1.066,0,.055,silver);
      obstacle(0,0,.255,.214,3.98);
    });
  }
  finish('Mount Pleasant · Brownlow Hill pedestrian crossing',112);
  return m.root;
}
