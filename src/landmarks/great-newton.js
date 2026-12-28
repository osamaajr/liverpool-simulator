import {line,exterior} from './exterior.js';
import {surfaces,atlas} from './surfaces.js';
import {campusArt} from './campus-art.js';
import {doverSurfaces} from './dover-surfaces.js';
import {newtonRoad} from './newton-road.js';
import {housing} from './newton-housing.js';
import {residences} from './newton-campus.js';
import {teachingSuite} from './veterinary-suite.js';
import {brownlowCutting} from './brownlow-cutting.js';
import {engineeringAccess} from './newton-access.js';

const coal=0x272831,trim=0xddd9cb;
function artwork(mat){
  const {tile,rect,word,a,art}=mat;
  // Artwork lives in the offline scene, with no requests for external assets.
  function university(){
    const ink='#191f28',paper='#f5f5ef';
    a.fillStyle=ink;a.beginPath();a.moveTo(20,28);a.lineTo(168,28);
    a.quadraticCurveTo(171,174,94,207);a.quadraticCurveTo(17,174,20,28);a.fill();
    for(const [x,y] of [[62,58],[125,58],[95,153]]){
      a.fillStyle=paper;a.beginPath();
      for(const [u,v] of [[-23,-7],[-9,-4],[2,10],[11,6],[10,-9],[18,-14],[25,-11],[16,-9],[15,10],[4,18],[-12,18],[-20,11],[-9,11]])
        a.lineTo(x+u,y+v);
      a.fill();rect(x-3,y+15,3,9,paper);
    }
    for(const x of [61,96]){
      rect(x,94,32,27,paper);
      for(let y=100;y<117;y+=5)rect(x+5,y,22,1,ink);
    }
    word('U N I V E R S I T Y   O F',194,69,43,522,ink,'bold @px Georgia');
    rect(195,98,521,4,ink);
    word('LIVERPOOL',189,148,94,537,ink,'@px Georgia');
  }
  art.university=tile(0,0,748,237,()=>{
    rect(0,0,748,237,'#f5f5ef');university();
  });
  art.vetDirectory=tile(670,935,444,554,()=>{
    rect(0,0,444,554,'#1b2449');rect(0,0,444,286,'#e0e1da');
    a.save();a.translate(18,11);a.scale(.29,.29);university();a.restore();
    word('401',413,50,32,85,'#273356','bold @px Arial','right');
    word('Great Newton',25,161,53,395,'#242a48');
    word('Street',25,221,53,395,'#242a48');
    word('School of Veterinary Sciences',22,323,27,400);
    word('Veterinary Teaching Suite',22,365,31,399);
    rect(22,405,396,2,'#adb0cb');
    word('Deliveries   ←',23,439,26,390);
    word('N O R T H   C A M P U S',23,523,16,382,'#b6c3d3');
  });
  art.vetWarning=tile(1150,935,132,180,()=>{
    rect(0,0,132,180,'#f7f6ef');rect(24,72,81,10,'#1f262b');
    a.strokeStyle='#ba2c2b';a.lineWidth=11;a.beginPath();a.arc(66,66,50,0,Math.PI*2);
    a.moveTo(30,30);a.lineTo(102,102);a.stroke();word('No smoking',9,150,21,114,'#252735');
  });
  art.directory=tile(0,257,350,620,()=>{
    rect(0,0,350,620,'#242043');rect(0,0,350,215,'#ededdf');
    word('UNIVERSITY OF',16,42,18,297,'#162038');
    word('LIVERPOOL',14,71,28,300,'#162038','@px Georgia');
    word('Dover Court',16,164,47,310,'#1d1c31');
    word('Entrance    ←',19,252,32,311);
    rect(22,370,294,69,'#484f89');word('A     B     C     D',29,405,29,278);
    word('NORTH CAMPUS',53,563,22,251);
  });
  art.iq=tile(365,257,182,925,()=>{
    rect(0,0,182,925,'#2a293c');a.fillStyle='#c6d746';a.beginPath();a.arc(90,98,71,0,Math.PI*2);a.fill();
    word('iQ',90,95,78,113,'#252839','bold @px Arial','center');
    a.translate(91,192);a.rotate(Math.PI/2);word('Great Newton House',0,0,76,692);
  });
  art.ad=tile(890,0,785,305,()=>{
    rect(0,0,785,305,'#27263a');
    for(let i=0;i<5;i++)rect(22+i*64,15+i%2*62,60,196,['#339ec8','#abbc65','#e0b24e','#91435a','#478d98'][i]);
    word('iQ',22,258,58,87,'#d0dd65');word('Great Newton',374,104,56,389);word('House',374,175,56,389);
    rect(371,225,325,12,'#37b1db');
  });
  art.parking=tile(885,322,282,235,()=>{
    rect(0,0,282,235,'#e7e5d9');rect(11,11,77,93,'#21549b');word('P',22,58,89,59);
    word('Mon – Sat',103,56,31,168,'#242127');word('Permit holders',13,144,33,255,'#242127');word('only',14,192,38,245,'#242127');
  });
  art.speed=tile(1202,326,302,302,()=>{
    for(const [r,c] of [[148,'#b12f2b'],[121,'#fffdf1']]){
      a.fillStyle=c;a.beginPath();a.arc(151,151,r,0,Math.PI*2);a.fill();
    }
    word('15',151,156,154,197,'#19191a','bold @px Arial','center');
  });
  art.nameplate=tile(900,672,884,240,()=>{
    rect(0,0,884,240,'#ebe7da');rect(12,12,860,216,'#282729');rect(22,22,840,196,'#ebe7da');
    word('PEMBROKE',447,78,99,797,'#242527','bold @px Arial','center');
    word('STREET',445,174,91,778,'#242527','bold @px Arial','center');
  });
}

export function greatNewton(T,data,buildings,heightAt){
  const mat={...surfaces(T),...atlas(T)},m=exterior(T,buildings,mat);
  artwork(mat);
  const {box,glass,obstacle,matrix}=m;
  const p=doverSurfaces(T,m,mat,heightAt,true);
  const record=id=>buildings.records.find(b=>b.id===id);
  // Work in elevations with local +Z towards the street. Use absolute
  // collision heights throughout the descent into Pembroke Place.
  function orient(f,y=heightAt(...f.xy(f.len/2,0))){
    m.orient(f);matrix.elements[13]=y;
    return y;
  }
  function solid(x,z,w,d,h){
    const y=matrix.elements[13];
    obstacle(x,z,w,d,y+h,y-.49);
  }
  function unit([x,z],yaw=0){
    matrix.makeRotationY(yaw).setPosition(x,heightAt(x,z),z);
  }
  function windowBay(x,y,z,w,h,frame=trim,n=2,tint=0xa2b4ba,bar=true){
    box(x,y,z+.039,w+.12,h+.121,.112,frame);
    box(x,y,z+.101,w,h,.022,0x35404a);
    glass(x,y,z+.115,w-.027,h-.032,tint);
    for(let i=1;i<n;i++)box(x+w*(i/n-.5),y,z+.136,.055,h,.047,frame);
    if(bar)box(x,y+h*.237,z+.139,w,.048,.045,frame);
    box(x,y-h*.5-.073,z+.097,w+.202,.081,.244,frame);
  }
  // Short stepped brick courses, with continuous raking rails on the slope.
  function fence(a,b,h=.62,rails=1.16,col=0x945344,width=.242){
    const f=line(a,b),parts=Math.ceil(f.len/2.65);
    const height=u=>heightAt(...f.xy(u,0));
    const base=orient(f),grade=u=>height(u)-base;
    for(let i=0;i<parts;i++){
      const d=f.len/parts,u=(i+.5)*d,y=grade(u);
      if(h){
        box(u,y+h/2-.093,0,d+.003,h+.188,width,col,mat.brick);
        box(u,y+h,0,d+.009,.079,width+.045,col===0xeee7d9?trim:0x735447);
      }
      if(rails){
        const l=i*d,r=l+d;
        for(const k of [.077,rails-.078])m.rod(l,grade(l)+h+k,0,r,grade(r)+h+k,0,.024,coal);
        box(l,grade(l)+h+rails/2,0,.063,rails+.105,.067,coal);
        for(let j=.102;j<d;j+=.156)box(l+j,grade(l+j)+h+rails/2,0,.022,rails+.053,.026,coal);
      }
      obstacle(u,0,d,width,base+y+h+rails+.03,base+y-.28);
    }
  }
  const bush=new T.IcosahedronGeometry(1,1),shrub=campusArt(T).shrub;
  function hedge(a,b,w=1,h=1){
    const f=line(a,b);orient(f);
    for(let u=.24;u<f.len;u+=.676){
      const y=heightAt(...f.xy(u,0))-matrix.elements[13];
      m.solid(bush,u,y+h*.47,0,.78,h*(.55+.047*Math.sin(u*26)),w*.61,0x748d4f,shrub);
    }
  }
  const ctx={T,m,p,mat,record,orient,unit,heightAt,solid,windowBay,fence,hedge};
  newtonRoad(ctx);
  housing(ctx);
  residences(ctx);
  teachingSuite(ctx);
  engineeringAccess(ctx);
  brownlowCutting(ctx);
  return m.root;
}
