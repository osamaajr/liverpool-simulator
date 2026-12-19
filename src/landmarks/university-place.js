import {cycleGreen} from './bicycle.js';
// Distances along the Guild wall from the north jamb of the modern entrance.
// Positive stations run north towards Reilly. Offsets run east towards Maths.
import {line,exterior} from './exterior.js';
import {atlas} from './surfaces.js';
import {rng} from '../geom.js';

export const place=line([92.9,131.2],[96.2,91.9]);
const beds=[
  [-48,-38,8,3.8,[-44]],
  [-34,-17,8.25,4,[-30,-22]],
  [-11.4,5,8.55,4.15,[-10.15,2]],
  [10,31,8.4,4.6,[16,26]],
  [36,40,10.2,2,[]]
];
export const placeTrees=beds.flatMap(([, ,z,,trees])=>trees.map((x,i)=>[...place.xy(x,z+i*.34),i ? .82 : .73,true]));
export const placeBeds=beds.map(([a,b,z,w])=>[place.xy(a,z-w/2),place.xy(b,z-w/2),place.xy(b,z+w/2),place.xy(a,z+w/2)].flat());

export function universityPlace(T,buildings,materials){
  const {a,art,tile,rect,word,decals}=atlas(T);
  const pink=a.createLinearGradient(0,0,920,920);
  pink.addColorStop(0,'#952768');pink.addColorStop(1,'#fa668f');
  art.banner=tile(0,0,960,960,(w,h)=>{
    rect(0,0,w,h,pink);
    for(let i=0;i<6;i++){
      a.save();a.translate(160+320*(i%3),240+480*Math.floor(i/3));a.rotate(-.37);
      rect(-145,-170,290,340,i%2?'#fe754751':'#83219355');
      if(i===1||i===5){
        a.strokeStyle='white';a.lineWidth=13;
        a.beginPath();a.roundRect(-67,-67,134,134,33);a.stroke();
        a.beginPath();a.arc(0,0,33,0,7);a.stroke();rect(38,-49,13,13,'white');
      }else{
        word(['FOLLOW US','','LIVERPOOL','YOUR GUILD','JOIN IN'][i],0,-20,37,261,'white','bold @px Arial','center');
        word('@LiverpoolGuild',0,23,28,258,'white','bold @px Arial','center');
      }
      a.restore();
    }
  });
  const {root,orient,local,box,rod,post,finish,face,label,obstacle,contact,solid}=exterior(T,buildings,{...materials,art,decals});
  orient(place);
  const rand=rng(431),iron=0x343539,steel=0xbac1c4;
  box(-16.1,6.71,-1.98,6.04,6.04,.16,iron);
  face(-16.1,6.71,-1.89,5.87,5.87,art.banner);
  label('bikiosk',-14.8,3.32,-1.87,1.65,.45,0xffffff,false);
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
  // Cycle hoops and two parked bikes behind the elevated glass balustrade.
  for(let x=-24;x<-12;x+=1.45){
    for(const s of [-1,1])rod(x+s*.43,1.27,1,x+s*.43,2.1,1,.033,steel);
    rod(x-.43,2.1,1,x+.43,2.1,1,.033,steel);
  }
  const tyre=new T.TorusGeometry(.34,.027,5,24);
  for(const x of [-17.1,-14.1]){
    for(const u of [x-.54,x+.54]){
      solid(tyre,u,1.63,1.28,1,1,1,iron);
      for(let i=0;i<6;i++)rod(u,1.63,1.28,u+.33*Math.sin(i*1.047),1.63+.33*Math.cos(i*1.047),1.28,.009,steel);
    }
    const frame=[[-.54,0],[-.18,.48],[0,0],[-.54,0],[-.18,.48],[.38,.48],[0,0]];
    for(let i=1;i<frame.length;i++){
      const [u,v]=frame[i-1],[U,V]=frame[i];
      rod(x+u,1.63+v,1.28,x+U,1.63+V,1.28,.024,cycleGreen);
    }
    rod(x+.54,1.63,1.28,x+.3,2.39,1.28,.023,iron);
    rod(x+.3,2.39,1.07,x+.3,2.39,1.49,.027,iron);
    box(x-.21,2.2,1.28,.29,.083,.13,iron);
  }
  finish('University Place · Guild signage and bicycles');
  // Tapered blades in a single mesh, with a darker root and a bent tip.
  const pos=[],colors=[],colour=new T.Color();
  function tuft(x,z,size){
    const tint=[0xa5ae60,0x818e46,0x55743e,0xd2b678,0x809856][Math.floor(rand()*5)];
    for(let i=0;i<23;i++){
      const t=rand()*6.283,s=Math.sin(t),c=Math.cos(t),r=rand()*size,h=size*(1.23-r/size*.78+rand()*.28);
      const p=[x+s*r*.3,.055,z+c*r*.3],q=[x+s*r*.65,h*.81+.06,z+c*r*.65];
      const l=[p[0]-c*.026,p[1],p[2]+s*.026],m=[q[0]-c*.021,q[1],q[2]+s*.021];
      pos.push(...p,...l,...q,...q,...l,...m,...m,...q,x+s*r,h+.06,z+c*r);
      const k=.74+rand()*.38;
      for(const f of [.22,.22,.77,.77,.22,.77,.77,.77,1.29])colour.set(tint).multiplyScalar(k*f).toArray(colors,colors.length);
    }
  }
  // Slender street lamps and bins on the inside edge of the walk.
  for(const x of [-25,3.8,24]){
    post(x,3.94,5.76,.078,7.88,0x36424b);
    rod(x,6.95,5.76,x-1.24,6.73,5.76,.056,iron);
    post(x-1.24,6.68,5.76,.31,.11,iron);
    post(x-1.24,6.6,5.76,.22,.06,0xfff7dc);
    obstacle(x,5.76,.16,.16,7.88);
    post(x+.52,.49,5.76,.274,.98,iron);
    post(x+.52,.9,5.76,.28,.147,0x101314);
    post(x+.52,1.025,5.76,.31,.102,iron);
    for(const y of [.14,.78])post(x+.52,y,5.76,.28,.027,0xc29e5c);
    obstacle(x+.52,5.76,.55,.55,1.09);
  }
  const bulb=new T.SphereGeometry(.063,8,6);
  for(const [a,b,z,w] of beds){
    const x=(a+b)/2,len=b-a;
    box(x,.036,z,len,.052,w,0x70523c);
    for(const sign of [-1,1]){
      box(x,.054,z+sign*w/2,len,.064,.082,0xdcd3c5);
      box(x+sign*len/2,.054,z,.083,.064,w,0xdcd3c5);
    }
    for(let u=a+.32;u<b-.2;u+=.51)for(let v=z-w/2+.3;v<z+w/2-.1;v+=.49)
      tuft(u+rand()*.23,v+rand()*.18,.22+rand()*.39);
    if(len<6)continue;
    const wire=z-w/2+.17,n=Math.ceil(len/7);
    for(let j=0;j<=n;j++){
      const u=a+len*j/n;
      post(u,1.99,wire,.066,3.98,0x916739);obstacle(u,wire,.14,.14,4);
      if(!j)continue;
      const y=t=>3.88-1.14*t*(1-t);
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
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();g.rotateY(place.angle);g.translate(92.9,0,131.2);
  const grass=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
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
