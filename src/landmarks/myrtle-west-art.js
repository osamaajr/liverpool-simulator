import {atlas} from './surfaces.js';
import {reflectPanes} from './glazing.js';
import {rng} from '../geom.js';

// One sheet for the Myrtle Street conservation area. The shop glass has
// a separate, weaker reflection so that the displays remain visible.
export function westArt(T){
  // Last strip of the atlas is reserved for the Bedford/Mulberry corners.
  const s=atlas(T,12),{a,tile,art,rect,word,decals}=s,r=rng(3751);
  reflectPanes(decals,[[0,0,2048,415],[0,419,2048,455,.64]],.35,1.78);
  art.sashes=Array.from({length:12},(_,j)=>tile(j*170,0,166,413,(w,h)=>{
    const g=a.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#1b2a35');g.addColorStop(.28,j%3?'#526473':'#4f6065');g.addColorStop(1,'#212934');
    rect(0,0,w,h,g);
    if(j<4){
      rect(0,0,w,h,'#26374466');
      for(let k=0;k<17;k++)rect(k*11,0,8,154+3*k,'#99a0a258');
      for(let k=0;k<11;k++)rect((j*83+k*63)%w,h-85+r()*39,22,104,'#1a2e3866');
      rect(37,50,86,5,'#fff4cebb');rect(55,64,62,4,'#eee1bb88');
    }else if(j<8){
      // Off-white louvre panels paired with opening windows at Hope Street.
      rect(77,0,89,h,'#c7c2b1');
      for(let i=2;i<h;i+=7)rect(78,i,88,2,'#8c877a');
      for(const x of [0,73,w-5])rect(x,0,5,h,'#393734');
      for(const y of [0,37,j%2?190:245,h-8])rect(0,y,w,7,'#36322f');
      if(j%3===0)rect(0,0,73,143,'#cec4b490');
    }else{
      const f=j===10?'#9c8271':'#ede6d4';
      for(const x of [0,w-7])rect(x,0,7,h,f);
      for(const y of [0,j===8?150:126,h-9])rect(0,y,w,9,f);
      if(j===9)rect(0,0,w,401,'#b3ada765');
      if(j!==10){
        for(const x of [54,109])rect(x,0,4,h,f);
        for(let y=66;y<h;y+=69)rect(0,y,w,4,f);
      }
    }
    rect(0,0,w,13,'#0002');rect(0,0,11,h,'#0002');
  }));
  // Interiors seen through glass at pavement level.
  art.shops=Array.from({length:5},(_,i)=>tile(409*i,419,404,455,(w,h)=>{
    const food=i===1||i===3,bar=i===0;
    rect(0,0,w,h,['#211918','#504338','#352e24','#776652','#39424a'][i]);
    for(let k=0;k<6;k++){
      const x=52+k*55;
      rect(x,26,6,290,'#19161170');rect(x,33,48,6,'#fff4d291');
      if(k%2===1){
        rect(x,0,2,88,'#302824');
        a.fillStyle='#eed289';a.beginPath();a.arc(x,87,10,0,Math.PI*2);a.fill();
      }
    }
    if(food||bar){
      for(let y=146;y<=330;y+=43){
        for(let j=0;j<25;j++){
          const c=['#7c3419','#834635','#ce7134','#373825','#dbcdac','#859386','#b19061'][Math.floor(r()*7)];
          const x=j*16,H=16+r()*19;
          rect(x,y-H,14,H,c);rect(x+3,y-H+4,7,7,'#efe5ba87');
          if(bar)rect(x+4,y-H-7,6,7,c);
        }
        rect(0,y,w,5,food?'#b0ae9b':'#594223');
      }
    }else{
      for(let k=0;k<3;k++){
        const x=21+k*130;
        rect(x,132,118,78,'#1a2424');
        for(let j=0;j<5;j++)rect(x+14,144+j*11,46+r()*49,3,'#ffefd181');
        rect(x,265,77,46,'#303337');rect(x+3,268,51,12,'#566566');
      }
    }
    rect(0,312,w,143,bar?'#392219':food?'#4a4f53':'#6b4730');
    if(!food)for(let j=0;j<15;j++)rect(j*27,322,2,120,'#e6cca337');
    rect(0,307,w,15,'#a6977b');rect(0,0,w,h,'#05253944');rect(0,340,w,115,'#0d1a2660');
    for(let j=0;j<10;j++)rect(11+40*j,233,4,4,'#eee6d6b8');
  }));
  function text(str,x,y,size,width,fg,font='bold @px Arial'){word(str,x,y,size,width,fg,font,'center')}
  const mint='#064334',cream='#fff4d9';
  art.queen=tile(1,880,1490,107,(w,h)=>{
    rect(0,0,w,h,mint);
    for(const [d,col] of [[4,'#ce6149'],[0,cream]])
      text('THE  QUEEN  OF  HOPE  STREET',w/2+d,h/2+d,84,w-47,col,'bold @px Georgia');
  });
  art.queenPane=['ALES','SPIRITS','DRAUGHT'].map((s,j)=>tile(j*496,995,491,96,(w,h)=>{
    for(const [d,col] of [[4,'#c8764d'],[0,'#8ebeb1']])text(s,w/2+d,h/2+d,79,w-34,col,'bold @px Georgia');
  }));
  art.lofts=tile(1504,880,540,240,(w,h)=>{
    rect(0,0,w,h,'#121418');text('Art School Lofts',202,56,43,345,'#fff','@px Arial');
    for(const [i,t] of ['HELLO','STUDENT'].entries())word(t,27,155+i*33,32,185);
    for(const y of [-7,246]){a.beginPath();a.arc(459,y,72,0,7);a.lineWidth=29;a.strokeStyle='white';a.stroke()}
  });
  art.coop=tile(5,1100,228,225,(w,h)=>{
    rect(0,0,w,h,'#00adcc');
    for(const [j,l] of ['c','o','o','p'].entries())text(l,64+97*(j%2),54+Math.floor(j/2)*84,142,109,'white');
  });
  art.greggs=tile(244,1102,743,162,(w,h)=>{
    rect(0,0,w,h,'#12598a');
    for(const x of [25,82])for(const y of [26,83])rect(x,y,52,52,'#efa914');
    text('GREGGS',437,81,120,548,'white');
  });
  art.nero=tile(996,1130,1047,132,(w,h)=>{
    rect(0,0,w,h,'#191d20');
    text('CAFFÈ  NERO',w/2,h/2,106,w-18,'#75c5df','bold @px Georgia');
  });
  art.poster=[['CLASSICAL','#9f412e'],['SEASON','#15445c'],['LIVE','#654467'],['MUSIC ROOM','#b44f2e']].map(([str,col],i)=>tile(248+i*181,1270,178,226,(w,h)=>{
    rect(0,0,w,h,col);text('LIVERPOOL PHIL',w/2,20,15,w-25,cream);
    for(let j=0;j<12;j++){
      a.beginPath();a.ellipse(w/2,107,67,10,j*.26,0,7);a.strokeStyle='#f5b768';a.lineWidth=2;a.stroke();
    }
    text(str,w/2,193,21,w-17,cream);
  }));
  art.phil=tile(992,1270,1048,119,(w,h)=>{
    rect(0,0,w,h,'#74373f');text('L I V E R P O O L   P H I L H A R M O N I C',w/2,63,81,w-24,'#fff6dc');
  });
  art.college=tile(992,1394,1048,100,(w,h)=>{
    text('THE  CITY  OF  LIVERPOOL  COLLEGE',w/2,50,78,w-23,'#342e29');
  });
  art.market=tile(3,1937,590,106,(w,h)=>{
    rect(0,0,w,h,'#153d40');
    rect(5,4,w-10,4,'#d2ae70');rect(5,h-8,w-10,4,'#d2ae70');
    text("DANNY’S",149,55,59,261,cream,'bold @px Georgia');
    text('MINI MARKET',429,55,42,269,cream);
  });
  art.barber=tile(598,1937,410,106,(w,h)=>{
    rect(0,0,w,h,'#18191b');text('NEW LOOK',205,39,58,380,cream,'bold @px Georgia');
    text('B A R B E R   S H O P',205,83,25,342,'#e6c18c');
  });
  for(const [i,words] of [['MYRTLE','STREET'],['BEDFORD STREET','SOUTH'],['BACK MULBERRY','STREET']].entries()){
    art['road'+i]=tile(1013+i*193,1937,187,106,(w,h)=>{
      rect(0,0,w,h,'#6e655d');rect(4,4,w-8,h-8,'#e8deca');
      words.forEach((s,j)=>text(s,w/2,34+42*j,40,w-12,'#383336','bold @px Georgia'));
    });
  }
  art.district=tile(1592,1937,452,106,(w,h)=>{
    const navy='#142545',white='#f8f6eb';
    rect(0,0,w,h,navy);
    rect(217,0,w-217,h,white);
    text('DISTRICT 9',108,54,39,191,white);
    text('COMING SOON',334,54,32,207,navy);
    for(let x=6;x<w;x+=44)for(const y of [5,h-5]){
      a.beginPath();a.arc(x,y,2,0,2*Math.PI);a.fillStyle='#959da8';a.fill();
    }
  });
  art.menu=tile(4,1332,115,163,(w,h)=>{
    rect(0,0,w,h,'#792527');text('MENU',57,20,21,94,cream,'bold @px Georgia');
    for(let j=0;j<11;j++){
      rect(11,41+9*j,33+r()*41,3,cream);rect(89,41+9*j,15,3,cream);
    }
  });
  art.open=tile(123,1332,112,56,(w,h)=>{
    rect(0,0,w,h,'#291c23');a.shadowBlur=5;a.shadowColor='#ff3531';
    text('OPEN',w/2,h/2,37,99,'#ff705b','@px Arial');
  });
  art.pole=tile(124,1394,110,102,(w,h)=>{
    rect(0,0,w,h,'#eee8dd');
    for(let j=-3;j<6;j++){
      a.beginPath();a.moveTo(0,j*24);a.lineTo(w,j*24-39);
      a.strokeStyle=j%2?'#2f5374':'#c04132';a.lineWidth=11;a.stroke();
    }
  });
  return s;
}
