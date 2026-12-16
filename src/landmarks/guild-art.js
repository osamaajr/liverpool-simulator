// Small procedural materials and lettering for the Reilly and Guild elevations.
// All the elevation graphics share one texture. No photograph is pasted on a wall.
import {rng} from '../geom.js';

export function guildArt(T){
  const rand=rng(1913);
  function canvas(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d');
  }
  function texture(g){
    const t=new T.CanvasTexture(g.canvas);
    t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
    t.wrapS=t.wrapT=T.RepeatWrapping;return t;
  }
  const paint=new T.MeshLambertMaterial({vertexColors:true});
  // Local contact shading stays legible on the shaded side of a projection.
  const falloff=canvas(4,128);
  const shade=falloff.createLinearGradient(0,0,0,128);
  shade.addColorStop(0,'#1d13116b');shade.addColorStop(.33,'#281b192c');shade.addColorStop(1,'#201e1b00');
  falloff.fillStyle=shade;falloff.fillRect(0,0,4,128);
  const soft=new T.MeshBasicMaterial({map:texture(falloff),transparent:true,depthWrite:false});
  soft.map.wrapS=soft.map.wrapT=T.ClampToEdgeWrapping;
  // Glints on the outer doors remain separate from the darker lobby behind.
  const reflections=canvas(512,384);
  const sky=reflections.createLinearGradient(0,0,0,384);
  sky.addColorStop(0,'#3a5667');sky.addColorStop(.43,'#add8eb');sky.addColorStop(.48,'#7890a3');
  sky.addColorStop(1,'#24313d');
  reflections.fillStyle=sky;reflections.fillRect(0,0,512,384);
  reflections.fillStyle='#142b3dc7';
  for(let i=0;i<9;i++)reflections.fillRect(i*57,161+38*Math.cos(i*7.8),58,239);
  reflections.fillStyle='#f2ffff30';
  reflections.beginPath();reflections.moveTo(138,0);reflections.lineTo(312,0);
  reflections.lineTo(45,384);reflections.lineTo(-129,384);reflections.fill();
  const panes=new T.MeshLambertMaterial({map:texture(reflections),vertexColors:true,transparent:true,opacity:.43,depthWrite:false,side:T.DoubleSide});
  const g=canvas(1024,512);
  g.fillStyle='#bfa08b';g.fillRect(0,0,1024,512);
  for(let j=0;j<32;j++)for(let i=-1;i<20;i++){
    const x=(i+(j%2)*.5)*51.2,y=j*16;
    const v=155+rand()*76,red=rand()*14;
    g.fillStyle='rgb('+[v+red,v-red,v-red-5]+')';
    g.fillRect(x,y,49.85,14.5);
    g.fillStyle='#60362352';g.fillRect(x,y+12,50,2.6);
    g.fillStyle='#fcf1d62e';g.fillRect(x,y,49,1);
  }
  const im=g.getImageData(0,0,1024,512);
  for(let i=0;i<im.data.length;i+=4){
    const a=rand()*37-20;
    for(let k=0;k<3;k++)im.data[i+k]+=a;
  }
  g.putImageData(im,0,0);
  const brick=new T.MeshLambertMaterial({map:texture(g),vertexColors:true});
  const woodgrain=canvas(1024,512);
  for(let j=0;j<16;j++){
    const y=j*32;
    woodgrain.fillStyle='hsl('+(29+rand()*6)+',53%,'+(41+rand()*16)+'%)';
    woodgrain.fillRect(0,y,1024,32);
    for(let k=0;k<66;k++){
      const u=rand()*1024,v=y+2+rand()*28;
      woodgrain.fillStyle=rand()>.5?'#5f260828':'#ffeca024';
      woodgrain.fillRect(u,v,15+rand()*306,rand()*1.7);
    }
    woodgrain.fillStyle='#672f14';woodgrain.fillRect(0,y+29,1024,3);
    woodgrain.fillStyle='#ffe4b491';woodgrain.fillRect(0,y,1024,1.6);
  }
  const timber=new T.MeshLambertMaterial({map:texture(woodgrain),vertexColors:true});
  const a=canvas(2048,2048);
  function tile(x,y,w,h,draw){
    a.save();a.translate(x,y);
    a.beginPath();a.rect(0,0,w,h);a.clip();draw(w,h);a.restore();
    return [(x+1)/2048,1-(y+h-1)/2048,(w-2)/2048,(h-2)/2048];
  }
  function rect(x,y,w,h,c){a.fillStyle=c;a.fillRect(x,y,w,h)}
  function word(s,x,y,h,w,c='#ffffff',font='bold @px Arial',align='left'){
    a.fillStyle=c;a.textAlign=align;a.textBaseline='middle';a.font=font.replace('@',String(h));a.fillText(s,x,y,w);
  }
  // The same shield paths as the landing page, drawn as the open metalwork on the brick.
  function crest(x,y,s,c){
    a.save();a.translate(x,y);a.scale(s,s);a.fillStyle=a.strokeStyle=c;a.lineWidth=2.9;
    const path=q=>new Path2D(document.querySelector(q).getAttribute('d'));
    a.stroke(path('#rb-a path'));a.fill(path('#rb-a path:nth-child(2)'));
    for(const [u,v,k] of [[0,0,1],[45,0,1],[17,67.5,1.2575]]){
      a.save();a.translate(u,v);a.scale(k,k);a.fill(path('#rb-b'));a.restore();
    }
    a.globalCompositeOperation='destination-out';a.fill(path('header svg > path'));
    a.globalCompositeOperation='source-over';
    a.restore();
  }
  const art={};
  art.crest=tile(1028,0,478,692,()=>crest(14,9,4.65,'#fffdf4'));
  // Paired curved university banners. Printed panels are a stylised version of the references.
  art.banners=[0,1].map(i=>tile(i*512,0,508,1020,(w,h)=>{
    const grad=a.createLinearGradient(0,0,w*.25,h);
    grad.addColorStop(0,i?'#13417d':'#ca4237');grad.addColorStop(1,i?'#18a8bc':'#eb6446');
    rect(0,0,w,h,grad);
    crest(34,37,.57,'#ffffff');
    word('U N I V E R S I T Y  O F',105,59,17,223);
    word('LIVERPOOL',103,94,39,236,'white','@px Georgia');
    if(!i){
      for(let j=0;j<9;j++){
        const p=['LIVERPOOL.','HOME OF','ORIGINAL','THINKING.','RED BRICK.','BIG IDEAS.','A CITY','LIKE NO','OTHER.'][j];
        const f=j<4||j===8;
        a.font='bold 44px Arial';
        const len=a.measureText(p).width+32;
        rect(w-len,198+j*71,len,58,f?'#fff3e9':'#9d362d');
        word(p,w-14,229+j*71,44,len-24,f?'#b73126':'#fff7eb','bold @px Arial','right');
      }
      word('THE ORIGINAL RED BRICK',w-21,929,24,w-54,'#fff5e8','bold @px Arial','right');
    }else{
      a.strokeStyle='#83dae4';a.lineWidth=3.7;
      for(let j=0;j<11;j++){
        a.beginPath();a.arc(281,400,58+17*j,.25+j*.37,5.2+j*.37);a.stroke();
      }
      a.save();a.translate(139,138);a.scale(2.94,2.94);
      a.fillStyle='#b1f1f6';a.fill(new Path2D(document.querySelector('#rb-b').getAttribute('d')));a.restore();
      word('WELCOME',31,698,76,454);
      word('TO LIVERPOOL',31,782,80,454);
      word('Make it your own.',36,885,45,446,'#fce039');
    }
    rect(0,3,w,4,'#ffffff62');rect(0,h-8,w,5,'#0509104a');
  }));
  art.iridescent=tile(1515,0,529,685,(w,h)=>{
    const grad=a.createLinearGradient(45,h*.541,408,h*.463);
    grad.addColorStop(0,'#185772');grad.addColorStop(.36,'#52858e');grad.addColorStop(.56,'#859799');
    grad.addColorStop(.74,'#a19a92');grad.addColorStop(1,'#9e6279');
    rect(0,0,w,h,grad);
    for(let j=0;j<24;j++)for(let k=0;k<3;k++){
      rect(j*w/24,k*h/3,w/24,h/3,rand()<.5?'#1b234312':'#e5ffff0c');
    }
  });
  art.shop=tile(1024,700,1020,320,(w,h)=>{
    rect(0,0,w,h,'#00894b');
    rect(15,25,561,40,'#fafaf2');
    word('Welcome to Liverpool Guild of Students.',20,46,28,550,'#142130');
    rect(15,75,274,40,'#fafaf2');word('Your Students’ Union.',20,94,27,264,'#142130');
    a.strokeStyle='#b8dfcc';a.lineWidth=2;
    for(let j=0;j<45;j++){
      const x=j*24,y=165+rand()*112;
      a.strokeRect(x,y,24,330-y);
      for(let k=y+8;k<320;k+=17)a.strokeRect(x+6,k,10,9);
    }
    for(const [x,y] of [[311,144],[786,65],[889,119]]){
      rect(x,y,51,320-y,'#00894b');a.strokeRect(x,y,51,320-y);
      a.beginPath();a.moveTo(x,y);a.lineTo(x+26,y-51);a.lineTo(x+51,y);a.stroke();
      a.beginPath();a.arc(x+25,y+28,16,0,7);a.stroke();
      for(let j=0;j<4;j++)a.strokeRect(x+j*11+5,y+56,7,91);
    }
  });
  art.shopSign=tile(0,1031,380,466,(w,h)=>{
    rect(0,0,w,h,'#222931');word('Guild Shop',24,74,66,332);
    rect(24,133,328,3,'#f7f4ed');
    for(const [j,s] of ['MEAL DEALS','SNACKS','COLD DRINKS','STATIONERY','UNIVERSITY GIFTS'].entries())
      word(s,w/2,184+j*54,27,w-42,'#ffffff','bold @px Arial','center');
  });
  art.glass=tile(395,1031,628,464,(w,h)=>{
    const grad=a.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#1f313e');grad.addColorStop(.31,'#567285');grad.addColorStop(.84,'#273744');grad.addColorStop(1,'#172835');rect(0,0,w,h,grad);
    for(let j=0;j<10;j++){
      const top=213+rand()*64;
      rect(j*64,top,65,h-top,'#0d1e2991');
      for(let k=0;k<4;k++)rect(j*64+8,top+19+k*36,41,14,'#a5cdc81d');
    }
    rect(60,38,298,6,'#fff8d593');
  });
  art.sticker=tile(1024,1031,146,201,()=>{
    rect(0,0,146,201,'#f8faf2');
    a.beginPath();a.arc(73,65,46,0,7);a.fillStyle='#145492';a.fill();
    word('!',74,69,69,100,'white','bold @px Arial','center');
    word('Automatic',73,142,22,126,'#1d3763','bold @px Arial','center');word('door',73,169,22,126,'#1d3763','bold @px Arial','center');
  });
  art.poster=tile(1179,1030,283,457,(w,h)=>{
    rect(0,0,w,h,'#192f51');crest(15,21,.49,'white');
    word('UNIVERSITY OF',78,43,17,180);word('LIVERPOOL',76,69,26,181,'white','@px Georgia');
    word('Reilly Building',14,173,39,255);word('Gilmour Hall',14,226,27,255);
    rect(13,260,255,4,'#f2bd56');for(let i=0;i<7;i++)rect(16,293+i*16,122+rand()*110,4,'#abaeb2');
  });
  art.shieldName=tile(1468,1030,576,410,()=>{
    word('U N I V E R S I T Y   O F',287,129,43,544,'white','bold @px Arial','center');
    rect(10,165,555,4,'white');word('LIVERPOOL',285,239,106,557,'white','@px Georgia','center');
  });
  let slot=0;
  const cache=new Map();
  art.text=(s,serif=false)=>{
    if(cache.has(s))return cache.get(s);
    const i=slot++,w=674;
    if(i>=15)throw Error('Guild sign atlas full');
    const box=tile(5+i%3*682,1504+Math.floor(i/3)*108,w,103,()=>{
      a.font=serif?'84px Georgia':'bold 78px Arial';
      a.save();a.translate(w/2,56);a.scale((w-10)/a.measureText(s).width,1);
      a.fillStyle='#fff';a.textBaseline='middle';a.textAlign='center';a.fillText(s,0,0);a.restore();
    });
    cache.set(s,box);return box;
  };
  const decals=new T.MeshLambertMaterial({map:texture(a),alphaTest:.36,vertexColors:true,side:T.DoubleSide});
  return {paint,panes,brick,timber,art,decals,soft};
}
