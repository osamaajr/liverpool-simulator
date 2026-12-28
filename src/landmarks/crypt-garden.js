// Lower court, service access and the bank between IC2 and Lutyens' west wall.
import {grove} from './precinct-trees.js';
import {rng} from '../geom.js';
import {broadleafTexture} from '../planting.js';
import {hillFront,kerbAt} from './brownlow-plan.js';
import {line} from './exterior.js';
import {westFace,bank,bankHeight,stairStart,stairEnd,stairAxis,run,risers,stairMids,stairLevel,
  lower,drive,spur,gardenPath} from './precinct-plan.js';

const iron=0x252b2e,metal=0x929493;
function court(T,m,mat){
  const {w,d,x,z}=bank,scale=17,rand=rng(4893);
  const ctx=mat.canvas(w*scale,d*scale);
  ctx.scale(scale,scale);ctx.translate(-x,-z);
  ctx.fillStyle='#81904d';ctx.fillRect(x,z,w,d);
  for(let i=0;i<1900;i++){
    ctx.fillStyle=i%3?'#37461d0e':'#e1d66c10';
    ctx.beginPath();ctx.arc(x+rand()*w,z+rand()*d,rand()*1.98,0,Math.PI*2);ctx.fill();
  }
  function strip(seq,width,color){
    ctx.beginPath();ctx.moveTo(...seq[0]);for(const p of seq.slice(1))ctx.lineTo(...p);
    ctx.lineJoin='round';ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
  }
  ctx.lineCap='round';
  strip(gardenPath,2.71,'#79796a');strip(gardenPath,2.48,'#c9c2b0');
  const wall=(s,v)=>westFace.xy(s,v);
  strip([wall(-9,1.64),wall(42,1.64)],4.2,'#a39885');
  for(let i=-7;i<=42;i+=.72)strip([wall(i,.18),wall(i,3.73)],.036,'#736c5d');
  for(let i=1;i<=3.7;i+=.63)strip([wall(-7,i),wall(42,i)],.044,'#746e62');
  strip([wall(14,3.2),wall(30,3.2)],5.52,'#8d877c');
  strip([wall(16,3.2),wall(28.1,3.2)],5.38,'#b5ad9d');
  for(let i=13.74;i<=30.5;i+=1.83)strip([wall(i,1),wall(i,5.59)],.065,'#847e6e');
  for(let i=1;i<6;i+=1.09)strip([wall(14.3,i),wall(30,i)],.06,'#918978');
  strip([wall(28.65,2),wall(28.65,8.3)],4.5,'#a89f8c');
  strip([wall(-9,stairAxis),wall(4,stairAxis)],2.65,'#aba295');
  for(const [seq,width] of [[spur,4.14],[drive,4.87]]){
    strip(seq,width+.34,'#8b826f');strip(seq,width+.21,'#d0c6b0');strip(seq,width,'#b0a592');
  }
  strip([[-172,87.2],[-169.8,106.7],[-169.7,112]],6.6,'#b2a994');
  strip([[-172,117.1],[-169.8,113.35],[-166,113.4]],4.25,'#81786a');
  // Shade at the feet of the walls and across the gravel hardstanding.
  for(let j=0;j<7;j++)strip([wall(-7,0),wall(42,0)],3.18-j*.36,'#32252518');
  for(let i=0;i<13;i++)strip([[-170.4,102],[-167.1,143]],4.9-i*.29,'#2530290c');
  const raw=ctx.getImageData(0,0,w*scale,d*scale);
  for(let i=0;i<raw.data.length;i+=4){
    const q=35*(rand()-.5);for(let k=0;k<3;k++)raw.data[i+k]+=q;
  }
  ctx.putImageData(raw,0,0);
  const ground=new T.MeshLambertMaterial({map:mat.texture(ctx),vertexColors:true});
  ground.userData.uv=true;
  const geo=new T.PlaneGeometry(w,d,w,d).rotateX(-Math.PI/2).translate(x+w/2,0,z+d/2);
  const pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setY(i,bankHeight(pos.getX(i),pos.getZ(i)));
  geo.computeVertexNormals();
  m.solid(geo,0,0,0,1,1,1,0xffffff,ground);
}

function steps(m,mat){
  const {box,rod,obstacle}=m;
  m.orient(westFace);
  const tread=(start,end,y)=>{
    const x=(start+end)/2,width=end-start;
    box(x,y-.326,stairAxis,width,.526,2.53,0x746e65);
    box(x,y-.033,stairAxis,width+.01,.065,2.59,0xb1aca1,mat.granite);
    box(end-.013,y-.015,stairAxis,.04,.03,2.59,0xcac4b4);
  };
  for(const start of [stairStart,stairMids[1]])for(let i=0;i<risers/2;i++){
    const u=start+i*run;
    tread(u,u+run,stairLevel(u));
  }
  tread(stairStart-1.29,stairStart,.012);
  tread(...stairMids,lower/2);
  tread(stairEnd,stairEnd+.82,lower+.01);
  for(const side of [-1,1]){
    const v=stairAxis+side*1.245;
    const corners=[[stairStart-.58,0],[stairStart,0],[stairMids[0],lower/2],
      [stairMids[1],lower/2],[stairEnd,lower],[stairEnd+.5,lower]];
    for(let k=1;k<corners.length;k++){
      const [u,y]=corners[k-1],[U,Y]=corners[k],l=U-u;
      for(const h of [.12,1.04])rod(u,y+h,v,U,Y+h,v,.032,iron);
      const n=Math.ceil(l/1.5);
      for(let i=0;i<n;i++){
        const a=u+l*i/n,b=y+(Y-y)*i/n;
        box(a,b+.43,v,.057,1.27,.057,iron);
        obstacle(a+l/(2*n),v,l/n,.085,b+1.07,b-1);
      }
      for(let i=0;i<Math.ceil(l/.137);i++){
        const t=(i+.5)/Math.ceil(l/.137);
        box(u+t*l,y+(Y-y)*t+.577,v,.018,.93,.018,iron);
      }
      m.piece((u+U)/2,(y+Y)/2-.21,v,Math.hypot(l,Y-y),.45,.15,0x928b80,Math.atan2(Y-y,l));
    }
    box(stairEnd+.5,lower+.41,v,.065,1.27,.065,iron);
  }
}

export function kerbstone(m,a,b,top=.29){
  const f=line(a,b),w=f.len,rand=rng(320+Math.round(w*3));
  m.orient(f);
  m.box(w/2,(top-.09)/2,0,w,top+.05,.39,0x675849);
  for(let j=0;j<2;j++){
    for(let u=0;u<w-.002;){
      const d=Math.min(w-u,.32+rand()*.52);
      m.box(u+d/2,top*(.19+j*.38),0,d-.009,top*.371,.407+.023*rand(),[0x786759,0x877865,0x61584a,0x74695a][Math.floor(rand()*4)]);
      u+=d;
    }
  }
  const n=Math.ceil(w/.412);
  for(let i=0;i<n;i++)m.box(w*(i+.5)/n,.875*top,0,w/n-.009,top*.25,.439,i%2?0x857862:0x756955);
}

function boundary(T,m,mat){
  const p=u=>hillFront.xy(u,19.86);
  kerbstone(m,p(-18.52),p(22.55),.295);
  const rail=line(p(4.05),p(22.52));
  m.orient(rail);
  const n=10,w=rail.len;
  for(let j=0;j<=n;j++){
    m.box(j*w/n,.822,0,.055,1.115,.055,iron);
    if(j<n)for(let k=1;k<13;k++)m.box((j+k/13)*w/n,.808,0,.02,1.035,.021,iron);
  }
  for(const h of [1.12,1.36])m.box(w/2,h,0,w,.042,.045,iron);
  m.obstacle(w/2,0,w,.25,1.39);
  // The light-coloured paving continues past the two entrances. The
  // dropped crossings are picked out in small square blocks.
  m.orient(hillFront);
  const rand=rng(7274),flags=[0xb9aa97,0xa7a39e,0xbcae9d,0xbda78d,0xb2b0aa,0xbfac94,0xa5a8a7];
  const flat=new T.PlaneGeometry().rotateX(-Math.PI/2);
  const g=mat.canvas(256,256),im=g.createImageData(256,256);
  for(let i=0;i<im.data.length;i+=4){
    const l=249-24*rand();
    im.data.set([l,l,l,255],i);
  }
  g.putImageData(im,0,0);
  const granite=new T.MeshLambertMaterial({vertexColors:true,map:mat.texture(g)});
  granite.userData.uv=true;
  for(const [a,b] of [[-65,-27.02],[-27.02,23.22],[23.22,28.47]]){
    const end=a===-65?21.72:a>23?21.25:19.92;
    m.slab([[a,kerbAt(a,-1)+.086],[b,kerbAt(b,-1)+.086],[b,end],[a,end]],.041,.087,0x766d63);
    const n=Math.round((b-a)/.54),step=(b-a)/n;
    for(let j=0;j<n;j++){
      const u=a+step*(j+.5),from=kerbAt(u,-1)+.081;
      const block=(u>-24.17&&u<-18.5)||(u>-57.48&&u<-50.85);
      const count=Math.round((end-from)/(block?.32:1.08));
      const span=(end-from)/count;
      for(let k=0;k<count;k++)m.solid(flat,u,.052,from+(k+.5)*span,step-.007,1,span-.01,
        block?k%2===0?0xada9a4:0xb6b1ab:flags[Math.floor(rand()*flags.length)],granite);
    }
  }
}

function access(T,m,mat){
  const {box,rod,post,obstacle}=m;
  const f=line([-168.88,89.52],[-163.63,89.03]);m.orient(f);
  const red=0xb73530;
  box(0,.548,0,.45,1.1,.39,red);box(0,1.124,0,.46,.071,.4,0xdbdbd1);
  box(0,.07,0,.61,.14,.62,0x514d45);obstacle(0,0,.48,.4,1.14);
  box(.01,.92,.158,.13,.18,.113,iron);
  m.local(.105,0,0,()=>m.barrierArm(.933,5.11,0,(box,arm)=>{
    box(2.555,0,0,5.11,.106,.082,0xeae7dd);
    for(let k=0;k<6;k++)box(.475+k*.85,.001,0,.421,.105,.093,red);
    const disc=new T.CircleGeometry(.204,12);
    for(const s of [1,-1]){
      if(s<0)disc.rotateY(Math.PI);
      arm.solid(disc,2.283,-.071,s*.06,1,1,1,0xffffff,mat.decals,mat.art.stop);
    }
  }));
  post(5.11,.493,0,.049,1.005,red);
  obstacle(5.11,0,.098,.098,1);
  box(-.39,.644,1.04,.078,1.29,.075,metal);
  box(-.39,1.152,1.04,.23,.302,.114,iron);
  // Bollards and a low, covered bike store beside the overhang.
  m.orient(line([-164.37,105.66],[-168.85,105.99]));
  for(const x of [2.64,4.19]){
    post(x,.469,0,.109,.956,iron);post(x,.705,0,.111,.13,0xeeac21);
    obstacle(x,0,.225,.225,.98);
  }
  for(let j=0;j<5;j++){
    const x=.45+j*1.01;box(x,1.283,-8,.079,2.57,.079,iron);
    if(j<4)for(let i=1;i<6;i++)box(x+i*.167,1.29,-9.43,.032,2.56,2.79,0x414440);
  }
  box(2.47,2.65,-9.59,5.05,.26,3.78,iron);
  box(2.47,2.79,-9.59,5.14,.073,3.87,metal);
  obstacle(2.47,-9.52,5,3.49,2.84);
  for(let j=0;j<5;j++){
    const x=.62+j*.94;
    rod(x,.12,-7.68,x,.66,-7.68,.03,metal);
    rod(x,.66,-7.68,x+.58,.66,-7.68,.03,metal);
    rod(x+.58,.66,-7.68,x+.58,.12,-7.68,.03,metal);
  }
}

export function plantBank(T,m,materials){
  const mat=new T.MeshLambertMaterial({map:broadleafTexture(rng(784)),vertexColors:true});
  mat.userData.uv=true;
  const geo=new T.IcosahedronGeometry(1,1),uv=geo.attributes.uv,p=geo.attributes.position;
  for(let i=0;i<p.count;i++)uv.setXY(i,uv.getX(i)*2.6,uv.getY(i)*1.4);
  const r=rng(428),colors=[0x95aa69,0xe6d374,0x859870,0x95a57d,0xa2a750];
  function bush(x,z,radius,h,y=bankHeight(x,z),color=colors[Math.floor(r()*colors.length)]){
    m.solid(geo,x,y+h*.235,z,radius,h*.74,radius*.87,color,mat);
  }
  m.orient(line([0,0],[1,0]));
  for(const [x,z,rad,h,n] of [[-145.12,90.74,1.35,1.59,11],[-152.04,88.62,1.57,.51,9],
    [-155.6,88.42,2.2,.47,11],[-161.56,89.53,2.11,.8,15],[-161.47,98.82,2,.82,9],
    [-157.25,98.96,1.93,.73,12],[-153.1,101,2.36,.78,16],[-148.22,108.46,2.22,.73,14],
    [-159.6,111,2.4,.94,13],[-162,110.9,1.18,.68,8],[-144.7,116.81,1.5,.53,9],
    [-155.8,116.6,2.36,.68,11],[-142.42,128.9,2.34,.99,13],[-140.2,136.61,1.8,.79,11]]){
    for(let j=0;j<n;j++){
      const a=j*2.4,d=rad*Math.sqrt(j/n);
      bush(x+Math.cos(a)*d,z+Math.sin(a)*d,rad*(.29+.33*r()),h*(1.12-d/rad*.64)*(.75+r()*.52));
    }
  }
  for(let j=0;j<15;j++)bush(-163.65+j*.46,87.59-j*.065,.53,.49+r()*.21);
  grove(T,m,materials,mat);
  return bush;
}

export function cryptGarden(T,m,mat){
  m.orient(line([0,0],[1,0]));
  court(T,m,mat);
  steps(m,mat);
  boundary(T,m,mat);
  access(T,m,mat);
}
