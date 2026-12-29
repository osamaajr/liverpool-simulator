import {exterior,line} from './exterior.js';
import {deliveryCab} from '../work-cab.js';
import {hospitalGround} from './dental-ground.js';
import {derby,yaw} from './west-derby-plan.js';
import {derbyStreet} from './west-derby.js';
import {roadSurface} from './pembroke-road.js';
import {pembrokeArt} from './pembroke-art.js';
import {road,bearing,stops,crossing as C,yardCars} from './pembroke-plan.js';
import {clatterbridge} from './clatterbridge.js';
import {veterinarySchool} from './pembroke-veterinary.js';
import {westFrontages} from './pembroke-west.js';
import {londonFrontages} from './london-frontages.js';
import {londonStops} from './london-plan.js';
import {daulbyJunction} from './daulby.js';
import {infirmary} from './pembroke-infirmary.js';

const pi=Math.PI,ink=0x1d2226,metal=0x737c82,silver=0xb3b8b9,yellow=0xf6cb43,white=0xeeeae1;
export default function pembrokeStreet(T,data,buildings,heightAt){
  const mat=pembrokeArt(T),m=exterior(T,buildings,mat);
  const {box,matrix,local,face,rod,post,glass,solid,finish,obstacle,root}=m;
  const {art}=mat;
  const sphere=new T.SphereGeometry(1,10,8);
  const place=(u,d,a=0)=>{
    const [x,z]=road(u,d),y=heightAt(x,z)+.035;
    matrix.makeRotationY(bearing(u)+a).setPosition(x,y,z);
    return y;
  };
  function block(x,z,w,d,h){
    const y=matrix.elements[13];
    obstacle(x,z,w,d,y+h,y-.19);
  }
  roadSurface(T,m,mat,heightAt);
  derbyStreet(T,m,mat,heightAt);
  hospitalGround(T,m,mat,heightAt);
  // Yellow-edged shelters. The north shelter has an advertising case at
  // its east end. Cedar's open-ended one fits between the gate and bin.
  for(const {u,side:s,width,back,stand} of [...stops,...londonStops]){
    const r=width/2;
    place(u,s*back,s<0?0:pi);
    for(const x of [-r,0,r]){
      box(x,1.2,0,.058,2.56,.081,ink);
      box(x,2.383,.43,.063,.084,1.331,ink);
      box(x,.068,0,.104,.213,.103,metal);
    }
    for(const k of [-1,1]){
      glass(k*r/2,1.307,0,r-.044,2.014,0xb0bcbc);
      box(k*r/2,1.255,0,r,.073,.04,yellow);
    }
    for(const h of [.284,2.309])box(0,h,0,width,.072,.07,ink);
    box(0,2.473,.472,width+.36,.103,1.581,ink);
    box(0,2.517,.488,width+.26,.048,1.39,0x93928b);
    for(const z of [-.27,1.21])box(0,2.451,z,width+.48,.171,.119,yellow);
    for(const k of [-1,1])box(k*(r+.19),2.45,.47,.099,.17,1.51,yellow);
    const seat=stand?width-1.19:s<0?1.63:2.36;
    if(stand){
      box(0,.851,.106,seat,.179,.074,yellow);
      for(const k of [-1,1])box(k*(seat/2-.24),.669,.096,.05,.472,.084,metal);
    }
    box(0,.524,.337,seat,.088,.374,yellow);
    box(0,.569,.334,seat-.087,.021,.286,0xa98c5c);
    for(const k of [-1,1])box(k*(seat/2-.064),.254,.347,.106,.542,.27,ink);
    m.sit(0,.58,.368,seat-.18);
    block(0,.342,seat,.41,.58);block(0,0,width,.085,2.5);
    const x=-r+.495;
    box(x,1.66,.074,.67,1.126,.101,ink);
    face(x,1.66,.129,.61,1.059,art.timetable);
    box(x,2.745,.97,.53,.678,.06,ink);
    face(x,2.745,1.004,.519,.662,art.flag);
    if(s<0||stand){
      box(r+.016,1.192,.658,.222,2.423,1.351,ink);
      block(r+.016,.658,.232,1.37,2.42);
      for(const k of [-1,1])local(r+.147*k,.658,k*pi/2,()=>face(0,1.285,0,1.155,1.96,art.poster));
    }
  }
  finish('Pembroke Place and London Road · bus shelters',182);

  // All four signal heads face the carriageway. Pedestrian buttons face
  // back towards the corresponding waiting space.
  for(const s of [-1,1])for(const t of [-1,1]){
    place(C+t*2.11,s*5.972);
    post(0,2,0,.076,4.123,ink);
    post(0,.27,0,.102,.622,ink);
    block(0,0,.205,.205,4.1);
    local(0,0,s*pi/2,()=>{
      box(0,3.097,0,.495,1.35,.324,ink);
      for(let j=0;j<3;j++){
        const y=3.512-j*.415;
        solid(sphere,0,y,.176,.145,.144,.048,[0x552a28,0x493925,0x64e7a1][j]);
        box(0,y+.155,.283,.334,.044,.267,ink);
        for(const k of [-1,1])box(k*.155,y+.058,.278,.027,.18,.244,ink);
      }
      for(const k of [-1,1])box(k*.259,3.102,.134,.036,1.36,.047,s===t?white:metal);
      box(0,3.954,.012,.172,.143,.247,ink);
    });
    local(0,0,s===1?0:pi,()=>{
      box(0,1.146,.114,.23,.387,.209,yellow);
      face(0,1.146,.221,.214,.36,art.signal);
    });
  }
  function guard(a,b,v){
    const n=Math.ceil((b-a)/1.95);
    for(let j=0;j<n;j++){
      const x=a+(b-a)*(j+.5)/n,w=(b-a)/n;
      place(x,v);
      matrix.elements[1]=heightAt(...road(x+.5,v))-heightAt(...road(x-.5,v));
      for(const h of [.117,1.064])box(0,h,0,w,.044,.054,metal);
      for(let k=0;k<=12;k++)box((k/12-.5)*w,.54,0,k%12?.014:.044,1.067,.032,silver);
      block(0,0,w,.053,1.12);
    }
  }
  // Stop the railing on the footway before the Anson slip bends across it.
  guard(-254.2,-245.1,-6.58);
  guard(59.4,C-2.53,-5.89);guard(C+2.53,99.52,-5.89);guard(-23.68,-17.84,-5.97);
  daulbyJunction(T,m,mat,{place,block,guard,heightAt});
  for(const u of [61,64.15,67.25,70.46,73.53,76.7,85.17,88.3,91.5,94.6,97.73]){
    place(u,8.11);
    for(const s of [-1,1]){
      rod(s*1.29,.025,0,s*1.2,.24,0,.055,0x435374);
      rod(s*1.2,.24,0,s*1.02,.337,0,.055,0x435374);
    }
    box(0,.336,0,2.04,.098,.096,0x435374);
    block(0,0,2.47,.113,.38);
  }
  // Keep lamps on the straight kerbs either side of the Anson and Great Newton turns.
  for(const [u,s] of [[-250.89,1],[-249.8,-1],[-215.27,1],[-200,-1],[-179,1],[-159,-1],[-140,1],[-116,1],[-104,-1],[-80,1],[-59,1],[-43,-1],[-22.24,-1],[-27,1],[4.95,1],[40.75,-1],[57.2,1],[75.89,-1],[99,1]]){
    place(u,s*6.11,s>0?pi:0);
    post(0,4.74,0,.083,9.62,0x4c5359);
    post(0,.84,0,.132,1.78,0x45474a);
    rod(0,9.45,0,0,9.54,1.08,.054,metal);
    box(0,9.542,1.09,.365,.123,.882,0x555a60);
    box(0,9.474,1.14,.297,.024,.706,0xfff3d6);
    if(u===40.75){
      box(0,2.35,.104,.426,.334,.058,ink);
      box(0,2.35,.14,.399,.316,.029,white);
      box(-.102,2.399,.164,.127,.144,.022,0x135ba2);
      for(const y of [2.3,2.253])box(0,y,.169,.325,.015,.015,ink);
      for(const y of [2.402,2.448])box(.072,y,.169,.167,.018,.012,ink);
    }
    block(0,0,.247,.247,9.64);
  }
  for(const [u,v] of [[-16.7,-6.44],[7.97,6.25],[77.46,7.81],[-45,6.24]]){
    place(u,v);
    box(0,.43,0,.649,.89,.5,ink);box(0,1.112,0,.709,.117,.548,ink);
    for(const s of [-1,1])box(s*.292,.958,0,.064,.321,.491,ink);
    for(const h of [.741,1.078])box(0,h,0,.665,.018,.53,0xae9851);
    block(0,0,.66,.52,1.18);
  }
  for(let j=0;j<5;j++){
    place(51.79+j*1.36,10.19-.58*j);
    post(0,.454,0,.084,.956,silver);post(0,.86,0,.089,.071,white);
    block(0,0,.181,.181,1);
  }
  // Service cabinets on the grass behind the blue low rails.
  for(const [u,w,h] of [[70.61,1.43,1.29],[72.04,.91,1.14]]){
    place(u,9.09,pi);
    box(0,.096,0,w+.066,.193,.653,0x636567);
    box(0,h/2+.118,0,w,h,.584,0xc8c8c1);
    box(0,h+.156,0,w+.058,.092,.648,0x969b9b);
    box(0,h/2+.124,.3,.018,h,.013,metal);
    for(const k of [-1,1]){
      box(k*.06,.795,.321,.029,.139,.056,metal);
      for(let i=0;i<4;i++)box(k*w*.265,.313+i*.047,.305,w*.321,.019,.026,0x868886);
    }
    block(0,0,w,.61,h+.2);
  }
  finish('Pembroke Place · hospital entrance, signals and street furniture',171);
  // Kerbside and forecourt vehicles pitch with the local grade. Keep bus
  // clearways, ramps, paths from the side streets and crossing unobstructed.
  function park(u,d,a,east=false){
    if(east){
      const [x,z]=derby(u,d);
      matrix.makeRotationY(yaw(u)+a).setPosition(x,heightAt(x,z)+(d<-8?.105:.032),z);
    }else place(u,d,a);
    const f=matrix.elements,dy=(dx,dz)=>heightAt(f[12]+dx/2,f[14]+dz/2)-heightAt(f[12]-dx/2,f[14]-dz/2);
    f[1]=dy(f[0],f[2]);f[9]=dy(f[8],f[10]);
  }
  // Panel vans on the brick apron between the low posts and clinic wall.
  const wheel=new T.CylinderGeometry(1,1,1,16).rotateX(pi/2);
  for(const [i,[u,d,a,body]] of [
    [12.58,-12.94,-.011,0xf6f6f3],[18.16,-12.94,.023,0xe3e4e0],
    [32.33,-4.27,0,0x22282d],[49.27,-13.54,-pi/2,0xe3e4e1],[52.07,-13.31,-pi/2+.063,0xf0f1ec]
  ].entries()){
    park(u,d,a,i>=2);
    m.parkVehicle({name:'panel van',length:2.32,width:.97,height:i?1.94:2.24,axle:1.53,
      speed:13,lights:[.827,1.35,2.29]},m=>{
      const {box,solid}=m;
      m.profile([[-2.24,.23],[-2.27,1.67],[-2.17,1.94],[.09,1.94],[.09,.25]],-.91,1.82,body);
      m.profile([[.09,1.94],[.65,1.94],[.86,1.87],[.86,1.835],[.09,1.835]],-.91,1.82,body);
      m.profile([[1.59,.28],[1.59,1.109],[2.15,.965],[2.231,.701],[2.23,.28]],-.91,1.82,body);
      box(0,.219,0,4.29,.167,1.8,ink);
      box(2.231,.447,0,.134,.346,1.82,ink);
      box(2.224,.772,0,.081,.327,1.19,ink);
      for(let k=0;k<4;k++)box(2.271,.684+k*.061,0,.01,.018,1.159,metal);
      box(2.308,.519,0,.034,.119,.539,white);
      box(-2.273,.943,0,.047,1.491,.023,metal);
      box(-2.29,.634,-.448,.063,.132,.526,yellow);
      for(const s of [-1,1]){
        box(.987,1.394,s*.892,.036,.599,.028,ink);
        box(1.31,1.153,s*1.012,.174,.188,.259,ink);
        box(2.183,.816,s*.735,.114,.142,.316,0xe6e9e4);
        box(-2.241,1.407,s*.827,.086,.596,.154,0xa4271f);
        box(.022,.647,s*.921,4.369,.151,.047,ink);
        if(i<2){
          box(-.829,1.316,s*.938,1.36,.353,.026,0x244178);
          for(let j=0;j<5;j++)box(-1.36+j*.159,1.316,s*.956,.062,.179,.019,white);
        }
        box(-1.18,1.303,s*.915,1.958,.061,.021,silver);
        for(const x of [-1.64,.025,1.463])box(x,1.196,s*.915,.016,x>1?.61:1.18,.017,metal);
        for(const x of [-.214,.238])box(x,.943,s*.946,.237,.046,.032,ink);
        for(const x of [-1.535,1.526]){
          solid(wheel,x,.334,s*.866,.348,.348,.204,ink);
          solid(wheel,x,.334,s*.977,.226,.226,.022,silver);
          solid(wheel,x,.334,s*.998,.078,.078,.032,metal);
          for(let j=0;j<6;j++)solid(wheel,x+.155*Math.cos(j*pi/3),.334+.155*Math.sin(j*pi/3),s*.991,.028,.028,.01,ink);
        }
        if(!i){
          box(s*1.05,2.049,0,.097,.118,1.897,ink);
          box(-.512,2.168,s*.267,3.768,.129,.061,silver);
        }
      }
      if(!i)for(let j=0;j<12;j++)box(j*.312-2.21,2.166,0,.068,.062,.546,silver);
      return deliveryCab(T,m,{rear:.09,front:1.59,rake:.73,half:.88,sill:1.109,top:1.835,
        floor:.36,seat:.465,colour:body,speed:13});
    });
  }
  const forecourt=[
    ...yardCars,
    [-269.56,-26.49,pi/2,2,0x3a4655],[-267.02,-26.52,pi/2,0,0x262829],
    ...[0x282a2b,0xe7e5e1,0x6f737c,0x393d47,0xaaaaa4].map((c,i)=>{
      const d=16.74+Math.floor(i/2)*5.6;
      return [-282.86+.264*d+(i%2?2.37:-2.37),d,(i%2?1.837:-1.318),i%3,c];
    }),
    [-115.72,-13.566,-pi/2,1,0xf3f2eb],
    ...[0x303946,0xa7a6a3,0x414044,null,0x224578,0x4b5354,0x96352a,0xd8dbde].flatMap(
      (c,i)=>c?[[-107.975+2.41*i,-13.49+.15*Math.cos(i),i%3?-pi/2:pi/2,i%3,c]]:[]),
    ...[0x999a9b,0x252b36,0xbcc2c5,0xe5e4df,0x334754,0x727474,0xdeddda,0x27272b].map(
      (c,i)=>[i<5?-159.12:-148.16,-12.33-2.58*(i%5),i<5?0:pi,i%3,c]),
    [-185.39,-4.263,0,2,0x233f64],[-179.11,-4.225,.003,1,0xdad9d7],[-166.19,-4.16,0,0,0x3e4346]
  ];
  for(const [u,d,a,type,c] of [...forecourt,[-66.83,-26.36,pi/2,1,0xc3c3bf],
    [-66.74,-32.26,-pi/2,2,0x465568],[-66.48,-44.02,pi/2,0,0x292f3a],
    [-66.35,-49.85,pi/2,2,0xdadada],[36.84,-4.18,0,2,0x253542],
    [105.57,-4.26,0,1,0x41444b],[111.43,-4.27,0,0,0x969b9b],[117.31,-4.27,0,2,0x212631],
    [-20.21,13.02,pi/2,2,0xe5e3dd],[-23.12,13.11,pi/2,0,0x26292d]]){
    park(u,d,a);
    m.parkCar(c,type,.012);
  }
  westFrontages(T,m,mat,buildings,heightAt);
  root.add(londonFrontages(T,mat,buildings,heightAt));
  veterinarySchool(T,m,mat,buildings,heightAt);
  infirmary(T,m,mat,heightAt);
  clatterbridge(T,m,mat,buildings,heightAt);
  // The blue end wall and tall glazing face the crossing. Use the theatre
  // footprint to follow each change of angle behind the trees.
  const ring=buildings.records.find(b=>b.id==='w264339738').rings[0];
  const hallBase=heightAt(...ring[0]);
  for(const i of [3,4,5,8]){
    const f=line(ring[i+1],ring[i]),w=f.len,low=heightAt(...f.xy(w/2,0))-hallBase;
    m.orient(f);matrix.elements[13]=hallBase;
    const h=(i===8?4.33:7.15)-low;
    if(i===3){
      box(w/2,low+h/2,.144,w+.025,h,.213,0x223555);
      for(const [j,name] of ['The','Sherrington','Buildings'].entries())
        m.label(name,w-[1.103,2.235,1.975][j],low+5.79-j*.781,.318,[1.1,3.49,2.96][j],.709,0xeeeade);
      for(let j=0;j<11;j++)box(1.33,low+.766+j*.042,.283,1.025,.034,.075,ink);
    }else{
      box(w/2,low+h/2,.149,w-.06,h,.213,0x374954);
      const cols=Math.ceil(w/1.36);
      for(let j=0;j<cols;j++)for(let k=0;k<4;k++)
        glass((j+.5)*w/cols,low+(k+.5)*(h-1.02)/4,.268,w/cols-.049,(h-1.02)/4-.042,0x668796);
      for(let k=0;k<=4;k++)box(w/2,low+k*(h-1.02)/4,.312,w,.055,.064,silver);
      for(let j=0;j<=cols;j++)box(j*w/cols,low+h/2,.311,.056,h,.069,white);
      box(w/2,low+h-.52,.263,w,1.056,.229,0xc6c8c5);
      for(let j=.084;j<w;j+=.157)box(j,low+h-.52,.39,.031,1.046,.025,0x9c9d9f);
    }
  }
  finish('Sherrington · glazed north elevation',182);
  return root;
}
