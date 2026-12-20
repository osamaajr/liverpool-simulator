import {rng,toPts} from '../geom.js';
import {exterior,line} from './exterior.js';
import {campusArt} from './campus-art.js';
import {peachArt} from './peach-art.js';
import {cafeTable,menuBoard} from './alsop-arcade.js';

export const crownIds=['w310720820','w310720821','w310720824','w310720829'];
const plinth=4.83,pitch=3.025,roof=n=>plinth+n*pitch+1.31;
const ink=0x232633,stone=0xebeae6,metal=0x999ea4,coal=0x36363b,masonry=0x65555a;
const world=line([0,0],[1,0]);

// The ring follows the wall clockwise in plan. Face stations increase
// in the opposite direction so local +z always points towards the viewer.
// A rise starts on one wall and continues round the corner to the opposite
// one. Both the closing wall and the roof use those same two cut points.
const blocks=[
  {name:'Peach Street and reception',low:6,high:10,from:[12,17.56],to:[16,9.4]},
  {name:'Chatham Street',low:6,high:7,from:[13,21.8],to:[1,25.6]},
  {name:'Grove Street',low:5,high:9,from:[0,17.38],to:[17,22.25]},
  {name:'Garden wing',low:7}
];
export function crownPlan(index,ring){
  const {low,high,from,to}=blocks[index],walls=[],upper=[];
  for(let i=0;i<ring.length;i++){
    const start=ring[(i+1)%ring.length],frame=line(start,ring[i]),w=frame.len;
    const wall=(x,d,rows)=>walls.push({i,frame:line(frame.xy(x,0),frame.xy(x+d,0)),rows});
    if(!from){wall(0,w,low);continue}
    if(i===from[0]){
      wall(0,from[1],high);wall(from[1],w-from[1],low);
    }else if(i===to[0]){
      wall(0,to[1],low);wall(to[1],w-to[1],high);
    }else{
      const raised=from[0]<to[0]?i>from[0]&&i<to[0]:i>from[0]||i<to[0];
      wall(0,w,raised?high:low);
    }
  }
  if(from){
    const cut=([i,d])=>line(ring[(i+1)%ring.length],ring[i]).xy(d,0);
    upper.push(cut(from));
    for(let j=from[0];j!==to[0];){
      j=(j+1)%ring.length;
      upper.push(ring[j]);
    }
    upper.push(cut(to));
  }
  return {walls,upper,top:roof(high??low),base:roof(low)};
}

export default function crownPlace(T,data,buildings){
  const mats=peachArt(T),{art,brick,paint}=mats,model=exterior(T,buildings,mats);
  const {root,orient,box,solid,glass,face,overhang,contact,finish,label,rod,post,local,slab,obstacle}=model;
  const uni=campusArt(T),sheet=new T.PlaneGeometry(),rand=rng(2014);
  const plane=(x,y,z,w,h,c)=>solid(sheet,x,y,z,w,h,1,c,paint);
  const crest=(x,H)=>solid(sheet,x,H-.842,.184,4.21,1.097,1,0xffffff,uni.decals,uni.art.brand);
  const tilt=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.34);
  const roomY=k=>plinth+pitch*(k+.52);
  function windowBay(x,y,w,h,z,type,open=false){
    face(x,y,z,w,h,art.windows[type]);
    box(x,y-h/2,z+.037,w+.066,.071,.163,ink);
    if(open){
      const [u,v,s,t]=art.windows[type];
      solid(sheet,x,y+h*.288,z+.165,w,h*.42,1,0xd8e1e7,mats.decals,[u,v+t*.57,s,t*.43],tilt);
      box(x,y+h*.089,z+.321,w,.041,.049,ink);
      for(const sign of [-1,1]){
        const X=x+sign*(w/2-.021);
        rod(X,y+h*.49,z,X,y+h*.093,z+.321,.021,coal);
      }
    }
  }
  // Recessed lights, fine joints between the pale precast panels and
  // occasional solid ochre inserts alongside the bedroom windows.
  function panels(a,b,n,centres,grey=false){
    const w=b-a,x=(a+b)/2,h=roof(n)-plinth;
    const count=Math.max(1,Math.round(w/3.21));
    const bays=centres??Array.from({length:count},(_,i)=>a+(i+.52)*w/count);
    const light=grey?0xc1c4c6:stone;
    box(x,plinth+h/2,.036,w,h,.123,0x74787a);
    box(x,plinth+h-.666,.072,w,1.318,.161,light);
    box(x,plinth-.095,.07,w,.192,.204,light);
    overhang(x,plinth-.19,.038,w,.46);
    for(let k=0;k<n;k++){
      const y=roomY(k),mid=plinth+pitch*(k+.5);
      let left=a;
      for(let j=0;j<bays.length;j++){
        const c=bays[j],right=j===bays.length-1?b:(c+bays[j+1])/2;
        const accent=rand(),side=(j+k)%3===1?-1:1;
        const color=rand()>.8?(grey?0xb2b9bd:0xe4e4e2):light;
        const panel=(l,r,tint)=>plane((l+r)/2,mid,.152,r-l-.025,pitch-.028,tint);
        for(const s of [-1,1]){
          const end=c+s*.547;
          const L=s<0?left:end,R=s<0?end:right;
          if(s===side&&accent<.38&&R-L>.67){
            const split=end+s*Math.min(R-L,.892);
            panel(Math.min(split,end),Math.max(split,end),accent<.174?0xe69130:0xb3b6b7);
            if(R-L>.93)panel(s<0?L:split,s<0?split:R,color);
          }else panel(L,R,color);
          box(end,y,.126,.046,2.321,.061,0x9c9b99);
        }
        plane(c,mid+1.364,.152,1.092,.265,color);
        plane(c,mid-1.31,.152,1.092,.376,color);
        windowBay(c,y,1.074,2.302,.114,Math.floor(rand()*8),rand()<.086);
        if((j+3*k)%4===1)plane(c-.816,y+.873,.162,.155,.093,coal);
        left=right;
      }
    }
  }
  function commons(a,b,n,wide=true){
    const count=Math.max(1,Math.floor((b-a)/(wide?4.48:3.23))),step=(b-a)/count;
    if(step<1.79)return;
    for(let j=0;j<count;j++){
      const x=a+step*(j+.5),w=Math.min(step-.71,wide?3.41:1.588);
      for(let k=0;k<n;k++){
        const y=roomY(k);
        if(wide){
          windowBay(x-w*.159,y,w*.69,2.277,.042,10+k%2);
          windowBay(x+w*.338,y,w*.3,2.277,.042,(k+j)%7);
        }else windowBay(x,y,w,2.14,.045,8+(k+j)%4);
      }
    }
  }

  // Fritted stair glazing. Different coloured panes alternate with dark
  // clear lights. The warmer end of the colour sequence is at street level.
  const tones=[0xc73524,0xe04b19,0xf3771c,0xffa718,0xf9c339,0xf4da79,0xeee2bb,0xdedfd9,0xd1d8d9];
  function lantern(a,b,n,tower=false){
    const h=n*pitch+.68,w=b-a,x=(a+b)/2;
    const cols=Math.max(3,Math.round(w/(tower?1.11:.84))),step=w/cols;
    box(x,plinth+h/2-.32,.051,w,h,.193,ink);
    for(let j=0;j<cols;j++){
      const u=a+(j+.5)*step;
      const clear=!tower&&(j===0||j===cols-1||j===2&&cols>6);
      let y=-.3;
      while(y<h-.31){
        const span=Math.min(h-.3-y,clear?pitch:[1.02,1.5,1.52,2.25][Math.floor(rand()*4)]);
        const row=(y+span*.5)/h;
        const tone=Math.min(8,Math.max(0,Math.floor(row*9.92+rand()*1.82-1.04)));
        plane(u,plinth+y+span*.5,.155,step-.042,span-.043,
          clear?(row>.64?0x657c8d:0x354453):tones[tone]);
        if(clear)glass(u,plinth+y+span*.5,.162,step-.054,span-.05);
        y+=span;
      }
      if(j)box(u-step/2,plinth+h/2-.32,.184,.039,h,.084,coal);
    }
    for(let k=0;k<=n;k++)box(x,plinth+k*pitch-.144,.185,w,.049,.075,ink);
    box(x,roof(n)-.46,.044,w,.925,.206,stone);
    if(!tower)return;
    // Two-storey metal surrounds project beyond the coloured screen.
    const count=Math.max(1,Math.floor(w/6.39)),d=w/count;
    for(let i=0;i<count;i++){
      const c=a+d*(i+.5);
      for(let k=0;k<n;k++){
        const y=roomY(k);
        if(i%3!==1&&d>4.56){
          box(c,y-.051,.288,2.56,pitch,.383,coal);
          windowBay(c,y,2.35,2.49,.487,10+(i+k)%2);
          if(k%2===0)box(c,y-1.495,.308,2.72,.127,.632,ink);
          if(d>6.13)windowBay(c-2.245,y,.947,1.996,.214,k%5);
        }else windowBay(c,y,1.49,1.788,.23,8+(k+i)%4);
      }
    }
  }
  function canopy(x,w){
    box(x,3.917,.949,w,.11,2.12,ink);
    box(x,3.978,.93,w-.097,.041,2.021,0xa5b7bb);
    overhang(x,3.844,.196,w,1.25);
    for(const u of [x-w*.404,x+w*.404]){
      rod(u,5.054,.196,u,3.977,1.733,.03,ink);
      box(u,4.974,.164,.096,.391,.173,ink);
    }
  }
  function louvres(a,b,y,h){
    const x=(a+b)/2,w=b-a;
    box(x,y,.137,w,h,.207,0x11141b);
    const n=Math.round(h/.097);
    for(let i=0;i<n;i++)box(x,y-h/2+(i+.5)*h/n,.239,w,.041,.118,coal);
    for(let i=1;i<w/1.7;i++)box(a+i*1.7,y,.295,.046,h,.046,ink);
  }
  function shop(a,b,tile,doors=[],tall=false){
    const w=b-a,x=(a+b)/2,h=tall?4.164:3.176;
    const count=Math.max(2,Math.round(w/1.502)),d=w/count;
    box(x,h/2,.03,w,h,.064,ink);
    if(tile){
      const copies=Math.max(1,Math.round(w/8.4));
      for(let i=0;i<copies;i++)face(a+w*(i+.5)/copies,h*.48,.069,w/copies,h*.926,tile,0xd9d4c9);
    }else{
      solid(sheet,x,h*.48,.072,w,h*.917,1,0x928e89,uni.decals,uni.art.lobby);
    }
    glass(x,h/2,.132,w,h,0x97afbc);
    if(tall){
      plane(x,3.66,.137,w,.941,0x75838f);
      glass(x,3.659,.143,w,.938);
    }
    for(let i=0;i<=count;i++){
      const u=a+i*d;
      box(u,h/2,.171,.064,h,.148,ink);
      if(i===count)break;
      const door=doors.includes(i);
      if(door){
        box(u+d/2,1.32,.164,.065,2.62,.148,ink);
        for(const s of [-1,1])rod(u+d/2+s*.129,.768,.317,u+d/2+s*.129,1.614,.317,.022,metal);
      }
      for(let j=0;j<7;j++)plane(u+d*(j+.5)/7,1.426,.154,.05,.053,0xb6b6af);
    }
    for(const y of [.113,2.643,3.158,h-.017])box(x,y,.169,w,.078,.148,ink);
    contact(x,.053,0,w,.98);
  }
  function service(w){
    box(w/2,.291,.02,w,.579,.072,coal);
    for(const x of [w*.25,w*.7]){
      windowBay(x,2.16,Math.min(w*.316,3.622),.698,.032,9);
      box(x,2.56,.237,Math.min(w*.316,3.622)+.19,.093,.479,coal);
    }
    if(w<11)return;
    const x=w*.462;
    box(x,1.478,.097,2.441,2.965,.239,ink);
    for(const s of [-1,1]){
      box(x+s*.592,1.458,.241,1.144,2.813,.057,0x46444a);
      box(x+s*.124,1.188,.284,.059,.443,.044,metal);
    }
    box(x-1.749,1.213,.073,.483,.642,.139,0xbb3834);
    louvres(x-1.2,x+1.2,3.386,.72);
  }

  function peach(w,n){
    commons(0,4.36,n);
    panels(4.36,27.57,n,[7.9,12.8,16.15,19.3,22.52,26]);
    lantern(27.57,31.09,n);
    crest(7.006,roof(n));
    for(const x of [2.224,w-2.379])label('CROWN PLACE',x,4.675,.077,3.975,.529);
    windowBay(w-2.35,1.863,3.1,.53,.041,9);
    shop(0,18.71,null,[4,9],true);
    face(3.736,2.121,.248,1.142,1.179,art.let);
    shop(18.71,31.04,art.display[2],[5]);
    louvres(18.66,31.14,3.952,1.542);
    box(23.408,3.858,.324,9.198,.942,.126,0x191b24);
    label('CAFFÈ  NERO',23.349,3.879,.412,5.637,.742,0xf2e9d4,false);
    canopy(29.269,3.64);
    local(19.17,.994,Math.PI/2,()=>{
      box(0,3.213,0,1.022,1.016,.152,ink);
      for(const s of [-1,1])local(0,0,s<0?Math.PI:0,()=>face(0,3.213,.084,.995,.99,art.nero));
      for(const y of [2.933,3.54])box(.596,y,0,.447,.049,.053,ink);
    });
    for(const x of [19.87,22.34,24.81,30.03])cafeTable(model,x,1.144,0,true);
    menuBoard(model,26.37,1.673,-.64,art.nero);
    face(26.876,1.832,.214,.638,.75,art.nero);
  }
  function subway(w,n){
    panels(0,w-4.61,n);
    commons(w-4.61,w,n);
    shop(18.836,w,null,[],true);
    shop(0,18.836,art.display[3],[3,9]);
    face(w-3.327,1.883,.244,1.122,1.18,art.let);
    louvres(0,18.836,4.328,.759);
    box(9.378,3.588,.253,18.873,.893,.192,0x056443);
    for(const x of [3.191,9.442,15.628])face(x,3.59,.361,3.923,.86,art.subway);
    for(const x of [1.628,10.274,17.23]){
      box(x,1.68,.231,1.181,1.856,.041,0x15533c);
      face(x,1.981,.267,1.13,.277,art.subway);
      face(x,1.456,.268,1.096,.635,art.packets);
    }
    for(let j=0;j<2;j++)local(17.85,1.014,j?Math.PI/2:-Math.PI/2,()=>{
      if(!j)box(0,3.65,0,1.467,.424,.134,0x005731);
      face(0,3.65,.073,1.41,.322,art.subway);
    });
  }
  function reception(w,n){
    const x=w-3.277;
    commons(0,15.264,n);lantern(15.264,w,n,true);
    shop(0,15.264,art.display[2],[],true);
    shop(15.264,w,null,[4,6]);
    box((15.26+w)/2,3.856,.081,w-15.26,1.408,.264,ink);
    label('C R O W N   P L A C E',x-1.037,4.051,.261,6.558,.596,stone);
    face(x-4.922,2.817,.274,4.46,.852,art.entrance);
    for(const u of [16.36,x-1.981,x+1.972]){
      box(u,2.278,.31,.456,4.596,.88,0xe0dfd8);
      obstacle(u,.31,.456,.88,4.6);
    }
    // Revolving entrance with a brushed metal circular head and wings.
    post(x,3.261,.165,1.742,.435,metal);
    post(x,3.053,.165,1.758,.061,ink);
    post(x,1.593,.198,.101,2.979,metal);
    post(x,.057,.21,1.582,.064,coal);
    for(const s of [-1,1])local(x,.222,s*.65,()=>{
      for(const u of [-1,1]){
        glass(u*.697,1.586,0,1.394,2.862);
        box(u*1.407,1.579,0,.064,2.93,.087,metal);
        box(u*.693,1.038,0,1.388,.045,.065,metal);
      }
    });
    obstacle(x,.677,2.932,1.272,3.36);
    contact(x,.102,.699,3.254,1.885);
  }
  function west(i,w,n){
    if(i===0)return peach(w,n);
    if(i===1)return subway(w,n);
    if(i===3){
      lantern(0,w,n);shop(0,w,null,[1]);canopy(w/2,w);return;
    }
    if(i===5){
      panels(0,w-3.527,n);commons(w-3.527,w,n,false);
      service(w*.534);shop(w*.534,w,art.display[2],[4],true);
      crest(2.8,roof(n));return;
    }
    if(i===6){
      commons(0,w,n);
      label('C R O W N',w/2,3.696,.074,3.627,.589);
      label('P L A C E',w/2,2.93,.074,3.395,.573);
      return;
    }
    if(i===12&&n===10){lantern(0,w,n,true);shop(0,w,null,[],true);return}
    if(i===13)return reception(w,n);
    if(i===19){
      lantern(0,4.113,n);panels(4.113,w,n);
      canopy(2.03,4.18);shop(0,4.139,null,[1]);return;
    }
    if(w<2.98)return;
    if(i===12||i===15||i===17||i===18)panels(0,w,n,null,i===17);
    else commons(0,w,n);
    if(w>4.76)service(w);
  }
  function middle(i,w,n){
    if(i===1&&n===6){
      panels(0,4.96,n);lantern(4.96,10.87,n);
      for(let k=0;k<n;k++)windowBay(14.217,roomY(k),2.588,.884,.046,9);
      lantern(17.525,w,n);service(w);return;
    }
    if(i===13){
      if(n===7){
        lantern(w-6.475,w,n);panels(0,w-6.475,n);canopy(w-3.259,6.577);
      }else panels(0,w,n,null,true);
      shop(0,w,null,[2,7],true);return;
    }
    if(i===14){
      commons(0,22.63,n);panels(22.63,57.013,n,null,true);
      lantern(57.013,w,n);canopy(w-3.658,6.962);shop(w-8.8,w,null,[3]);service(w-8.804);
      return;
    }
    if(w<3)return;
    if([5,6,7].includes(i))panels(0,w,n,null,i===6);
    else commons(0,w,n);
    if(w>6.21)service(w);
  }
  function grove(i,w,n){
    if((i===0||i===1)&&n===9){
      const strip=i===0?w-6.242:0;
      lantern(strip,strip+6.242,n);
      const end=i===0?0:6.242;
      for(let j=0;j<2;j++){
        const x=end+(w-6.242)*(j+.5)/2;
        for(let k=0;k<n;k++){
          const y=roomY(k);
          box(x,y-.067,.369,3.691,pitch,.758,0x30333c);
          windowBay(x,y,3.384,2.761,.781,10+(k+j)%2);
          if(k%2===0)box(x,y-1.531,.462,3.815,.134,1.009,ink);
        }
      }
      box(end+(w-6.242)/2,roof(n)-.703,.06,w-6.242,1.385,.188,stone);
      crest(end+(w-6.242)/2,roof(n));
      service(w);return;
    }
    if(i===0){
      panels(0,w,n);
      box(w/2,2.321,.034,w,4.638,.099,ink);
      for(let x=.05;x<w;x+=.171)box(x,2.32,.115,.053,4.628,.146,0x5f6064);
      for(const y of [.22,2.161,4.346])box(w/2,y,.197,w,.101,.064,coal);
      return;
    }
    if(w<2.63)return;
    if(i===5||i===14||i===9)lantern(0,w,n);
    else if(i===3||i===8||i===17)panels(0,w,n);
    else commons(0,w,n,false);
    if(w>6.74)service(w);
  }
  for(const [index,id] of crownIds.entries()){
    const b=data.buildings.find(b=>b.id===id),ring=toPts(b.rings[0]);
    const {top,base,upper,walls}=crownPlan(index,ring);
    buildings.records.find(k=>k.id===id).top=top;
    orient(world);
    slab(ring,base,.183,0xa6a6a3);
    if(upper.length){
      slab(upper,top,.189,0xb0b0a9);
      const close=line(upper[0],upper.at(-1));
      orient(close);
      box(close.len/2,(base+top)/2,0,close.len,top-base,.146,masonry,brick);
      box(close.len/2,top,0,close.len,.102,.346,coal);
    }
    for(const {frame,i,rows:n} of walls){
      const w=frame.len,h=roof(n);
      orient(frame);
      box(w/2,h/2,-.114,w+.008,h,.228,masonry,brick);
      box(w/2,h,-.015,w+.056,.116,.466,metal);
      box(w/2,.118,.016,w,.225,.069,coal);
      if(index===0)west(i,w,n);
      if(index===1)middle(i,w,n);
      if(index===2)grove(i,w,n);
      if(index===3){
        lantern(0,w,n,true);
        if(i%2===0)shop(0,w,null,[2],true);
        else service(w);
      }
    }
    finish('Crown Place · '+blocks[index].name);
  }
  return root;
}
