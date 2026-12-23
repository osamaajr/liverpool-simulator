// Hand-laid flags across the court, fine square setts beside the steps,
// and light, speckled aggregate under the ring of pleached trees.
import * as T from 'three';
import {rng} from './geom.js';

export function courtSurface(type){
  const flags=type==='flags',gravel=type==='gravel';
  const size=flags?1024:512,metres=flags?9.6:gravel?2.16:4.32;
  const r=rng(flags?1849:gravel?1942:2355);
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const c=canvas.getContext('2d');
  c.fillStyle=gravel?'#b8b09e':'#918877';c.fillRect(0,0,size,size);
  if(gravel){
    // Light chips with a scattering of darker grains.
    for(let i=0;i<38700;i++){
      const x=size*r(),y=size*r(),b=.49+1.57*r();
      c.fillStyle=['#ddd7ca','#b5ae9f','#d2cbbd','#ebe6da','#a49c91','#c8c2b1','#8e887d'][i%7];
      c.beginPath();c.ellipse(x,y,b,.71*b,Math.PI*r(),0,Math.PI*2);c.fill();
    }
  }else{
    const palette=flags?['#cbbba4','#d1c3ad','#baafa0','#c3b7a7','#cabbac','#c4b5a2','#cec2b1','#baa891','#d0c1ac']:
      ['#c1b9ac','#c4bdb3','#d0c7ba','#c2b8ae','#c7bfb2','#b7b1a7','#c5b9ab'];
    const unit=size/(flags?40:20);
    for(let j=0;j<20;j++){
      const y=j*size/20,h=size/20;
      let used=0;
      const shift=flags?((j%2)*1.5+Math.floor(3*r())):0;
      while(used<(flags?40:20)){
        const remaining=40-used;
        let n=flags?Math.min(remaining,2+Math.floor(4*r())):1;
        if(flags&&remaining-n===1)n=remaining;
        const u=(used-shift)*unit,w=n*unit;
        const col=palette[Math.floor(r()*palette.length)];
        for(const x of u<0?[u,u+size]:[u]){
          c.fillStyle=col;c.fillRect(x+.43,y+.49,w-.77,h-.82);
          c.fillStyle='#fffbed68';c.fillRect(x+1,y+1,w-1,.75);
          c.fillStyle='#76685738';c.fillRect(x+w-1.21,y+.65,.74,h-1);
        }
        used+=n;
      }
    }
  }
  const data=c.getImageData(0,0,size,size);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const k=(x+y*size)*4,u=x*2*Math.PI/size,v=y*2*Math.PI/size;
    const grain=(r()-.5)*(gravel?47:24)+(r()-.5)*13;
    const shade=grain+3*Math.sin(6*u+3*v)*Math.cos(5*v)+2*Math.sin(14*v-9*u);
    for(let i=0;i<3;i++)data.data[k+i]+=shade;
  }
  c.putImageData(data,0,0);
  const map=new T.CanvasTexture(canvas);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;
  map.repeat.setScalar(1/metres);map.anisotropy=8;
  return new T.MeshLambertMaterial({map,side:T.DoubleSide});
}
