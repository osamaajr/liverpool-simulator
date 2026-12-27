import {atlas,surfaces} from './surfaces.js';
import {crossingArt} from './crossing-art.js';
import {rng} from '../geom.js';

export function pembrokeArt(T){
  const {a,art,tile,word,rect,decals}=atlas(T);
  const random=rng(1923),ink='#151d26',gold='#f4cb42',paper='#f5f3e7';
  function circle(x,y,r,c){
    a.beginPath();a.arc(x,y,r,0,2*Math.PI);a.fillStyle=c;a.fill();
  }
  function triangle(x,y,r,c){
    a.fillStyle=c;a.beginPath();a.moveTo(x,y-r);a.lineTo(x+r*.51,y+r);a.lineTo(x-r*.51,y+r);a.fill();
  }
  // Repeating ring and spear panels. The gaps go right through the sheet.
  art.fence=tile(0,0,768,552,(w,h)=>{
    for(const y of [90,151,489]){
      rect(0,y,w,14,ink);rect(0,y,w,3,'#606566');
    }
    for(let j=0;j<12;j++){
      const x=j*64+32;
      rect(x-5,30,10,h-28,ink);rect(x-4,52,2,450,'#41484b');
      triangle(x,27,21,'#d9b364');circle(x,57,8,'#aa8144');rect(x-9,69,18,8,'#ceb372');
      a.lineWidth=7;a.strokeStyle=ink;a.beginPath();a.arc(x+32,128,27,0,Math.PI*2);a.stroke();
    }
  });
  art.bus=tile(775,0,445,571,(w,h)=>{
    for(const [s,y] of [['BUS',148],['STOP',433]]){
      a.save();a.translate(w/2,y);a.scale(1,1.95);
      word(s,0,0,153,w-16,'white','bold @px Arial','center');a.restore();
    }
    for(let j=0;j<2412;j++)a.clearRect(random()*w,random()*h,random()*4,random()*5);
  });
  art.ambulance=tile(1230,402,302,151,(w,h)=>{
    word('AMBULANCE',w/2,41,57,w-6,paper,'bold @px Arial','center');
    word('ONLY',w/2,112,58,w*.47,paper,'bold @px Arial','center');
  });
  art.flag=tile(1230,0,302,392,(w,h)=>{
    rect(0,0,w,h,gold);rect(10,60,w-20,106,ink);
    word('BUS STOP',w/2,35,41,w-40,ink,'bold @px Arial','center');
    word('Merseytravel',w/2,112,37,w-39,paper,'bold @px Arial','center');
    circle(83,241,45,ink);circle(215,241,45,ink);
    for(const x of [83,215]){
      rect(x-25,210,50,51,paper);rect(x-20,218,40,21,ink);
      for(const k of [-1,1])circle(x+k*14,252,5,ink);
    }
    word('Ashton Street',w/2,340,38,w-37,ink,'bold @px Arial','center');
  });
  art.timetable=tile(1540,0,313,494,(w,h)=>{
    rect(0,0,w,h,paper);rect(0,0,w,65,gold);
    word('Ashton Street',16,35,33,w-28,ink);
    for(let j=0;j<3;j++){
      const y=80+j*134;
      rect(12,y,w-24,24,'#4e5960');rect(12,y,45,24,gold);
      for(let k=0;k<7;k++)for(let i=0;i<13;i++)
        rect(12+i*22,y+32+k*12,8+random()*9,4,'#686357');
    }
  });
  art.poster=tile(0,562,370,644,(w,h)=>{
    const g=a.createLinearGradient(0,0,w,h);g.addColorStop(0,'#332454');g.addColorStop(1,'#bd4868');rect(0,0,w,h,g);
    circle(176,383,140,'#f6ac70');circle(218,374,96,'#653868');
    for(let i=0;i<11;i++)rect(i*35-12,500-174*random(),41,237,'#191e45');
    rect(51,244,40,223,'#191e45');triangle(71,213,44,'#191e45');circle(70,275,14,paper);
    for(let i=0;i<5;i++)rect(0,513+i*12,w,6,'#8c577d');
    word('Explore',27,66,55,298);word('Liverpool',26,132,75,322);
    word('BY BUS',27,598,34,305,gold);
  });
  art.signal=tile(382,562,184,274,(w,h)=>{
    rect(0,0,w,h,ink);word('PEDESTRIANS',12,21,18,w-24);
    circle(92,66,16,'#e83332');rect(78,86,28,49,'#e83332');
    for(const s of [-1,1]){
      rect(87+s*9,135,10,37,'#e83332');rect(87+s*21,87,10,41,'#e83332');
    }
    word('PUSH BUTTON',12,199,20,w-24);circle(92,237,20,gold);
  });
  art.archName=tile(579,576,1060,344,(w,h)=>{
    const name='BROWNLOW GROUP PRACTICE';
    a.translate(w/2,660);
    a.font='bold 52px Georgia';
    const size=Array.from(name,s=>a.measureText(s).width+6),total=size.reduce((x,y)=>x+y);
    a.rotate(-total/1190);
    Array.from(name).forEach((s,i)=>{
      a.rotate(size[i]/1190);
      word(s,0,-590,52,68,'#fce4a6','bold @px Georgia','center');a.rotate(size[i]/1190);
    });
  });
  art.bay=Array.from({length:5},(_,j)=>tile(388+239*j,933,232,459,(w,h)=>{
    const g=a.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#8598a7');g.addColorStop(.54,'#4d5660');g.addColorStop(1,'#1e252d');
    rect(0,0,w,h,g);
    if(j)rect(2,0,w-4,j*96,'#c9c6bca6');
    if(j===2||j===4)for(let x=16;x<w;x+=18)rect(x,2,5,h,'#c6cbc450');
    rect(0,0,w,30,'#2225365c');rect(0,0,13,h,'#151c293f');
    for(const x of [0,w-11])rect(x,0,11,h,'#dcded4');
    for(const y of [0,h*.46,h-10])rect(0,y,w,11,'#eeeae0');
  }));
  // Keep the former infirmary's small panes separate from the undivided
  // Waterhouse sashes. Both sets share the reflections in this atlas.
  art.grid=Array.from({length:3},(_,j)=>tile(1588+j*151,933,145,308,(w,h)=>{
    const g=a.createLinearGradient(0,0,w*.37,h);
    g.addColorStop(0,'#7496aa');g.addColorStop(.44,'#485568');g.addColorStop(1,'#1c292f');
    rect(0,0,w,h,g);
    if(j)rect(0,0,w,j===1?126:h,'#ddd3bf99');
    if(j===2)for(let i=0;i<w;i+=10)rect(i,0,3,h,'#ffffff38');
    rect(0,0,w,14,'#25191560');rect(0,0,11,h,'#130c1830');
    for(let i=0;i<=4;i++)rect(i*(w-6)/4,0,i%2?3:6,h,'#e2e2d9');
    for(let i=0;i<=6;i++)rect(0,i*(h-6)/6,w,i%3?3:7,'#ebeae2');
  }));
  art.vinyl=Array.from({length:3},(_,j)=>tile(4+j*124,1214,119,273,(w,h)=>{
    rect(0,0,w,h,'#154371');
    for(let i=0;i<9;i++){
      const v=(i*79+j*42)%254;
      circle((i*70+j*25)%160-20,v,17+i*1.6,['#aa3549','#356386','#69b1ae'][i%3]);
    }
    for(let i=0;i<6;i++)rect(17,101+i*10,76-i*5,3,paper);
    rect(0,0,w,8,paper);rect(0,129,w,7,paper);rect(0,h-7,w,7,paper);
  }));
  art.sails=tile(1654,506,369,189,(w,h)=>{
    word('LSTM',7,111,114,239,'white','@px Arial');
    for(const x of [241,265]){
      a.beginPath();a.moveTo(x,9);a.quadraticCurveTo(x+46,80,x+13,143);
      a.lineTo(x+(x===241?33:86),94);a.quadraticCurveTo(x+51,36,x,9);
      a.fillStyle='white';a.fill();
    }
  });
  art.vet=tile(1654,705,379,214,()=>{
    rect(8,14,54,49,paper);circle(35,57,27,paper);
    for(const x of [17,43])rect(x,24,9,11,ink);
    rect(22,46,26,5,ink);rect(33,39,5,32,ink);
    for(const [j,name] of ['UNIVERSITY OF','LIVERPOOL'].entries())
      word(name,75,30+j*31,j?32:23,279,paper,'bold @px Georgia');
    for(const [j,name] of ['SCHOOL OF','VETERINARY','SCIENCE'].entries())
      word(name,8,107+j*41,38,359,paper,'bold @px Arial');
  });
  art.house=tile(1586,1252,450,218,(w,h)=>{
    word('PEMBROKE HOUSE',8,45,49,w-14,'white','bold @px Arial');
    word('iiCON',100,153,99,217,'white','@px Arial');
    a.beginPath();a.moveTo(339,206);a.lineTo(339,102);a.lineTo(431,185);
    a.lineTo(362,160);a.fillStyle='white';a.fill();
    a.beginPath();a.moveTo(347,159);a.lineTo(347,126);a.lineTo(377,154);
    a.closePath();a.clip();a.clearRect(343,121,45,45);
  });
  art.pembrokeName=[art.house[0],art.house[1]+.58*art.house[3],art.house[2],.42*art.house[3]];
  art.iicon=[art.house[0]+.21*art.house[2],art.house[1],.79*art.house[2],.58*art.house[3]];
  art.roadNumber=art.text('A5047');
  art.taxis=art.text('TAXIS');
  art.in=art.text('IN');art.out=art.text('OUT');
  const {flags,chip,asphalt,art:crossArt,decals:crossDecals}=crossingArt(T);
  return {...surfaces(T),flags,chip,asphalt,crossArt,crossDecals,art,decals};
}
