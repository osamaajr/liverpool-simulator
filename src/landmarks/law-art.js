import {surfaces} from './surfaces.js';
import {reflectPanes} from './glazing.js';
import {rng} from '../geom.js';

// One sheet for the anodised cassettes, deep-set office windows, door
// lettering and the four panes of skyline vinyl on Chatham Street.
export function lawArt(T){
  const base=surfaces(T),c=base.canvas(1024,1024),rand=rng(108);
  const fill=(x,y,w,h,ink)=>{c.fillStyle=ink;c.fillRect(x,y,w,h)};
  function tile(x,y,w,h,paint){
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
    paint(w,h);c.restore();
    return [(x+1)/1024,1-(y+h-1)/1024,(w-2)/1024,(h-2)/1024];
  }
  function text(str,x,y,sz,w,ink='#fff',font='Arial'){
    c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';
    c.font=sz+'px '+font;c.fillText(str,x,y,w);
  }
  function circle(x,y,r,ink){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=ink;c.fill();
  }
  function line(x,y,X,Y,w,ink){
    c.lineWidth=w;c.strokeStyle=ink;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
  }
  const skyline=tile(0,0,1024,512,()=>{
    const light=c.createLinearGradient(0,0,0,500);
    light.addColorStop(0,'#f7ebf4ed');light.addColorStop(.46,'#f4e5f2c9');light.addColorStop(1,'#ccafcdb2');
    fill(0,0,1024,512,light);
    const ink='#342d37',pale='#d4c0cf',ash='#60515f';
    text('School of Law and Social Justice',512,87,69,916,ink,'Trebuchet MS, sans-serif');
    for(let i=0;i<44;i++)fill(rand()*1024,346+rand()*112,16+rand()*65,170,'#765c7336');
    fill(196,259,87,240,'#72617144');fill(457,336,82,170,'#6a667646');
    fill(689,246,95,235,'#75617236');fill(704,235,69,12,'#75617236');
    for(let i=0;i<12;i++)fill(456,347+9*i,76,3,'#edd3d84e');
    for(let j=0;j<23;j++)fill(2+rand()*1020,434+rand()*45,68,80,ash);
    // Clock towers and arcaded stonework of the Royal Liver Building.
    fill(61,350,189,162,ink);
    for(const [x,y,k] of [[86,347,.68],[218,344,.77],[153,304,1]]){
      c.save();c.translate(x,y);c.scale(k,k);
      fill(-26,-4,52,86,ink);fill(-30,-7,60,7,ink);fill(-19,-38,38,37,ink);
      circle(0,-38,16,ink);fill(-6,-72,12,23,ink);fill(-2,-90,4,23,ink);
      circle(1,-88,4,ink);line(0,-82,8,-86,3,ink);
      circle(0,16,16,pale);line(0,16,6,5,2,ink);line(0,16,-9,12,2,ink);
      for(const s of [-1,1])fill(9*s-2,-35,4,23,pale);
      c.restore();
    }
    for(let i=0;i<13;i++)for(let j=0;j<8;j++){
      const x=67+i*14,y=364+j*18;
      fill(x,y,6,10,pale);if(j%3===0)circle(x+3,y,3,pale);
    }
    for(const x of [53,117,184,247])fill(x,346,6,160,ink);
    fill(292,421,150,90,ink);fill(340,388,54,49,ink);
    circle(367,384,23,ink);fill(363,354,8,14,ink);fill(366,340,2,20,ink);
    // Metropolitan Cathedral, Wheel of Liverpool, waterfront and Radio City Tower.
    c.beginPath();
    for(const [x,y] of [[511,471],[601,371],[601,324],[644,324],[644,371],[727,471]])c.lineTo(x,y);
    c.fillStyle=ash;c.fill();
    for(let i=0;i<9;i++)line(601+i*5.4,313,601+i*5.4,367,2,ink);
    for(let i=0;i<30;i++){
      const t=i*Math.PI/15,s=Math.sin(t),u=Math.cos(t);
      line(788,385,788+73*s,385+73*u,1.1,ink);
      circle(788+74*s,385+74*u,4,ink);
    }
    c.beginPath();c.arc(788,385,72,0,Math.PI*2);c.strokeStyle=ink;c.lineWidth=3;c.stroke();
    for(const s of [-1,1])line(788,385,788+46*s,485,6,ink);
    circle(788,385,8,ink);
    for(let i=0;i<6;i++)line(633+i*36,472,684+i*36,422+Math.abs(i-3)*6,5,ink);
    fill(941,262,13,204,ink);fill(927,255,41,16,ink);fill(920,247,55,7,ink);
    fill(936,225,24,21,ink);fill(946,191,3,52,ink);
    for(let j=0;j<18;j++)fill(524+j*29,464+rand()*20,27,56,ink);
    fill(0,493,1024,19,ink);
  });
  const panel=tile(0,512,256,256,()=>{
    const sheen=c.createLinearGradient(0,0,222,256);
    sheen.addColorStop(0,'#f4f2ee');sheen.addColorStop(.53,'#e9e8e6');sheen.addColorStop(1,'#fffaf4');
    fill(0,0,256,256,sheen);
    for(let i=0;i<255;i++)fill(i,0,1,256,rand()<.5?'#37222208':'#fff6ea0c');
    fill(1,1,254,3,'#fff8e2');fill(1,1,2,254,'#fffaef');
    fill(1,253,254,2,'#9c877a');fill(252,0,3,256,'#6b5854');
  });
  const office=Array.from({length:8},(_,i)=>tile(256+(i%4)*192,512+Math.floor(i/4)*192,192,192,()=>{
    const gradient=c.createLinearGradient(0,0,0,192);
    for(const [t,ink] of [[0,'#192130'],[.45,i<4?'#384857':'#544e48'],[1,'#69747a']])gradient.addColorStop(t,ink);
    fill(0,0,192,192,gradient);
    for(let j=0;j<4;j++)fill(10+rand()*165,131+rand()*61,59,67,'#152126aa');
    if(i%3)line(90,42,186,46,3,'#ffeac3');
    const h=[5,6,38,83,6,145,8,15][i];
    fill(0,0,192,h,'#c3bfb3');fill(0,h-3,192,4,'#888377');
    fill(0,0,192,14,'#17182270');fill(0,0,8,192,'#18192250');
  }));
  const sign=tile(0,770,250,158,()=>{
    fill(0,0,250,158,'#f8f4ef');fill(0,78,250,80,'#172f65');
    text('UNIVERSITY OF',125,21,16,204,'#172f65');
    text('LIVERPOOL',125,50,38,216,'#172f65','Georgia');
    text('School of Law',125,102,24,217);text('and Social Justice',125,131,24,225);
  });
  const frosted=tile(0,933,250,90,(w)=>{
    for(let j=0;j<8;j++)fill(0,2+j*11,w,6,'#aab7b3');
  });
  const welcome=tile(496,899,524,75,()=>{
    text('Welcome to the',262,19,24,493);
    text('School of Law and Social Justice',262,54,35,493);
  });
  const band=tile(496,978,524,44,(w,h)=>{
    fill(0,0,w,h,'#ded9cd');text('School of Law and Social Justice',w/2,h/2,27,w-24,'#514745');
  });
  const adverts=['Law Clinic','Social Justice','Student Support'].map((s,i)=>tile(259+i*77,900,72,121,()=>{
    fill(0,0,72,121,['#ed2969','#1c7c86','#284997'][i]);text(s,36,19,12,64);
    circle(36,56,23,'#fff7eac2');circle(41,48,15,'#a52e485e');
    for(let j=0;j<4;j++)fill(8,90+j*6,j===3?28:53,3,'white');
  }));
  const map=base.texture(c);
  const decals=reflectPanes(new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.38}),[[256,512,768,384]],.24);
  const vinyl=new T.MeshLambertMaterial({map,vertexColors:true,transparent:true,depthWrite:false});
  return {...base,decals,vinyl,skyline,panel,office,sign,welcome,band,adverts,frosted};
}
