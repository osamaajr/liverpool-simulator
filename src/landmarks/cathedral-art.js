// Local textures for the granite crypt, Gibberd's podium and the crown.
import {reflectPanes} from './glazing.js';
import {atlas,surfaces} from './surfaces.js';
import {rng} from '../geom.js';

export function cathedralArt(T){
  const shared=surfaces(T),random=rng(1967);
  function finish(ctx,sx,sy,grain){
    const w=ctx.canvas.width,h=ctx.canvas.height,image=ctx.getImageData(0,0,w,h);
    for(let i=0;i<image.data.length;i+=4){
      const d=(random()-.5)*grain;
      for(let j=0;j<3;j++)image.data[i+j]+=d;
    }
    ctx.putImageData(image,0,0);
    const mat=new T.MeshLambertMaterial({map:shared.texture(ctx),vertexColors:true});
    mat.userData.tileSize=[sx,sy];return mat;
  }
  function masonry(floor){
    const g=shared.canvas(1024,1024);
    const w=floor?102.4:204.8,h=floor?102.4:128;
    g.fillStyle=floor?'#786e63':'#867e75';g.fillRect(0,0,1024,1024);
    for(let i=0;i<1024/h;i++)for(let j=-1;j<1024/w;j++){
      const x=(j+(!floor&&i%2?.5:0))*w,y=i*h;
      const l=(floor?65:76)+8*random();
      g.fillStyle='hsl('+(32+random()*12)+',9%,'+l+'%)';
      g.fillRect(x,y,w-1.6,h-1.6);
      g.fillStyle='#fffdf078';g.fillRect(x+1,y+1,w-3,2);
      g.fillStyle='#2e251923';g.fillRect(x+1,y+h-4,w-2,2);
      if(!floor)for(let k=0;k<38;k++){
        g.fillStyle=random()<.4?'#38322309':'#fff9fb12';
        g.fillRect(x+random()*(w-24),y+random()*(h-36),random()*24,random()*36);
      }
    }
    return finish(g,6,6,38);
  }
  const pavers=masonry(true),granite=masonry(false);
  const mosaic=shared.canvas(512,512);
  mosaic.fillStyle='#837f7b';mosaic.fillRect(0,0,512,512);
  for(let x=0;x<512;x+=8)for(let y=0;y<512;y+=8){
    mosaic.fillStyle='hsl(219,6%,'+(42+random()*20)+'%)';mosaic.fillRect(x,y,7.6,7.6);
  }
  const tesserae=finish(mosaic,2.5,2.5,24);
  const alum=shared.canvas(512,512);
  for(let x=0;x<512;x+=32){
    alum.fillStyle='hsl(202,9%,'+(72+random()*6)+'%)';alum.fillRect(x,0,32,512);
    alum.fillStyle='#f4f4ec';alum.fillRect(x,0,4,512);
    alum.fillStyle='#6d787b';alum.fillRect(x+4,0,4,512);
  }
  alum.fillStyle='#454b5959';alum.fillRect(0,0,512,4);
  const roof=finish(alum,4,4,16);
  const {art,a,rect,tile,word,decals}=atlas(T);
  art.glass=tile(2,2,800,512,(w,h)=>{
    const shade=a.createLinearGradient(0,0,0,h);
    shade.addColorStop(0,'#14191c');shade.addColorStop(.7,'#363e45');shade.addColorStop(1,'#202835');
    rect(0,0,w,h,shade);
    for(let i=-512;i<w+512;i+=25)for(const s of [-1,1]){
      a.beginPath();a.moveTo(i,0);a.lineTo(i+s*h*.61,h);
      a.lineWidth=2;a.strokeStyle='#9ba6b081';a.stroke();
    }
    for(let y=0;y<h;y+=169)rect(0,y,w,6,'#141a20');
    for(let x=0;x<w;x+=132)rect(x,0,5,h,'#141a20');
  });
  // Faceted coloured blades, individually supported above the parapet.
  art.pylons=[0,1].map(i=>tile(813+i*247,2,240,1450,(w,h)=>{
    const g=a.createLinearGradient(0,0,-104,h);
    for(const [t,c] of [[0,'#ffcb32'],[.18,'#f68123'],[.49,'#bf1237'],[.76,'#762171'],[1,'#292c87']])g.addColorStop(t,c);
    rect(0,0,w,h,g);
    for(let j=0;j<15;j++){
      const x=j*16;
      rect(x,0,16,h,['#ff812855','#fff6a42b','#8b153977','#e713224d','#4613696b'][j%5]);
      rect(x,0,2,h,'#3d285e79');
    }
    for(let j=0;j<4;j++){
      a.beginPath();a.moveTo(i?w:0,100+j*343);a.bezierCurveTo(w*.5,370+j*236,60,867+j*119,i?0:w,1300-j*98);
      a.lineWidth=6+j*4;a.strokeStyle=['#fff89c','#9c1d45','#4541bc','#174576'][j];a.stroke();
    }
    for(let j=1;j<6;j++)rect(0,h*j/6,w,4,'#342b45a9');
  }));
  art.lantern=tile(1314,2,724,1440,(w,h)=>{
    rect(0,0,w,h,'#192236');
    for(let j=0;j<90;j++)for(let i=0;i<24;i++){
      const c=['#253653','#202d43','#273d56','#354660','#48354a','#151e2c'][Math.floor(random()*6)];
      rect(i*31,j*16,29,15,c);
    }
    for(let j=1;j<15;j++)rect(0,j*h/15,w,6,'#85878a');
    for(let j=1;j<4;j++)rect(w*j/4,0,3,h,'#151922');
  });
  art.pyramid=tile(4,527,787,784,(w,h)=>{
    rect(0,0,w,h,'#9c9e9d');
    for(let j=0;j<9;j++)for(let i=0;i<8;i++){
      rect(i*99,j*88,97,86,'hsl(215,3%,'+(65+random()*9)+'%)');
    }
  });
  art.crypt=tile(8,1336,737,144,()=>{
    rect(0,0,737,144,'#31405b');word('Crypt Hall',368,76,89,684,'#f6ece0','@px Georgia','center');
  });
  art.plaque=tile(12,1507,464,464,()=>{
    a.beginPath();a.arc(232,232,226,0,Math.PI*2);a.fillStyle='#183665';a.fill();
    a.strokeStyle='#e8e7da';a.lineWidth=8;a.stroke();
    for(const [j,t] of ['METROPOLITAN','CATHEDRAL','CRYPT','SIR EDWIN LUTYENS'].entries())
      word(t,232,130+j*64,j===2?66:32,356,'#eeeae3','bold @px Georgia','center');
  });
  // A faint sheen through the crypt's leadwork, clear of the coloured crown.
  reflectPanes(decals,[[2,2,800,512]],.13,2.38);
  return {...shared,granite,pavers,tesserae,roof,art,decals};
}
