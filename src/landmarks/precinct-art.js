import {atlas,surfaces} from './surfaces.js';
import {reflectPanes} from './glazing.js';
import {rng} from '../geom.js';

export function precinctArt(T){
  const mat=surfaces(T),{a,tile,art,rect,word,decals}=atlas(T,5),r=rng(303);
  reflectPanes(decals,[[0,0,2048,646]],.37,2.65);
  art.window=Array.from({length:8},(_,j)=>tile(256*j+2,2,252,641,(w,h)=>{
    const g=a.createLinearGradient(0,0,0,h);
    g.addColorStop(0,j%2?'#98b5b2':'#769495');g.addColorStop(.66,'#365053');g.addColorStop(1,'#1e3336');
    rect(0,0,w,h,g);
    rect(0,0,w,35,'#26373c89');rect(0,42,w,5,'#20383769');
    rect(0,h-120,w,10,'#1c2c2e85');
    if(j%3===1){
      rect(0,0,w,279,'#a0ada482');
      for(let y=0;y<274;y+=7)rect(0,y,w,2,'#1f302c40');
    }else{
      rect(58+j*6,107,112,5,'#ffefbeab');
      rect(45,107,7,424,'#28383647');
    }
    for(let k=0;k<15;k++){
      const x=k*18;
      rect(x,365+r()*111,18,317,'#1d373448');
    }
    a.fillStyle='#b6cbd52a';a.beginPath();a.moveTo(0,0);a.lineTo(w,0);
    a.lineTo(w,171+j*34);a.lineTo(0,306+j*34);a.fill();
  }));
  art.lsp=tile(0,652,1400,182,(w,h)=>{
    const ink='#252a2d';
    a.lineWidth=6;a.strokeStyle=ink;
    for(let j=0;j<3;j++){
      a.beginPath();a.ellipse(96,91,79,34,j*Math.PI/3-.43,0,2*Math.PI);a.stroke();
    }
    word('LIVERPOOL',206,93,99,473,ink,'@px Arial');
    word('SCIENCE PARK',689,93,99,695,ink);
  });
  art.sign=tile(1416,653,375,576,(w,h)=>{
    rect(0,0,w,h,'#143361');rect(9,146,w-18,321,'#e6e4d8');
    word('Liverpool John Moores',22,57,29,327);word('University',22,97,29,330);
    for(const [j,t] of ['Astrophysics','Research','Institute'].entries())word(t,28,224+60*j,48,314,'#213856');
    word('iC2',22,522,46,91);word('LIVERPOOL SCIENCE PARK',112,522,18,246);
  });
  art.stop=tile(1804,657,230,230,()=>{
    rect(0,0,230,230,'#f3eee7');
    a.fillStyle='#ca3029';a.beginPath();a.arc(115,115,108,0,Math.PI*2);a.fill();
    word('STOP',18,119,77,194);
  });
  art.parking=tile(1804,910,232,229,()=>{
    rect(0,0,232,229,'#1d3555');
    word('Liverpool Science Park',12,46,21,206);
    word('Private parking',12,102,24,206);
    word('Permit holders only',12,132,18,206);
    word('iC2',12,198,19,100);
  });
  art.lease=tile(1,839,1388,548,(w,h)=>{
    for(const [i,t] of ['OFFICE & LAB SPACE','AVAILABLE HERE'].entries())word(t,21,104+i*156,139,1341,'#deece1');
    word('sciontec.co.uk',22,425,128,1012,'#cddbd4','@px Arial');
  });
  art.ljmu=tile(1416,1241,630,225,(w,h)=>{
    rect(0,0,w,h,'#183654');
    word('LIVERPOOL',30,51,56,550,'#eceadf','@px Georgia');
    word('JOHN MOORES',30,115,62,556,'#eceadf','bold @px Georgia');
    word('U N I V E R S I T Y',30,178,40,546);
  });
  // Buff limestone has finer bedding lines than the granite plinth.
  const g=mat.canvas(1024,512);
  g.fillStyle='#b4aca0';g.fillRect(0,0,1024,512);
  for(let j=0;j<6;j++)for(let i=0;i<6;i++){
    g.fillStyle='hsl(33,18%,'+(79+r()*4)+'%)';
    g.fillRect(i*1024/6,j*512/6,170.1,84.76);
  }
  const raw=g.getImageData(0,0,1024,512);
  for(let i=0;i<raw.data.length;i+=4){
    const k=r()*19-10;
    for(let j=0;j<3;j++)raw.data[i+j]+=k;
  }
  g.putImageData(raw,0,0);
  const stone=new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true});
  stone.userData.tileSize=[5.64,2.82];
  return {...mat,decals,art,stone,granite:stone};
}
