import {rng} from '../geom.js';
import {bicycle} from './bicycle.js';
import {clearGlass} from './glazing.js';
import {netMaterial,sportsSurface} from './sports-art.js';
import {beds,tables,baskets,loop,rim} from './sports-plan.js';

const pi=Math.PI,white=0xf4f3eb,steel=0x98a3aa,black=0x20272d,red=0xc2282f,dark=0x101720;
const sides=[-1,1];
function recreation(T,m){
  const {local,box,solid,rod,obstacle,profile}=m;
  const sheet=new T.PlaneGeometry(),mesh=netMaterial(T),perforated=netMaterial(T,true);
  const board=clearGlass(T,.21,1.05);
  const ring=new T.TorusGeometry(rim.radius,.011,7,32).rotateX(pi/2);
  for(const {x,z,angle} of baskets)local(x,z,angle,()=>{
    // MegaSlam 60. The rear net is attached to the stand, not the wall.
    box(0,.08,0,.42,.115,.42,steel);
    box(0,1.534,0,.156,3.02,.156,black);
    box(0,1.034,.019,.274,1.99,.26,dark);
    for(const y of [.236,1.927])box(0,y,.015,.279,.046,.27,black);
    obstacle(0,0,.35,.36,3.03);
    solid(sheet,0,1.472,-.182,3.66,2.79,1,white,mesh,[0,0,43,33]);
    rod(-1.83,2.87,-.182,1.83,2.87,-.182,.023,black);
    for(const s of sides){
      rod(1.83*s,.066,-.182,1.83*s,2.87,-.182,.022,black);
      box(s*.91,.061,-.182,1.84,.053,.065,black);
      rod(0,2.94,0,.61*s,3.12,.957,.033,black);
      for(const y of [2.48,2.88])rod(.11*s,y,-.29,.11*s,y+.57,.94,.045,black);
      rod(.12*s,1.5,-.141,.12*s,2.88,-.29,.038,dark);
      rod(.12*s,2.19,-.218,.12*s,2.62,-.267,.026,steel);
    }
    obstacle(0,-.18,3.68,.058,2.88);
    box(0,3.22,.94,.275,.4,.13,black);
    solid(sheet,0,3.319,1.019,1.525,.918,1,white,board,[0,0,1,1]);
    for(const s of sides){
      box(.756*s,3.32,1.023,.04,.941,.052,black);
      box(0,3.32+s*.457,1.023,1.54,.039,.06,black);
      for(const [w,h,y] of [[1.422,.825,3.32],[.594,.454,3.288]]){
        box(w*.5*s,y,1.055,.028,h,.012,white);
        box(0,y+h*s*.5,1.055,w+.026,.028,.013,white);
      }
    }
    box(0,2.854,1.023,1.56,.069,.097,dark);
    box(0,3.03,1.139,.166,.081,.199,0xe95622);
    solid(ring,0,rim.height,rim.depth,1,1,1,0xec5117);
    for(let i=0;i<12;i++){
      const point=(j,k)=>{
        const a=(j+(k%2)*.5)*pi/6,r=[.223,.19,.143,.117,.132][k];
        return [Math.cos(a)*r,rim.height-.008-k*.101,rim.depth+Math.sin(a)*r];
      };
      for(let k=0;k<4;k++)for(const d of [0,k%2?1:-1])
        rod(...point(i,k),...point(i+d,k+1),.006,0xd2d4cf);
    }
  });
  for(const [i,[x,z]] of tables.entries())local(x,z,pi/2,()=>{
    // Concrete outdoor tables, with the playing axis parallel to the wall.
    box(0,.744,0,1.525,.073,2.74,i?0x8798a2:0x2679ad);
    box(0,.691,0,1.501,.035,2.715,0x414955);
    for(const s of sides){
      box(s*.749,.782,0,.02,.004,2.735,white);
      box(0,.782,1.354*s,1.52,.004,.022,white);
      box(0,.697,.642*s,1.33,.042,1.32,steel);
      profile([[-.476,.024],[.476,.024],[.651,.676],[-.651,.676]],s*.858-.100,.2,0xa6a6a3);
      box(0,.058,s*.858,.998,.067,.234,0x797976);
      box(.814*s,.838,0,.037,.218,.039,steel);
    }
    box(0,.783,0,.008,.003,2.72,white);
    solid(sheet,0,.858,0,1.626,.157,1,white,perforated,[0,0,27,2.5]);
    for(const y of [.796,.938])box(0,y,0,1.657,.017,.024,white);
    obstacle(0,0,1.54,2.75,.946);
  });
}

export function container(T,m){
  const {local,box,solid,rod,post,obstacle,exercise}=m;
  const ball=new T.IcosahedronGeometry(1,1),plate=new T.CylinderGeometry(1,1,1,20).rotateZ(pi/2);
  local(30.82,2.78,0,()=>{
    box(0,1.338,-1.165,6.058,2.61,.13,dark);
    for(const y of [.129,2.562])box(0,y,0,6.06,.204,2.445,black);
    for(let i=0;i<35;i++)box(i*.169-2.868,2.673,0,.101,.043,2.38,0x434950);
    for(const s of sides){
      box(s*2.96,1.33,0,.131,2.54,2.42,dark);
      box(s*2.75,1.36,1.153,.516,2.42,.136,black);
      for(let i=0;i<13;i++)box(3.027*s,1.31,i*.183-1.11,.036,2.44,.094,0x323b43);
      for(const y of [.25,2.45])box(2.926*s,y,1.243,.136,.136,.056,steel);
      for(let i=0;i<5;i++)box(2.575*s,.48+i*.42,1.25,.039,.18,.051,steel);
    }
    for(const y of [.23,2.38])box(0,y,1.21,5,.08,.12,dark);
    // Open equipment bays with ribbed rear walls and roller housing.
    box(0,1.29,-1.069,5.84,2.34,.065,0x80222b);
    for(let i=0;i<28;i++)box(i*.2-2.67,1.34,-1,.111,2.4,.094,0x952832);
    for(const x of [-2.48,-.88,.82,2.48]){
      box(x,1.26,.093,.07,2.35,2.19,red);box(x,1.259,1.216,.089,2.336,.121,dark);
    }
    for(let i=0;i<4;i++){
      const y=.34+i*.535;
      box(.79,y,.752,3.31,.086,.747,red);
      for(let j=0;j<3;j++)solid(ball,1.13+j*.529,y+.203,.802,.169,.169,.169,
        [0x87878c,0x20242d,0x434756][(j+i)%3]);
      for(let j=0;j<5;j++){
        const x=-.627+j*.28;
        rod(x-.104,y+.172,.99,x+.104,y+.172,.99,.021,steel);
        for(const s of sides)solid(plate,x+s*.102,y+.172,.99,.066,.12,.12,black);
      }
    }
    for(let i=0;i<4;i++){
      box(-1.689,.429+i*.38,1.309,1.105,.369,.778,i%2?0x363c48:0x474f5c);
      box(-1.689,.439+i*.38,1.7,.303,.057,.029,black);
    }
    for(const x of [-2.64,-.882,.882,2.64]){
      box(x,2.56,1.853,.076,.089,1.49,red);
      rod(x,2.21,1.24,x,2.563,1.905,.034,red);
    }
    for(let j=0;j<5;j++)rod(-2.658,2.57,1.37+j*.302,2.658,2.57,1.37+j*.302,.023,red);
    for(const x of [-.78,.57]){
      box(x,1.22,2.07,.089,2.38,.1,black);box(x,.084,2.07,.111,.112,1.22,black);
      for(let j=0;j<14;j++)box(x,.52+j*.122,2.124,.027,.026,.015,steel);
      for(const y of [.32,2.3])box(x,y,1.64,.083,.078,.902,red);
      // Bar catches just above the head of the pad.
      box(x,1.012,2.297,.064,.056,.405,steel);
      box(x,1.058,2.486,.064,.084,.027,black);
    }
    const bar=[-.105,1.062,2.435];
    exercise('bench',[-.105,.4865,3.13],bar,[bar[0]+.34,bar[1],bar[2]],({rod,solid})=>{
      const [x,y,z]=bar;
      rod(x-1.035,y,z,x+1.035,y,z,.022,steel);
      for(const s of sides){
        rod(x+s*.26,y,z,x+s*.43,y,z,.024,0x535c64);
        for(let i=0;i<2;i++)solid(plate,x+s*(.8+i*.071),y,z,.063,.205,.205,i?black:0x2664a5);
      }
    });
    exercise('boxing',[2.49,.023,3.46],[2.49,2.547,2.47],[2.49,1.36,2.657],({post,rod})=>{
      post(2.49,1.275,2.47,.187,1.407,black);
      for(const y of [.59,.71,1.83,1.96])post(2.49,y,2.47,.193,.041,dark);
      for(const s of sides)rod(2.49+s*.171,1.932,2.47,2.49,2.547,2.47,.009,steel);
    });
    obstacle(0,0,6.08,2.46,2.7);obstacle(-1.7,1.413,1.12,.62,1.9);
    obstacle(-.105,2.03,1.96,.64,2.41);obstacle(2.49,2.47,.4,.4,2.024);
    local(-.105,2.87,pi/2,()=>{
      box(0,.433,0,1.34,.107,.352,black);box(0,.345,0,1.37,.07,.098,steel);
      for(const s of sides){
        box(s*.48,.186,0,.081,.334,.083,black);box(s*.48,.067,0,.098,.089,.463,black);
      }
      obstacle(0,0,1.34,.364,.49);
    });
  });
  // Low sled on the turf and stack of bumper plates by the rack.
  local(37.1,3.43,0,()=>{
    for(const s of sides){
      box(0,.083,s*.308,1.078,.101,.134,dark);
      rod(-.389,.119,s*.308,-.389,1.107,s*.308,.035,red);
    }
    box(0,.14,0,.6,.072,.605,black);post(0,.419,0,.034,.56,steel);
    for(let j=0;j<3;j++)post(0,.23+j*.085,0,.224,.079,j===2?0x215b99:dark);
    obstacle(0,0,1.08,.72,1.1);
  });
}

function approach(T,m,tiles){
  const {local,post,rod,obstacle,box,solid,face,sit}=m,rand=rng(8194);
  const bush=new T.IcosahedronGeometry(1,0),cycle=bicycle(T,m);
  function hedge(x,z,w,d,h,base=0,brown=false){
    const col=brown?[0x794733,0x9b5d44,0x62372a]:[0x344b21,0x56732b,0x75873c];
    box(x,h*.39+base,z,w-.05,h*.78,d-.05,col[0]);
    const nx=Math.ceil(w/.45),nz=Math.ceil(d/.45);
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const X=x+w*((i+.5)/nx-.5),Z=z+d*((j+.5)/nz-.5),H=h*(.64+.26*rand());
      solid(bush,X,base+H,Z,.39,.115+h*(.18+rand()*.34),.39,col[Math.floor(rand()*3)]);
    }
    if(w>2||d>2){
      for(let i=0;i<(w+d)*5;i++){
        const X=x+(rand()-.5)*w,Z=z+(rand()-.5)*d;
        solid(bush,X,base+h*(.53+.5*rand()),Z,.119,.14,.154,col[i%3]);
      }
    }
    obstacle(x,z,w,d,h+base);
  }
  for(const [a,b,c,d] of beds){
    const x=(a+b)/2,z=(c+d)/2,w=b-a,l=d-c;
    box(x,.318,z,w,.61,l,0xbd946e);
    for(const s of sides){
      local(x,z+l/2*s,s===1?0:pi,()=>{
        for(let i=0;i<Math.ceil(w/2.5);i++){
          const width=w/Math.ceil(w/2.5);face(-w/2+width*(i+.5),.315,.006,width,.607,tiles.brick);
        }
      });
      local(x+w/2*s,z,pi/2*s,()=>face(0,.315,.006,l,.607,tiles.brick));
    }
    box(x,.635,z,w+.082,.087,l+.082,0x43403e);
    box(x,.682,z,w-.365,.024,l-.365,0x614431);
    obstacle(x,z,w+.09,l+.09,.69);
    for(let i=0;i<w*l*3.6;i++){
      const X=x+(rand()-.5)*(w-.68),Z=z+(rand()-.5)*(l-.68);
      solid(bush,X,.782,Z,.211+rand()*.15,.095+rand()*.35,.22+rand()*.21,
        [0x495b26,0x394d22,0x81924a,0x66782d][i%4]);
    }
  }
  for(const x of [66.46,72.37,78.68,84.2]){
    box(x,.343,14.03,1.31,.598,.693,0xb6956f);
    for(let j=0;j<6;j++)box(x,.093+j*.097,14.39,1.32,.088,.045,0xd1b58b);
    for(const s of sides)box(x+s*.583,.354,14.426,.041,.589,.032,0x4f4439);
    hedge(x,14.03,1.22,.58,.216,.64);
    for(let i=0;i<27;i++)solid(bush,x+rand()*1.24-.62,.93+rand()*.14,13.76+rand()*.51,.079,.082,.092,i%3?0xc22b38:0xe46951);
  }
  hedge(11.93,10.63,8.17,.633,.62);
  hedge(16.45,6.2,.717,11.3,.879,0,true);
  hedge(33.42,.821,32.3,.823,1.045);
  hedge(51.21,7.39,.924,11.979,.872,0,true);
  hedge(55.93,13.06,8.71,.7,.78,0,true);
  const {a,b,z}=loop;
  box((a+b)/2+.155,.039,z,b-a-4.33,.043,2.72,0x66513c);
  for(let i=0;i<95;i++)solid(bush,a+2.56+rand()*(b-a-4.81),.103,z+1.16-rand()*2.32,.24,.075+rand()*.12,.236,i%3?0x6c7342:0x969351);
  for(const [x,z,flag] of [[63.73,8.39,1],[45.12,9.87,0],[32.07,9.84,0],[15.62,12.93,1],[83.72,9.45,0]]){
    post(x,2.933,z,.072,5.84,black);post(x,.337,z,.127,.63,black);
    rod(x,5.71,z,x,5.936,z+.58,.044,black);
    post(x,5.91,z+.657,.303,.11,black);post(x,5.849,z+.657,.25,.03,white);
    if(flag)local(x,z,pi/2,()=>{
      for(const y of [2.29,4.45])rod(-1.16,y,0,.08,y,0,.021,steel);
      face(-.614,3.37,.01,1.044,2.14,tiles.flag);
      local(-.614,-.01,pi,()=>face(0,3.37,0,1.044,2.14,tiles.flag));
    });
    obstacle(x,z,.195,.195,5.85);
  }
  for(const [x,z] of [[63.81,14.12],[73.65,7.4],[52.13,12.31]]){
    post(x,.461,z,.274,.871,black);post(x,.977,z,.286,.095,black);
    for(const y of [.119,.223,.83,.861])post(x,y,z,.281,.021,0x4b5154);
    for(const s of sides)box(x+s*.216,.892,z,.104,.161,.116,black);
    obstacle(x,z,.528,.533,1.03);
  }
  // Stands beside reception and under the north A-frame.
  for(const [n,x,z] of [[8,77.85,8.73],[3,82.21,1.29]])for(let i=0;i<n;i++){
    local(x+i*.721,z,pi/2,()=>{
      for(const s of sides)post(.384*s,.411,0,.024,.786,steel);
      rod(-.384,.801,0,.384,.801,0,.026,steel);
      obstacle(0,0,.821,.066,.811);
      if(i===0||i===3||i===6){
        local(.041,.163,i===3?pi:0,()=>cycle([0x9e2d37,0x3a4d6a,0x2a353e][i/3]));
        obstacle(0,.147,1.78,.321,1.04);
      }
    });
  }
  local(61.65,12.62,pi,()=>{
    for(let i=-2;i<=2;i++)box(0,.461,i*.099,1.831,.065,.087,0x996849);
    for(const s of sides){
      box(.681*s,.24,0,.105,.454,.383,black);
      box(.845*s,.556,0,.067,.23,.476,black);
    }
    obstacle(0,0,1.86,.526,.527);sit(0,.493,0,1.38);
  });
}

export function courtside(T,m,tiles){
  sportsSurface(T,m);
  recreation(T,m);
  container(T,m);
  approach(T,m,tiles);
  m.finish('University Place · half courts, table tennis and container gym',175);
}
