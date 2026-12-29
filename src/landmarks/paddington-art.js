import {surfaces,atlas} from './surfaces.js';
import {reflectPanes} from './glazing.js';
import {rng} from '../geom.js';

// The only images used here are painted at startup. The glass regions of
// the atlas share the campus reflection probe, the lettering stays matte.
export function villageArt(T){
  const common=surfaces(T),{art,a,tile,rect,word,decals}=atlas(T,20),r=rng(8172);
  const ivory='#fcfcf9',blue='#162d72',navy='#182658';
  function gradient(y,h,...stops){
    const g=a.createLinearGradient(0,y,0,y+h);
    stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col));return g;
  }
  art.window=Array.from({length:8},(_,i)=>tile(i*96,0,96,1024,()=>{
    rect(0,0,96,1024,'#2b2927');
    for(let j=0;j<3;j++){
      const y=341*j;
      rect(5,y+3,87,332,'#473d36');
      rect(7,y+6,82,264,gradient(y,266,'#36414b','#6a8396','#7b8b94','#476173'));
      if(i!==0&&r()>.37){
        const end=13+Math.floor(56*r());
        for(let x=7;x<end;x+=3)rect(x,y+6,3,263,x%2?'#ebdfcb8c':'#dddac373');
      }
      if(i===4||i===6)rect(7,y+7,81,160*r(),'#c8baa68f');
      rect(6,y+6,82,28,'#0e142d39');rect(7,y+6,7,264,'#0d111738');
      rect(13,y+39,57,2,r()>.5?'#e9dec694':'#5c6468');
      rect(4,y+270,88,7,'#1c1a1b');rect(5,y+279,86,2,'#93806a');
      rect(i%2?4:80,y+5,12,332,'#282621');
      rect(i%2?13:80,y+5,1,332,'#817b6c');
    }
  }));
  // Warm mezzanine and ground floor behind the college curtain wall.
  art.lobby=tile(768,0,1280,512,()=>{
    rect(0,0,1280,512,gradient(0,512,'#423a37','#8d8880','#819495','#22262c','#605955','#9f9381'));
    for(let j=0;j<2;j++){
      const y=j*249;
      for(let i=0;i<20;i++){
        const x=8+i*66;
        rect(x,y+28,52,5,'#f4ead4');rect(x,y+32,53,6,'#eac3853d');
        rect(x,y+82,61,144,gradient(y+82,138,'#627781','#b2c6c4','#4b5555'));
        rect(x,y+148,61,5,'#213134');
        if(r()>.36)rect(x+4,y+176,42,43,'#24313b');
        rect(x,y+222,66,7,'#312627');
      }
      for(let i=0;i<7;i++)rect(i*200+44,y+45,12,178,'#c3b79e');
      for(let i=0;i<9;i++){
        const x=240+i*57;
        rect(x,y,2,41+i%3*10,'#3b3231');rect(x-3,y+40+i%3*10,8,31,'#fff5d1');
      }
    }
    for(let i=0;i<21;i++)rect(135+i*14,231+i*11,102,15,'#bd8a56');
    a.strokeStyle='#302f2b';a.lineWidth=9;a.beginPath();a.moveTo(225,219);a.lineTo(530,461);a.stroke();
    rect(657,394,271,70,'#5e4736');rect(654,390,280,9,'#d5b282');
    for(let i=0;i<22;i++)rect(669+i*12,401,3,60,'#af895b');
    rect(0,222,1280,18,'#353333');rect(0,218,1280,4,'#dbd4c5');
    for(let i=0;i<20;i++)rect(i*69,0,32,512,'#455c701f');
  });
  art.kaplan=tile(768,520,586,295,()=>{
    word('K A P L A N',26,87,96,505,blue);
    a.lineWidth=15;a.strokeStyle=blue;a.beginPath();a.moveTo(23,138);
    a.bezierCurveTo(350,217,710,110,504,15);a.stroke();
    word('L I V I N G',295,247,65,310,blue,undefined,'center');
  });
  // The four college signs share three small prints in the existing atlas.
  // Reuse one detailed Liver bird at each of the three points of the shield.
  art.liverBird=tile(1362,520,156,158,()=>{
    a.fillStyle=ivory;
    a.beginPath();a.moveTo(5,35);a.lineTo(32,24);
    a.bezierCurveTo(47,7,63,26,58,44);
    a.quadraticCurveTo(55,61,68,66);
    a.bezierCurveTo(63,31,108,40,141,5);
    for(const p of [[129,29],[151,20],[127,46],[150,39],[118,63],[139,61],[105,79],
      [117,83],[100,89],[131,123],[101,115],[86,106],[82,130],[95,145],[65,143],
      [75,133],[71,110],[60,108],[53,137],[66,149],[28,149],[45,136],[46,100]]){
      a.lineTo(...p);
    }
    a.bezierCurveTo(15,74,54,41,36,35);a.fill();
    a.strokeStyle=blue;a.lineWidth=3;a.beginPath();
    for(let i=0;i<3;i++){
      a.moveTo(69+i*8,76+i*3);a.quadraticCurveTo(74+i*14,51+i*7,115+i*6,33+i*12);
    }
    a.stroke();a.fillStyle=blue;a.beginPath();a.arc(43,28,3.5,0,Math.PI*2);a.fill();
    a.strokeStyle=ivory;a.lineWidth=4;a.beginPath();a.moveTo(14,26);a.lineTo(23,62);
    a.moveTo(20,50);a.lineTo(6,44);a.moveTo(18,41);a.lineTo(27,36);a.stroke();
  });
  art.openBook=tile(1530,520,312,158,()=>{
    for(const side of [-1,1]){
      a.save();a.translate(156,0);a.scale(side,1);
      a.fillStyle=ivory;a.beginPath();a.moveTo(4,26);a.quadraticCurveTo(58,-2,140,17);
      a.lineTo(140,123);a.quadraticCurveTo(57,105,4,135);a.fill();
      a.strokeStyle=ivory;a.lineWidth=6;a.beginPath();a.moveTo(3,145);
      a.quadraticCurveTo(70,119,149,136);a.lineTo(149,27);a.stroke();a.restore();
    }
    word('FIAT',85,74,45,112,navy,'bold @px Georgia','center');
    word('LUX',227,74,45,106,navy,'bold @px Georgia','center');
  });
  art.collegeBand=['INTERNATIONAL','COLLEGE'].map((text,i)=>
    tile(1362,682+i*67,680,64,(w,h)=>{
      a.font='bold 54px Arial';a.fillStyle=ivory;
      a.textBaseline='alphabetic';a.translate(5,51);
      const widths=[...text].map(c=>a.measureText(c).width);
      const advance=widths.reduce((v,n)=>v+n)+10*(text.length-1);
      a.scale((w-10)/advance,1);
      for(const [j,c] of [...text].entries()){
        a.fillText(c,0,0);a.translate(widths[j]+10,0);
      }
    }));
  art.welcome=tile(770,820,137,668,()=>{
    rect(0,0,137,668,blue);
    for(const [s,y,h] of [['LIVERPOOL',175,21],['INTERNATIONAL COLLEGE',194,10],['Welcome',262,24],
      ['Student entrance',311,14],['This way',369,23],['→',413,52],['K A P L A N',539,18],['LIVING',559,14]]){
      word(s,68,y,h,118,ivory,undefined,'center');
    }
  });
  art.park=tile(918,820,708,191,()=>{
    word('P A D D I N G T O N   V I L L A G E',703,39,46,687,ivory,undefined,'right');
    word('CAR PARK',706,125,119,688,ivory,undefined,'right');
  });
  art.parking=tile(1630,820,184,185,()=>{
    rect(0,0,184,185,ivory);rect(5,5,174,175,'#153c93');word('P',94,105,166,150,ivory,undefined,'center');
  });
  art.zone=tile(1824,820,148,195,()=>{
    rect(0,0,148,195,'#171817');rect(3,3,142,189,ivory);
    a.lineWidth=6;a.strokeStyle='#686b68';a.beginPath();a.arc(73,63,46,0,7);a.stroke();
    for(let i=0;i<4;i++){a.beginPath();a.moveTo(26+i*8,98);a.lineTo(100+i*8,21);a.stroke()}
    word('Zone',74,134,23,130,'#16181a',undefined,'center');word('ENDS',74,167,32,120,'#16181a',undefined,'center');
  });
  art.go=tile(0,1032,220,440,()=>{
    a.fillStyle=ivory;a.beginPath();a.moveTo(110,11);a.lineTo(206,167);a.lineTo(135,115);a.lineTo(135,425);
    a.lineTo(84,425);a.lineTo(84,115);a.lineTo(14,167);a.fill();
  });
  art.turn=tile(225,1032,252,440,()=>{
    // A shared shaft for the ahead and left-turn movements.
    a.fillStyle=ivory;a.beginPath();a.moveTo(178,8);a.lineTo(249,155);
    a.lineTo(195,113);a.lineTo(195,433);a.lineTo(162,433);a.lineTo(162,330);
    a.quadraticCurveTo(162,242,80,242);a.lineTo(112,297);a.lineTo(4,222);
    a.lineTo(112,147);a.lineTo(79,205);a.quadraticCurveTo(133,205,162,243);
    a.lineTo(162,113);a.lineTo(108,155);a.fill();
  });
  // The actual west-end sign has three left-aligned lines, as does
  // the smaller white hotel directory beside the glass entrance.
  function novotel(x,y,size,col){
    ['NO','VO','TEL'].forEach((row,i)=>{
      for(let j=0;j<row.length;j++)word(row[j],x+j*size*.81,y+i*size*.91,size,size*.76,col,'@px Arial');
    });
  }
  art.stacked=tile(490,1032,260,291,()=>novotel(5,51,105,ivory));
  art.directory=tile(490,1326,143,160,()=>{
    a.scale(1,.5);
    rect(0,0,143,320,ivory);
    novotel(6,19,31,navy);
    word('Liverpool',8,118,12,121,navy);
    word('Paddington Village',8,132,12,122,navy);
    word('Welcome',8,149,10,119,navy,'@px Arial');
  });
  art.hoard=tile(915,1024,1130,288,()=>{
    rect(0,0,1130,288,'#17242a');
    for(let x=7;x<1130;x+=96)rect(x,0,2,288,'#4b5153');
    for(let i=0;i<4;i++){
      a.beginPath();a.fillStyle='#d2dad6';a.arc(80+135*i,136,48,0,7);a.fill();
      word(['P','V','+','KQ'][i],80+135*i,140,41,74,navy,undefined,'center');
    }
    word('PADDINGTON',600,110,62,494,'#dfe9e5');
    word('V I L L A G E',603,179,48,470,'#e6bd7f');
  });
  art.fins=tile(920,1322,1095,161,()=>{
    rect(0,0,1095,161,'#171e24');
    for(let i=0;i<15;i++){rect(0,11*i,1095,4,'#414a50');rect(0,11*i,1095,1.25,'#7f8a8b')}
  });
  reflectPanes(decals,[[0,0,768,1024],[768,0,1280,512]],.37,2.71);
  // Pale, flashed buff brick with fine flush pointing.
  const g=common.canvas(768,384);
  g.fillStyle='#c1b29d';g.fillRect(0,0,768,384);
  for(let j=0;j<32;j++)for(let i=-1;i<20;i++){
    const x=38.4*(i+j%2*.5),y=j*12,v=179+r()*60;
    g.fillStyle='rgb('+[v,v-10,v-23]+')';g.fillRect(x,y,37.67,11.23);
    for(let k=0;k<7;k++){
      g.fillStyle=r()>.5?'#fffef94f':'#715d4631';g.fillRect(x+r()*27,y+r()*9,3+r()*10,1.8);
    }
  }
  const brick=new T.MeshLambertMaterial({map:common.texture(g),vertexColors:true});
  return {...common,brick,art,decals,spine:spineSkin(T)};
}

// Perforated anodised panels. Cut out the wide diagonals first, vary
// the bore diameter between staggered rows and draw the joints last.
export function parkingScreen(T){
  const {canvas,texture}=surfaces(T),g=canvas(1536,1024),rand=rng(1088);
  const strokes=[[5,151,1536,813,64],[272,-55,638,1110,74],[644,-50,758,1026,46],
    [1246,-10,793,1050,81],[-60,817,1620,300,52],[0,214,1536,417,36],[1390,-10,1466,1024,48]];
  g.fillStyle='#c5ae86';g.fillRect(0,0,1536,1024);
  for(let j=0;j<171;j++)for(let i=0;i<222;i++){
    const x=(i+j%2*.5)*7,y=j*6;
    if(strokes.some(([u,v,U,V,w])=>Math.abs((U-u)*(v-y)-(u-x)*(V-v))<Math.hypot(U-u,V-v)*w*.5))continue;
    const radius=1.37+.43*Math.sin(.056*x+.12*y)+rand()*1.77;
    g.beginPath();g.arc(x,y,radius,0,7);g.fillStyle=j%16<2?'#686354':'#252625';g.fill();
  }
  for(let i=0;i<24;i++)for(let j=0;j<10;j++){
    g.fillStyle=rand()>.5?'#fff7df10':'#0a0c0f0d';g.fillRect(i*64,j*102.4,64,102.4);
    g.strokeStyle='#655644a8';g.lineWidth=.84;g.strokeRect(i*64,j*102.4,64,102.4);
  }
  const mat=new T.MeshLambertMaterial({map:texture(g),vertexColors:true});
  mat.userData.uv=true;return mat;
}

export function spineSkin(T){
  // Unroll the four elevations starting at the west jamb of the stair.
  // The pattern continues around the corners. One panel is 32 by 72 px.
  const {canvas,texture}=surfaces(T),g=canvas(2752,1344),r=rng(5025);
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const gradient=g.createLinearGradient(0,0,0,864);
  gradient.addColorStop(0,'#62849f');gradient.addColorStop(.63,'#375a70');gradient.addColorStop(1,'#294356');
  rect(0,0,2752,864,gradient);
  for(let i=0;i<86;i++){
    const x=i*32;
    for(let j=0;j<12;j++){
      const y=j*72;
      rect(x,y,32,72,r()>.5?'#c5edff12':'#05142027');
      rect(x,y,32,11,'#0e1c2788');
      rect(x,y+11,32,1.6,'#acbcc460');
      if(r()>.71)rect(x+1,y+13,30,10+r()*39,'#c5d0d646');
      if(r()>.5)rect(x+6,y+19,19,1.5,'#ffe1adc2');
      if(r()>.72)rect(x+2,y+55,15,15,'#0813218d');
      if(i%5===3)rect(x+21,y+12,9,60,'#b6b8ad47');
      rect(x,y+67,32,5,'#111e2990');
      if(j===0||j===7||j===11)rect(x,y+1,32,37,'#8cd8c84c');
    }
  }
  // The planted double-height rooms are inside the curtain wall.
  for(const [x,y] of [[970,0],[1666,0],[1276,648]]){
    rect(x,y,155,144,'#19303dbd');
    for(let j=0;j<7;j++){
      const u=x+12+j*22,h=37+r()*48;
      rect(u,y+141-h,2,h,'#8f745b');
      for(let k=0;k<59;k++){
        g.fillStyle=['#24463a','#49633a','#5f7c45','#385751'][k%4];
        g.beginPath();g.ellipse(u+28*r()-14,y+144-h+r()*32-17,2,5,4*r(),0,7);g.fill();
      }
    }
    rect(x,y+133,155,11,'#8c7a65');
  }
  // Clip a jittered Voronoi diagram into a single path, rounding only
  // the junctions. The frit changes density with the solar exposure.
  const points=[],pitch=74;
  for(let j=-1;j<=13;j++)for(let i=-1;i<=38;i++)points.push([(i+r()*.88+.06)*pitch,(j+r()*.88+.06)*pitch]);
  g.beginPath();g.lineJoin='round';
  for(const [x,y] of points){
    let p=[[-130,-130],[2882,-130],[2882,994],[-130,994]];
    for(const [a,b] of points){
      const u=a-x,v=b-y;if((!u&&!v)||u*u+v*v>280*280)continue;
      const side=([s,t])=>(s-(x+a)/2)*u+(t-(y+b)/2)*v;
      const q=[];
      for(let j=0;j<p.length;j++){
        const A=p[j],B=p[(j+1)%p.length],d=side(A),e=side(B);
        if(d<=0)q.push(A);
        if((d<0)!==(e<0))q.push([A[0]+(B[0]-A[0])*d/(d-e),A[1]+(B[1]-A[1])*d/(d-e)]);
      }
      p=q;
    }
    for(let j=0;j<p.length;j++){
      const [a,b]=p[(j+p.length-1)%p.length],[s,t]=p[j],[c,d]=p[(j+1)%p.length];
      if(!j)g.moveTo(.84*s+.16*a,.84*t+.16*b);
      else g.lineTo(.84*s+.16*a,.84*t+.16*b);
      g.quadraticCurveTo(s,t,.84*s+.16*c,.84*t+.16*d);
    }
    g.closePath();
  }
  // A dappled edge with a more nearly solid centre, as seen from the
  // square. Use a reusable stipple instead of drawing millions of dots.
  const dots=canvas(64,64);
  for(let j=0;j<24;j++)for(let i=0;i<24;i++){
    dots.fillStyle='#eff6ff';
    dots.beginPath();
    dots.arc((i+.28+r()*.43)*64/24,(j+.26+r()*.48)*64/24,.54+r()*.76,0,7);
    dots.fill();
  }
  const stipple=g.createPattern(dots.canvas,'repeat');
  // AHR's target glass coverage as reported in RIBA Journal, July 2022.
  const widths=coverage=>pitch*(1-Math.sqrt(1-coverage));
  const print=(scale,ink)=>{
    const weight=g.createLinearGradient(0,0,2752,0);
    for(const [start,end,f] of [[0,11,.25],[11,29,.32],[29,57,.39],[57,75,.32],[75,86,.25]]){
      const value='rgba(238,246,252,'+ink*widths(f)/widths(.39)+')';
      weight.addColorStop(start/86,value);weight.addColorStop(end/86,value);
    }
    g.lineWidth=scale*widths(.39);g.strokeStyle=weight;g.stroke();
  };
  print(1.09,.1);print(.69,.28);
  g.lineWidth=widths(.39)*.94;g.strokeStyle=stipple;g.globalAlpha=.71;g.stroke();g.globalAlpha=1;
  print(.39,.61);
  // Interior panels behind the public glass and along the side returns.
  rect(0,864,2752,256,'#262e30');
  for(let j=0;j<2;j++)for(let i=0;i<56;i++){
    const x=i*46,y=864+j*125;
    rect(x,y+11,45,112,r()>.55?'#574b3e':'#455455');
    rect(x,y+34,44,77,r()>.55?'#818e89':'#697878');
    rect(x,y+86,44,2,'#24363c');rect(x+7,y+19,32,3,'#ffe2b6');
    rect(x,y+104,46,7,'#9c7352');
    if(r()>.4)rect(x+7,y+88,24,16,'#1e2b2e');
  }
  // Planting and a timber gallery behind reception.
  rect(879,864,431,127,'#71472d');
  for(let j=0;j<85;j++)rect(881+5*j,864,2,127,'#bd925f');
  rect(879,991,431,129,'#1e3924');
  for(let j=0;j<2600;j++){
    g.fillStyle=['#304c24','#42622a','#4a7737','#16382c','#6b9231','#23472d'][j%6];
    g.beginPath();g.ellipse(880+429*r(),995+118*r(),1.3+3*r(),2+5*r(),3*r(),0,7);g.fill();
  }
  // Sign faces are outside the reflected part of the texture. Hand-draw
  // the faceted mark on the right of the word and the white RCP shield.
  const white='#fffefa';
  rect(0,1120,2752,224,'#282e34');
  g.fillStyle=white;g.font='bold 166px Arial';g.fillText('Spine',10,1281,462);
  g.font='bold 52px Arial';g.fillText('The',118,1183,86);
  g.strokeStyle=white;g.lineWidth=5;
  const mark=[[478,1172],[511,1151],[542,1168],[546,1208],[516,1225],[483,1204],[513,1186]];
  for(const [i,j] of [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,6],[1,6],[3,6],[4,6],[2,6]]){
    g.beginPath();g.moveTo(...mark[i]);g.lineTo(...mark[j]);g.stroke();
  }
  for(const p of mark){g.beginPath();g.arc(...p,5,0,7);g.fill()}
  g.lineWidth=9;g.beginPath();g.moveTo(608,1143);g.lineTo(766,1143);
  g.lineTo(766,1230);g.quadraticCurveTo(762,1286,687,1324);
  g.quadraticCurveTo(612,1286,608,1230);g.closePath();g.stroke();
  rect(610,1201,153,16,white);rect(679,1142,16,65,white);
  for(const x of [642,731]){
    g.beginPath();g.arc(x,1172,13,0,7);g.stroke();
  }
  for(const x of [661,713]){rect(x-14,1233,28,10,white);rect(x-4,1235,8,44,white)}
  g.font='bold 91px Arial';
  g.fillText('Royal College',803,1213,563);
  g.fillText('of Physicians',803,1305,563);
  rect(1400,1120,560,224,'#19262a');
  for(let i=0;i<30;i++){
    rect(1400,1123+i*7.35,560,3,'#485157');
    rect(1400,1123+i*7.35,560,1,'#727a7e');
  }
  g.font='bold 107px Arial';g.fillText('The Base',2000,1265,575);
  const mat=new T.MeshLambertMaterial({map:texture(g),vertexColors:true});
  mat.userData.uv=true;
  // Leave some offices lit on each side after the evening wind-down.
  mat.userData.overnight=.22;
  mat.defines={...mat.defines,FRITTED_GLASS:1};
  return reflectPanes(mat,[[0,0,2752,865],[0,866,2752,252,.35]],.28,2.25);
}
