// One shared sheet for both sides of Peach Street. All artwork is drawn
// locally. Only the room and display tiles pick up the glass reflections.
import {atlas,surfaces} from './surfaces.js';
import {reflectPanes} from './glazing.js';
import {rng} from '../geom.js';

let materials;
export function peachArt(T){
  if(materials)return materials;
  const {a,art,tile,rect,word,decals}=atlas(T),rand=rng(200);
  const text=(s,x,y,h,w,c='#fff',font='bold @px Arial')=>word(s,x,y,h,w,c,font,'center');
  const oval=(x,y,w,h,c)=>{
    a.fillStyle=c;a.beginPath();a.ellipse(x,y,w,h,0,0,Math.PI*2);a.fill();
  };
  function fade(w,h,...colors){
    const g=a.createLinearGradient(0,0,0,h);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
    rect(0,0,w,h,g);
  }
  art.market=tile(0,0,1120,176,(w,h)=>{
    fade(w,h,'#101641','#263c90','#111d61');
    a.lineWidth=24;a.strokeStyle='#526ea544';
    for(const x of [358,702]){
      a.beginPath();a.ellipse(x,98,341,86,-.09,0,Math.PI*2);a.stroke();
    }
    for(const d of [4,0]){
      const ink=d?'#09091f':'#ffd757',f='italic bold @px Georgia';
      text('LIFE EXPRESS',364+d,80+d,91,659,ink,f);
      text('MINI MARKET',357+d,143+d,36,418,ink,f);
    }
    oval(948,90,90,74,'#071435');oval(943,85,89,73,'#ce1d2c');
    text('POST',943,66,34,140);text('OFFICE',943,103,34,149);
  });
  art.bakery=tile(0,182,1120,146,(w,h)=>{
    rect(0,0,w,h,'#735135');fade(w,h,'#ebc993','#ffe1b3','#cda57a');
    const blue='#15264b';
    a.strokeStyle='#955a35';a.lineWidth=4;a.strokeRect(6,6,w-12,h-12);
    for(const [x,y] of [[48,52],[79,48],[63,37]])oval(x,y,19,18,'#fff5d3');
    rect(43,49,39,24,'#fff4dd');oval(62,84,20,18,'#ae603a');
    oval(55,82,3,3,blue);oval(69,82,3,3,blue);
    oval(55,93,9,4,blue);oval(69,93,9,4,blue);
    rect(40,105,46,15,blue);
    for(const d of [4,0])text('Oven Door Bakery',508+d,65+d,90,810,d?'#c58032':blue,'900 @px Georgia');
    text('TEL. (0151) 709 0626',514,120,19,371,'#9d4c31');
    ['FRESH','SANDWICHES','PIES  SAVOURIES','PASTRIES'].forEach((s,i)=>text(s,1014,36+i*25,21,177,blue));
  });
  art.breakfast=tile(0,334,1120,88,(w,h)=>{
    rect(0,0,w,h,'#131b20');text('ALL  DAY  BREAKFAST',518,46,78,971,'#f8f5df','italic bold @px Georgia');
  });
  art.subway=tile(1128,0,632,144,(w,h)=>{
    rect(0,0,w,h,'#006342');
    text('SUB',211,76,107,207);text('WAY',430,76,107,233,'#ffda23');
    text('◀',102,41,48,57);text('▶',540,107,48,57,'#ffda23');
  });
  art.nero=tile(1766,0,274,268,(w,h)=>{
    rect(0,0,w,h,'#131927');rect(7,8,260,218,'#568cd1');
    text('CAFFÈ',137,81,53,219,'#101621');text('NERO',137,144,74,224,'#0e1221');
    text('ESPRESSO BAR',137,246,20,224,'#efdfb9');
  });
  art.entrance=tile(1128,151,630,119,(w,h)=>{
    fade(w,h,'#e7cd92','#ffebbb','#edb843');
    for(const s of [0,1])for(let i=0;i<21;i++){
      const x=10+rand()*83+527*s,y=25+rand()*55;
      const c=['#352c52aa','#f9f9f9c0','#cd723097','#497076bf'][i%4];
      oval(x,y,7,8,c);rect(x-8,y+9,16,55,c);
    }
    text('ENTRANCE',315,66,103,392,'#2b2732','@px Barlow Condensed, Arial');
  });
  art.let=tile(1770,276,142,146,(w,h)=>{
    rect(0,0,w,h,'#c12929');text('To',44,38,56,88);text('Let',61,93,54,105);rect(13,129,116,5,'#fdf4e7');
  });
  art.parking=tile(1920,276,123,146,(w,h)=>{
    rect(0,0,w,h,'#fcfcf6');rect(9,8,49,58,'#27589a');text('P',33,39,52,43);
    text('Mon – Sat',88,23,13,54,'#242633');text('30 min',86,46,15,53,'#242633');
    text('No return',61,89,20,116,'#242633');text('within 1 hour',61,116,17,114,'#242633');
  });
  art.way=tile(1128,278,308,144,(w,h)=>{
    rect(0,0,w,h,'#f0f0e9');rect(0,63,w,h,'#142e75');
    text('Peach Street Car Park',154,34,23,288,'#192f60');
    text('←    Staff Car Park',154,87,25,292);text('Off-Peak Visitors',158,119,21,260);
  });
  art.menus=['FISH','PIE'].map((s,i)=>tile(1444+i*156,278,150,144,(w,h)=>{
    rect(0,0,w,h,'#242629');text(s,75,32,51,129);
    text('and chips',75,75,18,132,'#fee7a4','italic @px Georgia');
    text(i?'£5.00':'£5.50',75,113,42,132,'#fff','@px Georgia');
  }));
  // Alternating packets, bottles, baskets and wrapped rolls. Each window
  // spans several bays so mullions cross one continuous shop display.
  const packet=['#e23c39','#225799','#ffe151','#3a9254','#f4eee1','#ab5a93','#f79236'];
  function stock(w,y,h,n,bread){
    for(let i=0;i<n;i++){
      const d=w/n,x=i*d,k=h*(.58+.39*rand());
      if(bread){
        oval(x+d/2,y-k*.38,d*.45,k*.43,rand()>.53?'#c97529':'#edb156');
        oval(x+d/2,y-k*.53,d*.31,k*.12,'#ffdf99');
      }else{
        rect(x+1,y-k,d-2,k,packet[Math.floor(rand()*7)]);
        rect(x+2,y-k*.82,d*.18,k*.77,'#f8f5ea55');
        oval(x+d/2,y-k*.59,d*.39,k*.17,'#fffbd9c2');
        if(i%3===0)rect(x+.27*d,y-k-5,d*.43,6,'#c03325');
      }
    }
    rect(0,y,w,6,'#b8b3a7');rect(0,y+6,w,7,'#322c29');
  }
  art.packets=tile(0,431,1120,86,(w,h)=>{rect(0,0,w,h,'#262957');stock(w,h,85,41,false)});
  art.stop=tile(1130,430,903,87,()=>text('BUS  STOP',451,48,84,884));
  art.display=Array.from({length:4},(_,i)=>tile((i%2)*1024,526+Math.floor(i/2)*329,1018,323,(w,h)=>{
    fade(w,h,'#151d22',i===2?'#966344':'#454846','#1a2029');
    for(let j=0;j<7;j++){
      const x=24+j*148;
      rect(x,37,99,4,'#fff5c8');
      if(i>=2){
        rect(x+42,0,3,61,'#1b1513');oval(x+44,65,14,11,'#ffd991');
        rect(x+17,87,85,61,i===2?'#161e27':'#376045');
        for(let k=0;k<5;k++)rect(x+24,95+k*10,45+rand()*24,3,'#eed9ab');
        rect(x,164,136,48,'#262329');
        rect(x+2,166,132,38,'#ae8d64');rect(x+2,215,132,81,'#583321');
      }
    }
    if(i===0)for(let j=0;j<4;j++)stock(w,115+j*61,50,56,false);
    if(i===1){
      text('Freshly baked',337,91,49,490,'#efd6a2','italic @px Georgia');
      for(let j=0;j<3;j++)stock(w,170+j*56,47,25,true);
    }
    rect(0,0,w,h,'#16243555');rect(0,h-21,w,21,'#151c23');
    for(let j=0;j<9;j++)rect(j*134+48,49,3,271,'#d9edff2f');
  }));
  art.windows=Array.from({length:12},(_,i)=>tile(170*i,1189,164,301,(w,h)=>{
    fade(w,h,'#222e3a','#7892a5','#314456');
    if(i%4!==2){
      const edge=[144,59,0,103][i%4];
      rect(0,0,edge,h,i%3?'#ccc6ba9c':'#a3b6c758');
      for(let k=9;k<edge;k+=8)rect(k,0,3,h,'#18233325');
    }
    rect(0,0,w,19,'#0c142344');
    if(i>7){
      rect(0,0,w,145,'#15202c55');rect(77,0,8,h,'#171e27');
      if(i>=10)rect(0,141,w,10,'#141d24');
    }else rect(0,125,w,9,'#171e26');
    a.strokeStyle='#1a2028';a.lineWidth=15;a.strokeRect(0,0,w,h);
  }));
  reflectPanes(decals,[[0,525,2048,970]],.26,2.6);
  return materials={...surfaces(T),art,decals};
}
