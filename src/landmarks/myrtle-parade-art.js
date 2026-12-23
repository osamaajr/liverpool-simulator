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
  sign('sida',ivory,()=>{
    text('思达','#28345a',57,serif,65,93,63);text('超市','#bf282d',57,serif,65,93,156);
    text('SIDA','#28345a',67,serif,67,119,275);text('EXPRESS','#b22c2c',51,serif,71,151,414);
  });
  sign('market',ivory,()=>text('Chinese Supermarket','#bc3028',61,italic));
  sign('noodle',dark,()=>{text('中国蘭州牛肉拉面',gold,46,serif,35);text('NOODLESTA',ivory,58,undefined,87)});
  sign('sweet',ivory,()=>text('Sweet Time','#b57e32',90,'italic bold @px cursive'));
  sign('tea',ivory,()=>text('Cake  Bread  Tea','#b57e32',57,serif));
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
    text('KFC','#fff',117,italic,71,277,326);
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
  sign('cash','#87b828',()=>text('cash','#fff',101));
  const windows=Array.from({length:8},(_,i)=>tile(256*i+2,644,252,368,(w,h)=>{
    const gradient=a.createLinearGradient(0,0,0,h);
    gradient.addColorStop(0,'#2c3540');gradient.addColorStop(1,'#48515b');rect(0,0,w,h,gradient);
    const blinds=[0,74,354,192,0,268,0,0][i];
    if(i>3)for(let j=0;j<w;j+=7)if(j<i*8||j>220)rect(j,0,6,h,'#ccc1aa88');
    for(let k=0;k<blinds;k+=9)rect(0,k,w,8,i===5?'#867c70':'#a8a6a0');
    if(i===3||i===6)rect(134,44,82,11,'#f0dfb2');
    rect(0,0,w,17,'#0a0c144a');rect(0,0,9,h,'#0c122044');
  }));
  reflectPanes(sheet.decals,[[0,640,2048,376]],.39,2.2);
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
