import {rng} from '../geom.js';
import {line} from './exterior.js';
import {cabWindows,operatorSeat,workControls} from '../work-cab.js';
import {serviceGrass,serviceStore,storeDepth,storeOutline,workBay} from './dover-plan.js';

const iron=0x373c3e,black=0x232628,light=0xcaccc9,zinc=0x9ca5a8;

export function laboratoryYard(T,m,mat,paving,turf,heightAt){
  const {box,obstacle,rod,orient,post,solid}=m;
  const {fill,mark,strip,edge,tar,flags,setts}=paving;
  const r=rng(257824);
  // The old block paving gives way to patched asphalt from the museum
  // return to the south wall. The eastern light well is narrower.
  fill([[-14.45,-65.79],[-5.3,-63.45],[-1.36,-41.07],[-16.54,-39.52]],tar,.034,0xbebdbb);
  fill([[9.72,-62.13],[15.63,-61.63],[17.82,-40.33],[11.9,-38.88]],tar,.035,0xb5b6b6);
  strip([-5.03,-61.45],[-2.85,-41.38],.85,setts,.041);
  strip([10.04,-62.01],[12.31,-39.6],.91,flags,.042,0xb6b6b2);
  strip([15,-60.89],[17.12,-39.58],.99,setts,.043);
  fill(serviceGrass,turf,.044,0xb6ac81);
  edge([...serviceGrass,serviceGrass[0]],.154,.062);
  for(let i=1;i<4;i++){
    const f=line(serviceGrass[i],serviceGrass[i+1]);
    for(let u=.18;u<f.len;u+=.33){
      const [x,z]=f.xy(u,.16+r()*.24);
      box(x,heightAt(x,z)+.074,z,.18+r()*.16,.05+r()*.085,.18+r()*.17,i%2?0x988252:0x897345);
    }
  }
  // A narrow concrete margin, not a second path, around the bin compound.
  fill(storeOutline,flags,.05,0xb9b8aa);
  for(let i=1;i<=4;i++)strip(storeOutline[i-1],storeOutline[i%4],.343,setts,.053);
  fill(workBay,tar,.05,0xffd196);
  for(let i=0;i<27;i++){
    const x=-12.76+r()*2.21,z=-67.99+r()*2.44;
    box(x,.059,z,.12+r()*.38,.027,.08+r()*.24,[0x9f8960,0x726855,0xaba691][i%3]);
  }
  for(const [a,b] of [[[-2.95,-69.05],[3.93,-69.65]],[[-5.52,-61.3],[-3.77,-45.21]],
    [[14.14,-56.01],[15.59,-42.6]],[[-12.93,-47.51],[-4.11,-48.37]]]){
    const f=line(a,b);
    mark(a,b,.188,0x888480,.046);mark(a,b,.106,iron,.048);
    for(let j=.21;j<f.len;j+=.183)mark(f.xy(j,-.063),f.xy(j,.063),.028,0x717373,.05);
  }

  // Low dark, open-fronted enclosure between the wall and the laboratory.
  orient(serviceStore);
  const {len:w}=serviceStore,d=storeDepth;
  box(w/2,.104,d/2,w,.176,d,0x847e72);
  box(w/2,1.114,.17,w,2.118,.151,0x2c4945);
  for(let j=0;j<49;j++)box(.111+.136*j,1.11,.09,.079,2.1,.088,0x41625c);
  for(const x of [.082,w-.082]){
    box(x,1.162,d*.5,.108,2.124,d-.091,0x45655c);
    for(let j=0;j<21;j++){
      const z=.152+j*.136,h=2.105+.109*z;
      box(x,.09+h/2,z,.136,h,.137,0x45655c);
      box(x,.09+h/2,z,.164,h,.051,0x384d48);
    }
  }
  for(const x of [.103,w/2,w-.103]){
    box(x,1.25,d-.114,.113,2.5,.123,zinc);
    rod(x,1.66,d-.114,x,2.376,d-.914,.041,zinc);
  }
  const angle=.109,q=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-angle);
  const unit=new T.BoxGeometry();
  solid(unit,w/2,2.383,d/2,w+.314,.141,d+.339,0x264947,mat.paint,null,q);
  for(let j=0;j<=28;j++)solid(unit,j*w/28,2.456,d/2,.045,.053,d+.318,0x416967,mat.paint,null,q);
  for(const s of [-1,1]){
    box(w/2,2.38+s*.182,d/2+s*(d+.339)/2,w+.31,.153,.083,zinc);
    solid(unit,w/2+s*(w+.27)/2,2.403,d/2,.088,.158,d+.397,zinc,mat.paint,null,q);
  }
  for(let j=0;j<4;j++){
    const x=.907+1.627*j,c=[0x42564d,0x335761,0x375867,0x344343][j];
    box(x,.911,1.931,1.319,1.052,1.2,c);
    box(x,1.451,1.927,1.424,.144,1.3,j===2?0x325990:0x242a2c);
    box(x,1.068,2.547,.44,.286,.029,0xd6d8cd);
    for(const s of [-1,1]){
      box(x+s*.526,.298,2.358,.131,.221,.179,iron);
      box(x+s*.54,.922,2.54,.055,.937,.072,0x586567);
    }
  }
  obstacle(w/2,d/2,w,d,2.64);
  m.matrix.identity();
  m.matrix.makeRotationY(1.626).setPosition(-10.577,heightAt(-10.577,-62.194)+.064,-62.194);
  excavator(T,m);
  m.matrix.identity();
  // The back of the annexe has a shallow external steel stair down
  // into the works recess, with a grille protecting the pipes at its foot.
  orient(line([-13.71,-61.58],[-13.18,-69.17]));
  for(let j=0;j<21;j++){
    const x=.381+j*.314,h=4.288-j*.201;
    box(x,h,.687,.341,.103,1.158,0x4b5151);
    box(x+.142,h+.056,.687,.057,.034,1.17,0xbab9a4);
    if(j%3===0||j===20)box(x,h+.482,1.241,.052,1.01,.052,iron);
  }
  for(const y of [.011,.598,1.004])rod(.287,4.359+y,1.24,6.813,.183+y,1.24,.036,iron);
  for(const s of [.168,1.183])rod(.173,4.34,s,6.847,.098,s,.081,iron);
  for(const x of [.296,3.16]){
    const h=4.478-.64*x;
    box(x,h*.5,1.161,.128,h,.132,iron);
  }
  box(.218,4.393,.117,.434,.137,2.509,iron);
  obstacle(3.47,.711,6.76,1.243,4.41);
  // Wall equipment and a smaller screened utility bay opposite the plant.
  orient(line([-4.6,-61.9],[-1.3,-31.8]));
  for(const x of [2.34,10.98,19.38]){
    box(x,1.074,.502,1.371,2.084,.67,0x6a7772);
    for(const s of [-1,1]){
      box(x+.316*s,1.103,.864,.616,1.849,.053,0x878e84);
      for(let i=0;i<5;i++)box(x+.317*s,.33+i*.064,.891,.41,.026,.047,iron);
      box(x+.06*s,1.069,.904,.042,.225,.057,iron);
    }
    obstacle(x,.511,1.431,.941,2.21);
  }
  // Mechanical trunking turning from the laboratory back into George
  // Holt. The square loop is raised so the passage runs beneath it.
  orient(line([15.6,-61.1],[18.3,-33.8]));
  function duct(x,z,l,b,y){
    box(x,y,z,l,.812,b,light);
    const n=Math.ceil(Math.max(l,b)/1.36);
    for(let j=0;j<n;j++){
      const t=(j+.5)/n-.5;
      if(l>b)box(x+t*l,y,z,.051,.874,b+.068,0x8e9699);
      else box(x,y,z+t*b,l+.064,.874,.055,0x8e9699);
    }
    obstacle(x,z,l,b,y+.448,y-.448);
  }
  duct(12.582,3.597,12.36,.92,5.57);
  duct(6.86,1.628,.92,3.15,5.57);
  duct(18.303,2.169,.92,2.024,5.57);
  duct(13.11, .747,11.321,.88,5.57);
  for(const x of [7.73,11.93,16.86]){
    box(x,5.012,2.012,.126,.186,4.331,iron);
    rod(x,3.44,.149,x,4.953,2.414,.071,iron);
    for(const z of [.235,4.093])box(x,5.521,z,.093,.955,.09,iron);
  }
  for(let j=0;j<3;j++){
    const y=3.27+j*.273;
    rod(.874,y,.321,21.918,y,.321,.087,j===2?0x776459:0x8d9290);
    rod(21.918,y,.321,21.918,y,5.968,.087,iron);
    for(let i=0;i<8;i++)rod(1+i*2.91,y,.165,1+i*2.91,y,.378,.129,iron);
  }
  for(const x of [2.928,13.637,20.31]){
    box(x,4.214,.335,.823,.23,.381,iron);
    box(x,4.108,.407,.726,.058,.248,0xe3e4cb);
  }
  for(const x of [10.483,14.251]){
    box(x,1.087,.967,3.39,2.056,1.516,0x8c9796);
    box(x,2.128,.967,3.451,.097,1.584,0xb7b9b0);
    for(let j=0;j<13;j++)box(x,.281+j*.13,1.736,3.1,.076,.091,0x4b5051);
    for(const s of [-1,1])box(x+s*1.02,1.033,1.785,.075,1.759,.07,zinc);
    obstacle(x,.977,3.495,1.693,2.22);
  }
  for(let j=0;j<5;j++)post(8.475+j*1.96,.618,2.064,.049,1.225,iron);
  for(const y of [.481,1.19])rod(8.475,y,2.064,16.315,y,2.064,.043,iron);
  obstacle(12.395,2.064,7.86,.106,1.232);
  m.finish('Johnston · twin service courts',169);
  m.matrix.identity();
}

// The centre of the folded machine is 80 cm ahead of its slew ring.
export function excavator(T,m){
  const speed=2.8;
  m.local(.8,0,0,()=>m.parkVehicle({name:'excavator',length:2.21,width:1.015,height:2.95,
    speed,axle:1,tracked:true,contactLength:1.47,contactX:-.8},parts=>{
    parts.local(-.8,0,0,()=>trackedPlant(T,parts));
    const seat={x:-1.094,driver:-.389,hip:1.654,top:2.624,floor:1.217,reach:.675,
      wheelX:.308,wheelY:1.921,levers:.305};
    operatorSeat(parts,seat);
    return workControls(T,parts,seat,speed);
  }));
}

function trackedPlant(T,m){
  const {box,solid,rod,post,profile,piece}=m;
  const white=0xe4e2d6,red=0xbe4729;
  const wheel=new T.CylinderGeometry(1,1,1,12).rotateX(Math.PI/2);
  for(const s of [-1,1]){
    const t=.771*s;
    profile([[-1.186,.128],[-.962,0],[.949,0],[1.22,.162],[1.223,.39],[.895,.572],[-.899,.572],[-1.186,.375]],
      t-.189,.378,black);
    for(let i=-2;i<=2;i++){
      solid(wheel,.465*i,.257,.946*s,.22,.22,.052,iron);
      solid(wheel,.465*i,.257,.99*s,.102,.102,.045,0x75716a);
    }
    for(let j=-6;j<=6;j++)box(j*.164,.348,t,.088,.51,.397,0x302e29);
  }
  box(0,.475,0,1.811,.287,1.67,iron);
  post(0,.69,0,.78,.297,0x4b4841);
  box(-.169,.987,0,2.013,.408,1.765,white);
  box(-1.14,1.262,0,.436,.694,1.749,white);
  box(-1.37,1.198,0,.061,.266,1.76,red);
  for(let i=0;i<7;i++)box(-.94+.081*i,1.296,.857,.047,.215,.066,iron);
  box(-.699,1.34,.509,1.18,.359,.65,white);
  box(-.061,1.204,-.389,1.49,.026,1.012,iron);
  cabWindows(T,m,-.061,-.389,.759,.517,1.19,2.637,white);
  box(.46,1.486,-.389,.152,.565,.072,iron);
  box(.429,1.745,-.389,.264,.19,.563,black);
  for(const s of [-1,1]){
    for(const h of [-.911,.122])box(-.061+s*.759,1.895,h,.091,1.664,.08,white);
    box(-.18,1.953,-.391+s*.533,.048,1.493,.053,iron);
    box(-.063,1.767,-.391+.54*s,1.499,.047,.046,iron);
    box(.238,1.716,-.391+.56*s,.148,.031,.047,zinc);
  }
  box(-.05,2.698,-.389,1.756,.135,1.21,white);
  box(.124,2.772,-.428,.661,.032,.627,iron);
  post(-.768,2.84,.011,.085,.21,0xe79624);
  box(1.374,.28,0,.127,.504,2.021,iron);
  const boom=[[.411,1.058],[1.099,2.125],[1.893,2.467],[2.695,.536]];
  for(let j=1;j<boom.length;j++){
    const [a,b]=boom[j-1],[c,d]=boom[j];
    piece((a+c)/2,(b+d)/2,.472,Math.hypot(c-a,d-b)+.114,j===3?.188:.254,.263,red,Math.atan2(d-b,c-a));
    solid(wheel,c,d,.47,.124,.124,.314,iron);
    solid(wheel,c,d,.476,.072,.072,.341,zinc);
  }
  rod(1.91,2.281,.437,2.344,1.041,.437,.067,iron);
  rod(2.344,1.041,.437,2.516,.628,.437,.044,light);
  rod(.462,1.123,.637,1.233,1.869,.637,.071,iron);
  rod(1.233,1.869,.637,1.726,2.334,.637,.048,light);
  profile([[2.004,.025],[2.772,.025],[2.996,.269],[2.815,.662],[2.545,.623],[2.401,.19]],.138,.67,0x594f43);
}
