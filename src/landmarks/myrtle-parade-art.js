import {atlas} from './surfaces.js';
import {reflectPanes} from './glazing.js';
import {rng} from '../geom.js';

// Bespoke shop fascias and window displays. The same shop tile is also used
// on projecting signs, while the reflection mask only covers upper windows.
export function paradeArt(T){
  const sheet=atlas(T),{tile,rect,word,a}=sheet,rand=rng(21893);
  const signs={},serif='bold @px Georgia',italic='italic bold @px Georgia';
  let index=0;
  function sign(key,bg,draw){
    const i=index++;
    signs[key]=tile(i%4*512+2,Math.floor(i/4)*128+2,508,124,()=>{
      rect(0,0,508,124,bg);draw();
    });
  }
  const text=(s,c='#fff',h=68,font,y=67,w=466,x=254)=>word(s,x,y,h,w,c,font,'center');
  const dark='#1f2226',ivory='#f3eada',gold='#e7c48b';
  sign('living',dark,()=>text('LIVING • OCCASIONAL',gold,58,serif));
  sign('mulberry',dark,()=>text('MULBERRY’S',gold,66,serif));
  sign('sushi','#131a1d',()=>{rect(38,37,64,58,'#cd4532');text('A',ivory,54,serif,68,48,70);text('SUSHI BAR',ivory,59,serif,67,312,288)});
  sign('zhang','#4b221d',()=>{
    for(const x of [12,22,478,488])rect(x,0,4,124,gold);
    for(const y of [8,111])rect(0,y,508,4,gold);
    text('張  記',ivory,50,serif,45);text('MR ZHANG’S KITCHEN',ivory,29,serif,88,404);
  });
  sign('kimos','#272734',()=>{
    text('GRILL',ivory,33,serif,62,49,47);text('CAFE',ivory,33,serif,62,46,461);
    text('Kimos',ivory,91,'italic bold @px cursive',70,230,231);
    text('  •        //','#c2497b',65,italic,52,220,260);
  });
  // Two fascia slots subdivided into the smaller panels on the recessed parade.
  function square(key,index,draw){
    const slot=5+Math.floor(index/4);
    signs[key]=tile(slot%4*512+(index%4)*128+2,130,124,124,draw);
  }
  function disc(x,y,r,col){
    a.beginPath();a.arc(x,y,r,0,2*Math.PI);a.fillStyle=col;a.fill();
  }
  square('kettle',0,()=>{
    disc(62,62,62,dark);disc(62,62,55,'white');disc(62,62,50,dark);
    a.strokeStyle='white';a.lineWidth=3;a.beginPath();a.moveTo(45,66);
    a.bezierCurveTo(19,20,100,20,79,66);a.stroke();
    rect(45,50,34,6,'white');rect(58,45,8,6,'white');
    disc(62,73,24,'white');rect(47,85,30,11,'white');
    a.beginPath();a.moveTo(45,73);a.lineTo(24,56);a.lineTo(18,56);
    a.lineTo(40,86);a.lineTo(54,84);a.fill();
  });
  square('seating',1,()=>{
    rect(0,0,124,124,dark);
    for(const [i,s] of ['seating area','for chaiiwala','customers only'].entries())
      word(s,62,28+i*32,23,114,'white',undefined,'center');
  });
  square('door',2,()=>{
    word('opening times',62,18,16,118,'white',undefined,'center');
    ['mon – sat','sunday'].forEach((s,i)=>{
      word(s,3,49+21*i,13,57);word(i?'9am – 11pm':'8am – 11pm',121,49+21*i,13,58,'white',undefined,'right');
    });
    word('chaiiwala',62,100,22,118,'white',undefined,'center');
  });
  signs.cup=tile(898,130,124,92,()=>{
    rect(0,0,124,92,dark);
    for(const [j,s] of ['please help our','neighbourhood by','using the bin'].entries())
      word(s,62,19+j*27,16,113,'white',undefined,'center');
  });
  signs.valance=tile(898,225,124,27,()=>word('Sweet Time Bakery',62,14,22,118,'white',serif,'center'));
  ['SPRING','grab & go','sub','refuel'].forEach((s,i)=>square('promo'+i,4+i,()=>{
    const bg=['#efabc8','#324761','#126580','#4d362b'][i];
    rect(0,0,124,124,bg);
    if(!i)rect(0,64,124,60,'#53c9bd');
    word(s,62,21,25,109,'white',undefined,'center');
    for(let k=0;k<2;k++){
      const x=35+k*45,y=57+k*15;
      if(i===0||i===3){
        rect(x-13,y+5,26,37,k?'#67462f':'#ede1a0');rect(x-15,y,30,6,ivory);
        disc(x,y+20,7,'#261916');disc(x,y+20,5,ivory);
      }else{
        a.save();a.translate(x,y);a.rotate(-.53);
        for(const [j,c] of ['#ffc768','#a74026','#8ec543','#873420','#e8b348'].entries())rect(-24,j*7,49,8,c);
        a.restore();
      }
    }
  }));
  index+=2;
  sign('chai',dark,()=>{
    text('chaiiwala','#fafefe',103,'@px Arial',68,451,245);
    text('®','#fafefe',23,undefined,47,25,466);
  });
  sign('sweet','#f9f6f1',()=>{
    text('Sweet Time','#9e6825',67,serif,49);
    text('甜 蜜 时 光','#b6803f',28,serif,98);
  });
  sign('tea','#f9f6f1',()=>{
    text('Cake  Bread  Tea','#9e6825',59,serif,50);
    text('蛋 糕    面 包    奶 茶','#b6803f',27,serif,98);
  });
  sign('misu','#2d4f45',()=>{text('MISU',ivory,74,undefined,47);text('S U P E R M A R K E T',ivory,26,undefined,99)});
  sign('hair','#171719',()=>{text('BU & CO',ivory,63,serif,47);text('H A I R',ivory,22,undefined,96)});
  sign('flats','#0000',()=>text('MYRTLE STREET APARTMENTS','#edece6',49,'@px Georgia'));
  sign('heron','#ffe019',()=>{
    text('Top Quality    •    Lowest Prices','#c33026',23,italic,18);
    a.fillStyle='#162972';a.strokeStyle='#fff';a.lineWidth=3;a.beginPath();
    for(const [x,y] of [[21,73],[49,32],[459,32],[487,73],[459,112],[49,112]])a.lineTo(x,y);
    a.closePath();a.fill();a.stroke();text('Heron Foods','#ffec27',66,'bold italic @px Arial',74,390);
  });
  sign('kfc','#0000',()=>{
    rect(32,0,119,124,'#e31a32');
    for(let j=0;j<3;j++)rect(47+j*36,0,17,124,'#fff');
    text('KFC','#fff',111,italic,71,277,326);
  });
  sign('tesco','#fbfbfa',()=>{
    text('TESCO','#d82631',73,serif,55,236,150);
    for(let i=0;i<5;i++)rect(39+i*47,96,38,8,'#1762a8');
    text('express','#15589c',61,'italic @px Arial',68,192,380);
  });
  sign('coffee','#14151b',()=>{
    text('92°',ivory,77,italic,46,162);
    a.strokeStyle=ivory;a.lineWidth=5;a.beginPath();a.arc(244,47,59,.64,2.5);a.stroke();
    a.beginPath();a.arc(305,76,12,1.8,5.1,true);a.stroke();
  });
  sign('neon','#0000',()=>{
    text('HELLO','#fff',52,undefined,23,416);text('MYRTLE','#ff3041',48,undefined,66,416);text('PARADE','#ff3041',48,undefined,105,416);
  });
  sign('offers','#ffcb24',()=>{
    text('SPECIAL','#b01e23',52,undefined,38);text('OFFERS','#182455',56,undefined,91);
  });
  // Split the final space in the fascia rows between the cashpoint and
  // the engraved metal plates on the brick pier beside reception.
  signs.cash=tile(1538,514,250,124,()=>{
    rect(0,0,250,124,'#87b828');
    word('cash',125,63,94,214,ivory,undefined,'center');
  });
  for(const [i,key] of ['address','reception'].entries()){
    signs[key]=tile(1792+128*i,514,124,124,()=>{
      rect(0,0,124,124,'#d6d4ce');
      rect(0,102,124,22,'#202432');
      const lines=i?['MYRTLE STREET','RECEPTION']:['MYRTLE STREET','APARTMENTS'];
      for(const [j,str] of lines.entries())word(str,62,32+31*j,19,111,dark,serif,'center');
      word('Urban Sleep',119,113,12,88,ivory,undefined,'right');
    });
  }
  const windows=Array.from({length:8},(_,i)=>tile(256*i+2,644,252,368,(w,h)=>{
    const gradient=a.createLinearGradient(0,0,0,h);
    gradient.addColorStop(0,'#576977');gradient.addColorStop(.52,'#748698');
    gradient.addColorStop(1,'#495663');rect(0,0,w,h,gradient);
    const blinds=[0,74,354,192,0,268,0,0][i];
    if(i>3)for(let j=0;j<w;j+=7)if(j<i*8||j>220)rect(j,0,6,h,'#ccc1aa88');
    for(let k=0;k<blinds;k+=9)rect(0,k,w,8,i===5?'#867c70':'#a8a6a0');
    if(i===3||i===6)rect(134,44,82,11,'#f0dfb2');
    rect(0,0,w,17,'#0a0c144a');rect(0,0,9,h,'#0c122044');
  }));
  reflectPanes(sheet.decals,[[0,640,2048,376]],.54,1.05);
  // Distinct shelf, counter, dining and reception views behind the glass.
  const displays=Array.from({length:8},(_,i)=>tile(i%4*512+2,1024+Math.floor(i/4)*512,508,506,(w,h)=>{
    const warm=i<4;
    rect(0,0,w,h,warm?'#282121':'#323336');
    rect(0,97,w,279,warm?'#77523d':'#989584');
    rect(0,376,w,140,warm?'#62483a':'#696764');
    for(let j=0;j<5;j++){
      rect(j*116+8,41,76,8,warm?'#ffe4ae':'#fffae6');
      rect(j*103+3,81,41,4,'#fff8dc');
    }
    if(i===7){
      rect(122,108,240,288,'#222124');
      for(let j=0;j<4;j++)rect(127+59*j,119,54,236,'#65757b');
      rect(17,256,171,150,'#564135');rect(7,250,188,10,'#211f23');
    }else if(warm){
      for(let j=0;j<3;j++){
        const x=12+j*166;
        rect(x,112,150,92,['#b92626','#332221','#935532','#211f20'][i]);
        for(let k=0;k<7;k++)rect(x+13,132+k*8,46+rand()*74,3,'#d1bb89');
        if(i===3)word(['Espresso','Filter coffee','Pastries'][j],x+9,123,16,119,ivory,italic);
        if(i===0){
          rect(x+78,116,61,80,'#9e241c');
          for(const [k,color] of ['#deb577','#b0441c','#acba52','#a74c2c','#deb577'].entries()){
            a.fillStyle=color;a.beginPath();a.ellipse(x+110,145+k*7,24,7,0,0,2*Math.PI);a.fill();
          }
        }
        rect(x+35,0,3,129,'#191922');
        if(i===1){
          a.fillStyle='#dc4a27';a.beginPath();a.ellipse(x+36,132,20,27,0,0,2*Math.PI);a.fill();
          rect(x+24,156,24,5,'#efa344');rect(x+35,161,3,22,'#efa344');
        }else{
          rect(x+17,129,40,23,'#302929');rect(x+20,152,34,6,'#ffda7a');
        }
      }
      rect(0,253,w,89,'#432a22');rect(0,251,w,9,'#c1976c');
      if(i===2){
        for(let y=237;y<347;y+=35){
          rect(0,y,w,5,'#eda856');
          for(let x=0;x<w;x+=29){
            a.fillStyle=rand()>.5?'#deb277':'#d9b191';
            a.beginPath();a.ellipse(x+12,y-6,11,5+rand()*5,0,0,2*Math.PI);a.fill();
          }
        }
      }
      for(let x=29;x<w;x+=159){
        rect(x+5,324,11,132,'#181818');rect(x-41,321,108,8,'#ad7d53');
        rect(x+51,303,45,74,'#332520');rect(x+61,374,6,70,'#1c1919');
        if(i===3){rect(x+19,302,14,18,ivory);rect(x+18,302,16,4,dark)}
      }
    }else{
      const packs=['#d46240','#73814a','#cea64d','#a9422d','#cfcac4','#5f7b94'];
      for(let x=-60;x<w;x+=220){
        rect(x,130,209,281,'#2b2523');rect(x,130,209,12,'#ece5d4');
        for(let y=196;y<=400;y+=50){
          rect(x,y,207,6,'#d1ccc0');
          for(let j=x+5;j<x+195;j+=19){
            const h=20+rand()*23;
            rect(j,y-h,16,h,packs[Math.floor(rand()*packs.length)]);rect(j,y-h+7,13,4,'#fff9dfaa');
          }
        }
      }
    }
    rect(0,0,w,h,'#0d182242');
  }));
  return {...sheet,windows,displays,signs};
}
