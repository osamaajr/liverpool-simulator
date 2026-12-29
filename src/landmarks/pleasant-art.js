import {surfaces,atlas} from './surfaces.js';
import {fillReflection,probeSizes} from '../reflections.js';
import {campusArt} from './campus-art.js';

let materials;
export function pleasantArt(T){
  if(materials)return materials;
  const {a,art,tile,rect,word,decals}=atlas(T,12);
  const {canvas,texture}=surfaces(T);
  const navy='#152d54',green='#4d9b36',white='#fcfff6',black='#101c1c';
  const centre=(s,x,y,h,w,c=white,f='bold @px Arial')=>word(s,x,y,h,w,c,f,'center');
  function poly(p,c){
    a.fillStyle=c;a.beginPath();for(const [x,y] of p)a.lineTo(x,y);a.closePath();a.fill();
  }
  function dot(x,y,r,c){a.fillStyle=c;a.beginPath();a.arc(x,y,r,0,Math.PI*2);a.fill()}
  function border(x,y,w,h,c=white,n=5){a.strokeStyle=c;a.lineWidth=n;a.strokeRect(x,y,w,h)}
  function path(d,c=white,n=9){
    a.lineWidth=n;a.lineJoin=a.lineCap='round';a.strokeStyle=c;a.stroke(new Path2D(d));
  }
  art.studio=tile(0,0,368,290,(w,h)=>{
    rect(0,0,w,h,'#162931b0');border(8,8,w-16,h-16);
    centre('CAREER',184,91,88,300);centre('STUDIO',184,198,88,300);
  });
  art.rigby=tile(373,0,838,244,(w,h)=>{
    border(7,7,w-14,h-14);
    word('SIR PETER RIGBY',32,72,82,760);word('CENTRE FOR ENTERPRISE',32,170,82,773);
  });
  function arrow(x,y,r){
    dot(x,y,r,black);a.save();a.translate(x,y);a.scale(r/100,r/100);
    path('M-53 0 H47 M4 -44 L50 0 L4 44',white,21);a.restore();
  }
  art.entrance=tile(1220,0,824,290,(w,h)=>{
    rect(0,0,w,h,green);
    for(const [i,s] of ['Liverpool','Guild of','Students'].entries())word(s,86,36+i*43,38,351);
    rect(39,20,5,107,white);for(let i=0;i<3;i++)rect(47,21+i*12,26-i%2*7,9,white);
    word('ENTRANCE',33,218,95,529);
    a.translate(681,144);a.rotate(.785);arrow(0,0,99);
  });
  const titles=[['GLOBAL','OPPORTUNITIES'],['CAREER STUDIO','Explore your future'],['SIR PETER RIGBY','CENTRE FOR ENTERPRISE'],['ENTRANCE','Career Studio'],
    ['STUDENT','PRINTING'],['GUILD','SOCIETIES'],['50% OFF','PIZZA'],['LUNCH','DEALS']];
  art.posters=titles.map(([s,t],i)=>tile(i*254,300,248,365,(w,h)=>{
    const colour=['#1569a4','#138577',navy,'#142742','#168ca5','#473277','#155999','#772029'][i];
    rect(0,0,w,h,colour);word(i<4?'UNIVERSITY OF LIVERPOOL':'LIVERPOOL GUILD',15,23,13,214);
    border(12,54,w-24,81,white,2);
    word(s,22,79,30,201);word(t,22,112,26,204);
    if(i===2){
      rect(0,177,w,188,white);
      for(let j=0;j<8;j++)path('M'+(110+j*19)+' 181 l-102 113',navy,9);
      word('liverpool.ac.uk/enterprise',11,334,18,226,navy);
    }else if(i===3){
      path('M177 219 H67 L106 175 M67 219 L106 260',white,20);
      centre('Welcome',125,322,24,174);
    }else{
      for(let j=0;j<5;j++)rect(14,155+9*j,j===4?95:175,3,'#f7fffaac');
      poly([[0,h],[0,h-49],[150,224],[w,283],[w,h]],i%2?'#ee7361':'#10274c');
      poly([[0,h],[116,300],[200,h]],i%2?'#132653':'#00aeaa');
      dot(178,259,41,'#ffc04d');dot(178,259,29,colour);
      path('M161 253 l14 15 23 -23',white,5);
      word(i<2?'liverpool.ac.uk/careers':'Find out more',14,343,17,218);
    }
  }));
  art.strip=['Perfect your application','CV checks','Global Opportunities','Get Start-up support'].map((s,i)=>tile(512*i,672,508,172,(w,h)=>{
    rect(0,0,w,h,['#108d80','#0b84bc','#192f62','#d67b48'][i]);
    poly([[0,h],[126,h],[53,109]],'#b9d446');poly([[w-131,h],[w,96],[w,h]],'#3aa9a0');
    centre(s,199,82,44,350);
    a.translate(442,84);a.rotate(-.3);
    if(i%2){border(-30,-39,61,78,white,3);for(let j=0;j<4;j++)rect(-18,-21+j*12,38,3,white)}
    else path('M-43 -4 Q-40 -48 4 -43 Q47 -44 43 0 Q42 43 -1 42 Q-43 39 -43 -4 M-41 0 H41 M1 -42 Q-48 -4 0 43 Q49 2 1 -42',white,3);
  }));
  // White café window vinyls, drawn at pane scale.
  art.brew=[0,1,2].map(i=>tile(i*432,853,427,510,()=>{
    dot(194,117,72,white);dot(219,128,54,black);
    path('M199 151 L188 192 Q66 203 54 344 M232 158 L240 190 Q333 191 347 297',white,10);
    if(i===0){
      path('M49 293 L94 471 H331 L382 293 Z M144 346 L61 36 M80 390 Q171 359 329 393',white,13);
      dot(216,385,26,white);
    }else if(i===1){
      for(let j=0;j<3;j++)path('M46 '+(297+j*56)+' q160 36 327 0 l-2 48 q-151 38 -323 0 z');
      path('M61 293 Q203 208 356 294 M230 220 L240 268');dot(232,220,19,white);
    }else{
      poly([[136,419],[186,268],[400,268],[344,419]],white);dot(268,339,19,black);
      path('M57 344 L172 343 M158 242 L121 302 L194 311 M41 420 H357 M46 453 H344');
    }
  }));
  art.disc=tile(1305,855,408,407,()=>{
    dot(204,204,199,black);
    for(const [i,s] of ['UNION','BREW'].entries())centre(s,204,154+96*i,101,296,white,'900 @px Arial Rounded MT Bold, Arial');
  });
  art.pointer=tile(1305,1282,736,201,(w,h)=>{
    rect(0,0,w,h,'#79c651');word('Guild of Students',41,68,48,402);word('ENTRANCE',41,135,62,413);arrow(630,101,87);
  });
  art.stop=tile(1722,856,316,402,()=>{centre('BUS',158,100,179,301);centre('STOP',158,295,177,301)});
  art.brand=tile(0,1370,485,126,()=>a.drawImage(campusArt(T).decals.map.image,0,0,1160,303,0,0,485,126));
  art.brewName=tile(499,1370,784,118,()=>{
    a.strokeStyle=white;a.lineWidth=9;a.lineJoin='round';
    centre('UNION BREW',392,63,105,755,white,'900 @px Arial Rounded MT Bold, Arial');
    a.strokeText('UNION BREW',392,63,755);
  });
  // Two faces of the menu pylon, below the four rows reserved for text.
  art.brewBoard=['#efa59c','#a9c7d8'].map((ink,i)=>tile(700+i*195,1839,178,205,()=>{
    a.scale(178/280,205/516);
    rect(0,0,280,516,ink);rect(0,0,280,274,'#202124');
    for(let j=0;j<28;j++)poly([[10*j,272],[10*j+10,272],[10*j+5,280]],'#202124');
    for(const [j,s] of ['UNION','BREW'].entries())centre(s,140,56+52*j,54,236,ink,'900 @px Arial Rounded MT Bold, Arial');
    centre('Matchas. Smoothies.',140,172,21,237);
    centre('Breakfast. Cakes. Treats.',140,202,20,250);
    centre('9am coffee fix.',140,235,20,238);
    a.translate(129,400);a.rotate(-.28);
    poly([[-78,-14],[77,-14],[58,100],[-58,100]],'#693d31');
    dot(0,-67,36,black);dot(9,-61,25,'#efa59c');
    path('M-54 -7 Q-16 -85 65 -12 M-80 -14 H78',black,9);
    poly([[10,-17],[43,-62],[96,-62],[64,-17]],'#7d5950');
  }));
  art.brewGlass=tile(1100,1839,298,138,()=>{
    centre('UNION',149,40,65,253);centre('BREW',149,101,65,234);
  });
  const g=canvas(512,512);
  g.fillStyle='#cbc4b6';g.fillRect(0,0,512,512);
  for(let j=0;j<10;j++)for(let k=-1;k<6;k++){
    const x=(k+.5*(j%2))*102.4,y=j*51.2;
    g.fillStyle=['#f2efe6','#f3efe4','#eceae2','#f1eee5'][(j*7+k*5+10)%4];
    g.fillRect(x+1,y+1,101.4,50.2);
  }
  const ashlar=new T.MeshLambertMaterial({vertexColors:true,map:texture(g)});
  ashlar.userData.tileSize=[4.1,4.1];
  const target=new T.WebGLCubeRenderTarget(probeSizes.street,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const mirror=new T.MeshBasicMaterial({envMap:target.texture,vertexColors:true,transparent:true,opacity:.56,depthWrite:false});
  materials={...surfaces(T),art,decals,ashlar,mirror,target};
  return materials;
}

// Capture the built scene once. The view vector still changes per pixel as
// the player rounds the bow. Omit the glass itself from its own reflection.
export function captureStreet(T,renderer,scene,sky,faces){
  const {target,mirror}=pleasantArt(T);
  if(fillReflection(T,target,faces))return target.texture;
  const camera=new T.CubeCamera(.16,9000,target),hidden=[];
  camera.position.set(43,4.1+(scene?.userData?.shift?.(43,68)??0),68);
  scene.traverse(o=>{
    if(o.visible&&o.material===mirror){hidden.push(o);o.visible=false}
  });
  sky.update(camera.position);
  camera.update(renderer,scene);
  for(const o of hidden)o.visible=true;
  return target.texture;
}
