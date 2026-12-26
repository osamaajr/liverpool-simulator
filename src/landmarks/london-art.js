import {atlas} from './surfaces.js';
import {rng} from '../geom.js';

// Local artwork only. The shutters, sash grids, menus and fascia lettering
// fit on the same sheet, including the little stop letters on the shelters.
export function londonArt(T){
  const {a,tile,word,rect,art,decals}=atlas(T),rand=rng(2531);
  const ink='#171a22',paper='#f5efe1',wine='#8c3226',silver='#babbb5';
  const text=(s,x,y,h,w,c=paper,f='bold @px Arial')=>word(s,x,y,h,w,c,f,'center');
  const disc=(x,y,r,c)=>{a.fillStyle=c;a.beginPath();a.arc(x,y,r,0,2*Math.PI);a.fill()};
  const panels=[
    ['barber','OUR    BARBER',ink,paper,'T R A D I T I O N A L    •    M A L E   G R O O M I N G'],
    ['grill','CHARCOAL     GRILL','#121419','white',''],
    ['cafe','Bêkas Cafê','#eee9e3',ink,'BREAKFAST    •    LUNCH    •    COFFEE'],
    ['news','BON BON',paper,ink,''],
    ['reeds','REEDS','#c1bdb4','#262727',''],
    ['happy','HAPPY BROTHER CANTEEN','#231918','#ef8273','二弟兄茶餐厅'],
    ['sub','SUBWAY','#137534','white',''],
    ['court','W I N D S O R   C O U R T','#3b3d40','#c6b99d',''],
    ['studios','PEMBROKE','#262e39','white','S T U D I O S'],
    ['tiles','BATHROOMS','#b5ac9b','#2c2b43','SHOWERS  •  TILES'],
    ['market','MONUMENT  PLACE','#e0dfd5','#262528',''],
    ['tea','Buppa Tea','#b8323e','white',''],
    ['works','A U D L E Y','#4c505b','#dad8c4','H  O  U  S  E'],
    ['copper','COPPERAS   HOUSE','#974e38','#2e2c30',''],
    ['gill','LOWER GILL STREET','#ebdeca',ink,''],
    ['pembroke','PEMBROKE PLACE','#efe7d1',ink,''],
    ['moor','MOOR PLACE','#efe7d1',ink,''],
    ['london','LONDON ROAD','#efe7d1',ink,''],
    ['sale','FOR SALE','#242b2d',paper,'COMMERCIAL PREMISES'],
    ['vans','MONUMENT','#222630','#d8b88e','B U I L D I N G S']
  ];
  panels.forEach(([id,s,bg,fg,sub],i)=>{
    art[id]=tile(i%3*682,Math.floor(i/3)*114,677,109,(w,h)=>{
      rect(0,0,w,h,bg);
      if(id==='sub'){
        text('SUB',217,57,101,265,'#ffcc28','900 @px Arial');
        text('WAY',451,57,101,293,fg,'900 @px Arial');
        for(const [x,y,d,c] of [[71,18,-1,'#ffcc28'],[604,92,1,fg]]){
          rect(x-20,y-8,40,16,c);a.beginPath();a.moveTo(x,y-16);a.lineTo(x+d*34,y);a.lineTo(x,y+16);a.fill();
        }
      }else if(id==='news'){
        text(s,127,32,47,225,ink);text('NEWSAGENTS',127,71,26,208,ink);text('OFF LICENCE',127,96,24,205,ink);
        for(let j=0;j<4;j++){
          a.save();a.translate(309+j*111,54);a.rotate(-.84);
          rect(-96,-38,192,76,'#22437b');rect(-96,-19,192,38,'#c4302b');text('ECHO',0,2,39,117);a.restore();
        }
      }else if(id==='cafe'){
        text(s,298,44,85,435,fg,'bold italic @px Georgia');disc(575,42,36,ink);text('B',575,44,53,52,paper,'italic @px Georgia');
        rect(0,86,w,24,ink);text(sub,336,98,19,475);
      }else if(id==='grill'){
        text('CHARCOAL',192,57,92,366,fg,'@px Georgia');text('GRILL',563,57,92,202,fg,'@px Georgia');
        disc(417,54,49,'#c4af8f');disc(417,54,47,'#211e20');text('GRILL',417,56,24,77);
        for(const y of [36,75])rect(393,y,48,2,paper);
      }else{
        const font=id==='barber'||id==='tea'?'bold @px Georgia':'bold @px Arial';
        text(s,338,sub?32:57,sub?51:84,id==='reeds'?421:611,fg,font);
        if(sub)text(sub,338,81,id==='barber'?19:43,609,fg);
      }
      if(id==='reeds')for(let j=0;j<590;j++)rect(rand()*w,rand()*112,rand()*8,rand()*9,'#2426295f');
    });
  });
  art.shutter=tile(0,803,507,453,(w,h)=>{
    const g=a.createLinearGradient(0,0,w,0);g.addColorStop(0,'#494849');g.addColorStop(.24,'#777878');g.addColorStop(.71,'#676561');g.addColorStop(1,'#444444');
    rect(0,0,w,h,g);
    for(let j=0;j<h;j+=9){rect(0,j,w,2,'#201f225c');rect(0,j+2,w,1,'#faf8e849')}
    for(let i=0;i<4;i++)rect(0,i*6,w,5,'#1b151327');
    rect(0,h-7,w,7,ink);
  });
  art.sash=tile(514,803,229,453,(w,h)=>{
    rect(0,0,w,h,'#31383c');
    for(let i=0;i<3;i++)for(let j=0;j<6;j++){
      const x=6+i*74,y=7+j*73;
      rect(x,y,74,74,'#d5d3c9');rect(x+2,y+2,70,70,'#45535e');
      rect(x+4,y+4,67,66,j>3?'#28323a':'#56616c');
      rect(x+5,y+6,62,7,'#e8ddd025');
    }
    rect(5,h/2-6,w-10,12,'#d6cfc0');
  });
  art.food=tile(750,803,492,454,(w,h)=>{
    rect(0,0,w,h,'#462f24');
    for(let i=0;i<6;i++){
      const x=i%2*246+124,y=78+149*Math.floor(i/2);
      disc(x,y,77,'#231c1b');disc(x,y,72,paper);disc(x,y,66,'#dfad66');
      for(let k=0;k<130;k++){
        const t=rand()*6.28,r=Math.sqrt(rand())*55;
        disc(x+Math.cos(t)*r,y+Math.sin(t)*r,4+rand()*8,[wine,'#ba4e21','#dfa454','#f1d387','#658636','#7a341b'][k%6]);
      }
    }
  });
  art.display=tile(1247,803,381,453,(w,h)=>{
    rect(0,0,w,h,'#2a2928');
    for(let j=0;j<4;j++){
      for(let k=0;k<10;k++){
        const v=rand()*26+54,x=k*38;
        rect(x+4,j*112+107-v,31,v,[wine,'#b79847','#446274','#99a074','#b98264'][Math.floor(rand()*5)]);
        rect(x+7,j*112+110-v,26,13,paper);
      }
      rect(0,108+112*j,w,7,'#bea584');
    }
  });
  art.blind=tile(1634,803,409,453,(w,h)=>{
    rect(0,0,w,h,'#71818b');
    for(let i=0;i<w;i+=11)rect(i,0,10,h,'rgba(218,219,214,'+(.18+.45*rand())+')');
    rect(0,0,w,19,'#23313c6f');
  });
  art.net=tile(0,1264,501,226,(w,h)=>{
    rect(0,0,w,h,'#417766c3');
    for(let i=0;i<w;i+=6)rect(i,0,1,h,'#daefe360');
    for(let i=0;i<h;i+=4)rect(0,i,w,1,'#124b3c88');
    for(const j of [8,118,215])rect(0,j,w,3,'#9daaa3');
    for(let i=0;i<w;i+=100)rect(i,0,3,h,'#a5b5ad');
  });
  for(const [i,c] of [...'DEFQR'].entries()){
    art[c]=tile(522+i*161,1264,156,219,(w,h)=>{
      rect(0,0,w,h,'#dfbf35');rect(4,4,w-8,h-8,paper);
      text('Bus stop',78,29,26,137,ink);disc(78,98,52,'#335256');text(c,78,101,68,89);
      text('London Road',78,176,22,135,ink);text('Liverpool',78,203,18,114,ink);
    });
  }
  return {decals,art};
}
