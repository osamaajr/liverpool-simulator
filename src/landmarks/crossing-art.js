import {pavingTexture} from '../paving-stone.js';
import {atlas} from './surfaces.js';
import {campusArt} from './campus-art.js';
import {rng} from '../geom.js';

// Locally drawn signs, tactile tiles and road paint. The asphalt and granite
// use their own wrapping textures so joints stay aligned across the paths.
let cached;
export function crossingArt(T){
  if(cached)return cached;
  const {a,art,tile,word,rect,decals}=atlas(T),mat=campusArt(T),random=rng(20791);
  const blue='#192f71',white='#f3f3ef';
  function grain(g,w,h,amount){
    const im=g.getImageData(0,0,w,h);
    for(let i=0;i<im.data.length;i+=4){
      const k=amount*(random()-.5);
      for(let j=0;j<3;j++)im.data[i+j]+=k;
    }
    g.putImageData(im,0,0);
  }
  art.crossing=tile(0,0,1024,608,(w,h)=>{
    const stripes=['#cb4a47','#ee9148','#f6d559','#61a55e','#5587c4','#946cb0'];
    stripes.forEach((col,i)=>rect(0,i*h/6,w,h/6+1,col));
    for(const [i,col] of ['#353539','#93634d','#80c4de','#f1bcca','#f4f0eb','#f4d456'].entries()){
      const x=595-i*61;
      a.beginPath();a.moveTo(0,h/2-x*.65);a.lineTo(x,h/2);a.lineTo(0,h/2+x*.65);
      a.closePath();a.fillStyle=col;a.fill();
    }
    a.strokeStyle='#874288';a.lineWidth=16;a.beginPath();a.arc(96,h/2,57,0,Math.PI*2);a.stroke();
    // Wear on the two wheel tracks.
    for(let i=0;i<29000;i++){
      const x=random()*w,y=random()*h;
      a.fillStyle=Math.abs(Math.abs(x-w/2)-184)<61?'#645b514d':'#eee8de41';
      a.fillRect(x,y,1+random()*3,1+random()*6);
    }
    grain(a,w,h,54);
  });
  art.tactile=tile(1032,0,224,608,(w,h)=>{
    rect(0,0,w,h,'#cfb684');
    for(let x=0;x<w;x+=14)for(let y=0;y<h;y+=13.215){
      for(const [o,col] of [[1,'#84734f'],[-.6,'#efdda6'],[0,'#d3ba8a']]){
        a.beginPath();a.arc(x+7+o,y+6.6+o,3.3,0,7);a.fillStyle=col;a.fill();
      }
    }
    for(let i=0;i<3;i++)rect(w*i/3,0,1,h,'#8d7f64');
    for(let i=0;i<8;i++)rect(0,h*i/8,w,1,'#8d7f64');
  });
  art.crown=tile(1264,0,776,484,(w,h)=>{
    rect(0,0,w,h,blue);rect(21,19,w-42,h-38,'#1d4083');
    word('UNIVERSITY OF LIVERPOOL',39,55,22,480);
    rect(12,104,543,148,white);rect(16,108,535,140,blue);
    rect(312,248,461,154,white);rect(316,252,453,146,blue);
    word('CROWN',51,182,113,469);word('PLACE',334,330,113,402);
    for(const [i,s] of ['Your home','away from home','at the heart','of campus.'].entries())
      word(s,265,287+33*i,29,234,'#f4ac87','bold @px Arial','right');
  });
  art.warning=tile(1264,496,399,616,(w,h)=>{
    rect(0,0,w,h,'#e3e4df');rect(0,360,w,256,blue);
    word('UNIVERSITY OF LIVERPOOL',24,38,16,334,blue);
    word('Peach Street Car Park',22,90,35,350,blue);
    rect(0,124,w,239,'#bd3c35');word('CAUTION!',40,168,60,333);
    rect(12,205,375,148,'#c7beaf');
    for(const [x,y,l,d] of [[19,209,100,54],[143,207,72,61],[254,250,95,32],[303,217,53,26],[85,299,105,48],[229,296,62,43]]){
      rect(x,y,l,d,'#777980');rect(x+3,y+3,l-9,d-11,'#f2f1e7');
    }
    rect(15,277,217,9,'#cc5149');rect(219,211,12,136,'#cc5149');
    word('PEDESTRIANS',25,418,36,351);
    word('Please use the footway',25,470,25,348);
    word('and take care at the barriers.',25,504,25,343);
    rect(21,556,352,3,white);
  });
  art.chad=tile(1676,496,366,545,(w,h)=>{
    rect(0,0,w,h,white);rect(0,223,w,h-223,blue);
    word('UNIVERSITY OF LIVERPOOL',22,42,18,312,blue);
    word('Chadwick Building',22,131,36,319,blue);
    word('207',22,183,29,117,blue);
    word('Lecture Theatres',22,272,28,319);word('Barkla and Rotblat',22,312,26,317);
    word('CENTRAL CAMPUS',21,h-32,20,316);
  });
  art.flyer=tile(1040,626,208,335,(w,h)=>{
    rect(0,0,w,h,'#413351');
    for(const [i,s] of ['FRESHERS','MARKET','ON CAMPUS'].entries())word(s,12,27+i*31,31,184,'#f9d966');
    for(let i=0;i<13;i++)rect(12+random()*134,124+random()*136,15,53,['#f7d789','#cf6a55','#619d9f'][i%3]);
    word('LIVERPOOL',16,313,23,170);
  });
  art.permit=tile(1264,1132,406,348,(w,h)=>{
    rect(0,0,w,h,blue);
    rect(14,14,w-28,55,white);
    word('UNIVERSITY OF LIVERPOOL',25,43,24,w-50,blue);
    rect(25,88,122,124,'#245e9d');
    word('P',49,157,117,88);
    word('13.2',170,154,96,213);
    rect(25,237,w-50,3,white);
    word('Permit holders only',25,288,41,w-50);
  });
  art.drain=tile(1053,986,170,264,(w,h)=>{
    rect(0,0,w,h,'#363c40');rect(8,8,w-16,h-16,'#191d20');
    for(let i=0;i<12;i++)rect(11,13+i*21,w-22,6,'#5c5957');
    rect(81,12,8,h-24,'#5c5957');
  });
  // Vertical limestone strips and weather staining below the theatre coping.
  art.stone=tile(0,622,1024,866,(w,h)=>{
    rect(0,0,w,h,'#a9a8a2');
    for(let i=0;i<32;i++){
      const x=i*32;
      for(let y=-random()*165;y<h;y+=165){
        const v=187+random()*21;
        rect(x+.7,y+.7,31,164,'rgb('+[v,v-1,v-5]+')');
        rect(x+1,y+1,1,163,'#ffffff3a');
      }
      for(let j=0;j<96;j++)rect(x+random()*32,random()*h,.8,24+random()*243,'#40362d0a');
      rect(x,0,random()*14,random()*94,'#38332e14');
    }
    const shade=a.createLinearGradient(0,0,0,147);
    shade.addColorStop(0,'#2d272558');shade.addColorStop(.32,'#2d272513');shade.addColorStop(1,'#2d272500');
    rect(0,0,w,147,shade);
  });
  function field(kind){
    const g=mat.canvas(512,512),fill=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
    fill(0,0,512,512,kind==='asphalt'?'#656468':'#976854');
    if(kind==='chip')for(let j=0;j<26000;j++){
      const v=100+random()*118;
      fill(random()*512,random()*512,1+random()*5,1+random()*4,'rgb('+[v,v-44,v-61]+')');
    }
    grain(g,512,512,52);
    const m=new T.MeshLambertMaterial({vertexColors:true,map:mat.texture(g)});
    m.userData.uv=true;
    m.map.userData.paving=true;
    m.map.userData.footing=kind==='chip'?'mulch':'asphalt';
    m.map.repeat.setScalar(kind==='chip' ? .39 : .19);
    return m;
  }
  const flags=new T.MeshLambertMaterial({map:pavingTexture('blocks'),vertexColors:true});
  flags.userData.uv=true;
  return cached={...mat,art,decals,flags,asphalt:field('asphalt'),chip:field('chip')};
}
