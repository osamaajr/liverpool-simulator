import {rng} from '../geom.js';
import {bicycle} from './bicycle.js';
import {gardenSeats} from './east-garden-seats.js';
import {eastGarden,rect,edgeBed,gardenStrip,walkEast,pathX,seats,approach,chemistryWalk,factoryJoins,joinHeight,
  southCourt,courtGrass,resinHalf,resin,pads,base,factoryPath,factoryReturn,baseHeight,approachHeight} from './chemistry-walk-plan.js';

const pi=Math.PI,iron=0x353c40,trim=0xbcbab2,zinc=0x9b9c98;
function aggregate(T,mat,rand){
  const g=mat.canvas(256,256);
  g.fillStyle='#e2c698';g.fillRect(0,0,256,256);
  for(let j=0;j<22800;j++){
    g.fillStyle=['#754c2b60','#fffadd93','#90784a73','#f3ebdf80'][j%4];
    g.fillRect(rand()*256,rand()*256,rand()*1.9+1,1.42);
  }
  const map=mat.texture(g);map.repeat.setScalar(.55);
  const stone=new T.MeshLambertMaterial({map,vertexColors:true});
  stone.userData.uv=true;
  return stone;
}

function signs(T,m,mat){
  // The older lettering sits directly on the brickwork. Keep these
  // three signs on one small sheet, independent of the campus shopfronts.
  const g=mat.canvas(1024,1024);
  g.fillStyle='#fff5e4';g.textAlign='center';g.font='66px Georgia';
  for(const [i,title] of ['DEPARTMENT','OF','CHEMISTRY'].entries())g.fillText(title,288,86+112*i,531);
  g.fillStyle='#eeeae2';g.fillRect(577,0,447,593);
  g.fillStyle='#123168';g.fillRect(577,235,447,358);
  g.textAlign='left';g.font='bold 36px Arial';
  ['Donnan & Robert','Robinson Building','213'].forEach((s,i)=>g.fillText(s,599,101+i*53,412));
  g.fillStyle='#fafafa';g.font='bold 23px Arial';
  ['School of Physical Sciences','Department of Chemistry','Lecture Theatres','Liverpool Centre for','Materials and Catalysis','Main Entrance →'].forEach((s,i)=>g.fillText(s,599,279+i*43,397));
  g.fillText('CENTRAL CAMPUS',763,573,239);
  g.fillStyle='#e4e2dc';g.fillRect(0,599,576,425);
  g.textAlign='center';g.fillStyle='#706e69';g.font='36px Georgia';
  g.fillText('UNIVERSITY OF LIVERPOOL',288,679,490);
  g.font='58px Arial';
  ['MATERIALS','INNOVATION','FACTORY'].forEach((s,i)=>g.fillText(s,286,808+i*76,516));
  const labels=new T.MeshLambertMaterial({map:mat.texture(g),alphaTest:.39,vertexColors:true});
  const sheet=new T.PlaneGeometry();
  const show=(x,y,z,w,h,uv,col=0xffffff)=>m.solid(sheet,x,y,z,w,h,1,col,labels,uv);
  m.local(12.23,12.83,.007,()=>{
    for(const [z,c] of [[.121,0x453633],[.141,0xffffff]])show(2.542,4.61,z,4.43,2.68,[0,.662,.561,.338],c);
  });
  m.local(7.78,31.9,.11,()=>{
    m.post(0,1.52,0,.072,2.99,iron);m.box(0,2.32,0,1.04,1.38,.062,trim);
    show(0,2.32,.034,1.04,1.38,[.565,.422,.433,.576]);
    m.obstacle(0,0,.21,.21,3.07);
  });
  m.local(6.73,68.74,-.4,()=>{
    m.box(0,1.299,0,1.19,2.46,.129,0xe5e4dd);
    m.box(0,.121,0,1.19,.083,.146,iron);
    show(0,1.98,.069,1.19,.89,[.001,.001,.56,.411]);
    m.piece(-.411,.262,.07,.471,.065,.011,0x282f37,-.73);
    m.obstacle(0,0,1.19,.16,2.53);
  });
}

function cycles(T,m){
  const {box,rod,local,obstacle}=m,cycle=bicycle(T,m);
  for(let i=0;i<6;i++){
    const v=13.73+i*.85;
    for(const s of [-1,1]){
      const x=13.72+s*.401;
      rod(x,.09,v,x,.81,v,.028,zinc);
      rod(x,.81,v,x-s*.073,.891,v,.028,zinc);
    }
    rod(13.39,.891,v,14.05,.891,v,.028,zinc);
    obstacle(13.72,v,.851,.071,.891);
    if(i===1||i===4)local(13.7,v+.176,.012,()=>{
      cycle(i===1?0x284658:0x95472d);
      obstacle(0,0,1.79,.37,1.21);
    });
  }
  // Two short runs of vertical railings flank the path to the picnic tables.
  for(const [a,b] of [[13.04,23.28],[26.04,39.97]]){
    const n=Math.ceil((b-a)/2.12);
    for(let i=0;i<=n;i++)box(12.48,1.028,a+(b-a)*i/n,.077,1.886,.084,iron);
    for(let z=a;z<b;z+=.135)box(12.48,.99,z,.024,1.75,.024,iron);
    for(const y of [.219,1.811])box(12.48,y,(a+b)*.5,.065,.069,b-a,iron);
    obstacle(12.48,(a+b)/2,.091,b-a,1.956);
  }
}

export function chemistryWalkway(T,m,mat,uni,{court,check,turf,patch,border,bed,lamp}){
  const {local,solid,box,obstacle,finish,contact}=m,rand=rng(26812);
  const stone=aggregate(T,mat,rand);
  local(...eastGarden.xy(0,0),eastGarden.angle,()=>{
    patch(base,court,baseHeight,0xddd9d4);
    patch(chemistryWalk,stone,.093,0x99adcb);
    for(const [x,v] of [[10.67,15.9],[8.98,29.04],[9.23,45.21],[11.48,61.98]]){
      box(x,.096,v,.609,.009,.702,iron);
      box(x,.101,v,.574,.008,.666,0x707375);
      for(const k of [-1,1])box(x+k*.194,.106,v,.028,.006,.051,iron);
    }
    patch(approach,court,approachHeight,0xe7e2d9);
    for(const ring of factoryJoins){
      const g=new T.ShapeGeometry(new T.Shape(ring.map(([u,v])=>new T.Vector2(u,-v)))).rotateX(-pi/2);
      const p=g.attributes.position;
      for(let i=0;i<p.count;i++)p.setY(i,joinHeight(p.getX(i),p.getZ(i)));
      g.computeVertexNormals();
      solid(g,0,0,0,1,1,1,0xe7e2d9,court);
    }
    patch(southCourt,court,.083,0xd5d1c6);
    patch(courtGrass,turf,.097,0xcce1b8);border(courtGrass,.126,.093,.04,trim);
    // MIF setback paving and narrow border below the lab windows.
    patch(factoryPath,court,.099,0xd5d2c9);
    patch(factoryReturn,check,.092);
    for(let u=6;u<42;u+=6.35){
      box(u,.106,76.31,.287,.011,.373,iron);
      for(let k=-3;k<=3;k++)box(u+k*.037,.115,76.31,.012,.008,.354,zinc);
    }
    for(const u of [16.05,25.44,41.78,46.91])box(u,.092,55.08,.491,.011,.544,0x6b6963);
    patch(rect(13.21,54.26,45.91,55.38),turf,.098,0x888964);
    bed([13.82,54.89],[33.98,54.89],.81,.558,true);
    const shrub=new T.IcosahedronGeometry(1,0);
    box(39.71,.483,54.78,8.514,.804,1.07,0x657c3e,uni.shrub);
    for(let j=0;j<27;j++)solid(shrub,35.76+j*.303,.832,54.78,.447,.332+rand()*.098,.676,0x95a754,uni.shrub);
    obstacle(39.71,54.78,8.51,1.072,1.013);
    local(47.12,54.81,-pi/2,()=>contact(0,.103,0,1.1,1.2));
    // The East Garden occupies the strip between the main asphalt walk
    // and the external fins of CTL. Keep the through route to its east.
    patch(rect(.11,8.58,.98,70),stone,.09,0xe4d6b2);
    patch(edgeBed,turf,.096,0x6b493b);border(edgeBed,.084,.098,.052,0x918679);
    for(const {grass,paving} of pads){
      patch(grass,turf,.101,0xc8e0a7);
      patch(paving,court,.125,0xf7f6f3);
      border(paving,.048,.119,.021,trim);
    }
    patch(gardenStrip(-resinHalf-.032,resinHalf+.032),turf,.11,0x75624a);
    patch(resin,stone,.131);
    finish('East Garden · curved resin walk, planting beds and Regius lawn',302);
    gardenSeats(T,m,mat.timber);
    signs(T,m,mat);cycles(T,m);
    lamp(8.03,51.96,4.63);lamp(8.13,19.79,4.63);
    lamp(11.96,68.73,4.63);
    finish('Chemistry · signs, cycle hoops and lighting',180);
    planting(T,m,uni,rand);
  });
}

function planting(T,m,uni,r){
  const {solid,rod,obstacle,finish}=m;
  const foliage=new T.IcosahedronGeometry(1,0),tip=new T.OctahedronGeometry(1);
  const greens=[0xc5d684,0xa2c579,0x8aa753,0xc8d5af,0xcde0af];
  const petal=[0xc580c3,0xf9f1e6,0xaf8fdc,0xea829b,0xd8ddca];
  const blade=new T.ConeGeometry(1,1,4),up=new T.Vector3(0,1,0),axis=new T.Vector3(),q=new T.Quaternion();
  for(let i=0;i<1205;i++){
    const z=10.17+r()*59.5,x=1.16+r()*(walkEast(z)-1.39);
    if(Math.abs(x-pathX(z))<1.247||seats.some(([a,b,t])=>((x-a)/2.17)**2+((z-b)/(t==='benches'?5.71:4.48))**2<1.05))continue;
    const h=.224+r()*.251;
    solid(foliage,x,.121+h*.334,z,.208+r()*.167,h*.68,.193+r()*.201,greens[i%5],uni.shrub);
    if(i%3===1)continue;
    if(i%3===2){
      // Fans of narrow leaves break up the low mounds of perennials.
      for(let k=0;k<7;k++){
        axis.set(.57*Math.sin(k*2.4),1,.57*Math.cos(k*2.4)).normalize();
        const len=h*(.98+r()*.66);
        solid(blade,x+axis.x*len*.5,.103+axis.y*len*.5,z+axis.z*len*.5,.034,len,.022,
          k%2?0x95ad63:0x84945c,undefined,null,q.setFromUnitVectors(up,axis));
      }
      continue;
    }
    for(let k=0;k<3;k++){
      const a=x+r()*.28-.14,b=z+r()*.21-.115,H=.117+h*(.84+r()*.68);
      rod(a,.211,b,a+.054,H,b,.007,0x68814d);
      for(let j=0;j<4;j++){
        const s=.031-j*.004;
        solid(tip,a+.054+s*Math.sin(j*2.4),H+j*.034,b+s*Math.cos(j*2.4),s*1.24,.034,s*1.22,petal[i%5]);
      }
    }
  }
  // Staked pines against the labs, younger deciduous trees along the walk.
  for(const [x,z,h] of [[1.56,12,2.88],[1.57,29,3.15],[1.68,52,3.51],[7.23,23,2.54],
    [7.36,40.41,2.86],[7.4,54.2,2.8],[7.54,66.8,2.22]]){
    const pine=x<3;
    rod(x,.125,z,x,h-.21,z,.048,0x624731);
    rod(x-.167,.098,z,x-.167,1.46,z,.039,0xa58861);
    rod(x-.19,1.37,z,x+.043,1.37,z,.033,0x423e32);
    for(let i=0;i<17;i++){
      const y=h*(.44+.031*i),s=(pine ? .631-i*.026 : .35+.214*Math.sin(i*.189))*(.72+r()*.32);
      const a=x+s*Math.cos(i*2.41),b=z+s*Math.sin(i*2.41);
      rod(x,y-.32,z,a,y,b,.017,0x695842);
      solid(foliage,a,y,b,s*.75,.22+r()*.225,s*.83,pine?0x7c965c:greens[i%5],uni.shrub);
    }
    obstacle(x-.055,z,.24,.16,h);
  }
  finish('East Garden · young pines and perennial borders',107);
}
