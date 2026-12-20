import {guildRooms,roomFloor} from './guild-rooms.js';
import {guildDoors} from './guild-doors.js';
import {guildRamp,guildTerrace} from './guild-walk.js';
import {place,universityPlace} from './university-place.js';
import {court,reception as west,drum,tower,brewOutline,signWall,retail,passage,pub,walkRise} from './mount-pleasant.js';
import {universitySquare} from './university-square.js';
import {unionBrew} from './brew.js';
import {guildFrontage} from './guild-frontage.js';
import {guildPassage} from './guild-passage.js';
import {sphinxGarden} from './sphinx-garden.js';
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
// Split the building into two collision polygons on the same wall lines
// used by the interior. The Street connects the west and east pavements.
export function guildFootprint(){
  const north=[A,...rounded(bays[0],R,back,sweep),...doorPath,...rounded(bays[1],R,back,sweep),
    B,...tower.map(p=>court.xy(...p)),...brewOutline,west.xy(0,0),
    ...passage.map(([d,x])=>west.xy(x,-d)),place.xy(0,-2.06),place.xy(0,0)];
  // Keep the public ground floor out of the solid wings. Glazing, shop
  // gates and furniture have their own colliders in the walkable rooms.
  const south=[...passage.slice(7).map(([d,,x])=>west.xy(x,-d)).reverse(),
    ...[[19.5,-36],[19.5,-50.8],[55,-50.8],[55,-32.8],
      [retail.side,-32.8],[retail.side,-9.87],[60.31,-9.87],[60.31,-1.42],
      [pub.right,-1.42],[pub.right,0]].map(p=>west.xy(...p)),F,[86.8,186.5],place.xy(-27.45,-2.06),place.xy(-7.68,-2.06)];
  const plan=points=>points.flatMap(p=>west.xy(...p));
  const lobby=plan([...passage.slice(0,4).map(([d,,x])=>[x,-d]).reverse(),
    ...signWall,[15.55,0],[15.55,-8],[18.72,-11.6]]);
  const services=plan([[36.6,0],[36.6,-12],[retail.link,-12],[retail.link,-2],
    [retail.side,-2],[retail.side,-1.42],[pub.left,-1.42],[pub.left,0]]);
  return [north.flat(),south.flat(),lobby,services];
}
export default function guild(T,buildings){
  const materials=guildArt(T),{paint,brick,timber,art,decals,soft}=materials;
  const rand=rng(1910),pi=Math.PI;
  const masonry=0xa45e49,darkBrick=0x864636,soot=0x6d3b33,cream=0xe7dcc6,
    stone=0xbeb19d,ivory=0xf5f2e8,shadow=0x65584d,iron=0x24282b,steel=0x989fa1,black=0x131e27;
  const model=exterior(T,buildings,materials);
  const pair=guildDoors(T,buildings,model,materials);
  const {root,matrix,orient,local,finish,solid,box,piece,face,full,overhang,contact,
    glass,label,rod,post,ellipse,arc,sit,obstacle,profile,slab}=model;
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
    if(x<28||x>105||z<74||z>185)return 0;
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
    guildFrontage(T,model,materials,rail);
    guildPassage(T,model,materials);
    guildRooms(T,model,materials,pair);
    // The surface below street level belongs to the terrain cut. Continue
    // the same profile above ground until it meets the opposite landing.
    const inv=matrix.clone().invert();
    floors.push((x,z)=>{
      v.set(x,0,z).applyMatrix4(inv);
      return roomFloor(v.x,-v.z);
    });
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
    box(-13.69,7.16,-2.34,27.5,5.6,.56,soot,brick);
    box(-17.56,2.19,-2.34,19.76,4.38,.56,soot,brick);
    box(-.84,2.19,-2.34,1.68,4.38,.56,soot,brick);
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
    const rise=walkRise;
    const steps=1.52;
    box(-5,rise/2,-.27,10,rise,3.58,stone);
    landing(-5,-.27,10,3.58,rise);
    stairs(-3.84,steps,7.68,rise,9,.31);
    for(const x of [-7.61,-5.09,-2.57,-.05]){
      const start=x===-.05?2.32:steps;
      rail(x,start,x,4.31,rise-(start-steps)*rise/2.79,.04,.93,steel,1.5);
      if(x!==-.05)rod(x,rise+.93,steps,x,rise+.62,steps,.032,steel);
    }
    // Join the high landing to the ramp without a gap at the last rail.
    box(-.059,rise/2,1.92,.118,rise,.8,stone);
    landing(-.059,1.92,.118,.8,rise);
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
    // Fixed sidelights flank the moving entrance pair.
    for(const side of [-1,1]){
      const x=-3.84+side*2.36;
      box(x,2.86,-1.96,2.62,3.2,.19,0x946e4b,timber);
      obstacle(x,-1.96,2.62,.23,4.4);
      for(const off of [-.62,.62]){
        face(x+off,2.78,-1.85,1.13,2.72,art.glass,0x9eb8bd);
        box(x+off,1.38,-1.83,1.16,.13,.09,steel);
      }
      box(-3.84+side*1.11,2.48,-1.96,.064,2.44,.13,steel);
    }
    box(-3.84,4.02,-1.92,2.23,.78,.18,iron);
    face(-3.84,4.03,-1.821,2.11,.58,art.glass);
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
    const E=brewOutline[0],G=west.xy(pub.start,-16);
    const J=place.xy(0,0),N=place.xy(-27.45,-2.06),P=[86.8,186.5],Q=west.xy(west.len,-22);
    matrix.identity();
    const inner=place.xy(0,-8),end=place.xy(-27.45,-8);
    // The circular stair and its single-bay return sit below the roof
    // of the colonnade. Keep both roof edges on the same plan as the walls.
    const rim=tower.slice(1).map(p=>court.xy(...p)),hinge=court.xy(tower[1][0],-14.5);
    const seam=line(E,inner).xy(5.54,0),lowRoof=13.51;
    roof([A,B,C,rim[0],hinge,seam,inner,J],18.54,shadow);
    roof([...rim.slice(1),E,seam,hinge],lowRoof,shadow);
    roof([inner,E,west.xy(0,-16),G,west.xy(pub.start,-22),Q,P,N,end],13.51,0x564d48);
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
    span(C,rim[0],18.56,0,masonry);
    span(rim[0],hinge,18.56,lowRoof,masonry);
    span(hinge,seam,18.56,lowRoof,masonry);
    span(seam,inner,18.56,13.48,masonry);

    const bands=[[3.42,.434],[3.73,.127],[11.78,.413],[12.07,.137]];
    function drumReturn(a,b,windows){
      const width=span(a,b,lowRoof,0,masonry);
      for(const [y,h] of bands)box(width/2,y,.039,width+.038,h,.166,stone);
      for(const x of windows)for(const [y,h] of [[1.785,2.19],[5.64,2.69],[9.75,2.183]])
        sash(width*x,y,.006,1.004,h);
    }
    drumReturn(rim[0],rim[1],[.164,.449,.736]);
    drumReturn(rim.at(-1),E,[.455]);
    orient(court);
    const {x,z,r,sweep}=drum;
    arc(x,z,r,sweep,0,lowRoof,.413,masonry,brick);
    for(const [y,h] of [...bands,[lowRoof,.163]])
      arc(x,z,r+.099,sweep,y-h/2,y+h/2,.386,stone);
    for(const t of [-.694,0,.694])local(x+r*Math.sin(t),z+r*Math.cos(t),t,()=>{
      if(t!==0)sash(0,1.781,0,1.317,2.166);
      sash(0,5.639,0,1.521,2.818,'tall');
      sash(0,9.726,0,1.497,2.228);
      box(0,7.731,.055,1.659,.465,.171,cream);
    });
    // The escape lobby projects from the middle of the curved stair.
    // Its stone reveals bracket a glazed pair of doors and a transom.
    local(x,z+r,0,()=>{
      box(0,1.862,.562,2.819,3.724,1.62,stone);
      obstacle(0,.671,2.819,1.456,3.724);
      box(0,3.365,1.428,2.924,.738,.524,stone);
      box(0,3.759,.68,2.99,.119,2.08,cream);
      for(const s of [-1,1]){
        box(s*1.198,1.537,1.503,.443,3.074,.373,cream);
        for(let j=0;j<5;j++)box(s*1.198,.541+j*.523,1.691,.429,.016,.009,stone);
      }
      box(0,1.559,1.398,1.944,2.939,.095,iron);
      for(const s of [-1,1]){
        for(let j=0;j<4;j++)face(s*.479,.412+j*.557,1.451,.812,.467,art.glass);
        box(s*.101,1.192,1.495,.032,.536,.075,ivory);
        box(s*.563,1.32,1.462,.246,.107,.019,ivory);
      }
      box(0,2.376,1.463,1.93,.096,.077,cream);
      for(let j=-1;j<=1;j++)face(j*.628,2.687,1.457,.585,.474,art.glass);
      box(1.192,1.441,1.714,.154,.238,.046,iron);
      box(1.192,1.456,1.744,.09,.073,.018,0xf9da61);
      box(0,.069,1.675,2.874,.138,.641,stone);
      landing(0,1.675,2.874,.641,.138);
      rail(-1.395,1.726,-1.395,2.368,.131,.026,.841,iron,1.1);
      contact(0,.03,1.991,2.867,.344);
    });

    // The retail roof runs almost to the tall Courtyard roof lights.
    // Keep the cross-wall above the open circulation route below it.
    span(west.xy(.6,-17.15),G,13.53,4.06,0x524445);
    orient(west);
    for(let i=0;i<9;i++){
      const x=2.4+i*4.9;
      box(x,8.8,-15.961,3.51,1.8,.17,iron);
      for(let j=0;j<9;j++)box(x,8.09+j*.18,-15.82,3.44,.053,.086,steel);
    }
    box(8.07,5.38,-7.96,14.98,2.72,16.15,0x485155);
    box(7.78,6.76,-7.84,15.62,.09,16.49,steel);
    box(29.96,3.45,-7.96,28.9,.21,16.06,0x51565a);
    for(let j=0;j<21;j++)box(15.56+j*1.44,4,-.44,.051,.89,.057,iron);
    for(const y of [3.85,4.4])box(29.95,y,-.44,28.87,.047,.066,iron);
    // A setback clerestory and the pale horizontal bands of the office
    // return sit behind the shop parapet. Keep the low roof in front clear.
    box(30.85,11.91,-15.69,18.03,3.54,.78,0x344552);
    for(let j=0;j<18;j++){
      const x=22.35+j;
      face(x,11.86,-15.27,.969,3.22,art.glass,0xadc3d0);
      box(x-.5,11.86,-15.22,.055,3.48,.167,iron);
    }
    for(const y of [10.18,12.99,13.57])box(30.85,y,-15.19,18.11,.072,.169,steel);
    box(30.85,13.68,-15.73,18.12,.13,1.56,steel);
    for(const y of [7.91,11.52]){
      box(10.83,y,-15.37,21.52,2.28,.57,0xd6cbbb);
      for(let i=0;i<17;i++){
        const x=.82+i*1.247;
        face(x,y,-15.06,1.073,1.898,art.glass,0xc8d5d9);
        box(x+.54,y,-15.04,.039,1.92,.051,steel);
        if(i%3===2)box(x,y+.551,-15.03,1.1,.037,.053,steel);
      }
    }
    // The return above the shop roof reflects the sky through the
    // first-floor windows. The flag logo is on the edge of the brick.
    local(pub.start-.086,-1.32,-pi/2,()=>{
      for(let j=0;j<8;j++){
        const u=-.75-1.51*j;
        face(u,5.766,.018,1.491,3.51,art.glass,0xbacada);
        box(u+.754,5.77,.062,.052,3.54,.122,iron);
      }
      for(const y of [4.04,6.41,7.53])box(-6.036,y,.068,12.18,.068,.131,steel);
    });
    // Dark mottled brick with folded silver flashing on the rising edge.
    const w=west.len-pub.start,pubBrick=0x634d48;
    profile([[pub.start,3.5],[west.len,3.5],[west.len,12.02],[pub.start,8.6]],-22,20.91,0x4c4140);
    for(const [x,h] of [[pub.start,8.59],[west.len,12.01]]){
      box(x,(3.5+h)/2,-11.53,.117,h-3.5,20.96,pubBrick,brick);
      box(x,h,-11.53,.177,.157,21.16,steel);
    }
    for(let j=0;j<16;j++){
      const x=pub.start+(j+.5)*w/16,top=8.6+3.42*(j+.5)/16;
      box(x,(top+3.52)/2,-1.05,w/16+.01,top-3.52,.21,pubBrick,brick);
    }
    piece(pub.start+w/2,10.229,-.975,Math.hypot(w,3.42)+.12,.217,.165,pubBrick,Math.atan2(3.42,w));
    piece(pub.start+w/2,10.32,-11.52,Math.hypot(w,3.42)+.12,.149,21.38,0x7d7b79,Math.atan2(3.42,w));
    for(const [x,h] of [[pub.start,8.59],[west.len,12.01]])
      box(x,(h+3.57)/2,-.92,.174,h-3.54,.238,0xc6c5bf);
    box(pub.start+w/2,3.711,-.905,w,.18,.23,0xc6c5bf);
    box(44.713,7.24,-.875,.092,2.035,.172,ivory);
    for(const [j,s] of ['Liverpool','Guild of','Students'].entries()){
      const width=[1.65,1.39,1.5][j],x=44.72+width/2,y=8.06-j*.396;
      box(x,y,-.902,width,.375,.12,ivory);
      face(x,y,-.827,width-.1,.336,art.text(s),iron);
    }
    span(west.xy(pub.start,-22),Q,13.53,8.55);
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
    wing(Q,P,8);wing(P,N,6);
    finish('Guild · hall and south wing');
  }
  frontElevation();
  rightReturn();
  bedford();
  placeEntrance();
  entrance();
  rear();
  root.add(sphinxGarden(T,buildings,materials),universityPlace(T,buildings,materials),unionBrew(T,buildings,materials),universitySquare(T,buildings,materials));
  return root;
}
