import {rng} from '../geom.js';

// Share the Chatham atlas. Only the glass receives the reflection layer.
// The pebbled spandrels stay matte as the camera turns.
export const towerGlass=[1023,544,1024,393,.73];
export function towerArt({a,tile,word,rect,art},campus){
  const r=rng(1959);
  function gradient(w,h,colors){
    const g=a.createLinearGradient(0,0,0,h);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
    rect(0,0,w,h,g);
  }
  art.ribbon=Array.from({length:6},(_,i)=>tile(1025+i*170,546,167,194,(w,h)=>{
    gradient(w,h,i===5?['#b2c7d0','#d9dcd9','#889599']:['#414a50','#747d82','#777b7b','#45484b']);
    if(i<3){
      rect(7+i*43,0,8,h,'#39373a5e');
      rect(16,21,123,3,'#f8eccd88');
      rect(8,161,80+i*26,36,'#464546a0');
      if(i===0)rect(55,121,63,46,'#29303385');
    }else if(i!==5){
      const left=i===3?6:57;
      rect(left,4,w-left,h-10,'#d3d1bf7f');
      for(let x=left;x<w;x+=11){
        rect(x,4,2,h-9,'#403c3b50');rect(x+4,4,5,h-11,'#eee9da84');
      }
    }
    rect(0,0,w,6,'#252936b8');rect(0,0,3,h,'#252a319c');
    rect(0,h-7,w,7,'#383c3c');rect(0,h-9,w,2,'#a6aaad');
  }));
  // The dogleg flights show through the full-height return at the north end.
  art.stair=[0,1,2].map(i=>tile(1026+i*152,744,149,190,(w,h)=>{
    gradient(w,h,i===2?['#617077','#90a6ac','#65757b']:['#7e9299','#495258','#556065']);
    if(i===2)return;
    if(i)a.transform(-1,0,0,1,w,0);
    for(let j=0;j<10;j++){
      rect(j*15,167-j*14,18,20,'#b9b8b4a0');
      rect(j*15,161-j*14,3,18,'#cdd5d8a6');
    }
    a.strokeStyle='#c0caca99';a.lineWidth=4;a.beginPath();a.moveTo(0,131);a.lineTo(w,-9);a.stroke();
    rect(0,179,w,11,'#2a3038');rect(0,0,w,6,'#303338');
  }));
  art.towerLobby=tile(1488,744,555,190,(w,h)=>{
    gradient(w,h,['#bfbba9','#efdfba','#b5b0a5','#868781']);
    for(const x of [14,206,296,426])rect(x,18,10,153,'#736959');
    rect(212,29,87,128,'#64574d');rect(216,35,76,120,'#4e493e');
    rect(227,49,27,48,'#867f71');rect(265,49,21,48,'#9c9584');
    rect(42,55,111,63,'#867b67');rect(45,58,104,57,'#6c837b');
    for(let i=0;i<8;i++)rect(50+i%4*23,62+Math.floor(i/4)*26,15,20,i%3?'#cacac1':'#b1a35b');
    for(let i=0;i<3;i++)rect(66+i*173,12,112,5,'#fff8df');
    rect(355,0,65,156,'#e1ddcf');rect(363,59,47,15,'#195565');
    rect(472,96,44,69,'#535853');rect(469,94,50,6,'#313436');
    rect(0,0,w,h,'#262c383a');
  });
  art.aggregate=tile(1026,941,152,144,(w,h)=>{
    gradient(w,h,['#b2b5b6','#c5c6c7','#c7c8c9','#bfc1c4']);
    for(let j=0;j<5100;j++)rect(r()*w,r()*h,1.15,1.12,j%2?'#332e382e':'#ffffff55');
    rect(0,0,1.8,h,'#666868');rect(2,0,1,h,'#dedfe0');
    for(const y of [6,h-6])for(const x of [6,w-6])rect(x,y,1.6,1.6,'#747a7b');
    rect(0,h-2,w,2,'#606364');
  });
  art.grille=tile(1183,941,155,143,(w,h)=>{
    rect(0,0,w,h,'#252b35');
    for(let y=4;y<h;y+=7){
      rect(0,y,w,3,'#687583');rect(0,y,w,1,'#94a0ac');
    }
  });
  art.badge=tile(1346,941,142,142,()=>{
    a.strokeStyle=a.fillStyle='#f5f2e6';a.lineWidth=10;
    a.beginPath();a.arc(56,90,37,-.1,4.37);a.stroke();
    a.beginPath();a.arc(48,15,11,0,7);a.fill();
    a.beginPath();a.moveTo(49,30);a.lineTo(57,75);a.lineTo(95,75);a.lineTo(112,113);
    a.lineTo(129,106);a.moveTo(55,52);a.lineTo(85,52);a.stroke();
  });
  art.blueBay=tile(1494,941,112,143,(w,h)=>{
    rect(0,0,w,h,'#eaece8');rect(3,3,w-6,h-6,'#315d9a');
    word('P',14,38,58,61);word('Blue Badge',7,94,17,98);word('holders only',7,115,17,98);
  });
  art.carPark=tile(1613,941,429,143,(w,h)=>{
    rect(0,0,w,h,'#152d5f');rect(12,12,107,118,'#28589c');
    word('P',34,75,98,91);word('Car Park 13.5',144,48,43,270);
    word('Permit holders',145,102,31,254);
  });
  art.entrySign=tile(6,1619,163,202,(W,H)=>{
    const [x,y,w,h]=campus.art.brand;
    a.drawImage(campus.decals.map.image,x*2048,(1-y-h)*2048,w*2048,h*2048,10,10,143,37);
    a.globalCompositeOperation='source-in';rect(0,0,W,H,'#f7f3e5');
    a.globalCompositeOperation='destination-over';rect(0,0,W,H,'#1e4378');
    a.globalCompositeOperation='source-over';
    for(const [i,name] of ['Chadwick Tower','Institute for Risk','and Uncertainty','Muspratt Lecture Theatre'].entries()){
      if(i!==2)rect(0,53+i*35,W,1,'#e8e3c6');
      word(name,9,72+i*35,14,145);
    }
  });
  art.automatic=tile(178,1619,300,86,(w,h)=>{
    rect(0,0,w,h,'#e5e6e0');rect(5,6,w-10,46,'#11686f');
    word('Automatic door',14,30,29,273);word('Stand clear',16,69,23,245,'#26303a');
  });
}
