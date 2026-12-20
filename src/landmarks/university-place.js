// Distances along the Guild wall from the north jamb of the modern entrance.
// Positive stations run north towards Reilly. Offsets run east towards Maths.
import {line,exterior} from './exterior.js';
import {atlas} from './surfaces.js';
import {rng} from '../geom.js';

export const place=line([92.9,131.2],[96.2,91.9]);
const beds=[
  [-48,-38,9.56,3.54,[-44]],
  [-34,-17,9.74,3.62,[-30,-22]],
  [-10.6,5,10.05,3.24,[-8.85,2.7]],
  [10,31,9.52,4.08,[16,26]],
  [36,40,10.2,2,[]]
];
export const placeTrees=beds.flatMap(([, ,z,,trees])=>trees.map((x,i)=>[...place.xy(x,z+i*.34),i ? .88 : .79,true,true]));
export const placeBeds=beds.map(([a,b,z,w])=>[place.xy(a,z-w/2),place.xy(b,z-w/2),place.xy(b,z+w/2),place.xy(a,z+w/2)].flat());

export function universityPlace(T,buildings,materials){
  const {a,art,tile,rect,word,decals}=atlas(T);
  art.banner=tile(0,0,960,960,(w,h)=>{
    const green=a.createLinearGradient(0,0,w,h);
    green.addColorStop(0,'#61ac74');green.addColorStop(1,'#177751');
    rect(0,0,w,h,green);
    for(let j=0;j<13;j++)for(let i=j;i<16;i++)rect(502+i*27,38+j*23,6,6,'#bce7a9');
    word('We promise to',53,330,119,857,'#123e39');
    for(const [i,line] of ['Support our members','Put members first','Make a difference'].entries()){
      const y=514+i*154;
      a.strokeStyle='white';a.lineWidth=5;a.beginPath();a.arc(110,y,45,0,7);a.stroke();
      a.beginPath();a.moveTo(89,y);a.lineTo(105,y+15);a.lineTo(135,y-19);a.stroke();
      word(line,187,y,55,718);
    }
  });
  art.deal=tile(975,0,336,230,()=>{
    rect(0,0,336,230,'#fdfaf1');rect(9,10,318,145,'#205a80');
    word('50% OFF',26,79,69,284);word('Liverpool Guild',32,191,31,274,'#283b49');
  });
  const {sit,root,orient,local,box,rod,post,finish,face,obstacle,contact,solid}=exterior(T,buildings,{...materials,art,decals});
  orient(place);
  const rand=rng(431),iron=0x343539;
  box(-16.1,7.08,-1.94,6.04,5.73,.16,iron);
  face(-16.1,7.08,-1.85,5.87,5.56,art.banner);
  local(-9.46,4.22,.33,()=>{
    box(0,.67,0,3.34,1.34,.4,0x8a5442,materials.brick);
    box(0,3.54,0,3.34,4.42,.4,0xffffff,materials.timber);
    box(0,5.79,0,3.42,.09,.49,iron);
    obstacle(0,0,3.34,.4,5.82);
    box(-.96,3.98,.247,.103,2.97,.09,0xffffff);
    for(const [i,str] of ['Liverpool','Guild of','Students'].entries()){
      const w=[1.62,1.29,1.49][i],x=w/2-.897,y=5.24-i*.449;
      box(x,y,.257,w,.405,.116,0xfffdf6);
      face(x,y,.337,w-.14,.365,art.text(str),0x222430);
    }
  });
  for(const [x,z,angle] of [[-13.91,1.94,0],[-19.46,3.075,.01],[-26.61,3.23,-.08]])
    local(x,z,angle,()=>face(0,1.84,0,.68,.46,art.deal));
  finish('University Place · Guild signage and terrace');
  // Tapered blades in a single mesh, with a darker root and a bent tip.
  const pos=[],colors=[],colour=new T.Color();
  function tuft(x,z,size){
    const tint=[0xa0ce55,0x6cb54d,0x349058,0x8eba42,0x5fa339][Math.floor(rand()*5)];
    for(let i=0;i<23;i++){
      const t=rand()*6.283,s=Math.sin(t),c=Math.cos(t),r=(.34+.66*rand())*size,h=size*(1.23-r/size*.78+rand()*.28);
      const p=[x+s*r*.3,.055,z+c*r*.3],q=[x+s*r*.65,h*.81+.06,z+c*r*.65];
      const l=[p[0]-c*.035,p[1],p[2]+s*.035],m=[q[0]-c*.027,q[1],q[2]+s*.027];
      pos.push(...p,...l,...q,...q,...l,...m,...m,...q,x+s*r,h+.06,z+c*r);
      const k=.86+rand()*.4;
      for(const f of [.34,.34,.94,.94,.34,.94,.94,.94,1.42])colour.set(tint).multiplyScalar(k*f).toArray(colors,colors.length);
    }
  }
  // Slender street lamps and bins on the inside edge of the walk.
  for(const x of [-27,-9.3,23]){
    post(x,3.94,7.77,.078,7.88,0x36424b);
    rod(x,6.95,7.77,x-1.24,6.73,7.77,.056,iron);
    post(x-1.24,6.68,7.77,.31,.11,iron);
    post(x-1.24,6.6,7.77,.22,.06,0xfff7dc);
    obstacle(x,7.77,.16,.16,7.88);
    post(x+.52,.49,7.77,.274,.98,iron);
    post(x+.52,.9,7.77,.28,.147,0x101314);
    post(x+.52,1.025,7.77,.31,.102,iron);
    for(const y of [.14,.78])post(x+.52,y,7.77,.28,.027,0xc29e5c);
    obstacle(x+.52,7.77,.55,.55,1.09);
  }
  art.flag=tile(1325,0,290,759,(w,h)=>{
    rect(0,0,w,h,'#ae164e');
    word('UNIVERSITY OF',22,57,26,242);word('LIVERPOOL',22,98,39,246);
    for(const [i,line] of ['THANK','YOU FOR','KEEPING','OUR','CAMPUS','SAFE.'].entries())
      word(line,20,198+55*i,51,246,i<2?'#fffef6':'#ffed71');
    word('#TeamLivUni',20,636,33,247);
  });
  box(-8.78,4.69,7.77,.94,2.38,.034,0xb01f4e);
  face(-8.78,4.69,7.793,.94,2.38,art.flag);
  const bulb=new T.SphereGeometry(.063,8,6),shrub=new T.IcosahedronGeometry(1,0);
  for(const [a,b,z,w] of beds){
    const x=(a+b)/2,len=b-a;
    box(x,.036,z,len,.052,w,0x43662d);
    // Low rounded shrubs break up the rows of fine blades.
    for(let i=0;i<len*1.45;i++){
      const u=a+.45+rand()*(len-.9),v=z+(rand()-.5)*(w-.83);
      for(let j=0;j<6;j++){
        const angle=j*2.4,r=.13+rand()*.16;
        solid(shrub,u+r*Math.cos(angle),.26+rand()*.18,v+r*Math.sin(angle),
          .207,.185,.205,j%2?0x479748:0x74b74b);
      }
    }
    for(const sign of [-1,1]){
      box(x,.054,z+sign*w/2,len,.064,.082,0xdcd3c5);
      box(x+sign*len/2,.054,z,.083,.064,w,0xdcd3c5);
    }
    // Low ground cover fills between irregular groups of taller fountain grass.
    for(let u=a+.21;u<b-.14;u+=.38)for(let v=z-w/2+.2;v<z+w/2-.12;v+=.36){
      const wave=.5+.5*Math.cos(u*2.31+v*3);
      tuft(u+rand()*.16-.08,v+rand()*.16-.08,.27+wave*.19+rand()*.19);
    }
    if(len<6)continue;
    const wire=z-w/2+.17,n=Math.ceil(len/7);
    for(let j=0;j<=n;j++){
      const u=a+len*j/n;
      post(u,2.32,wire,.058,4.64,0x916739);obstacle(u,wire,.14,.14,4.64);
      if(!j)continue;
      const y=t=>4.54-1.14*t*(1-t);
      for(let k=1;k<=8;k++){
        const X=u+(k/8-1)*len/n,Y=y(k/8);
        rod(X-len/n/8,y((k-1)/8),wire,X,Y,wire,.013,iron);
        post(X,Y-.064,wire,.031,.13,iron);
        solid(bulb,X,Y-.163,wire,1,1,1,0xffefc5);
      }
    }
    for(const u of [a-.52,b+.52]){
      box(u,.465,z-.44,.47,.087,2.18,0xd5c8ad);
      for(const s of [-1,1])box(u,.222,z-.44+s*.88,.416,.44,.082,0xeab624);
      contact(u,.035,z-1.53,.57,2.2);obstacle(u,z-.44,.47,2.18,.5);
      sit(u,.509,z-.44,2.18,Math.sign(a-u)*Math.PI/2);
    }
  }
  // Long drainage joint, contrasting soldier courses and stone bed surrounds.
  for(const z of [6.81,12.27]){
    box(-5,.034,z,87,.009,.162,0xac9988);
    box(-5,.041,z,87,.008,.034,0x575149);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();g.rotateY(place.angle);g.translate(92.9,0,131.2);
  const grass=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,emissive:0x12320d}));
  grass.name='University Place · ornamental grasses';grass.userData.limit=68;root.add(grass);
  // Two-by-one pavers interlock on a four-course diagonal repeat.
  const tileMap=materials.canvas(512,512);
  tileMap.fillStyle='#867970';tileMap.fillRect(0,0,512,512);
  for(let i=-1;i<16;i++)for(let j=-1;j<16;j++){
    const k=(i+j+4)%4;
    if(k%2)continue;
    tileMap.fillStyle='hsl('+(19+rand()*18)+',14%,'+(60+rand()*13)+'%)';
    tileMap.fillRect(i*32+.8,j*32+.8,(k?32:64)-1.6,(k?64:32)-1.6);
  }
  const map=materials.texture(tileMap);
  map.repeat.set(87/1.6,15/1.6);
  const path=new T.PlaneGeometry(87,15).rotateX(-Math.PI/2).translate(-5,.029,7.5);
  path.rotateY(place.angle);path.translate(92.9,0,131.2);
  const paving=new T.Mesh(path,new T.MeshLambertMaterial({map}));
  paving.name='University Place · herringbone paving';root.add(paving);
  finish('University Place · gardens and festoons');
  return root;
}
