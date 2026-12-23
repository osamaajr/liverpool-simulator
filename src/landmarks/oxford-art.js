// The directory uses the same footprints as the playable map. Keep it
// legible at street level without bundling photographs or external tiles.
import {campusArt} from './campus-art.js';

export function oxfordArt(T,data,mat){
  const g=mat.canvas(1024,1024),art={};
  const navy='#172f66',blue='#153dab',white='#f7f6f0',amber='#efc876';
  function region(name,x,y,w,h,draw){
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();draw();g.restore();
    art[name]=[(x+1)/1024,1-(y+h-1)/1024,(w-2)/1024,(h-2)/1024];
  }
  function fill(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
  function text(str,x,y,size,w,c=white,font='bold'){
    g.font=font+' '+size+'px Arial';g.fillStyle=c;g.fillText(str,x,y,w);
  }
  const brand=campusArt(T);
  function crest(x,y,w){
    const [u,v,s,t]=brand.art.brand;
    g.drawImage(brand.decals.map.image,u*2048,(1-v-t)*2048,s*2048,t*2048,x,y,w,w*t/s);
  }
  region('directory',0,0,518,736,()=>{
    fill(0,0,518,736,blue);fill(0,0,518,146,white);
    crest(22,15,213);text('Campus map',22,121,43,463,navy);
    fill(17,168,309,462,white);fill(342,168,157,462,white);
    g.save();g.beginPath();g.rect(23,178,296,442);g.clip();
    for(const b of data.buildings){
      g.beginPath();
      for(const ring of b.rings){
        for(let j=0;j<ring.length;j+=2)g.lineTo(171+(ring[j]-77)*.514,401+(ring[j+1]-353)*.514);
        g.closePath();
      }
      g.fillStyle=b.id==='w42729313'?blue:'#8999ae';g.fill('evenodd');
    }
    g.beginPath();g.arc(171,401,9,0,Math.PI*2);g.fillStyle='#f3492f';g.fill();
    g.restore();
    text('Campus index',354,201,18,131,navy);
    const places=['502 Teaching Hub','Abercromby Square','Architecture','Arts','Guild of Students','Management School',
      'Oliver Lodge','Peach Street','Sports and Fitness','Sydney Jones','University Square','Victoria Gallery'];
    for(let i=0;i<places.length;i++){
      text(places[i],355,232+i*31,14,127,navy,'normal');
      fill(356,239+i*31,128,1,'#adbccc');
    }
    text('Oxford Street',21,681,27,459);text('University of Liverpool',21,713,18,471,white,'normal');
  });
  region('sports',524,0,344,736,()=>{
    fill(0,0,344,736,blue);fill(0,0,344,323,white);crest(22,31,258);
    text('Sports and',21,202,51,298,navy,'normal');text('Fitness Centre',21,264,51,299,navy,'normal');
    text('↑',22,377,49,69,amber);
    for(const [i,s] of ['Gym','Sports Playing Facilities','Sports Halls','Squash Courts','Swimming Pool','','Greenbank Sports'].entries())
      text(s,22,414+36*i,22,303);
    text('UNIVERSITY OF LIVERPOOL',43,705,16,264);
  });
  region('blister',0,744,208,208,()=>{
    fill(0,0,208,208,'#57595d');fill(2,2,204,204,'#7c7e82');
    for(let i=0;i<6;i++)for(let j=0;j<6;j++)for(const [d,col] of [[2,'#4f5154'],[-1.2,'#bbbdc0'],[0,'#85878b']]){
      g.beginPath();g.arc(18+34.4*i,18+34.4*j+d,6.7,0,2*Math.PI);g.fillStyle=col;g.fill();
    }
  });
  region('bus',876,0,148,305,()=>{
    fill(0,0,148,305,'#935751');g.textAlign='center';g.scale(1,2.14);
    text('BUS',74,61,63,126,amber);text('STOP',74,126,63,133,amber);
  });
  region('oxford',221,934,522,90,()=>{
    fill(0,0,522,90,white);
    text('OXFORD STREET',18,71,69,488,'#283140');
  });
  region('banner',753,742,167,280,()=>{
    fill(0,0,167,280,'#15948b');fill(0,0,167,49,navy);
    text('LIVERPOOL',8,32,23,147);
    text('Our campus',9,111,24,149);text('Our city',9,145,24,149);
    for(let j=0;j<6;j++)fill(7,201+j*10,112+j%3*18,3,'#9ad1c7');
  });
  region('noCycles',875,327,146,154,()=>{
    fill(0,0,146,154,blue);g.textAlign='center';
    text('Pedestrian',73,47,24,135);text('area',73,81,24,124);text('Cyclists dismount',73,129,17,137);
  });
  art.material=new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true,alphaTest:.44});
  return art;
}

// Staggered Yorkstone flags, with the same course height across both
// landings. UVs are in metres so corners meet without stretching the joints.
export function oxfordFlags(T,mat,random){
  const g=mat.canvas(1024,1024);
  g.fillStyle='#877e71';g.fillRect(0,0,1024,1024);
  for(let row=0;row<16;row++)for(let i=-1;i<8;i++){
    const x=i*128+(row%2)*64,y=row*64,v=178+Math.floor(random()*17);
    g.fillStyle='rgb('+[v+8,v-1,v-17+Math.floor(random()*7)]+')';
    g.fillRect(x+.58,y+.58,126.86,62.86);
    g.fillStyle='#faf5ee60';g.fillRect(x+1,y+1,126,1);
    g.fillStyle='#433b322e';g.fillRect(x+1,y+62,126,1);
    for(let j=0;j<16;j++){
      g.fillStyle=j%2?'#fff2':'#3222';
      g.fillRect(x+random()*126,y+random()*63,1.2,1.1);
    }
  }
  const image=g.getImageData(0,0,1024,1024);
  for(let i=0;i<image.data.length;i+=4){
    const v=(random()-.5)*18;
    for(let k=0;k<3;k++)image.data[i+k]+=v;
  }
  g.putImageData(image,0,0);
  const map=mat.texture(g);map.repeat.setScalar(1/7.2);
  const flags=new T.MeshLambertMaterial({map,vertexColors:true});
  flags.userData.uv=true;
  return flags;
}
