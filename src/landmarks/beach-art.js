import {crossingArt} from './crossing-art.js';
import {campusArt} from './campus-art.js';
import {rng} from '../geom.js';

function sandMaterial(T,{canvas,texture}){
  const g=canvas(1024,1024),r=rng(463),n=1024;
  g.fillStyle='#debe97';g.fillRect(0,0,n,n);
  // Short dragged ridges and paired heel/toe depressions. Shade the
  // northern lip of each impression and catch light on the opposite rim.
  function mark(x,y,a,b,t,alpha){
    const shade=g.createLinearGradient(x,y-b,x,y+b);
    shade.addColorStop(0,'#fff3cd');shade.addColorStop(.2,'#835739');
    shade.addColorStop(.58,'#b48056');shade.addColorStop(.91,'#ffe2b6');
    shade.addColorStop(1,'#ebce97');
    g.beginPath();g.ellipse(x,y,a,b,t,0,2*Math.PI);
    g.fillStyle=shade;g.globalAlpha=alpha;g.fill();
  }
  for(let i=0;i<11500;i++){
    const size=1+r()**3*14;
    const x=r()*n,y=r()*n,a=size*(.8+r()),b=size*(.29+r()*.72),t=r()*Math.PI;
    mark(x,y,a,b,t,.21+r()*.57);
    if(size>8)mark(x+r()*7,y-b*.63,a*.76,b*.39,t,.54);
  }
  for(let i=0;i<135;i++){
    const x=r()*n,y=r()*n,t=r()*Math.PI*2,a=.72+.5*r(),s=Math.sin(t)*a,c=Math.cos(t)*a;
    mark(x,y,4.7*a,6.2*a,t,.54);
    mark(x+12*s,y-12*c,6.8*a,8.9*a,t,.57);
    for(let j=-2;j<3;j++)mark(x+22*s+j*2.65*c,y-22*c+j*2.65*s,1.25,1.64,t,.49);
  }
  // Use the shaded depressions for fine relief as well as colour.
  // Running grain is drawn afterwards so specks don't become spikes.
  const relief=texture(g);
  const grain=canvas(n,n);
  const p=g.getImageData(0,0,n,n);
  for(let i=0;i<p.data.length;i+=4){
    const v=(r()+r()-1)*49;
    for(let j=0;j<3;j++)p.data[i+j]+=v;
  }
  grain.putImageData(p,0,0);
  const mat=new T.MeshLambertMaterial({map:texture(grain),bumpMap:relief,bumpScale:.029,vertexColors:true});
  mat.userData.uv=true;
  return mat;
}

// The net is a curved, two-sided surface. Mipmaps let the strands recede
// without a solid wall or thousands of individual wires in the distance.
function netMaterial(T,{canvas,texture}){
  const g=canvas(128,128);
  g.fillStyle='white';
  for(let i=0;i<4;i++){
    g.fillRect(15+i*32,0,2.02,128);g.fillRect(0,15+i*32,128,2.02);
    for(let j=0;j<4;j++)g.fillRect(14.25+i*32,14.25+j*32,3.52,3.52);
  }
  const net=new T.MeshLambertMaterial({vertexColors:true,map:texture(g),transparent:true,side:T.DoubleSide,depthWrite:false});
  net.userData.uv=true;net.forceSinglePass=true;
  return net;
}

// Weathered posts and retaining boards have a much lighter, greyer
// finish than the fresh planks used in the growing beds.
function paleWood(T,{canvas,texture}){
  const g=canvas(512,128),r=rng(1859);
  g.fillStyle='#c4b597';g.fillRect(0,0,512,128);
  for(let i=0;i<920;i++){
    g.fillStyle=['#463d2e1c','#f6f4dc2f','#69584425'][i%3];
    g.fillRect(r()*512-72,r()*128,37+r()*144,r()*2);
  }
  const mat=new T.MeshLambertMaterial({map:texture(g),vertexColors:true});
  mat.userData.tileSize=[2.2,.51];
  return mat;
}

function signs(T,common){
  const g=common.canvas(1024,1024),ink='#17213e',white='#fcfcf8';
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  function word(s,x,y,h,w,col=ink,bold=false){
    g.fillStyle=col;g.font=(bold?'bold ':'')+h+'px Arial';g.fillText(s,x,y,w);
  }
  function logo(x,y,w){
    const [u,v,W,H]=campusArt(T).art.brand;
    g.drawImage(campusArt(T).decals.map.image,u*2048,(1-v-H)*2048,W*2048,H*2048,x,y,w,w*H/W);
  }
  const tile=(x,y,w,h)=>[(x+1)/1024,1-(y+h-1)/1024,(w-2)/1024,(h-2)/1024];
  rect(0,0,1024,512,white);
  logo(32,36,493);rect(544,34,3,177,'#8f9297');
  for(const [i,s] of ['M A T E R I A L S','I N N O V A T I O N','F A C T O R Y'].entries())word(s,568,88+47*i,34,421);
  for(const [i,s] of ['51 OXFORD STREET','LIVERPOOL','L7 3NY'].entries())word(s,662,252+i*28,25,316);
  for(const [i,s] of ['PEDESTRIAN','ENTRANCE'].entries())word(s,157,435+33*i,27,226);
  word('VISITORS DROP OFF POINT',531,435,27,404);
  word('& GOODS ENTRANCE',553,468,27,345);
  g.lineWidth=6;g.strokeStyle=ink;
  for(const p of [[[92,430],[112,410],[132,430]],[[112,411],[112,463],[149,463]],
    [[872,459],[960,459]],[[939,438],[960,459],[939,480]]]){
    g.beginPath();for(const [x,y] of p)g.lineTo(x,y);g.stroke();
  }
  g.beginPath();g.moveTo(0,360);g.lineTo(151,512);g.lineTo(92,512);g.lineTo(0,420);g.fill();
  // Reverse the lockup on the two dark gate signs.
  g.save();g.filter='brightness(0) invert(1)';logo(24,571,484);g.restore();
  g.globalCompositeOperation='destination-over';
  rect(0,518,1024,235,ink);g.globalCompositeOperation='source-over';
  for(const [i,s] of ['MATERIALS','INNOVATION','FACTORY'].entries())word(s,574,594+53*i,44,414,white);
  for(const [k,lines] of [['Sydney Jones Library','Oliver Lodge Building','Sport and Fitness Centre','Central Teaching Hub','Myrtle Street'],
    ['Grove Street','Crown Street','Crown Place','Life Sciences','Brownlow Hill']].entries()){
    for(const [i,label] of lines.entries()){
      const x=k*512,y=760+52*i;
      rect(x,y,510,49,'#153883');word(k?'→':'←',x+12,y+36,36,48,white);
      word(label,x+72,y+35,27,420,white);
    }
  }
  return {art:{board:tile(0,0,1024,512),gate:tile(0,518,1024,235),west:tile(0,760,510,258),
    east:tile(512,760,510,258)},decals:new T.MeshLambertMaterial({map:common.texture(g),vertexColors:true})};
}
function bedMarker(T,{canvas,texture}){
  const g=canvas(512,104);
  g.fillStyle='#33755b';g.fillRect(0,0,512,104);
  for(let k=0;k<19;k++){
    g.fillStyle=k%2?'#16221428':'#bedb9e33';
    g.fillRect(k*57%399,k*57%102,183,2);
  }
  g.font='italic 64px Georgia';g.fillStyle='#fff5d9';g.fillText('I Wet My Plants',19,73,474);
  return new T.MeshLambertMaterial({map:texture(g),vertexColors:true});
}
export function beachArt(T){
  const shared=crossingArt(T);
  const net=netMaterial(T,shared),catchMesh=net.clone();
  // The heavier black playing net and light green ball stop share one
  // strand texture. Keep the latter see-through at street distances.
  catchMesh.opacity=.43;
  return {...shared,...signs(T,shared),fence:paleWood(T,shared),marker:bedMarker(T,shared),
    sand:sandMaterial(T,shared),net,catchMesh};
}
