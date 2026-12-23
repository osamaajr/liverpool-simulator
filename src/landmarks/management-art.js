import {rng} from '../geom.js';
import {campusArt} from './campus-art.js';
import {reflectPanes} from './glazing.js';

let sheet;
// One shared sheet. Preserve the white bars in the chapel sashes and the
// desks in the trading room when applying the campus reflection.
export function managementArt(T){
  if(sheet)return sheet;
  const campus=campusArt(T),g=campus.canvas(1024,1024),rand=rng(425),art={};
  function tile(x,y,w,h,draw){
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();draw(w,h);g.restore();
    return [(x+1)/1024,1-(y+h-1)/1024,(w-2)/1024,(h-2)/1024];
  }
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const word=(s,x,y,h,w,c,font='Arial')=>{g.font=h+'px '+font;g.fillStyle=c;g.fillText(s,x,y,w)};
  const ink='#172136',ivory='#f8f4df';
  function logo(x,y,w){
    const [a,b,c,d]=campus.art.brand;
    g.drawImage(campus.decals.map.image,a*2048,(1-b-d)*2048,c*2048,d*2048,x,y,w,w*d/c);
  }
  function sky(w,h,chapel){
    const grad=g.createLinearGradient(0,0,w*.32,h);
    grad.addColorStop(0,chapel?'#182534':'#4e6779');grad.addColorStop(.47,chapel?'#3b5060':'#9cbbca');
    grad.addColorStop(.89,chapel?'#1b2d37':'#485969');grad.addColorStop(1,'#293338');rect(0,0,w,h,grad);
    for(let i=0;i<5;i++)rect(rand()*w,0,rand()*w*.45,h,rand()>.5?'#fff8d911':'#1217231a');
    g.fillStyle='#ddf7ff17';g.beginPath();g.moveTo(0,h*.64);g.lineTo(w*.66,0);g.lineTo(w,0);g.lineTo(0,h);g.fill();
    rect(0,0,w,15,'#12171935');
  }
  art.sash=Array.from({length:4},(_,i)=>tile(202*i,0,198,400,(w,h)=>{
    const head=i===2?0:i===1?105:93;
    if(head){
      g.beginPath();g.moveTo(1,h);g.lineTo(1,head);g.arc(w/2,head,w/2-1,Math.PI,Math.PI*2);g.lineTo(w-1,h);g.clip();
    }
    sky(w,h,true);
    const count=i===1?4:3;
    for(let j=0;j<count;j++){
      rect(0,head+(h-head)*j/count,w,j===2?5:2.4,ivory);
      if(j===2)rect(0,head+(h-head)*j/count+5,w,4,'#1a1e28a0');
    }
    for(const x of i===1?[42,75,123,156]:[50,148]){
      rect(x,head,2.4,h-head,ivory);
      if(head&&i!==3)rect(x,0,2.4,head,ivory);
    }
    if(head){
      const arc=(r,c,n)=>{g.beginPath();g.arc(99,head,r,Math.PI,Math.PI*2);g.strokeStyle=c;g.lineWidth=n;g.stroke()};
      arc(94,'#121819ab',13);arc(91,ivory,4);arc(i===1?55:48,ivory,2.6);
      rect(98,1,2.4,head-47,ivory);
    }
    for(const x of [5,189])rect(x,head,4,h-head,ivory);
    rect(0,h-7,w,7,ivory);
  }));
  art.office=Array.from({length:8},(_,i)=>tile(i*128,404,126,244,(w,h)=>{
    sky(w,h,false);
    if(i<6){
      rect(0,0,w,43,'#1b253248');rect(12,22,85,3,'#fff1be');rect(28,37,60,2,'#fffcdd');
      if(i%2)rect(0,72,w,4,'#1d303f');
      for(let j=0;j<4;j++)rect(j*36,137+rand()*28,32,71,'#172f3b46');
      if(i===4||i===5)for(let j=0;j<(i===4?19:36);j++)rect(0,6*j,w,5,'#fff3d18e');
      if(i<3){
        rect(10,163,57,38,'#152230be');rect(36,198,6,14,'#152230be');
        rect(0,211,w,5,'#d8b592');rect(0,216,w,9,'#233447a1');
        rect(79,191,43,54,'#252c35bd');
      }
    }
  }));
  art.door=tile(812,0,209,402,(w,h)=>{
    g.beginPath();g.moveTo(1,h);g.lineTo(1,97);g.arc(104.5,97,103,Math.PI,Math.PI*2);g.lineTo(w-1,h);g.clip();
    rect(0,0,w,h,'#831d29');
    for(const u of [14,113]){
      for(const [y,height] of [[83,152],[256,119]]){
        rect(u,y,81,height,'#420c18');rect(u+2,y+3,77,height-3,'#bd5452');rect(u+4,y+5,73,height-10,'#67121e');
        rect(u+7,y+9,67,height-19,'#8d2330');rect(u+7,y+9,67,3,'#ad4447');
      }
      g.beginPath();g.arc(u+40,314,27,0,Math.PI*2);g.strokeStyle='#570e22';g.lineWidth=5;g.stroke();
    }
    rect(102,0,4,h,'#2d1221');rect(0,0,w,92,'#30061947');
  });
  art.name=tile(0,658,790,168,()=>{
    logo(10,16,486);rect(511,18,3,124,ink);
    word('Management',533,78,48,244,ink,'Georgia');word('School',533,126,48,182,ink,'Georgia');
    g.globalCompositeOperation='source-in';rect(0,0,790,168,'#262626');
  });
  art.chatham=tile(0,834,310,184,(w,h)=>{
    rect(0,0,w,h,'#eae8d9');logo(16,12,197);word('Chatham Building',16,107,34,272,ink);
    rect(0,126,w,60,ink);word('Management School',16,163,24,268,ivory);
  });
  art.access=tile(317,834,126,181,(w,h)=>{
    rect(0,0,w,h,'#203675');g.beginPath();g.arc(63,30,13,0,Math.PI*2);g.fillStyle='white';g.fill();
    g.beginPath();g.arc(45,95,29,-.4,Math.PI*1.52);g.strokeStyle='white';g.lineWidth=7;g.stroke();
    rect(56,47,11,37,'white');rect(56,75,36,9,'white');rect(86,75,10,38,'white');
    word('Automatic',7,144,21,110,'white');word('door',40,168,21,69,'white');
  });
  art.bronze=tile(805,657,215,362,(w,h)=>{
    const grad=g.createLinearGradient(0,0,w*.52,h);
    grad.addColorStop(0,'#8b7871');grad.addColorStop(.59,'#806d63');grad.addColorStop(1,'#695659');
    rect(0,0,w,h,grad);
    for(let i=0;i<850;i++)rect(rand()*w,(rand()-.5)*h*2,rand()*2,rand()*h,rand()>.5?'#38180e0d':'#fce3bc0e');
    rect(0,0,w,3,'#241b22');rect(0,0,4,h,'#27212a');rect(4,0,2,h,'#ebdac232');
    rect(w-2,0,2,h,'#3b3338');rect(0,h-3,w,3,'#3b3338');
  });
  art.screen=tile(452,835,344,181,(w,h)=>{
    rect(0,0,w,h,'#20272a');
    for(let i=0;i<21;i++){rect(0,9*i,w,6,'#30383e');rect(0,9*i,w,2,'#697278')}
  });
  const decals=new T.MeshLambertMaterial({map:campus.texture(g),vertexColors:true,alphaTest:.32});
  reflectPanes(decals,[[0,0,809,402],[0,404,1024,244]],.25,2.75);
  return sheet={...campus,art,decals};
}
