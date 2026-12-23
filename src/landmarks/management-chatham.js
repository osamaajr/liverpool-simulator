import {line} from './exterior.js';

const stone=0xe6decc,shade=0xbfb6a5,chalk=0xfaf4e7,red=0x975244,iron=0x27323b;
const half=4.98,tread=.34,rise=.172,steps=6,landing=(steps+1)*rise;
const pi=Math.PI;

// Each lateral flight rises to the same platform behind the three oculi.
function stairway(T,m,f,brick,buildings){
  const {box,piece,obstacle,rod,solid,contact}=m;
  const [ox,oz]=f.xy(f.len/2,0),c=Math.cos(f.angle),s=-Math.sin(f.angle);
  buildings.chathamFloor=(x,z)=>{
    if(x<190||x>198||z<522||z>542)return 0;
    const u=Math.abs((x-ox)*c+(z-oz)*s),v=(z-oz)*c-(x-ox)*s;
    if(v<0||v>2.67||u>=half+steps*tread)return 0;
    return u<=half?landing:rise*(steps-Math.floor((u-half)/tread));
  };
  box(0,landing/2,1.35,half*2,landing,2.7,shade);
  box(0,landing-.05,1.35,half*2,.1,2.72,stone);
  box(0,.59,2.68,2*half,1.18,.28,0x6f4e48,brick);
  box(0,.14,2.75,2*half,.28,.36,shade);
  box(0,1.16,2.73,2*half,.14,.43,chalk);
  const round=new T.CircleGeometry(1,18),ball=new T.SphereGeometry(1,10,7);
  const oculus=new T.TorusGeometry(.228,.065,6,20),lampBand=new T.CylinderGeometry(.25,.25,.042,14);
  for(const x of [-3.29,0,3.29]){
    solid(round,x,.66,2.834,.262,.262,1,0x191e24);
    solid(oculus,x,.66,2.856,1,1,1,stone);
    for(let i=-8;i<=8;i++){
      const u=i*.146,h=x===0?.86+.29*(1-(u/1.2)**2):.84;
      box(x+u,1.18+h/2,2.724,.029,h,.031,iron);
      if(x===0&&i<8)rod(u,1.18+h,2.72,u+.146,2.33-.29*((u+.146)/1.2)**2,2.72,.022,iron);
    }
    for(const y of [1.36,1.94])box(x,y,2.72,2.95,.037,.047,iron);
  }
  obstacle(0,2.72,10.44,.34,2.13);
  function pier(u,h,depth,lamp=false){
    box(u,h/2,depth,.69,h,.61,stone);
    for(const [y,w] of [[.13,.83],[h-.11,.75],[h+.03,.83]])box(u,y,depth,w,.135,w*.91,chalk);
    if(lamp){
      box(u,h+.17,depth,.47,.18,.41,shade);box(u,h+.4,depth,.115,.37,.115,iron);
      solid(ball,u,h+.64,depth,.244,.26,.244,0xfdf9ea);
      solid(lampBand,u,h+.64,depth,1,1,1,iron);
      box(u,h+.64,depth+.245,.026,.486,.022,iron);
      solid(ball,u,h+.94,depth,.065,.075,.065,iron);
    }
    obstacle(u,depth,.71,.65,h+.12);
  }
  for(const side of [-1,1]){
    pier(side*1.69,1.99,2.72);
    pier(side*half,2.16,2.72,true);
    pier(side*7.17,1.34,2.72);pier(side*8.74,1.18,2.72);
    for(let i=0;i<steps;i++){
      const u=side*(half+tread*(i+.5)),h=(steps-i)*rise;
      box(u,h/2,1.38,tread,h,2.77,shade);
      box(u,h-.035,1.38,tread+.026,.07,2.77,stone);
      box(u,h/2,2.7,tread,h,.24,red,brick);
      box(u,h+.535,2.71,.03,.83,.03,iron);
    }
    const l=Math.hypot(steps*tread,rise*steps);
    for(const [h,w,d,col] of [[.77,.15,.42,stone],[1.56,.07,.065,iron]])
      piece(side*(half+tread*steps/2),h,2.71,l,w,d,col,-side*Math.atan2(rise,tread));
    obstacle(side*6,2.71,2.11,.31,2.09);
  }
  // The protruding central bays stop short of the walking line.
  obstacle(0,.31,10.32,.62,11.5);
  contact(0,.062,2.91,14.81,.87);
}

export function chatham(T,m,points,mats,buildings,plant){
  const {box,solid,orient,local,face,obstacle,overhang,piece,profile,arc,rod,slab,matrix}=m;
  const {brick,art}=mats;
  const f=line(points[2],points[1]),w=f.len/2;
  const shell=new T.SphereGeometry(1,14,7,0,2*pi,0,pi/2);
  const bud=new T.SphereGeometry(1,6,4);
  const halfRing=new T.RingGeometry(.84,1,16,1,0,pi);
  function arch(x,y,z,r,depth,tint=stone){
    solid(halfRing,x,y,z,r,r,1,tint);
    if(depth>0){
      const points=[];
      for(const k of [1,.84])for(let i=0;i<=16;i++){
        const a=(k===1?i:16-i)*pi/16;
        points.push([x+k*r*Math.cos(a),y+k*r*Math.sin(a)]);
      }
      profile(points,z-depth,depth-.006,tint);
    }
  }
  function opening(x,bottom,spring,r,d,which,front=false){
    const h=spring-bottom+r;
    face(x,bottom+h/2,d+.03,2*r,h,which<0?art.door:art.sash[which],which<0?0xffffff:0x9ea4ac);
    arch(x,spring,d+.146,r*1.185,front?.145:0);
    if(front){
      arch(x,spring,d+.162,r*1.065,0,shade);
      arch(x,spring,d+.176,r*1.026,0,chalk);
      for(const s of [-1,1]){
        box(x+s*(r+.055),(spring+bottom)/2,d+.058,.096,spring-bottom,.124,stone);
        box(x+s*(r+.08),spring,d+.1,.212,.085,.208,stone);
      }
    }
    if(which>=0)box(x,bottom,d+.087,2*r+.24,.094,.195,chalk);
    else{
      box(x,bottom+(spring-bottom)/2,d+.038,.021,spring-bottom,.029,0x390f19);
      for(const s of [-1,1])box(x+s*.087,bottom+1.101,d+.081,.03,.254,.045,0xb68f51);
    }
    const y=spring+r;
    profile([[x-.089,y-.053],[x+.089,y-.053],[x+.143,y+.281],[x-.143,y+.281]],d+.011,.192,stone);
  }
  function capital(x,d){
    box(x,9.94,d,.87,.67,.63,shade);
    for(const [y,width] of [[9.56,.83],[9.65,.89],[10.24,.98],[10.37,1.06]])box(x,y,d,width,.106,width*.81,stone);
    for(const side of [-1,1]){
      solid(bud,x+.353*side,10.112,d+.369,.163,.152,.116,stone);
      solid(bud,x+.353*side,10.112,d+.473,.071,.073,.043,shade);
      for(let j=0;j<2;j++)piece(x+side*(.13+.143*j),9.837+.047*j,d+.36,.114,.311,.114,stone,-side*(.22+.33*j));
    }
    solid(bud,x,10.015,d+.36,.136,.178,.116,chalk);
  }
  // Splayed tops of the central bay. Two shallow segmented arches take
  // the continuous mouldings up over the central door and gallery sash.
  function cornice(y,width,h,z,col){
    for(const s of [-1,1])box(s*(width+1.54)/2,y,z/2,width-1.54,h,z,col);
    const p=[];
    for(const k of [-1,1])for(let i=0;i<=14;i++){
      const x=((k<0?i:14-i)/7-1)*1.55;
      p.push([x,y+k*h/2+.583*(1-(x/1.55)**2)]);
    }
    profile(p,0,z,col);
  }
  orient(f);
  local(w,0,0,()=>{
    box(0,5.69,-.203,2*w,11.38,.406,red,brick);
    box(0,6.29,.117,9.47,9.94,.25,red,brick);
    box(0,1.08,-.007,w*2+.08,2.16,.17,stone);
    for(const side of [-1,1]){
      const x=side*6.394;
      for(const y of [2.24,4.21,6.54,9.25])box(x,y,.045,3.75,.142,.136,stone);
      opening(x,2.24,4.36,.626,0,3,true);
      opening(x,6.59,9.15,.648,0,3,true);
      opening(side*3.214,landing,4.29,.636,.244,-1,true);
      opening(side*3.214,6.49,9.205,.657,.244,3,true);
      for(const a of [1.658,4.76,w-.345]){
        const u=a*side,d=a>5?.111:.42;
        box(u,5.49,d,.712,8.29,.586,stone);
        box(u,1.162,d,.844,.713,.741,stone);
        box(u,1.421,d,.874,.183,.754,chalk);
        capital(u,d);
      }
    }
    opening(0,landing,4.356,.938,.244,-1,true);
    opening(0,6.436,9.346,1.108,.244,1,true);
    for(const [y,h,d,col] of [[5.43,.14,.4,shade],[5.6,.22,.49,stone],[5.83,.23,.58,chalk],[6.017,.105,.646,stone],
        [10.48,.17,.62,shade],[10.764,.454,.65,stone],[11.07,.224,.798,chalk],[11.259,.15,.962,stone],[11.39,.119,1.01,chalk]]){
      cornice(y,5.245,h,d,col);
      for(const side of [-1,1])box(side*6.93,y,d/2-.199,3.53,h,d-.29,col);
    }
    face(2.291,2.92,.312,.267,.306,art.access);
    // Deep brick pediment recessed between stone rakes.
    const gable=new T.ExtrudeGeometry(new T.Shape([[-5.23,11.32],[0,13.53],[5.23,11.32]].map(v=>new T.Vector2(...v))),
      {depth:.853,bevelEnabled:false});
    solid(gable,0,0,-.42,1,1,1,red,brick);
    for(const side of [-1,1]){
      box(side*6.795,11.846,-.133,3.44,.94,.48,red,brick);
      box(side*6.795,11.9,.142,1.314,.424,.085,stone);
      for(const u of [5.06,8.121])box(side*u,11.875,-.05,.726,.91,.722,stone);
      box(side*6.717,12.343,-.06,3.765,.121,.838,stone);
      for(const [y,d,h,col] of [[12.263,.805,.125,shade],[12.429,.935,.232,stone],[12.625,1.039,.132,chalk]]){
        piece(side*2.567,y,.215,5.67,h,d+.766,col,-side*.393);
      }
      for(const [y,b,h] of [[12.46,.637,.153],[12.601,.375,.171]])box(side*5.096,y,.037,b,h,b,stone);
      solid(bud,side*5.096,12.864,.037,.183,.33,.209,stone);
      solid(bud,side*5.096,13.134,.037,.071,.114,.093,chalk);
    }
    box(0,13.777,-.006,1.93,.363,.891,stone);
    box(0,13.986,-.006,1.72,.126,.982,chalk);
    for(const side of [-1,1]){
      box(side*.581,14.683,0,.434,1.47,.588,stone);
      for(const y of [14.089,14.336,15.153,15.377])box(side*.581,y,.011,.563,.124,.751,chalk);
      piece(side*.481,15.871,.016,1.189,.128,.952,stone,-side*.45);
    }
    box(0,15.522,0,1.868,.196,.926,stone);
    profile([[-1,15.609],[0,16.083],[1,15.609]],-.374,.75,shade);
    arch(0,14.956,.312,.46,.5);
    obstacle(0,-.031,1.86,.974,16.089,13.704);
    obstacle(0,.12,10.444,1.078,13.711,10.76);
    stairway(T,m,f,brick,buildings);
  });

  for(const side of [-1,1]){
    const north=side===-1;
    const flank=north?line(points[3],points[2]):line(points[1],points[0]);
    const length=flank.len,at=u=>north?length-u:u;
    orient(flank);
    box(length/2,5.536,-.16,length,11.089,.32,red,brick);
    for(const [y,h,d] of [[.226,.442,.141],[1.53,.267,.162],[5.493,.213,.164],[10.36,.142,.164],[10.67,.48,.237],[10.991,.164,.394]]){
      box(length/2,y,.032,length+.144,h,d,stone);
    }
    for(const u of [.359,4.307,12.32,24.54,length-.34])box(at(u),5.442,.048,.57,10.942,.223,u<1?stone:0xb3674f,u<1?undefined:brick);
    for(let i=0;i<6;i++){
      const x=at(6.371+4.055*i);
      face(x,.868,.036,1.44,1,art.sash[2],0x919598);
      face(x,3.74,.038,1.62,2.865,art.sash[2],0xabb1b6);
      box(x,2.28,.066,1.79,.092,.184,chalk);box(x,5.21,.066,1.79,.118,.184,stone);
      opening(x,6.67,9.116,.818,0,0);
    }
    // Mirrored half-round stair turrets with lead domes. The lower
    // door in the northern turret is the accessible Chatham entrance.
    const x=at(2.243);
    for(const offset of [-.743,.743])opening(x+offset,6.684,9.247,.497,0,3);
    arc(x,0,1.706,pi/2,0,5.676,.22,red,brick,null,16);
    for(const [y,h,d] of [[1.12,2.24,1.726],[2.25,.139,1.792],[4.173,.152,1.749],[5.24,.289,1.79],[5.512,.286,1.849],[5.768,.218,1.735]]){
      arc(x,0,d,pi/2,y-h/2,y+h/2,.331,stone,undefined,null,16);
    }
    solid(shell,x,5.848,0,1.719,1.286,1.719,0x747c8a);
    for(let j=0;j<7;j++){
      const theta=pi*j/6;
      const pt=q=>[x+1.734*Math.cos(theta)*Math.cos(q),5.849+1.291*Math.sin(q),1.734*Math.sin(theta)*Math.cos(q)];
      for(let k=0;k<5;k++)rod(...pt(k*pi/10),...pt((k+1)*pi/10),.019,0x58606b);
    }
    opening(x,2.29,4.247,.448,1.689,3,true);
    local(x,0,-side*.709,()=>{
      box(0,1.11,1.694,1.201,2.22,.122,0x4c2627);
      for(const s of [-1,1]){
        box(s*.261,1.112,1.762,.511,2.128,.047,0x772034);
        for(const [y,h] of [[.44,.569],[1.434,1.203]]){
          box(s*.261,y,1.791,.371,h,.018,0x4f1721);
          box(s*.261,y,1.806,.321,h-.051,.016,0x852839);
        }
        box(s*.671,1.118,1.646,.145,2.224,.268,stone);
      }
      if(north){
        face(-.279,1.53,1.829,.225,.303,art.access);
        box(.651,1.32,1.81,.092,.16,.059,iron);box(.651,1.174,1.81,.093,.094,.068,shade);
      }
    });
    if(north){
      box(x-2.811,1.436,.163,.736,.484,.128,iron);face(x-2.811,1.437,.24,.717,.454,art.chatham);
    }
    for(let i=-1;i<=1;i++)obstacle(x+i*1.11,i===0?.883:.679,1.204,i===0?1.783:1.346,5.845);
    box(at(2.25),11.672,-.118,4.45,1.33,.318,red,brick);
    box(at(2.25),12.337,-.066,4.496,.136,.492,stone);
    box(at(4.38),11.582,-.082,.293,1.516,.408,stone);
    for(const u of [4.77,16.454,27.27])box(at(u),5.36,.166,.098,10.649,.113,iron);
    overhang(length/2,10.937,.273,length,.67);
  }
  // The listing describes the former slate roof. Aerial imagery shows
  // the conversion's lower central roof with a run of plant instead.
  matrix.identity();slab(points,10.829,.216,0x626261);
  orient(f);
  local(w,0,0,()=>{
    box(0,10.956,-16.39,5.783,.288,25.742,0x8a8984);
    obstacle(0,-16.39,5.783,25.742,11.1,10.812);
    for(const [x,z,a,b] of [[-2.01,-6.56,2.75,3.115],[2,-6.55,2.71,3.08],[-1.59,-11,1.824,2.023],
        [0,-15.455,5.563,4.114],[-1.37,-19.158,2.535,2.721],[.59,-24.681,4.415,5.784]]){
      plant(x,11.092,z,a,b);
    }
    for(const side of [-1,1]){
      box(side*6.204,11.082,-2.281,.198,.603,4.42,shade);
      box(side*6.171,11.08,-4.237,4.412,.506,.198,shade);
    }
  });
  const rear=line(points[0],points[3]);orient(rear);
  box(rear.len/2,5.508,-.154,rear.len,11.041,.308,red,brick);
  box(rear.len/2,10.94,.02,rear.len,.147,.339,stone);
  for(const x of [2.228,rear.len-2.228]){
    face(x,3.71,.025,1.5,2.87,art.sash[2]);opening(x,6.67,9.116,.81,0,0);
  }
}
