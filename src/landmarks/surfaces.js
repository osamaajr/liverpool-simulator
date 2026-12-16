import {rng} from '../geom.js';

// Reuse the same masonry, glazing and contact shadows throughout the district.
let shared;
export function surfaces(T){
  if(shared)return shared;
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
  return shared={paint,panes,brick,timber,soft,canvas,texture};
}

export function atlas(T,signSlots=15){
  const {canvas,texture}=surfaces(T);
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
  const art={};
  let slot=0;
  const cache=new Map();
  art.text=(s,serif=false)=>{
    if(cache.has(s))return cache.get(s);
    const i=slot++,w=674;
    if(i>=signSlots)throw Error('Sign atlas full');
    const box=tile(5+i%3*682,1504+Math.floor(i/3)*108,w,103,()=>{
      a.font=serif?'84px Georgia':'bold 78px Arial';
      a.save();a.translate(w/2,56);a.scale((w-10)/a.measureText(s).width,1);
      a.fillStyle='#fff';a.textBaseline='middle';a.textAlign='center';a.fillText(s,0,0);a.restore();
    });
    cache.set(s,box);return box;
  };
  const decals=new T.MeshLambertMaterial({map:texture(a),alphaTest:.36,vertexColors:true,side:T.DoubleSide});
  return {a,art,tile,rect,word,decals};
}
