import {rng} from '../geom.js';

// Sawn cedar, with staggered joints. The UVs on the tapered walls are
// measured from the plinth, so even the shortest return has level courses.
export function practiceArt(T,mat){
  const rand=rng(1744),g=mat.canvas(1024,512);
  for(let i=0;i<32;i++){
    const y=i*16,cut=128+Math.floor(780*rand());
    const value=rand()*34-17;
    for(const [u,v] of [[0,cut],[cut,1024]]){
      const f=value+rand()*21-10;
      g.fillStyle='rgb('+[151+f,97+f,65+f]+')';g.fillRect(u,y,v-u,16);
      for(let k=0;k<46;k++){
        g.fillStyle=rand()<.5?'#381d1033':'#ffdfac35';
        g.fillRect(u+rand()*(v-u),y+rand()*15,14+rand()*202,.49+rand()*.7);
      }
      g.fillStyle='#412519cc';g.fillRect(u,y,1.1,16);
    }
    g.fillStyle='#452d21';g.fillRect(0,y,1024,1.47);
    g.fillStyle='#ffdeb277';g.fillRect(0,y+1.46,1024,.95);
    for(let j=17;j<1024;j+=64){
      g.fillStyle='#40271bb0';g.fillRect(j,y+5,1.23,1.23);g.fillRect(j,y+12,1.23,1.23);
    }
  }
  const cedar=new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true});
  cedar.userData.uv=true;
  const ink=mat.canvas(1024,512),cream='#fffbee',navy='#183966';
  const tile=(x,y,w,h)=>[x/1024,1-(y+h)/512,w/1024,h/512];
  function word(text,x,y,w,font,colour=cream){
    ink.fillStyle=colour;ink.font=font;ink.textAlign='center';ink.textBaseline='middle';
    ink.save();ink.translate(x,y);ink.scale(w/ink.measureText(text).width,1);ink.fillText(text,0,0);ink.restore();
  }
  // Raised silver wordmark, fine shield outline, book and Liver birds.
  ink.strokeStyle=cream;ink.lineWidth=4;
  ink.beginPath();ink.moveTo(14,22);ink.lineTo(171,22);ink.quadraticCurveTo(179,175,92,215);
  ink.quadraticCurveTo(7,175,14,22);ink.stroke();
  for(const [x,y] of [[55,60],[129,60],[92,158]]){
    ink.save();ink.translate(x,y);
    ink.fillStyle=cream;ink.beginPath();ink.moveTo(-17,4);
    for(const p of [[-23,-13],[-32,-15],[-19,-21],[-10,-16],[-9,-7],[4,-12],[30,-11],
      [18,-5],[26,-3],[14,2],[23,5],[9,9],[17,20],[3,15],[-7,12],[-10,19]])ink.lineTo(...p);
    ink.fill();ink.restore();
  }
  for(const x of [47,94]){
    ink.fillStyle=cream;ink.fillRect(x,94,43,26);
    word(x===47?'FIAT':'LUX',x+21,108,36,'bold 14px Georgia',navy);
  }
  word('U N I V E R S I T Y   O F',608,48,758,'bold 44px Georgia');
  ink.fillStyle=cream;ink.fillRect(219,78,778,4);
  word('LIVERPOOL',607,160,790,'154px Georgia');
  word('VETERINARY PRACTICE',512,305,990,'88px Georgia');
  const logo=tile(0,0,1024,360);
  ink.fillStyle=navy;ink.fillRect(4,372,268,64);
  word('Entrance',138,405,205,'bold 44px Arial');
  word('Reception',485,406,346,'bold 58px Arial','#2c3339');
  word('Welcome to',835,394,174,'bold 26px Arial',navy);
  word('Veterinary Practice',835,426,286,'bold 31px Arial',navy);
  ink.fillStyle=navy;ink.fillRect(6,454,308,52);
  word('Automatic door',160,481,276,'bold 31px Arial');
  const material=new T.MeshLambertMaterial({map:mat.texture(ink),vertexColors:true,alphaTest:.37});
  // Resolve the folded metal seams through mipmaps. Narrow individual
  // cylinders break up into a moving ripple at the usual flight height.
  const roof=mat.canvas(256,512);
  for(let k=0;k<8;k++){
    const y=k*64,grad=roof.createLinearGradient(0,y,0,y+64);
    for(const [at,c] of [[0,'#cbd0d0'],[.025,'#e1e5e5'],[.044,'#858f92'],[.079,'#9ea6a7'],
      [.18,'#b6bcbd'],[.68,'#bfc4c4'],[1,'#aeb6b8']])grad.addColorStop(at,c);
    roof.fillStyle=grad;roof.fillRect(0,y,256,64);
    roof.fillStyle='rgba(49,58,60,'+.058*rand()+')';roof.fillRect(0,y,256,64);
  }
  const zinc=new T.MeshLambertMaterial({map:mat.texture(roof),vertexColors:true});
  zinc.userData.uv=true;
  return {cedar,zinc,material,logo,entrance:tile(4,372,268,64),desk:tile(303,368,365,79),
    welcome:tile(685,369,306,79),automatic:tile(6,454,308,52)};
}
