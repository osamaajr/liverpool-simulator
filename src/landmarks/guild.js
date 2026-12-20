import {guildRamp,guildTerrace} from './guild-walk.js';
import {place,universityPlace} from './university-place.js';
import {court,reception as west,tower,brewOutline,shopDepth,ramp} from './mount-pleasant.js';
import {universitySquare} from './university-square.js';
import {unionBrew} from './brew.js';
import {campusArt} from './campus-art.js';
import {line,exterior} from './exterior.js';
import {guildArt} from './guild-art.js';
import {rng} from '../geom.js';

export const guildId='w42729347';
// The north and west return walls meet at the stone corner. The old outline
// zigzagged across the entrance apron and included a single full-height box.
const A=[96.2,91.9],B=[60.5,82.7],C=[57.1,96.9],F=west.xy(west.len,0);
const front=line(A,B),side=line(B,C);
const rounded=(x,r,z,span)=>Array.from({length:17},(_,i)=>{
  const a=span*(i/8-1);return front.xy(x+r*Math.sin(a),z+r*Math.cos(a));
});
const L=front.len,port=17.78,bays=[9.12,26.44],R=3.63,back=-1.24,sweep=Math.acos(-back/R);
const doorPath=[[-4.82,0],[-4.82,2.29],[-1.06,2.29],[-1.06,1.18],[1.06,1.18],[1.06,2.29],[4.82,2.29],[4.82,0]].map(([x,z])=>front.xy(port+x,z));
const streetPath=[[0,0],[3.37,0],[3.37,-.89],[15.22,-.89],[15.22,1.71],[19.74,1.71],[19.74,0],[west.len,0]].map(([x,z])=>west.xy(x,z));
export function guildFootprint(r){
  const outline=[A,...rounded(bays[0],R,back,sweep),...doorPath,...rounded(bays[1],R,back,sweep),B,...tower.map(p=>court.xy(...p)),...brewOutline,...streetPath];
  // Ring starts at the south-east corner and follows the outer perimeter.
  return [...r.slice(0,4),...outline.reverse().flat(),...r.slice(30,32),...place.xy(0,-2.06),...place.xy(-27.45,-2.06),...r.slice(36)];
}
export default function guild(T,buildings){
  const materials=guildArt(T),{paint,brick,timber,art,decals,soft}=materials;
  const rand=rng(1910),pi=Math.PI;
  const masonry=0xa45e49,darkBrick=0x864636,soot=0x6d3b33,cream=0xe7dcc6,
    stone=0xbeb19d,ivory=0xf5f2e8,shadow=0x65584d,iron=0x24282b,steel=0x989fa1,black=0x131e27;
  const {root,matrix,orient,local,finish,solid,box,piece,face,full,overhang,contact,
    glass,label,rod,post,ellipse,arc,sit,obstacle,profile,slab}=exterior(T,buildings,materials);
  const v=new T.Vector3();
  const floors=[];
  function landing(x,z,w,d,h,slope=0){
    const inv=matrix.clone().invert();
    floors.push((u,t)=>{
      v.set(u,0,t).applyMatrix4(inv);
      if(Math.abs(v.x-x)>w/2||Math.abs(v.z-z)>d/2)return 0;
      return h+slope*(v.x-x);
    });
  }
  buildings.guildFloor=(x,z)=>{
    if(x<28||x>105||z<74||z>180)return 0;
    let top=0;for(const f of floors)top=Math.max(top,f(x,z));return top;
  };
  function stairs(x,z,w,height,count,run=.34){
    for(let i=0;i<count;i++){
      const h=height*(count-i)/count;
      box(x,h/2,z+run*(i+.5),w,h,run+.005,stone);
      box(x,h-.018,z+run*(i+1),w+.01,.038,.055,cream);
      landing(x,z+run*(i+.5),w,run+.014,h);
    }
  }
  function rail(x0,z0,x1,z1,y0,y1,h,metal=iron,gap=1.12,r=.031){
    const len=Math.hypot(x0-x1,z0-z1),N=Math.max(1,Math.ceil(len/gap));
    for(let i=0;i<=N;i++){
      const t=i/N,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,y=y0+(y1-y0)*t;
      rod(x,y,z,x,y+h,z,r,metal);post(x,y+.039,z,r*1.82,.075,metal);
    }
    for(const k of [.5,1])rod(x0,y0+h*k,z0,x1,y1+h*k,z1,r,metal);
    if(gap>1)obstacle((x0+x1)/2,(z0+z1)/2,Math.abs(x1-x0)+.063,Math.abs(z1-z0)+.063,h+Math.max(y0,y1),Math.min(0,y0,y1));
  }
  function roof(outline,h,col){
    const s=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)));
    solid(new T.ShapeGeometry(s).rotateX(-pi/2),0,h,0,1,1,1,col);
  }
  function dentils(x,y,z,w){
    const count=Math.ceil(w/.335);
    box(x,y+.19,z,w,.18,.36,cream);
    box(x,y-.17,z-.074,w,.095,.28,stone);
    for(let i=0;i<count;i++)box(x-w/2+(i+.5)*w/count,y,z+.024,.183,.24,.23,stone);
  }
  function quoins(x,w,start,end,z=0){
    const n=Math.round((end-start)/.59),k=(end-start)/n;
    for(let i=0;i<n;i++)box(x,start+(i+.5)*k,z+.088,w+(i%2?.045:0),k-.034,.24,i%4===2?0xd5ccbe:cream);
  }
  function sash(x,y,z,w,h,kind='sash',trim=ivory){
    const lattice=kind==='cross',bars=kind==='tall'?4:lattice?2:3,rows=kind==='tall'?6:lattice?Math.max(1,Math.round(h/w*1.75)):4;
    box(x,y,z+.024,w+.14,h+.16,.075,0x503c32);
    face(x,y,z+.074,w,h,art.glass,rand()>.36?0xd8e0e2:0x9da9b0);
    for(const s of [-1,1]){
      box(x+s*(w-.073)/2,y,z+.115,.079,h,.097,trim);
      box(x,y+s*(h-.063)/2,z+.115,w,.078,.092,trim);
    }
    for(let j=1;j<bars;j++)box(x+w*(j/bars-.5),y,z+.113,.035,h,.049,trim);
    for(let j=1;j<rows;j++)box(x,y+h*(j/rows-.5),z+.118,w,j===rows/2?.069:.031,.069,trim);
    if(lattice){
      const a=w/bars,b=h/rows;
      for(let i=0;i<bars;i++)for(let j=0;j<rows;j++)for(const s of [-1,1]){
        const X=x+(i+.5)*a-w/2,Y=y+(j+.5)*b-h/2;
        rod(X-a*.5,Y-s*b*.5,z+.135,X+a*.5,Y+s*b*.5,z+.135,.019,trim);
      }
    }
    overhang(x,y-h*.5-.147,z+.031,w+.37,.279);
    box(x,y-h*.5-.099,z+.115,w+.36,.145,.365,stone);
    box(x,y-h*.5-.03,z+.135,w+.38,.052,.394,cream);
  }
  function fan(x,y,z,r,pale=false){
    solid(new T.CircleGeometry(r,24,0,pi),x,y,z+.08,1,1,1,0x354956);
    solid(new T.RingGeometry(r-.046,r+.066,32,1,0,pi),x,y,z+.123,1,1,1,ivory);
    for(let j=1;j<8;j++)rod(x,y,z+.122,x+r*Math.cos(j*pi/8),y+r*Math.sin(j*pi/8),z+.122,.018,ivory);
    for(let i=0;i<21;i++){
      const a=(i+.5)*pi/21;
      piece(x+(r+.165)*Math.cos(a),y+(r+.165)*Math.sin(a),z+.066,
        (r+.165)*pi/21-.012,.202,.175,pale?cream:0x934b38,a-pi/2);
    }
  }
  function pipe(x,h,z=.19){
    post(x,h*.5,z,.071,h,0x322f2c);
    for(let y=.44;y<h;y+=2.86)post(x,y,z,.106,.093,iron);
  }
  // University Square. The shadow line at the top of the brickwork turns
  // around the two curved stair bays. The lower three windows sit in front
  // of the recessed loggia, directly over the Reilly Building door.
  const top=18.65;
  function frontElevation(){
    orient(front);
    box(L/2,top/2-.12,-.13,L,top+.24,.26,masonry,brick);
    box(L/2,top+.015,.017,L,.15,.29,shadow);
    box(L/2,15.98,.042,L,.41,.26,stone);
    box(L/2,4.77,.012,L,.36,.159,stone);
    box(L/2,.33,.015,L,.76,.125,0x72675c);
    for(const x of [2.3,5.43,12.67,22.98,30.09])pipe(x,18.68,.122);
    // Three-storey Bedford Street corner.
    quoins(.38,.83,0,17.91);
    for(const [y,h] of [[2.61,2.55],[7.91,2.67],[12.68,2.01]])sash(3.79,y,0,1.38,h);
    fan(3.79,3.91,0,.67);
    sash(1.53,2.61,0,.73,1.73,'cross');
    box(1.26,16.77,.065,2.76,.73,.3,cream);
    box(2.67,18.28,.08,5.38,.32,.37,stone);
    dentils(1.77,17.35,.11,3.55);
    // Curved masonry and individually wrapped prints.
    for(const [i,x] of bays.entries()){
      arc(x,back,R,sweep,-.13,18.63,R,masonry,brick);
      arc(x,back,R+.016,sweep,17.846,18.54,.009,0xffffff,soft,full);
      arc(x,back,R+.012,sweep,5.04,5.42,.009,0xffffff,soft,full);
      arc(x,back,R+.05,sweep,18.53,18.72,.22,shadow);
      arc(x,back,R+.055,sweep,15.94,16.36,.22,cream);
      arc(x,back,R+.075,sweep,.04,.24,.19,soot);
      const span=.784;
      arc(x,back,R+.077,span,5.43,15.82,.024,0xffffff,decals,art.banners[i]);
      for(const y of [5.39,15.86])arc(x,back,R+.109,span,y,y+.053,.113,iron);
      for(const s of [-1,1]){
        const a=s*span;
        local(x+Math.sin(a)*(R+.08),back+Math.cos(a)*(R+.08),a,()=>{
          rod(0,5.4,0,0,15.9,0,.029,steel);
          for(let j=0;j<12;j++)box(0,5.47+j*.93,0,.116,.043,.124,iron);
        });
      }
      local(x,back+R,0,()=>{
        sash(0,2.46,.007,1.25,2.46,i?'cross':'sash');
        for(let j=-6;j<=6;j++)piece(j*.116,3.94-.002*j*j,.079,.105,.303,.13,0x985941,-j*.036);
      });
    }
    // Right-hand brick tablet and the original metal shield.
    sash(30.83,2.63,0,1.07,2.36,'cross');
    sash(30.83,8.01,0,1.07,2.49,'cross');
    sash(30.83,13.91,0,1.07,1.26,'cross');
    const crestX=34.19;
    box(crestX,9.23,.106,5.41,18.56,.26,0x985542,brick);
    for(const x of [31.95,L-.31])quoins(x,.678,.13,16.79,.252);
    box(crestX,10.86,.288,3.66,10.88,.113,0x995340,brick);
    box(crestX,.61,.277,5.4,1.22,.38,stone);
    for(const [y,h,d] of [[1.17,.135,.48],[4.93,.65,.481],[5.32,.133,.58],[16.58,.65,.57],[17.6,.28,.8],[17.89,.15,1.18],[18.16,.27,.71]])
      box(crestX,y,.31,5.47,h,d,cream);
    dentils(crestX,17.16,.541,5.51);
    overhang(crestX,17.54,.391,5.31,1.079);
    overhang(crestX,16.303,.358,3.634,.497);
    overhang(crestX,4.631,.26,5.302,.843);
    sash(crestX,3.02,.267,1.26,2.34,'cross');
    sash(crestX,.58,.453,1.37,.723);
    face(crestX+.018,12.95,.368,1.95,2.85,art.crest,0x41352e);
    face(crestX,12.99,.407,1.95,2.85,art.crest);
    face(crestX,10.95,.399,3.12,2.05,art.shieldName);
    for(const [i,t] of ['THE HOME OF','LIVERPOOL','GUILD OF STUDENTS'].entries())
      label(t,crestX,7.56-i*.432,.384,[2.04,1.83,3.16][i],.39);
    // The lower projection has an actual door recess with side returns.
    const w=9.64;
    for(const s of [-1,1]){
      box(port+2.94*s,1.87,1.14,3.76,3.89,2.29,masonry,brick);
      box(port+s*1.085,1.99,1.655,.13,3.46,1.24,stone);
      box(port+s*.533,1.955,1.229,1.039,3.058,.13,0x3d3029);
      face(port+s*.526,2.26,1.308,.825,2.052,art.glass,0xb8b9b0);
      for(const y of [.866,1.34,2.44,3.31])box(port+s*.534,y,1.326,1,.076,.086,0x654737);
      rod(port+.118*s,1.41,1.45,port+.118*s,2,1.45,.026,0xc69e52);
      box(port+s*1.728,1.98,2.341,.737,1.169,.092,steel);
      face(port+s*1.728,1.98,2.391,.693,1.11,art.poster);
      post(port+s*1.728,2.75,2.427,.107,.21,ivory);
    }
    box(port,2.08,1.042,2.15,3.55,.17,black);
    box(port,5.995,1.14,w,4.69,2.299,masonry,brick);
    box(port,3.59,1.83,2.22,.174,1.04,stone);
    box(port,3.735,2.321,2.448,.264,.198,darkBrick,brick);
    overhang(port,8.112,2.313,w,.623);
    overhang(port,3.55,1.422,2.073,.792);
    label('REILLY BUILDING',port,4.294,2.392,4.086,.57);
    for(const d of [-2.76,0,2.76])sash(port+d,6.55,2.291,1.409,3,'tall');
    for(const [y,h,d,t] of [[8.17,.189,2.59,cream],[8.395,.298,2.54,stone],[8.96,.872,2.44,darkBrick],[9.49,.157,2.59,stone],[9.99,.94,2.37,soot],[10.54,.19,2.57,stone]]){
      box(port,y,d/2,w+.09,h,d,t,t===darkBrick||t===soot?brick:paint);
    }
    for(let j=-5;j<=5;j++)box(port+j*.829,8.958,2.232,.693,.665,.496,masonry,brick);
    for(const u of [-3.44,-1.35,1.35,3.44])box(port+u,10.01,2.383,.309,.24,.05,0x422f28);
    // Deep portico. The opening spans the double height between balcony and frieze.
    box(port,13.865,.14,7.21,6.77,.26,0x342621);
    for(let j=-2;j<=2;j++)face(port+j*1.33,13.82,.288,1.235,5.96,art.glass,0x78665b);
    for(const y of [11.05,13.49,16.69])box(port,y,.325,6.59,.194,.166,0x472e24);
    for(const s of [-1,1]){
      box(port+3.967*s,13.846,1.127,1.702,7.02,2.297,masonry,brick);
      box(port+3.351*s,13.836,2.217,.857,6.413,.425,0x90503c,brick);
      box(port+3.54*s,10.861,2.274,1.29,.231,.452,stone);
      for(const y of [10.71,16.941,17.27])box(port+3.967*s,y,1.188,1.893,.28,2.61,cream);
    }
    for(const u of [-1.208,1.208]){
      const x=port+u;
      solid(new T.CylinderGeometry(.415,.489,6.072,32),x,13.861,1.856,1,1,1,0xb06851,brick,[0,0,.515,2.37]);
      for(const [y,r,h] of [[10.698,.534,.136],[10.803,.481,.114],[10.882,.454,.066],[16.814,.437,.142],[16.968,.525,.177],[17.081,.563,.103]])post(x,y,1.856,r,h,cream);
      box(x,17.196,1.847,1.14,.139,1.152,stone);
    }
    for(const [y,h,d,t] of [[17.232,.188,2.55,stone],[17.414,.18,2.65,cream],[17.87,.78,2.487,cream],[18.35,.142,2.74,stone],[18.59,.239,2.97,cream]]){
      box(port,y,d*.5,9.877,h,d,t);
    }
    label('G I L M O U R   H A L L',port,17.88,2.53,5.28,.63,0x96856b);
    for(const s of [-1,1]){
      ellipse(port+s*3.104,17.873,2.518,.222,.263,stone);
      box(port+s*3.524,17.848,2.532,.069,.68,.181,stone);
    }
    const profile=new T.Shape();profile.moveTo(-5.07,0);profile.lineTo(5.07,0);profile.lineTo(0,1.87);profile.closePath();
    solid(new T.ExtrudeGeometry(profile,{depth:2.61,bevelEnabled:false}),port,18.658,0,1,1,1,stone);
    for(const s of [-1,1]){
      const theta=-s*Math.atan2(1.87,5.07);
      for(const [y,z,h,d,t] of [[19.41,2.655,.17,.24,shadow],[19.64,1.505,.31,3.027,cream],[19.879,1.555,.171,3.166,stone]])
        piece(port+s*2.54,y,z,5.63,h,d,t,theta);
      for(let j=1;j<=17;j++)piece(port+s*j*.291,20.217-j*.107,2.748,.139,.147,.246,cream,theta);
    }
    // Flag staff and mounting shoe.
    rod(port,9.982,2.382,port,14.34,6.24,.055,0xaaa696);
    post(port,10.08,2.428,.122,.57,shadow);
    solid(new T.SphereGeometry(.101,12,8),port,14.35,6.24,1,1,1,0xd7af62);
    // Short terrace and black guard rails. The steps remain walkable.
    const x0=12.59,end=L+.18;
    box((x0+end)/2,.188,1.99,end-x0,.372,4.03,0x826052,brick);
    box((x0+end)/2,.378,1.99,end-x0+.1,.102,4.19,stone);
    landing((x0+end)/2,2,end-x0+.08,4.19,.429);
    stairs(port,4.056,3.86,.42,3);
    contact(port,.44,2.277,w,.903);
    contact(port,.027,5.094,3.9,.268);
    contact(2.93,.027,.073,5.871,.821);
    for(const [x,r] of [[(x0+port-2)/2,port-2-x0],[(port+2+end)/2,end-port-2]])
      contact(x,.027,3.998,r,.583);
    // Flush drainage channel crossing the paving in front of the steps.
    box(L/2,.017,5.985,L,.012,.132,0x80796e);
    for(const s of [-1,1])box(L/2,.024,5.985+s*.035,L,.008,.015,0x564e45);
    for(let j=0;j<19;j++)box(j*2,.025,5.985,.024,.008,.143,0xaba496);
    for(const [s,t] of [[x0,port-2.01],[port+2.01,end]]){
      rail(s,3.937,t,3.937,.427,.427,1.026);
      for(let i=s+.133;i<t-.09;i+=.139)box(i,.938,3.937,.025,.93,.027,iron);
    }
    for(const s of [-1,1]){
      rail(port+s*1.896,2.65,port+s*1.896,4.05,.446,.446,.945);
      rail(port+s*1.896,4.05,port+s*1.896,5.19,.42,.037,.945);
    }
    // The exterior lamps jut out above both curved returns.
    for(const x of [5.7,30.03]){
      box(x,16.282,.374,.816,.207,.844,iron);box(x,16.162,.53,.682,.047,.453,ivory);
    }
    finish('Reilly Building · University Square');
  }
  function balcony(x,z,w,y){
    const k=Math.max(1,Math.round(w/1.13));
    for(const h of [.067,.198,1.016,1.111])box(x,y+h,z,w,.047,.085,iron);
    for(let i=0;i<k;i++){
      const u=x-w/2+(i+.5)*w/k;
      ellipse(u,y+.602,z,w/k*.39,.4,iron);
      for(const s of [-1,1])rod(u-.38*w/k,y+.602+s*.381,z,u+.38*w/k,y+.602-s*.381,z,.021,iron);
    }
    for(let j=0;j<=k;j++)box(x+w*(j/k-.5),y+.578,z,.062,1.135,.068,iron);
  }
  function fluted(){
    // Fluted lower stone columns, moulded capitals and slender upper ironwork.
    box(0,.67,0,.987,1.36,.969,stone);obstacle(0,0,.969,.972,5.26);
    post(0,3.167,0,.34,3.493,stone);
    for(let j=0;j<18;j++)post(.323*Math.cos(j*pi/9),3.16,.323*Math.sin(j*pi/9),.041,3.296,cream);
    for(const [y,radius,h]of [[1.293,.554,.172],[1.454,.427,.166],[4.798,.399,.167],[4.918,.478,.098],[5.038,.539,.142]])post(0,y,0,radius,h,cream);
    box(0,5.176,0,1.15,.147,1.123,cream);
  }
  function cornerDoor(x,deep){
    // The entrance below the straight balcony sits back between two columns.
    local(x,0,0,()=>{
      const h=deep ? .69 : .46;
      const d=deep?2.08:1.184;
      box(0,2.211,.306,2.237,3.622,.157,shadow);
      box(0,2.194,.389,1.843,3.354,.075,0x322823);
      for(const s of [-1,1]){
        box(s*.462,2.087,.439,.886,2.844,.077,0x3b342e);
        face(s*.446,2.314,.494,.738,1.891,art.glass,0x879da9);
        for(const y of [1.285,3.331])box(s*.452,y,.522,.856,.087,.108,0x58463a);
        box(s*1.043,2.243,.599,.256,3.325,.748,cream);
        rod(s*.139,1.631,.596,s*.139,2.363,.596,.03,0xc6a269);
        if(deep)local(s*1.427,1.247,0,fluted);
      }
      box(0,3.608,.482,1.744,.42,.047,0x172132);
      fan(0,3.822,.357,.926,true);
      overhang(0,3.797,.557,1.82,1.014);
      box(0,h/2,d/2,2.309,h,d,stone);
      landing(0,d/2,2.309,d,h);
      obstacle(0,.377,2.146,.316,4.61);
      stairs(0,d,2.081,h,deep?5:3,.305);
      const end=d+(deep?1.525:.915);
      contact(0,.032,end,2.146,.461);
      for(const s of [-1,1]){
        rail(s*.981,d-.49,s*.981,d,h,h,.908);
        rail(s*.981,d,s*.981,end+.018,h,.017,.913);
        if(deep){
          box(s*1.433,.651,2.079,.914,1.302,1.184,stone);
          box(s*1.433,1.306,2.079,.956,.091,1.237,cream);
          obstacle(s*1.433,2.079,.937,1.175,1.331);
        }
      }
    });
  }
  function rightReturn(){
    orient(side);
    const W=side.len,mid=9.66;
    box(W/2,9.29,-.102,W,18.58,.219,masonry,brick);
    box(W/2,2.756,.027,W,5.526,.34,stone);
    for(let j=1;j<11;j++)box(W/2,.266+j*.45,.187,W,.426,.071,0xd5c9b6);
    for(const x of [.37,4.973,W-.389])quoins(x,.706,0,16.263,.196);
    for(const [y,h,d] of [[.28,.54,.54],[1.07,.182,.51],[5.29,.428,.75],[5.64,.157,.86],[16.57,.732,.57],[17.6,.268,.83],[17.917,.23,1.14],[18.15,.242,.824]])box(W/2,y,.237,W+.18,h,d,cream);
    dentils(W/2,17.17,.507,W);
    box(W/2,18.659,.02,W+.14,.204,.43,shadow);
    pipe(4.68,18.626,.611);
    overhang(W*.5,17.53,.304,W,1.309);
    overhang(2.62,5.424,.251,3.754,1.585);
    overhang(2.63,11.367,.176,2.489,.557);
    contact(2.648,.036,.226,5.294,1.056);
    // The narrow flat balcony at the corner.
    cornerDoor(2.615,true);
    sash(2.615,8.561,.116,1.701,5.12,'tall');
    sash(2.615,14.221,.122,1.764,1.818,'cross');
    for(const s of [-1,1]){
      box(2.615+s*1.08,8.631,.224,.266,5.56,.38,cream);
      box(2.615+s*1.039,4.962,.627,.401,.931,1.37,cream);
      ellipse(2.615+s*1.039,4.955,1.342,.187,.232,shadow);
    }
    for(const [y,w,h] of [[11.42,2.57,.37],[11.695,3.021,.16],[12.419,2.449,.851],[15.278,2.227,.184]])
      box(2.615,y,.237,w,h,.507,cream);
    box(2.615,5.599,.826,3.78,.279,1.87,stone);
    balcony(2.615,1.671,3.77,5.723);
    for(const s of [-1,1])local(2.615+s*1.826,.937,s*pi/2,()=>balcony(0,0,1.479,5.723));
    // Two-storey bow. A close stone drum sits well behind the open colonnade.
    const r=4.37,z=-1.887,theta=Math.acos(-z/r);
    arc(mid,z,r,theta,0,5.53,r,0xccc0a9);
    arc(mid,z,r-.17,theta,5.53,12.38,r-.17,masonry,brick);
    for(const [y,h,radius,color] of [[.49,.23,r+.19,stone],[.807,.397,r+.151,cream],[5.258,.486,r+1.14,stone],
      [5.594,.281,r+1.29,cream],[5.788,.111,r+1.381,stone],[12.151,.59,r+1.18,cream],[12.548,.278,r+1.36,stone],
      [12.786,.189,r+1.474,ivory],[13.013,.183,r+.979,shadow]])
      arc(mid,z,radius,theta,y-h/2,y+h/2,radius,color);
    arc(mid,z,r+.022,theta,3.539,5.187,.01,0xffffff,soft,full);
    arc(mid,z,r-.135,theta,10.34,11.991,.01,0xffffff,soft,full);
    for(const a of [-.788,-.397,0,.397,.788]){
      const f=r+.994;
      local(mid+f*Math.sin(a),z+f*Math.cos(a),a,()=>{
        solid(new T.CircleGeometry(1,24),0,5.236,.171,.209,.178,1,stone);
        ellipse(0,5.235,.172,.225,.191,0x887967);
      });
    }
    // Tented lead roof rises to the central sash windows.
    const canopy=new T.CylinderGeometry(2.775,5.459,.869,36,1,false,-theta,2*theta);
    solid(canopy,mid,13.328,z,1,1,1,0x606169);
    for(const a of [-.976,-.486,0,.486,.976]){
      local(mid+r*Math.sin(a),z+r*Math.cos(a),a,()=>{
        sash(0,2.862,.036,a===0?1.64:1.27,3.114,'tall');
        sash(0,4.38,.051,a===0?1.64:1.27,.792,'cross');
        sash(0,8.782,-.131,1.465,5.044,'tall');
        sash(0,11.316,-.111,1.465,.953,'cross');
        obstacle(0,-.109,2.133,.532,13);
      });
    }
    for(const a of [-.969,-.635,-.262,.262,.635,.969]){
      const outer=r+.712;
      local(mid+outer*Math.sin(a),z+outer*Math.cos(a),a,()=>{
        fluted();
        post(0,8.959,0,.101,6.352,ivory);
        for(const y of [5.929,6.144,11.707,11.88])post(0,y,0,.193,.189,cream);
        for(const s of [-1,1])rod(s*.173,5.937,-.126,s*.173,11.981,-.126,.026,iron);
        for(let j=0;j<9;j++)rod(-.173,5.94+.648*j,-.121,.173,6.588+.648*j,-.121,.021,iron);
      });
    }
    for(let j=0;j<10;j++){
      const a=theta*(2*(j+.5)/10-1),radius=r+1.123;
      local(mid+radius*Math.sin(a),z+radius*Math.cos(a),a,()=>balcony(0,0,radius*2*Math.tan(theta/10),5.823));
    }
    for(let i=-1;i<=1;i++)sash(mid+i*2.231,14.689,.03,1.569,1.852,'cross');
    // Low ironwork and stone capping below the bow windows.
    for(let i=-2;i<=2;i++){
      const a=i*.391,f=r+.954;
      local(mid+f*Math.sin(a),z+f*Math.cos(a),a,()=>{
        const width=2*f*Math.tan(.391/2);
        box(0,.111,-.136,width,.222,.558,stone);
        balcony(0,0,width,.162);
        obstacle(0,-.243,width,.557,1.27);
      });
    }
    finish('Mount Pleasant · stone colonnade and iron balcony');
  }
  function bedford(){
    // The left-hand return faces Bedford Street. Six round windows sit
    // above the row of stone arches and the balcony.
    const along=23.12;
    orient(line(place.xy(place.len-along,0),A));
    box(along/2,9.29,-.113,along,18.58,.234,masonry,brick);
    box(along/2,2.68,.039,along,5.36,.346,stone);
    for(const [y,h,d] of [[.38,.73,.414],[5.353,.37,.834],[5.64,.155,1.062],[16.697,.839,.64],[17.711,.389,1.064],[18.127,.295,1.24]])
      box(along*.5,y,.147,along,h,d,cream);
    dentils(11.55,17.378,.421,23.164);
    overhang(along*.5,17.49,.219,along,1.485);
    overhang(along*.5,5.244,.243,along,1.258);
    contact(along*.5,.036,.258,along,.956);
    for(const x of [.385,along-.41])quoins(x,.792,0,16.264,.217);
    for(let j=0;j<6;j++){
      const u=2.506+j*3.639;
      if(j===5)cornerDoor(u,false);
      else {sash(u,2.401,.217,1.79,2.535,'tall');fan(u,3.698,.217,.899,true)}
      for(const s of [-1,1]){
        box(u+s*1.143,2.341,.337,.28,2.888,.41,cream);
        box(u+s*1.126,8.376,.187,.229,4.976,.307,cream);
        box(u+s*1.575,4.922,.571,.29,.846,1.183,stone);
      }
      sash(u,8.392,.059,1.908,4.697,'tall');
      box(u,11.28,.218,2.513,.869,.346,stone);
      box(u,11.766,.295,2.978,.161,.663,cream);
      if(j%2===1)for(const s of [-1,1])piece(u+.722*s,12.051,.257,1.616,.144,.517,cream,-s*.331);
      solid(new T.CircleGeometry(.757,28),u,14.33,.074,1,1,1,0x42515b);
      ellipse(u,14.33,.133,.798,.798,ivory);
      solid(new T.RingGeometry(.854,1.041,28),u,14.33,.107,1,1,1,cream);
      for(const s of [-1,1])box(u+s*.23,14.33,.161,.045,1.43,.072,ivory);
      box(u,5.618,.578,3.646,.224,1.382,stone);
      balcony(u,1.137,3.44,5.745);box(u-1.771,6.259,1.13,.402,1.192,.426,cream);
    }
    finish('Reilly Building · Bedford Street');
  }
  function entrance(){
    orient(west);
    const width=west.len,h=8.46;
    const silver=0xd1d3d1,pale=0xdee1df,warm=0xeed6a0;
    // Reception is cut back into the building. Model the floor and displays
    // behind the glass so they move relative to the doors when passing by.
    box(width/2,2.234,-4.31,width,4.522,.25,0x3e4142);
    box(9.855,.193,-1.883,19.71,.38,4.697,0xb0aaa0);
    box(8.55,4.813,-1.476,17.5,.22,5.41,0x96958d);
    box(.089,2.322,-2.091,.175,4.492,4.33,0x607782);
    box(15.366,2.322,-2.091,.194,4.492,4.33,0x534b43);
    for(const x of [5.409,9.335,13.267]){
      box(x,2.704,-2.667,3.431,3.525,.026,0x403d36);
      face(x,2.457,-2.516,3.318,3.154,art.glass,0x86918d);
      for(const a of [-1,0,1])box(x+1.58*a,2.326,-2.408,.073,3.797,.132,0x807a71);
      box(x,3.364,-2.401,3.367,.208,.189,0x87837e);
      for(const t of [1.523,1.948])box(x,3.979,-t,2.021,.048,.112,0xffe6b6);
      box(x,.398,-.056,2.647,.014,1.483,0x4b4d47);
    }
    for(let j=0;j<6;j++){
      const x=1.57+j*2.502;
      box(x,4.68,-2.86,1.46,.04,.225,0xffefcd);
      box(x,1.26,-3.375,2.406,1.668,.88,j%2?0x80674d:0x846347);
      box(x,2.119,-3.34,2.44,.058,1.051,cream);
      for(const y of [.775,1.341,1.855])box(x,y,-2.891,2.237,.04,.039,stone);
      if(j%3===0)box(x,2.569,-3.56,.997,.642,.083,black);
    }
    for(const x of [1.704,5.56,9.582,13.578]){
      box(x,2.54,-3.996,3.516,3.944,.087,x<7?0x665436:0x806044);
      for(let i=-2;i<=2;i++)box(x+i*.735,2.54,-3.852,.084,3.836,.267,steel);
    }
    // High cladding wraps around both ends with the soffit exposed below.
    box(9.906,6.463,-1.71,19.82,3.988,3.763,0x435054);
    face(9.894,6.47,.179,19.783,3.952,art.iridescent);
    for(let i=0;i<=16;i++)box(i*19.78/16,6.451,.199,.023,4.025,.045,0x425157);
    for(const y of [5.785,7.111])box(9.878,y,.193,19.79,.029,.037,0x465356);
    box(9.914,8.486,.13,19.96,.101,.407,steel);
    box(1.656,3.943,-.415,3.413,1.135,1.114,0x486d75);
    glass(1.695,1.999,.032,3.293,3.283);
    for(const x of [.031,1.659,3.353])box(x,1.994,.11,.074,3.34,.216,steel);
    box(9.495,4.602,-.117,12.206,1.043,.938,silver);
    for(let j=0;j<10;j++)box(3.465+j*1.344,4.582,.358,.021,1.026,.021,steel);
    // Three glazed door pairs with transoms, closers, decals, rails and
    // individual projecting pulls. The canopy casts a shadow into the recess.
    for(let i=0;i<3;i++){
      const x=5.411+3.922*i;
      for(const side of [-1,1]){
        box(x+side*1.914,2.282,-.193,.239,3.788,1.084,silver);
        box(x+side*1.768,2.249,-.723,.094,3.709,.213,pale);
      }
      const z=-.733;
      glass(x,3.562,z,3.609,1.06);
      box(x,3.03,z+.066,3.694,.154,.182,ivory);
      box(x,4.063,z+.063,3.671,.114,.139,ivory);
      box(x,4.072,-.19,3.735,.113,1.193,steel);
      for(let j=-2;j<=2;j++)box(x+j*.879,1.722,z+.047,.073,2.582,.099,pale);
      for(let j=0;j<4;j++){
        const X=x+(j-1.5)*.879;
        const s=j===1||j===2;
        glass(X,1.711,z,.853,2.539,s?0x8da9b5:0x9ec0cf);
        box(X,.52,z+.058,.889,.186,.146,pale);
        box(X,2.916,z+.073,.94,.126,.204,ivory);
        for(const y of [1.53,1.598])for(let k=-3;k<=3;k++)box(X+k*.106,y,z+.032,.046,.03,.011,ivory);
        if(s){
          face(X+(j===1?.177:-.177),1.824,z+.068,.179,.237,art.sticker);
          box(X,2.807,z+.135,.405,.079,.146,steel);
          const u=x+(j===1?-.093:.093);
          rod(u,1.284,z+.19,u,2.018,z+.19,.026,steel);
          for(const y of [1.286,2.018])rod(u,y,z+.025,u,y,z+.19,.024,steel);
        }
      }
    }
    for(const x of [3.405,7.37,11.311,15.268]){
      obstacle(x,-.221,.231,1.113,4.1);
      box(x,2.231,.357,.178,3.773,.058,pale);
      box(x,3.516,.383,.196,.224,.075,iron);
      box(x,3.543,.424,.127,.141,.077,ivory);
      box(x,1.546,.41,.115,.154,.111,steel);
    }
    // Projecting cedar sign tower. A break in the boards forms the deep
    // black display recess at pavement level.
    const cx=17.482,w=4.51;
    box(cx,4.32,.094,w,8.416,1.652,0x694c33);
    box(cx,.302,.943,w,.602,1.708,darkBrick,brick);
    for(const [x,size,l,h] of [[cx,w,2.662,8.46],[cx,w,.59,1.126],
      [cx-1.298,1.91,1.126,2.662],[cx+1.298,1.91,1.126,2.662]])
      box(x,(l+h)/2,1.339,size,h-l,.815,0xffffff,timber);
    box(cx,1.9,1.093,.717,1.68,.312,black);
    face(cx,1.899,1.259,.681,1.52,art.glass,0x5a5656);
    for(const s of [-1,1]){
      box(cx+s*.337,1.886,1.444,.051,1.552,.577,0x5f402a);
      box(cx+s*2.237,4.57,.504,.113,7.839,2.503,0xf2e1cd,timber);
      box(cx+s*2.25,4.526,1.73,.06,7.844,.083,0x8c6743);
    }
    box(cx,1.122,1.528,.725,.051,.58,0x8a6d46);
    box(cx,8.494,.599,4.643,.167,2.563,0x685342);
    overhang(cx,8.441,1.757,4.524,.283);
    contact(cx,.407,1.731,4.506,.672);
    overhang(9.484,4.094,-.487,11.907,.751);
    box(cx-1.177,5.837,1.857,.104,3.656,.219,ivory);
    for(const [j,s]of ['Liverpool','Guild of','Students'].entries()){
      const width=[2.099,1.789,1.974][j],x=cx-1.091+width/2,y=7.362-j*.528;
      box(x,y,1.885,width,.482,.195,ivory);
      face(x,y,1.996,width-.163,.45,art.text(s,false),0x18232d);
      overhang(x,y-.235,1.763,width,.232);
    }
    for(const x of [cx-1.51,cx+1.49]){
      box(x,4.74,1.813,.326,.121,.22,iron);
      box(x,4.695,2.03,.532,.091,.448,iron);box(x,4.636,2.072,.433,.03,.269,ivory);
    }
    // Guild Shop and low glazed strip stretching south along Mount Pleasant.
    const shopStart=19.753,shopWidth=width-shopStart,mid=(shopStart+width)/2;
    matrix.elements[13]=-.39-shopDepth;
    box(mid,4.074,-.703,shopWidth,1.198,1.798,0x959c9d);
    box(mid,4.736,-.018,shopWidth+.148,.191,.647,iron);
    box(mid,.622,.002,shopWidth,.488,.246,steel);
    for(let i=0;i<15;i++){
      const x=shopStart+(i+.5)*shopWidth/15;
      face(x,2.184,-.079,shopWidth/15+.008,2.788,art.glass,i%2?0xcdd1cd:0x9c9e9b);
      box(x-shopWidth/30,2.208,.041,.062,2.873,.116,silver);
      box(x-shopWidth/30,4.079,.21,.024,1.145,.014,steel);
    }
    box(mid,3.483,.183,shopWidth,.094,.273,silver);
    for(const u of [21.354,30.956,39.013]){
      box(u,1.982,.173,2.246,3.142,.238,iron);
      obstacle(u,.19,2.247,.317,3.538);
      for(const s of [-1,1]){
        face(u+s*.542,1.848,.307,1.027,2.471,art.glass);
        box(u+s*.107,1.726,.389,.041,.714,.095,pale);
        for(const y of [1.363,1.425])for(let j=1;j<9;j++)box(u+s*j*.112,y,.326,.036,.042,.018,ivory);
      }
      box(u,3.044,.329,2.185,.072,.118,pale);
    }
    for(const x of [23.49,33.34])face(x,2.069,.162,1.846,2.754,art.shopSign);
    for(const x of [27.152,36.053])face(x,2.094,.163,5.249,2.736,art.shop);
    for(let i=0;i<9;i++)box(24.44+i*.586,2.123,.183,.039,2.787,.1,silver);
    matrix.elements[13]=0;
    // Stone apron, three shallow steps and the long ramp into the shop.
    box(9.946,.185,.653,19.9,.408,3.827,0xb1ab9e);
    for(let j=0;j<19;j++)box(3.747+j*.602,.391,.931,.012,.008,3.161,0x897f74);
    for(let j=0;j<4;j++)box(9.461,.392,.258+j*.602,11.988,.006,.013,0x897f74);
    for(const y of [.068,.106,.144])box(9.477,.023,3.677+y,11.51,.012,.023,0xbba655);
    landing(9.946,.653,19.58,3.827,.39);
    stairs(11.596,2.552,16.2,.39,3);
    contact(11.681,.036,3.601,16.355,.353);
    contact(mid,-shopDepth+.018,.143,shopWidth,.659);
    overhang(mid,2.477,.227,shopWidth,.637);
    for(const x of [3.577,7.39,11.309,15.331]){
      rail(x,.473,x,2.526,.396,.396,.895,steel,1.26,.035);
      rail(x,2.526,x,3.709,.396,.013,.895,steel,1.51,.035);
    }
    box(1.704,.19,2.981,3.438,.434,1.129,shadow);
    landing(1.704,2.981,3.438,1.129,.407);
    rail(.238,3.49,3.357,3.49,.43,.43,.94,iron,1.14);
    // Shop doors are below the footway. Five risers and a side ramp
    // meet on a shared landing behind the guard rails.
    box(mid,-shopDepth-.093,.871,shopWidth,.186,2.196,0x989288);
    box(mid,-.45,-.2,shopWidth,.9,.24,shadow);
    for(let j=0;j<40;j++)box(shopStart+j*.6,-shopDepth+.001,.87,.014,.006,2.17,shadow);
    for(const x of [shopStart,width])box(x,-.304,1.811,.062,.659,3.95,stone);
    const {foot,head,stairs:first}=ramp,len=head-foot,run=width-first;
    box((foot+shopStart)/2,-shopDepth-.083,2.835,foot-shopStart+.011,.166,1.784,stone);
    box((first+head)/2,-.319,2.835,first-head+.012,.638,1.784,stone);
    piece((foot+head)/2,-shopDepth/2-.08,2.835,Math.hypot(len,shopDepth)+.03,.16,1.775,stone,Math.atan(shopDepth/len));
    box((foot+first)/2,-.33,1.957,first-foot,.658,.063,shadow);
    for(let j=0;j<5;j++){
      const y=-shopDepth*(1-j/5),z=1.95+j*.36;
      box(first+run/2,y-.334,z+.18,run,.668,.363,stone);
      box(first+run/2,y-.011,z+.032,run,.031,.071,cream);
    }
    rail(shopStart,3.68,foot,3.68,0,0,1.016,steel,1.25);
    rail(foot,3.68,head,3.68,0,0,1.016,steel,1.25);
    rail(foot,1.927,first,1.927,0,0,1.016,steel,1.32);
    for(const z of [1.927,3.68]){
      rod(foot,.86-shopDepth,z,head,.86,z,.032,steel);
      rod(foot,.33-shopDepth,z,head,.33,z,.024,steel);
    }
    for(const x of [first,32.41,38.047,width-.212]){
      rail(x,1.72,x,3.82,-shopDepth,.017,.991,steel,1.12);
    }
    box(19.76,-.092,2.681,.17,1.03,2.237,shadow,brick);
    // A planted bed separates the timber blade from the upper path.
    box(19.998,.222,4.381,6.664,.405,1.158,0x554a42,brick);
    obstacle(19.998,4.381,6.67,1.157,.488);
    const bush=new T.IcosahedronGeometry(1,0);
    for(let j=0;j<128;j++)solid(bush,16.982+rand()*6.022,.474,4.06+rand()*.61,.212,.103+rand()*.334,.176,j%2?0xc1bf9e:0xb9cd92,campusArt(T).shrub);
    // Low dark planters along the outer edge of the shop.
    for(const x of [35.21,41.06]){
      box(x,.364,3.98,5.428,.755,1.421,0x493f38,brick);
      box(x,.765,3.98,5.535,.102,1.534,shadow);
      obstacle(x,3.98,5.416,1.446,.881);
      const tuft=new T.IcosahedronGeometry(1,0);
      for(let j=0;j<90;j++){
        const p=x+(rand()-.5)*5.07,t=3.94+(rand()-.5)*1.035;
        solid(tuft,p,.83,t,.24,.152+rand()*.324,.22,[0x688344,0x446432,0x929b45][j%3]);
        if(j%3===0)solid(tuft,p,1.147,t,.064,.074,.065,j%2?0xf4edca:0xdfac5c);
      }
    }
    for(const x of [35.21,41.06])box(x,1.011,3.971,5.378,.82,1.371,0xa1be82,campusArt(T).shrub);
    finish('Liverpool Guild · reception, ramp and Guild Shop');
  }
  function placeEntrance(){
    orient(place);
    // Five bays of white metal casements under the brick parapet.
    const width=place.len-23.12;
    box(width/2,9.26,-.21,width,18.52,.42,0x955941,brick);
    for(const [y,h] of [[4.92,.45],[15.76,.72],[18.53,.16]])
      box(width/2,y,.086,width,h,.28,stone);
    for(let j=0;j<5;j++)for(const y of [2.87,7.6,12.77])
      sash(2.39+2.79*j,y,.016,1.67,3.36,'tall');
    pipe(width-.39,18.56,.26);
    // Recessed low wing, including the end of the hall above its roof.
    box(-13.69,4.98,-2.34,27.5,9.96,.56,soot,brick);
    box(-.11,9.27,-3.99,.22,18.54,7.98,darkBrick,brick);
    local(0,0,-pi/2,()=>{
      sash(-1.11,15.71,.22,.81,2.24);
      sash(-4.58,12.43,.22,1.33,.81);
    });
    for(const [start,count,pitch,top] of [[-12.84,4,3.21,9.44],[-27.44,3,2.74,10]]){
      const w=count*pitch,x=start+w/2;
      box(x,(top+4.04)/2,-1.98,w,top-4.04,.26,0xd3ad80);
      for(let i=0;i<w/.153;i++)
        box(start+.076+i*.153,(top+4.04)/2,-1.84,.146,top-4.04,.077,rand()>.48?0xe1bf94:0xd5af85);
      box(x,top,-1.94,w,.097,.43,steel);
      for(let i=0;i<count;i++){
        const u=start+(i+.5)*pitch;
        box(u,6.51,-1.782,pitch-.096,2.77,.115,steel);
        face(u,6.51,-1.716,pitch-.23,2.62,art.glass,0xcadbff);
        for(const s of [-1,1])box(u+s*pitch*.294,6.51,-1.68,.064,2.69,.09,ivory);
        for(let k=0;k<11;k++)box(u-pitch*.386,5.32+k*.234,-1.666,.39,.069,.139,steel);
      }
    }
    const rise=1.28;
    const steps=1.75;
    box(-5,rise/2,-.155,10,rise,3.81,stone);
    landing(-5,-.155,10,3.81,rise);
    stairs(-3.84,steps,7.68,rise,8,.32);
    for(const x of [-7.61,-5.09,-2.57,-.05]){
      const start=x===-.05?2.32:steps;
      rail(x,start,x,4.31,rise-(start-steps)*.5,.04,.93,steel,1.5);
      if(x!==-.05)rod(x,rise+.93,steps,x,rise+.62,steps,.032,steel);
    }
    // Join the high landing to the ramp without a gap at the last rail.
    box(-.059,rise/2,2.035,.118,rise,.57,stone);
    landing(-.059,2.035,.118,.57,rise);
    rod(-.05,rise+.65,2.32,0,rise+.98,2.32,.033,steel);
    // The timber sign folds back towards the doors alongside the stairs.
    box(-7.864,2.2,2.57,.258,4.4,2.31,0xd09c68,timber);
    obstacle(-7.864,2.57,.258,2.31,4.4);
    box(-8.94,rise/2,2.64,2.12,rise,1.78,stone);
    landing(-8.94,2.64,2.12,1.78,rise);
    slab([[-11.04,2.78],[-10,3.44],[-7.87,3.44],[-7.87,3.69],[-11,4.74]],rise,rise,0x8f694b);
    box(-10.5,.64,3.08,1.15,rise,.58,0xa46a4d,timber);
    rail(-11.04,2.78,-10.96,4.68,rise,rise,1.06,steel,1.2);
    local(-11.04,2.78,-1.529,()=>glass(.95,1.81,0,1.83,.91));
    box(-5.01,2.91,-1.91,9.98,3.26,.32,0x805837,timber);
    box(-4.14,2.88,-1.704,6.79,3.18,.13,black);
    for(let j=0;j<6;j++){
      const x=-6.89+j*1.1;
      face(x,2.71,-1.626,1.04,2.68,art.glass,0x86999d);
      box(x-.52,2.81,-1.6,.072,3,.099,steel);
      box(x,1.39,-1.59,1.09,.175,.14,steel);
      face(x,2.82,-1.571,.128,.18,art.sticker);
      rod(x,2.29,-1.54,x,2.56,-1.54,.033,steel);
    }
    obstacle(-5,-1.79,10,.49,4.57);
    box(-4.53,4.67,.969,13.72,.58,6.23,0xbec4ca);
    box(-16,2.56,-1.98,5.94,2.55,.2,iron);
    for(let j=0;j<5;j++){
      const x=-18.36+j*1.18;
      face(x,2.55,-1.868,1.10,2.36,art.glass);
      box(x-.57,2.55,-1.84,.054,2.5,.1,steel);
    }
    box(-21.1,2.55,-1.961,2.4,2.54,.21,0x354558);
    for(const x of [-21.69,-20.51])box(x,2.45,-1.83,.033,.5,.072,steel);
    box(-4.53,4.38,.969,13.78,.082,6.29,cream);
    for(let i=0;i<9;i++)box(-10.95+i*1.56,4.67,4.09,.018,.55,.024,steel);
    overhang(-4.08,4.34,-1.49,7.04,2.89);
    contact(-4.4,rise+.012,-1.64,8.7,4);
    const inv=matrix.clone().invert(),surfaces=[];
    floors.push((x,z)=>{
      v.set(x,0,z).applyMatrix4(inv);
      if(v.x < -37 || v.x>15 || v.z < -2.1 || v.z>4.4)return 0;
      for(const height of surfaces){
        const h=height(v.x,v.z);
        if(h)return h;
      }
      return 0;
    });
    surfaces.push((x,z)=>x>=-11&&x<=-7.87&&z>=2.78&&z<=4.74-(x+11)*.335?rise:0);
    const walk={sit,box,profile,slab,landing,rail,rod,post,obstacle,solid,local,glass,stairs,
      addFloor:f=>surfaces.push(f),timber};
    guildRamp(walk,rise);
    guildTerrace(T,walk,rise);
    finish('Guild · University Place entrance');
  }
  function rear(){
    // The hall is set well behind the low shop roof. Retain the actual
    // perimeter along the service court and the Bedford Street side.
    const E=brewOutline[0],G=west.xy(west.len,-12);
    const J=place.xy(0,0),N=place.xy(-27.45,-2.06),P=[86.8,186.5],Q=[33.1,182];
    matrix.identity();
    const inner=place.xy(0,-8),end=place.xy(-27.45,-8);
    roof([A,B,C,...tower.slice(1).map(p=>court.xy(...p)),E,inner,J],18.54,shadow);
    roof([inner,E,G,F,Q,P,N,end],13.51,0x564d48);
    roof([inner,end,N,place.xy(0,-2.06)],9.36,0x57595a);
    span(end,inner,13.53,9.35);
    span(N,end,13.53,9.35);

    function span(a,b,h,y0=0,col=darkBrick){
      const edge=line(a,b),w=edge.len;
      orient(edge);
      box(w/2,(h+y0)/2-.05,-.134,w+.045,h-y0+.1,.282,col,brick);
      box(w/2,h,.02,w+.18,.215,.442,stone);
      return w;
    }
    span(C,court.xy(-1.25,1.91),18.56,0,masonry);
    span(court.xy(-1.25,-10.8),E,18.55,0,masonry);
    orient(court);
    local(-1.25,1.91,Math.PI/2,()=>{
      box(6.35,9.265,-.244,12.709,18.53,.482,masonry,brick);
      for(const [y,h] of [[4.53,.615],[15.96,.628],[16.582,.147],[18.52,.13]])
        box(6.38,y,.046,12.78,h,.24,stone);
      for(const x of [.71,10.95])for(const [y,h] of [[2.44,2.42],[7.45,4.07],[12.83,2.77]])sash(x,y,0,1.039,h);
      arc(5.76,-2.3,4.97,1.089,0,18.54,.413,masonry,brick);
      for(const [y,h] of [[4.53,.615],[15.96,.628],[16.582,.147],[18.52,.13]])
        arc(5.76,-2.3,5.089,1.09,y-h/2,y+h/2,.386,stone);
      for(const t of [-.717,0,.717])local(5.76+4.97*Math.sin(t),-2.3+4.97*Math.cos(t),t,()=>{
        if(t>0)sash(0,2.387,0,1.429,2.546);
        sash(0,7.461,0,1.817,4.039,'tall');
        sash(0,12.862,0,1.688,2.782);
        box(0,10.491,.055,1.957,.643,.195,cream);
      });
      // The café court door turns out towards the street with the drum.
      const turn=-.683;
      local(5.76+4.97*Math.sin(turn),-2.3+4.97*Math.cos(turn),turn,()=>{
        box(0,2.174,.052,3.217,4.352,.453,stone);
        obstacle(0,.213,3.21,.411,4.352);
        for(const t of [-1,1])box(t*1.334,1.952,.34,.532,3.902,.191,cream);
        box(0,4.193,.14,3.346,.221,.792,stone);
        box(0,1.772,.327,2.156,3.372,.073,iron);
        for(const t of [-1,1]){
          for(let j=0;j<4;j++)face(t*.523,.554+j*.633,.37,.738,.412,art.glass);
          box(t*.095,1.513,.421,.031,.58,.069,ivory);
        }
        box(0,2.953,.378,2.198,.14,.122,cream);
        for(const s of [-1,1])box(s*.637,1.829,.398,.263,.156,.029,ivory);
        box(1.39,1.885,.445,.21,.29,.043,iron);
        box(1.39,1.907,.468,.165,.102,.012,0xf9da61);
        for(let j=0;j<3;j++)face(.676*(j-1),3.223,.391,.622,.359,art.glass);
        box(0,.064,.529,3.16,.128,.522,stone);
        landing(0,.529,3.16,.522,.128);
        rail(-1.512,.43,-1.512,1.243,.13,.026,.856,iron,1.1);
        contact(0,.03,.815,3.233,.358);
      });

    });
    span(E,inner,18.56,13.48,masonry);

    span(west.xy(0,-12),G,13.53,4.13,0x524445);
    // Sawtooth roof light with deep frames and a sloping zinc back.
    orient(west);
    local(20.365,-4.103,0,()=>{
      box(6.486,8.734,-.182,12.998,6.749,.301,0x404e50);
      for(let j=0;j<21;j++){
        const x=.321+j*.617;
        face(x,8.693,.002,.563,6.584,art.glass,j%7?0xc6cfc8:0x919c95);
        box(x-.306,8.729,.051,.064,6.791,.201,iron);
      }
      for(const y of [5.32,7.58,9.84,12.121])box(6.49,y,.059,13.07,.092,.208,iron);
      local(0,0,Math.PI/2,()=>profile([[0,4.51],[0,12.18],[7.884,4.51]],0,12.972,0x9da1a2));
    });
    orient(line(west.xy(0,-12),G));
    for(let i=0;i<9;i++){
      const x=west.len*(i+.5)/9;
      box(x,7.322,.063,.319,6.681,.47,iron);
      box(x+2.38,9.418,.074,3.49,1.812,.171,iron);
      for(let j=0;j<9;j++)box(x+2.38,8.71+j*.185,.181,3.451,.058,.084,steel);
    }
    orient(west);
    box(9.865,6.45,-7.765,19.74,3.961,8.536,0x455258);
    box(9.878,8.457,-6.028,19.842,.16,11.99,steel);
    box((west.len+19.74)/2,3.658,-6.065,west.len-19.74,.267,11.928,0x55595a);
    for(let j=0;j<=15;j++)box(19.86+j*1.552,4.234,-.548,.056,.854,.061,iron);
    for(const y of [4.106,4.56])box(31.39,y,-.548,23.31,.054,.072,iron);
    span(G,F,13.53);
    for(const x of [1.44,4.55,7.66,10.77])sash(x,9.35,.032,1.51,3.33,'tall');
    box(6,12.43,.122,12.21,.253,.526,stone);
    function wing(a,b,n){
      const w=span(a,b,13.53);
      box(w/2,.367,.074,w,.752,.326,shadow);
      for(const y of [4.6,8.75,12.92])box(w/2,y,.062,w,.218,.238,stone);
      for(let i=0;i<n;i++){
        const x=w*(i+.5)/n;
        if(i%4===1)pipe(x-w/(2*n),13.54);
        for(let j=0;j<3;j++){
          const y=2.76+j*4.154;
          if(j===0&&i===Math.floor(n/2)) {
            box(x,1.678,.044,3.881,3.438,.202,iron);
            for(const s of [-1,1]){
              face(x+s*.747,1.525,.151,1.456,2.923,art.glass);
              box(x+s*.098,1.379,.23,.055,.748,.151,steel);
            }
            box(x,3.468,.653,4.375,.184,1.948,steel);
            continue;
          }
          const width=w/n*.566;
          box(x,y,.045,width+.18,2.615,.157,iron);
          face(x,y,.134,width,2.415,art.glass,rand()>.4?0xcfdae1:0x949ea5);
          box(x,y+.476,.171,width,.052,.099,steel);
          for(const s of [-1,1])box(x+s*width/6,y,.181,.063,2.401,.098,steel);
          box(x,y-1.347,.089,width+.46,.149,.467,stone);
        }
      }
    }
    wing(F,Q,10);wing(Q,P,12);wing(P,N,6);
    finish('Guild · hall and south wing');
  }
  frontElevation();
  rightReturn();
  bedford();
  placeEntrance();
  entrance();
  rear();
  root.add(universityPlace(T,buildings,materials),unionBrew(T,buildings,materials),universitySquare(T,buildings,materials));
  return root;
}
