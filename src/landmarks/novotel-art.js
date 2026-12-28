import {rng} from '../geom.js';
import {reflectPanes} from './glazing.js';

// One sheet for the rainscreen, windows and lettering. Only the central
// band samples the campus reflection probe, leaving the steel matte.
export function novotelArt(T,{canvas,texture}){
  const a=canvas(1024,1024),r=rng(76401);
  function tile(x,y,w,h,draw){
    a.save();a.translate(x,y);a.beginPath();a.rect(0,0,w,h);a.clip();
    draw(w,h);a.restore();
    return [(x+1)/1024,1-(y+h-1)/1024,(w-2)/1024,(h-2)/1024];
  }
  function rect(x,y,w,h,c){a.fillStyle=c;a.fillRect(x,y,w,h)}
  function fade(y,h,...colours){
    const g=a.createLinearGradient(0,y,0,y+h);
    colours.forEach((c,i)=>g.addColorStop(i/(colours.length-1),c));
    return g;
  }
  // Mottled orange/brown oxide, vertical water marks and narrow folded
  // edges. Each sheet has its own patina rather than tinting whole piers.
  const steel=Array.from({length:8},(_,i)=>tile(i*128,0,128,248,(w,h)=>{
    rect(0,0,w,h,['#a75a35','#ac6038','#b06336','#a65632','#ac5b34','#a65731','#ae5c32','#ac6039'][i]);
    for(let k=0;k<76;k++){
      const x=r()*w,y=r()*h;
      const g=a.createRadialGradient(x,y,0,x,y,7+r()*31);
      g.addColorStop(0,k%2?'#45181220':'#ffab561e');g.addColorStop(1,'#9d472400');
      rect(x-38,y-38,76,76,g);
    }
    for(let k=0;k<175;k++){
      const y=r()**3*h,l=r()**2*180+4;
      rect(r()*w,y,.4+r()*2.8,l,fade(y,l,k%3?'#35191a1b':'#ffc47f17','#723a2400'));
    }
    for(let k=0;k<3600;k++)rect(r()*w,r()*h,1,1+r()*2,k%2?'#ffc0781a':'#49282124');
    rect(0,0,w,9,fade(0,9,'#2b16165c','#351b1300'));
    rect(0,0,3,h,'#2a1a1538');rect(3,0,1,h,'#ffcb9359');rect(0,h-3,w,1,'#ffd1a835');
  }));
  const rooms=Array.from({length:10},(_,i)=>tile(i*102,256,102,206,(w,h)=>{
    rect(0,0,w,h,'#272629');
    rect(6,5,90,161,fade(0,169,'#2a3c4b','#5c7682','#435c70','#333e44'));
    const pull=i===0?87:r()**2*70;
    for(const side of [0,1]){
      const n=side?Math.min(87-pull,r()*26):pull;
      for(let j=0;j<n;j+=3)rect(side?92-j:6+j,6,3,158,j%2?'#b6b5b29c':'#d4cdbba6');
    }
    rect(6,5,90,28,fade(5,28,'#111114a4','#18212d00'));
    rect(7,6,3,158,'#0d15254d');rect(6,161,90,4,'#1a1a1d80');
    rect(4,171,94,32,fade(171,32,'#242729','#3e3f42','#333235'));
    rect(i%2?86:5,6,10,197,'#181b1c');rect(i%2?86:15,6,1,197,'#9ca3a0');
    rect(5,167,92,1.5,'#857766');
  }));
  // Two storeys of warm public rooms behind the blue curtain wall.
  // The slatted ceiling, brass pendants, rail and stepped wall continue
  // across the mullions, instead of repeating once in each pane.
  const lobby=tile(0,470,768,332,(w,h)=>{
    rect(0,0,w,h,fade(0,h,'#536478','#97a5ac','#3b5166','#605040','#af8052','#484846'));
    for(const y of [0,178]){
      rect(0,y,w,59,fade(y,59,'#4b4544','#89715b','#d4a570'));
      for(let i=0;i<68;i++)rect(i*12,y,4,58,'#2024255e');
      for(let i=0;i<18;i++){
        const x=i*44;
        rect(x,y+59,41,72,fade(y+59,72,'#79674e','#c0b2a2','#475f6e'));
        rect(x,y+109,43,3,'#2d3236');rect(x,y+26,21,2,'#fdecc2');
        if(r()<.44){
          rect(x+12,y+6,1,61,'#181e25');rect(x+8,y+64,9,8,'#f2d8a9');
        }
        rect(x+3,y+120,22,17,'#31353b');
        rect(x+14,y+135,28,3,'#b49975');
      }
      for(let i=0;i<5;i++)rect(26+i*172,y+43,11,110,'#bbb9ae');
    }
    rect(0,148,w,28,'#283443');rect(0,152,w,2,'#545859');
    for(let i=0;i<23;i++)rect(344+i*9,195+i*5,74,6,'#bd945c');
    rect(56,293,146,26,'#594b3b');rect(56,288,146,5,'#dbc4a5');
    for(let j=0;j<16;j++)rect(j*48,0,31,h,'#4559772f');
    rect(0,0,w,h,fade(0,h,'#78abcb31','#24537725','#1534501c'));
  });
  const fins=tile(776,470,248,120,(w,h)=>{
    rect(0,0,w,h,'#1c2228');
    for(let i=0;i<h;i+=7)rect(0,i,w,3,'#39424a');
  });
  function letters(s,x,y,w,h,colour){
    a.save();a.font='100px Arial';a.textBaseline='alphabetic';a.fillStyle=colour;
    const width=[...s].reduce((n,c)=>n+a.measureText(c).width,0)+10*(s.length-1);
    a.translate(x,y+h);a.scale(w/width,h/69);
    for(const c of s){a.fillText(c,0,0);a.translate(a.measureText(c).width+10,0)}
    a.restore();
  }
  function stack(x,y,k,c){
    for(const [i,row] of ['NO','VO','TEL'].entries())letters(row,x,y+i*k*1.25,(i===2?3.16:2.27)*k,k,c);
  }
  const name=tile(0,822,765,140,()=>letters('NOVOTEL',10,15,745,109,'white'));
  const logo=tile(784,811,199,211,()=>stack(8,7,56,'white'));
  const directory=tile(776,601,94,200,(w,h)=>{
    rect(0,0,w,h,'#f6f5f1');stack(7,9,12,'#142657');
    a.fillStyle='#142657';a.font='bold 8px Arial';
    a.fillText('Liverpool',7,72);a.fillText('Paddington Village',7,82,80);
    a.font='8px Arial';a.fillText('Welcome',7,95);
  });
  const material=new T.MeshLambertMaterial({map:texture(a),alphaTest:.35,vertexColors:true});
  reflectPanes(material,[[0,256,1024,206],[0,470,768,332,.4]],.35,2.48);
  return {material,steel,rooms,lobby,fins,name,logo,directory};
}
