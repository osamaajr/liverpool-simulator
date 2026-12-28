// One shared sheet for both sides of Peach Street. All artwork is drawn
// locally. Only the room and display tiles pick up the glass reflections.
import {atlas,surfaces} from './surfaces.js';
import {reflectPanes} from './glazing.js';
import {rng} from '../geom.js';

let materials;
export function crownArt(T){
  if(materials)return materials;
  // Four columns keep the shared Alsop, Crown Place and Grove Street
  // signs above the food, foyer and bus illustrations at y=1830.
  const {a,art,tile,rect,word,decals}=atlas(T,12,3);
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
    text('BROWNLOW HILL',514,120,19,371,'#9d4c31');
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
  // Four transom panes. Keep the centre mullion between R and A.
  art.entrance=tile(1128,151,630,119,(w,h)=>{
    const fleck=rng(200);
    fade(w,h,'#dfc796','#ffedbb','#e9c98c');
    for(let i=0;i<380;i++){
      oval(fleck()*w,fleck()*h,3+fleck()*12,3+fleck()*14,i%2?'#fffbe71a':'#bf875311');
    }
    for(const off of [0,w*.75]){
      rect(off,0,w/4,h,'#fff9e378');
      for(let j=0;j<9;j++){
        const x=off+12+j*16,y=24+fleck()*43;
        const tint=['#343042ac','#66647699','#a24c44ab','#495a79bf','#ebe3d5eb'][j%5];
        oval(x,y,7,9,tint);oval(x,y+36,13,25,tint);
        rect(x-10,y+43,7,52,tint);rect(x+3,y+43,7,52,tint);
      }
    }
    for(const [i,letters] of ['ENTR','ANCE'].entries()){
      a.save();a.translate(w*(.375+i*.25),h*.477);
      a.font='100px Arial';a.scale(132/a.measureText(letters).width,1.012);
      a.fillStyle='#302b33';a.textBaseline='middle';a.textAlign='center';
      a.fillText(letters,0,0);a.restore();
    }
  });
  // Beside the bus flag on the shared sheet. These shallow views through
  // glass show the orange counter, wall mural and the suspended lights.
  art.foyer=tile(1021,1830,342,211,(w,h)=>{
    fade(w,h,'#55555b','#bfb6a5','#766d66','#3e3f41');
    for(let i=0;i<13;i++){
      const x=19+i*24,k=i%5===0?59:15+14*Math.sin(i*3.6);
      rect(x,105-k,20,k+19,'#343b43');
      for(let j=0;j<3;j++)rect(x+3+j*5,101-k*.63,2,5,'#e3d6c4');
    }
    rect(36,125,206,38,'#ac7853');rect(47,123,161,34,'#eb862c');
    rect(30,121,212,7,'#e0ddd5');rect(94,106,26,15,'#28292e');
    rect(196,19,14,143,'#d67523');
    for(let j=0;j<5;j++){
      rect(j*67+12,16,31,2,'#fff1d7');
      rect(57*j+38,17,1,38,'#2b2930');oval(57*j+38,55,7,3,'#fbf2de');
    }
    rect(270,135,49,24,'#d7d5c9');rect(277,129,35,11,'#c8c9c5');
    rect(0,0,w,h,'#16293841');
  });
  art.students=tile(1368,1830,675,99,(w,h)=>{
    fade(w,h,'#c8c6ba','#e7d6ad','#c2b996');
    const r=rng(703);
    for(let j=0;j<43;j++){
      const x=j*16+7,y=11+r()*53,colour=['#29406c9a','#a88c6bb0','#923f39c9','#eee9d9ca'][j%4];
      oval(x,y,7,8,colour);oval(x,y+35,13,27,colour);
    }
    for(let j=0;j<4;j++)rect(j*w/4,0,6,h,'#292e34');
  });
  art.let=tile(1770,276,142,146,(w,h)=>{
    rect(0,0,w,h,'#c12929');text('To',44,38,56,88);text('Let',61,93,54,105);rect(13,129,116,5,'#fdf4e7');
  });
  art.parking=tile(1920,276,123,146,(w,h)=>{
    rect(0,0,w,h,'#fcfcf6');rect(9,8,49,58,'#27589a');text('P',33,39,52,43);
    text('Mon – Sat',88,23,13,54,'#242633');text('30 min',86,46,15,53,'#242633');
    text('No return',61,89,20,116,'#242633');text('within 1 hour',61,116,17,114,'#242633');
  });
  art.way=tile(1128,278,232,144,()=>{
    a.scale(.75,1);const w=308,h=144;
    rect(0,0,w,h,'#f0f0e9');rect(0,63,w,h,'#142e75');
    text('Peach Street Car Park',154,34,23,288,'#192f60');
    text('←    Staff Car Park',154,87,25,292);text('Off-Peak Visitors',158,119,21,260);
  });
  art.menus=['FISH','PIE'].map((s,i)=>tile(1366+i*112,278,107,144,()=>{
    a.scale(.71,1);const w=150,h=144;
    rect(0,0,w,h,'#242629');text(s,75,32,51,129);
    text('and chips',75,75,18,132,'#fee7a4','italic @px Georgia');
    text(i?'£5.00':'£5.50',75,113,42,132,'#fff','@px Georgia');
  }));
  // Alternating packets, bottles, baskets and wrapped rolls. Each window
  // spans several bays so mullions cross one continuous shop display.
  const packet=['#e23c39','#225799','#ffe151','#3a9254','#f4eee1','#ab5a93','#f79236'];
  const rand=rng(0xd244052c); // Keep the shop displays independent of the reception artwork.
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
  // The last two rows are reserved for the sandwich posters and bus flag.
  art.foods=Array.from({length:3},(_,i)=>tile(5+i*337,1831,330,205,(w,h)=>{
    fade(w,h,'#396834','#21552b','#0e3224');
    a.translate(w*.494,h*.48);a.rotate(-.194);
    oval(0,43,142,27,'#061713');
    oval(0,23,131,42,'#c17b2b');oval(0,16,131,37,'#ffe4a1');
    for(let j=-5;j<=5;j++){
      const x=j*22.31;
      oval(x,13+7*Math.cos(j),21,10,j%2?'#a0bc30':'#70ad4b');
      oval(x,4,21,12,['#d33f19','#ad5529','#ad3d20'][(j+5+i)%3]);
      oval(x,-6,19,12,j%2?'#f9dc95':'#e6bc78');
    }
    oval(0,-28,131,36,'#cb8537');oval(0,-36,128,30,'#ebb45f');
    for(let j=-3;j<=3;j++)oval(j*28,-44,5,14,'#ffda91');
    for(let j=0;j<59;j++)oval(rand()*209-104,-58+rand()*39,2.4,1.66,'#fae3b1');
  }));
  art.bus=tile(1369,1936,674,103,()=>{
    rect(0,0,674,103,'#f8f7ec');rect(3,3,103,97,'#f3cb26');oval(54,51,41,41,'#15172d');
    text('M',54,53,53,64);rect(115,3,247,97,'#25364c');
    text('University',239,57,45,224);text('Brownlow Hill',514,33,37,282,'#15213a');
    text('Bus stop',507,77,26,276,'#17213c');
  });
  art.stop=tile(1130,430,592,87,()=>text('BUS  STOP',296,48,84,580));
  // The two flanking signs share a letter mask and a separate blue notice.
  art.crownName=tile(1729,430,201,87,()=>{
    for(const [line,y] of [['CROWN',23],['PLACE',66]]){
      text(line,100,y,43,193,'#fff','bold @px Georgia');
    }
  });
  art.blisters=tile(1936,482,106,36,(w,h)=>{
    rect(0,0,w,h,'#727378');
    for(let x=6;x<w;x+=12)for(let y=4;y<h;y+=8){
      oval(x,y,2.3,1.65,'#42454a');oval(x,y-.68,1.73,1.04,'#a2a3a5');
    }
  });
  art.crownNotice=tile(1936,430,106,47,()=>{
    a.scale(1,.56);const w=106,h=83;
    rect(0,0,w,h,'#182e78');rect(0,0,w,12,'#ecefe9');
    text('NOTICE',53,7,11,89,'#142a63');
    for(let i=0;i<8;i++)rect(9,20+i*7,i%3?87:64,3,'#9aafd1');
  });
  art.crownParking=tile(1593,278,167,144,(w,h)=>{
    a.scale(1.55,1);
    const navy='#172d72';
    rect(0,0,108,144,'#dfdfd9');rect(0,73,108,71,navy);
    word('LIVERPOOL',11,14,8,74,navy,'bold @px Georgia');
    word('Crown Place',10,36,14,91,navy);
    word('Car Park',10,53,14,91,navy);
    text('Staff Parking & Deliveries  →',54,82,8,102);
    rect(0,90,108,1,'#879fc1');
    text('Warning',54,101,10,92);text('Parking Restrictions',54,113,8,92);
    text('in Operation',54,124,8,92);
    rect(29,135,50,2,'#779ad2');
  });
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
  reflectPanes(decals,[[0,525,2048,654],[0,1188,2048,303]],.154,2.6);
  return materials={...surfaces(T),art,decals};
}
