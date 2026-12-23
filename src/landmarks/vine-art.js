import {rng} from '../geom.js';
import {atlas,surfaces} from './surfaces.js';
import {reflectPanes} from './glazing.js';

// Both courts share a sheet. Only the glass tiles receive reflections.
// The vinyl, shop signs and window blinds are drawn at startup.
let stock;
export function vineArt(T){
  if(stock)return stock;
  const {a,art,tile,rect,word,decals}=atlas(T,9),random=rng(710);
  const text=(s,x,y,h,w,ink,font='bold @px Arial')=>word(s,x,y,h,w,ink,font,'center');
  const circle=(x,y,r,c)=>{
    a.beginPath();a.arc(x,y,r,0,Math.PI*2);a.fillStyle=c;a.fill();
  };
  const shade=(w,h,...inks)=>{
    const g=a.createLinearGradient(0,0,0,h);
    inks.forEach((ink,i)=>g.addColorStop(i/(inks.length-1),ink));
    rect(0,0,w,h,g);
  };
  const edge=(w,h,t=8)=>{
    a.strokeStyle='#161d24';a.lineWidth=t*2;a.strokeRect(0,0,w,h);
    rect(0,0,w,h*.12,'#01102035');rect(0,0,18,h,'#01102030');
  };
  art.room=Array.from({length:8},(_,i)=>tile(i*256+2,2,252,364,(w,h)=>{
    shade(w,h,'#273545',i===5?'#607994':'#658396','#303f4b');
    const extent=[36,117,204,0,12,194,56,30][i];
    if(i===6)for(let y=0;y<205;y+=14)rect(0,y,w,12,'#c4c2bbaf');
    if(i===7)rect(31,49,123,7,'#fff4c3');
    for(let x=0;x<extent;x+=13){
      const ink=i===5?'#7a5b58ba':'#dfd3be83';
      rect(x,0,13,h,ink);rect(x,0,6,h,'#071c3022');
    }
    if(i%3===2){
      rect(21,h-97,157,16,'#24232670');rect(53,h-151,99,52,'#20292b9c');
      rect(53,h-152,99,10,'#b4c09455');
    }
    edge(w,h);
  }));
  art.long=Array.from({length:4},(_,i)=>tile(512*i+2,372,508,399,(w,h)=>{
    shade(w,h,'#1a2735','#476681','#253442');
    if(i===0){
      for(let j=0;j<4;j++){
        rect(0,j*98,w,22,'#202c3b');rect(174,j*98+20,177,5,'#ece8c558');
      }
    }else if(i===1){
      for(let j=0;j<6;j++){
        rect(22+83*j,34,56,247,'#e1d3c85f');rect(83*j,0,7,h,'#182533');
      }
      rect(0,273,w,8,'#fefde390');
    }else if(i===2){
      // Reception counter and a lit corridor receding behind it.
      shade(w,h,'#1f282d','#847968','#2e343b');
      for(let j=0;j<6;j++)rect(j*93-6,47,65,5,'#fff6dd');
      rect(72,125,344,170,'#5a493d');rect(114,160,129,67,'#183347');
      text('Vine Court',178,191,23,115,'#fff');
      rect(85,257,419,14,'#d9bd91');rect(89,271,417,114,'#3a3737');
      for(let j=0;j<52;j++)rect(93+j*8,274,5,108,'#916942');
      rect(0,0,w,h,'#1c334748');
    }else{
      shade(w,h,'#17232c','#334357','#1d2a38');
      for(let j=0;j<37;j++)rect(14*j,35,3,h,'#92a7af39');
    }
    edge(w,h,4);
  }));
  const berry='#941431';
  art.bellas=tile(3,780,1018,181,(w,h)=>{
    shade(w,h,'#f0ddc4','#fff5dc','#e9cfb6');
    const logo="BERTIE & BELLA’S";
    a.font='900 124px "Arial Black", Arial';
    a.translate(w/2,99);a.scale((w-110)/a.measureText(logo).width,1);
    a.textAlign='center';a.textBaseline='middle';a.fillStyle=berry;
    a.lineJoin='round';a.strokeStyle=berry;a.lineWidth=3;
    a.fillText(logo,0,0);a.strokeText(logo,0,0);
  });
  art.chemist=tile(1028,780,1014,181,(w,h)=>{
    shade(w,h,'#adafb2','#fcfcf8','#d5d7d8');
    for(const x of [46,967]){
      rect(x-47,0,94,h,'#0756a8');rect(x-34,69,68,45,'#0477be');
      text('NHS',x,90,38,64,'#fff','italic 900 @px Arial');
    }
    a.shadowColor='#263138aa';a.shadowOffsetY=6;a.shadowBlur=4;
    text('Chemist',393,94,113,318,'#137b98');
    text('Cares',670,94,113,216,'#ec7434');
  });
  // The last two rows of the shared sign atlas hold the street vinyls.
  art.services=tile(3,1831,139,213,(w,h)=>{
    rect(0,0,w,h,'#13578e');
    text('NHS',69,22,25,87,'white','italic 900 @px Arial');
    text('Pharmacy',69,45,19,127,'white');
    for(const [i,s] of ['Our services','Prescriptions','Pharmacy First','Flu vaccinations','Travel health','Consultations'].entries()){
      rect(12,64+i*24,115,1,'#77b2bf');text(s,69,76+i*24,14,119,i?'#ecf5fa':'#95ffff');
    }
  });
  art.first=tile(146,1831,373,87,(w,h)=>{
    rect(0,0,w,h,'#01898b');rect(0,h-8,w,8,'#0b6976');
    text('PHARMACY FIRST',w/2,43,35,w-21,'white');
  });
  art.emergency=tile(525,1831,209,213,(w,h)=>{
    shade(w,h,'#dac1e6','#f2dfef','#8f67af');
    circle(163,105,72,'#684467');circle(155,89,46,'#e2ac96');
    circle(181,49,35,'#6a3862');circle(176,73,26,'#6a3862');
    a.fillStyle='#e2ac96';a.fill(new Path2D('M112 78 L98 101 L115 101 Z'));
    rect(120,83,9,2,'#523649');
    text('ellaOne',60,32,26,105,'#6f4186');
    rect(0,152,w,61,'#733987');text('Ask our pharmacist',w/2,181,21,189,'#fff');
  });
  art.subway=tile(741,1831,478,116,()=>{
    a.lineJoin='round';a.font='italic 900 99px Arial';a.lineWidth=11;
    a.translate(239,66);a.scale(411/a.measureText('SUBWAY').width,1);
    a.textBaseline='middle';a.textAlign='center';a.strokeStyle='#245639';
    a.strokeText('SUBWAY',0,0);a.fillStyle='#fffde5';a.fillText('SUBWAY',0,0);
    for(const sign of [-1,1]){
      a.save();a.scale(sign,sign);
      a.fill(new Path2D('M195 -33 L220 -33 L220 -43 L247 -26 L220 -9 L220 -19 L195 -19 Z'));
      a.restore();
    }
  });
  art.subwayFilm=tile(1224,1831,200,213,(w,h)=>{
    shade(w,h,'#ebdfdc','#fff','#cbd3d7');
    for(const x of [8,190])circle(x,x===8?0:h,51,x===8?'#c13748':'#8bbc71');
    text('SUBWAY',100,91,41,180,'#235837','italic 900 @px Arial');
    text('eat fresh.',100,126,26,171,'#184531');
  });
  art.mail=tile(1430,1831,364,95,()=>text('WE HAVE MAIL',182,49,45,348,'#f7f7ef'));
  art.envelope=tile(1799,1831,242,213,()=>{
    a.translate(121,107);a.rotate(-.41);a.lineWidth=8;a.strokeStyle='#f9faf7';
    a.strokeRect(-88,-62,176,124);
    a.stroke(new Path2D('M-88 -62 L0 3 L88 -62 M-88 62 L-26 -16 M88 62 L26 -16'));
  });
  art.vine=tile(144,1925,375,116,()=>text('Vine Court',188,61,64,335,'#fff'));
  art.open=tile(742,1952,208,90,()=>text('Open',104,49,59,182,'#fff'));
  art.breakfast=tile(959,1952,255,90,()=>text('BREAKFAST',128,46,42,245,'#25783e'));
  art.louvre=tile(1430,1932,364,112,(w,h)=>{
    rect(0,0,w,h,'#202831');
    for(let y=0;y<h;y+=8){
      rect(0,y,w,4,'#444a51');rect(0,y,w,1,'#787f83');
    }
  });
  // Two-colour Liver bird film. The feathers are outlined individually
  // so the raised wing reads against the dark glazing from the street.
  art.bird=tile(3,970,517,523,()=>{
    const black='#191a22',white='#eeeae0';
    a.lineJoin='round';a.lineCap='round';
    function path(d,fill,stroke,width){
      const p=new Path2D(d);
      if(fill){a.fillStyle=fill;a.fill(p)}
      if(stroke){a.lineWidth=width;a.strokeStyle=stroke;a.stroke(p)}
    }
    path('M159 490 L158 435 L195 431 L180 369 L104 319 L172 165 Q184 106 241 148 L262 134 Q284 115 264 73 Q253 55 218 58 L156 45 Q150 30 173 30 L208 35 C298 0 331 64 300 172 L328 128 C357 144 349 240 475 362 L395 343 Q365 391 281 382 L268 434 L306 440 L306 490 Z',black,white,17);
    path('M238 61 L194 79 L211 82 L247 75 L273 81 L252 61 Z',black,white,3);
    circle(253,42,5,white);circle(252,42,2,black);
    path('M226 69 Q201 95 165 89 M201 84 L192 119 M183 91 L165 111 M215 79 L226 110',null,white,9);
    path('M226 69 Q201 95 165 89 M201 84 L192 119 M183 91 L165 111 M215 79 L226 110',null,black,3);
    for(const [x,y] of [[169,88],[192,115],[166,111],[226,108]]){
      a.beginPath();a.ellipse(x,y,5,10,.47,0,7);
      a.lineWidth=3;a.strokeStyle=white;a.stroke();a.fillStyle=black;a.fill();
    }
    path('M304 144 Q331 261 444 342 M320 233 L401 337 M336 276 L391 335 M321 321 L373 353 M217 376 L230 426 M274 366 L253 426 M168 450 L279 447',null,white,4);
    path('M200 365 L283 366 L264 430 L220 429 Z',null,white,5);
    path('M299 233 Q275 180 252 151 Q214 92 182 151 Q102 276 32 321 Q97 349 221 286 L282 350 Z',white,white,13);
    for(let i=0;i<19;i++){
      const x=31+i*14,y=327+21*Math.sin(i*.46)-i*1.5+Math.max(0,i-12)*10;
      const u=184+6.3*i,v=152+Math.abs(i-5)*7;
      a.beginPath();a.moveTo(u,v);a.quadraticCurveTo(x*.65+u*.35,y-45,x,y);
      a.quadraticCurveTo(x+21,y+10,u+10,v+1);a.closePath();
      a.lineWidth=3;a.strokeStyle=black;a.fillStyle=white;a.fill();a.stroke();
    }
    for(let j=0;j<3;j++)for(let i=0;i<10;i++){
      const x=161+i*12+j*9,y=128+Math.abs(i-4)*8+j*12;
      a.beginPath();a.ellipse(x,y,7,17,.58,0,7);
      a.fillStyle=white;a.fill();a.strokeStyle=black;a.lineWidth=3;a.stroke();
    }
    for(let i=0;i<12;i++)path('M'+(173+i*10)+' 479 l24 -22',null,white,2);
  });
  art.door=tile(528,970,385,414,(w,h)=>{
    shade(w,h,'#191f26','#484b46','#243538','#655f53','#2a3034');
    for(const x of [23,94,280,344]){
      rect(x,0,9,h,'#10191e94');rect(x+9,0,3,h,'#bec5c75a');
    }
    for(let i=0;i<6;i++)rect(i*77+4,89,53,116,'#d1dce119');
    for(const x of [93,140,239,289])rect(x,12,3,60,'#f6efe385');
    rect(0,356,w,58,'#171c2075');
  });
  art.automatic=tile(529,1395,129,99,(w,h)=>{
    rect(0,0,w,h,'#e8e8e3');
    text('Automatic',w/2,26,22,114,'#253444');text('door',w/2,50,21,103,'#253444');
    text('←   →',w/2,75,31,108,'#253444');
  });
  art.parking=tile(670,1395,114,99,(w,h)=>{
    rect(0,0,w,h,'#f2f1e8');rect(3,3,39,36,'#185b9c');
    text('P',22,22,32,34,'#fff');text('Parking',78,21,14,62,'#21212a');
    for(const [i,len] of [84,90,68,88].entries())rect(12,46+i*12,len,4,'#354052');
  });
  art.wrap=tile(921,970,568,523,(w,h)=>{
    shade(w,h,'#131b36','#6a284f','#150e2b');
    for(let i=0;i<1300;i++)circle(w*random(),h*random(),.6+random()*1.7,'#ffddf8aa');
    text('WELCOMING ALL',w/2,241,71,w-36,'#fff');
    a.strokeStyle='#fff';a.lineWidth=5;a.strokeRect(328,373,216,118);
    for(const [i,s] of ['THE ORIGINAL','RED BRICK'].entries())text(s,436,411+i*48,35,185,'#fff');
  });
  // Dark glass with a soft reflection of the opposite vertical bays and
  // a changing sky reflection supplied by the same shader as the halls.
  art.storefront=tile(1497,970,545,523,(w,h)=>{
    shade(w,h,'#1b2128','#495357','#343f44','#263036','#52504a','#2b3335');
    for(let j=0;j<6;j++){
      const x=j*98-30;
      rect(x,0,69,358,'#c1987a20');
      rect(x+68,0,6,356,'#14131d32');
      for(let k=0;k<4;k++){
        rect(x+14,9+83*k,46,59,'#17263367');
        rect(x+14,13+83*k,46,5,'#0b111d53');
        rect(x+18,21+83*k,39,48,'#b7cad01c');
      }
    }
    rect(0,364,w,3,'#b396733e');rect(0,460,w,17,'#131b2059');
    for(let i=0;i<3;i++){
      const x=[31,359,483][i],y=299+random()*33;
      rect(x-4,y,7,147,'#101a1c50');
      for(let j=0;j<85;j++)circle(x+random()*78-39,y+random()*84-42,8+random()*12,'#23372a19');
    }
    for(let i=0;i<10;i++)rect(i*57,0,4,h,'#161f2628');
    for(let i=0;i<5;i++)rect(43+115*i,98+i*2,63,3,'#f3e7c669');
    rect(0,0,w,h,'#14243328');
  });
  reflectPanes(decals,[[0,0,2048,776],[1496,969,547,525],[527,969,387,416]],.245,2.5);
  const common=surfaces(T);
  // Open headers above the restaurant. The glazed backing remains visible
  // through this stretcher bond even when looking up from the courtyard.
  const lattice=common.canvas(256,256);
  lattice.fillStyle='#cca191';lattice.fillRect(0,0,256,256);
  for(let row=0;row<16;row++)for(let col=-1;col<8;col++){
    const x=32*col+16*(row%2),y=16*row;
    lattice.fillStyle=random()>.55?'#be7563':'#a96359';
    lattice.fillRect(x,y,31,15);lattice.clearRect(x+4,y+2,13,12);
  }
  const screen=new T.MeshLambertMaterial({map:common.texture(lattice),vertexColors:true,alphaTest:.38});
  screen.userData.tileSize=[1.673,1.78];
  return stock={...common,art,decals,screen};
}
