import {rng} from '../geom.js';
import {reflectPanes,clearGlass} from './glazing.js';
import {campusArt} from './campus-art.js';

function canvas(w,h){
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  return c.getContext('2d');
}

export function terraceArt(T){
  const random=rng(364433130),campus=campusArt(T);
  function material(g,tile,options={}){
    const map=new T.CanvasTexture(g.canvas);
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=8;
    if(tile)map.wrapS=map.wrapT=T.RepeatWrapping;
    const mat=new T.MeshLambertMaterial({map,vertexColors:true,...options});
    mat.userData.uv=true;
    return mat;
  }
  // Alternating headers and stretchers. Vary the fired clay, pointing,
  // chipped edges and dark deposits without baking light onto the facade.
  const wall=canvas(1024,1024);
  wall.fillStyle='#9b8c7f';wall.fillRect(0,0,1024,1024);
  for(let j=0;j<64;j++)for(let i=-1;i<16;i++){
    const start=64*i+32*(j%2);
    for(const [p,w] of [[0,42],[42,22]]){
      const x=start+p,y=j*16,t=random(),v=64+Math.round(t*77),warm=random()*35;
      wall.fillStyle='rgb('+[v+warm+3,v*.77+4,v*.699+4]+')';
      wall.fillRect(x+.74,y+.76,w-1.42,14.53);
      wall.fillStyle='#2a1f1ca3';wall.fillRect(x+.25,y+.5,w-.4,1.15);
      wall.fillStyle='#f1c39555';wall.fillRect(x+.8,y+14.86,w-2.14,.83);
      for(let k=0;k<21;k++){
        wall.fillStyle=k%3===0?'#ffe1c856':'#1e131531';
        wall.fillRect(x+random()*(w-4),y+random()*15,random()*5,.65+random()*2.11);
      }
    }
  }
  const pixels=wall.getImageData(0,0,1024,1024);
  for(let i=0;i<pixels.data.length;i+=4){
    const d=(random()-.5)*49;
    for(let k=0;k<3;k++)pixels.data[i+k]+=d;
  }
  wall.putImageData(pixels,0,0);
  const brick=material(wall,true);
  const roof=canvas(512,512);
  roof.fillStyle='#3d4247';roof.fillRect(0,0,512,512);
  for(let i=-1;i<16;i++)for(let j=0;j<16;j++){
    const v=81+Math.round(random()*20);
    roof.fillStyle='rgb('+[v,v+6,v+14]+')';
    roof.fillRect(i*32+j%2*16,j*32,31,30.5);
  }
  const slate=material(roof,true,{side:T.DoubleSide});
  const g=canvas(2048,1024),art={};
  function draw(key,x,y,w,h,fn){
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();
    fn(w,h);g.restore();
    art[key]=[(x+1)/2048,1-(y+h-1)/1024,(w-2)/2048,(h-2)/1024];
  }
  const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  function word(str,x,y,px,max,c,font='bold @px Arial',align='left'){
    g.font=font.replace('@',px);g.fillStyle=c;g.textAlign=align;g.fillText(str,x,y,max);
  }
  // The glass carries the soft room values and blinds. Sashes and glazing
  // bars are separate solids at different depths for oblique views.
  for(let i=0;i<16;i++)draw('pane'+i,i%8*144,Math.floor(i/8)*314,144,314,(w,h)=>{
    const shade=g.createLinearGradient(0,0,11,h);
    shade.addColorStop(0,i%3?'#242529':'#171f2a');
    shade.addColorStop(.58,['#212a33','#121720','#172339','#333b3c'][i%4]);
    shade.addColorStop(1,i%3?'#0b1320':'#2e3636');
    g.fillStyle=shade;g.fillRect(0,0,w,h);
    if(i===1||i===6||i===11)fill(28,43,78,4,'#fbeac7be');
    for(let j=0;j<6;j++)fill(j*32+random()*9,211+random()*76,10+random()*55,102,'#070c1455');
    const blind=[0,0,19,60,101,144,160,235,300,314,314,151,0,22,0,0][i];
    if(blind){
      fill(0,0,w,blind,'#879297');
      for(let y=1;y<blind;y+=3)fill(0,y,w,1.7,'#aeb8bc');
      fill(0,blind-2,w,3,'#d3d2c5');
    }
    if(i===4||i===10||i===13)for(let x=0;x<w;x+=11){
      fill(x,0,10,h,x%2?'#777e82dc':'#aaaaaad6');fill(x,0,2,h,'#31364280');
    }
    if(i===11)fill(0,242,w,74,'#d2d0c4');
    if(i===15){
      fill(44,155,54,53,'#812f38');fill(48,159,46,24,'#e6bc8c');
      for(let j=0;j<4;j++)fill(48,187+j*5,43,2,'#ebdfd0');
    }
    const inset=g.createLinearGradient(0,0,0,46);
    inset.addColorStop(0,'#110f0ea6');inset.addColorStop(1,'#110f0e00');
    g.fillStyle=inset;g.fillRect(0,0,w,46);
    fill(0,0,6,h,'#15101160');fill(w-6,0,6,h,'#15101148');
  });
  const {brand}=campus.art;
  function plaque(arts){
    fill(0,0,306,560,'#c3c4c7');fill(0,272,306,288,'#123594');
    const [x,y,w,h]=brand;
    g.drawImage(campus.decals.map.image,x*2048,(1-y-h)*2048,w*2048,h*2048,20,25,182,182*h/w);
    word('School of',20,156,38,269,'#202738','@px Arial');
    word(arts?'the Arts':'Architecture',20,196,38,263,'#202738','@px Arial');
    word(arts?'148':'149',20,251,19,180,'#454a57');
    const lines=arts?['19–23','Abercromby Square']:['School of Architecture','Stirling Gallery','Entrance  ↑'];
    for(const [i,line] of lines.entries())
      word(line,19,326+i*44,22,270,'#f0eff5');
    word('CENTRAL CAMPUS',153,509,15,277,'#fafcff',undefined,'center');
    word('Map E4',153,532,13,229,'#fafcff',undefined,'center');
  }
  draw('plaque',1155,0,306,560,()=>plaque(false));
  draw('artsPlaque',1318,568,245,448,()=>{
    g.scale(.8,.8);
    plaque(true);
  });
  draw('transom',0,630,1024,384,()=>{
    fill(0,0,1024,384,'#33342d');
    for(const [j,t] of ['UNIVERSITY OF LIVERPOOL','SCHOOL OF ARCHITECTURE'].entries())
      word(t,512,141+127*j,68,920,'#ecc56e','@px Georgia, serif','center');
  });
  draw('street',1465,0,578,177,()=>{
    fill(0,0,578,177,'#bbb9b3');fill(5,5,568,167,'#f5f3ec');
    for(const [i,t] of ['ABERCROMBY','SQUARE'].entries())
      word(t,289,76+i*75,65,525,'#202629','bold @px Georgia, serif','center');
  });
  draw('air',1465,180,176,90,()=>{
    fill(0,0,176,90,'#694f40');
    for(let j=0;j<5;j++)for(let i=0;i<11;i++)fill(6+i*15,8+j*16,11,11,'#261e1b');
  });
  draw('rosette',1645,180,180,180,()=>{
    g.translate(90,90);
    for(let j=0;j<16;j++){
      g.rotate(Math.PI/8);g.fillStyle=j%2?'#ebdfc5':'#b9a788';g.beginPath();
      g.ellipse(0,62,13,23,-.42,0,2*Math.PI);g.fill();
    }
  });
  draw('flag',1465,371,513,170,()=>{
    fill(0,0,513,170,'#172649');
    word('BUS STOP',254,68,51,466,'#f6ca4f',undefined,'center');
    word('Abercromby Square',254,131,46,484,'#fff',undefined,'center');
  });
  draw('timetable',1029,635,282,380,()=>{
    fill(0,0,282,380,'#f3f2ed');fill(0,0,282,60,'#f4cc42');
    word('Bus information',12,40,28,256,'#202331');
    for(let i=0;i<3;i++){
      fill(11,78+98*i,260,18,'#153457');
      for(let j=0;j<7;j++)for(let k=0;k<7;k++)fill(14+j*37,104+98*i+9*k,26,3,'#63646b');
    }
  });
  // Open Greek-key friezes and the fine iron floor below the balconies.
  const key=canvas(1024,64);
  key.strokeStyle='white';key.lineWidth=8;
  for(let x=-64;x<1024;x+=64){
    key.beginPath();key.moveTo(x,59);key.lineTo(x+58,59);key.lineTo(x+58,6);key.lineTo(x+6,6);
    key.lineTo(x+6,43);key.lineTo(x+42,43);key.lineTo(x+42,22);key.lineTo(x+22,22);
    key.lineTo(x+22,32);key.stroke();
  }
  const fret=material(key,true,{side:T.DoubleSide,alphaTest:.36});
  const decals=reflectPanes(material(g,false,{alphaTest:.38}),[[0,0,1152,628],[0,630,1024,384,.34]],.33,1.12);
  const grille=canvas(128,128);
  grille.fillStyle='white';
  for(let x=0;x<128;x+=16)grille.fillRect(x,0,7,128);
  for(let y=0;y<128;y+=64)grille.fillRect(0,y,128,4);
  const grating=material(grille,true,{side:T.DoubleSide,alphaTest:.4});
  return {brick,slate,art,decals,fret,grating,paint:campus.paint,soft:campus.soft,panes:clearGlass(T,.28,1.1)};
}
