import {line} from './exterior.js';
import {labFrame,labSection,labOutline} from './grove-court-plan.js';

const brick=0xa55e4b,plum=0x834935,stone=0xc5bba4,returnStone=0xaaa18d,
  bronze=0x948875,iron=0x242829,zinc=0x909795,deep=0x202629,chalk=0xedece2;
const tint=[0x455258,0x364044,0x68777a,0x535951,0x6b7679,0x39494e,0x81867d];

// Street View, Grove Street, August 2026. The four tall openings at
// each end have deeper stone reveals than the nine in the middle.
// Coordinates inside each elevation run left to right looking at it.
export function robinsonFront(T,m,mat,stencil){
  const {box,rod,local,slab,solid,glass,overhang,obstacle,finish}=m;
  const {start,well,endWell,end,inset,back,west,wing,pavilion,centre}=labSection;
  const sheet=new T.PlaneGeometry(),disc=new T.CircleGeometry(1,14),block=new T.BoxGeometry();
  function wall(a,b,fn){
    const f=line(a,b);
    local(...a,f.angle,()=>fn(f.len));
  }
  function masonry(a,b,bottom,top,depth=.38){
    // Anchor the stretcher bond to the whole elevation, including the
    // short lengths either side of each window.
    solid(block,(a+b)/2,(bottom+top)/2,-depth/2,b-a,top-bottom,depth,brick,mat.brick,
      [a/4.72,bottom/2.56,(b-a)/4.72,(top-bottom)/2.56]);
  }
  function coping(w,h){
    box(w/2,h-.084,-.156,w+.037,.126,.394,0x564e48);
    box(w/2,h-.013,-.154,w+.05,.049,.427,0x898a81);
  }
  function blind(x,y,w,h,i){
    const colour=[0xb6b8ad,0x989a91,0xcdc9bc,0x90938e][i%4];
    const drop=i%4===3?h*.51:h-.02;
    box(x,y+(h-drop)/2,-.248,w-.04,drop,.019,colour);
    // Strips stop at the open lower sash.
    const n=Math.ceil(w/.144);
    for(let j=1;j<n;j++)box(x+w*(j/n-.5),y+(h-drop)/2,-.232,.018,drop,.013,0x827d70);
  }
  function opening(x,y,w,h,i,kind){
    const bottom=y-h/2,top=y+h/2,short=kind==='low';
    const frame=kind==='new'?0xdfdfd5:bronze;
    box(x,y,-.326,w+.02,h+.02,.109,deep);
    box(x,y,-.269,w-.03,h-.031,.026,tint[i%7]);
    if(kind==='frost'||short&&i%4!==1)box(x,y,-.244,w-.05,h-.03,.018,0x8d9696);
    if(kind==='blind'||kind==='half')blind(x,y,w,h,kind==='half'?3:i%3);
    glass(x,y,-.212,w-.026,h-.026,0xadbec0);
    for(const s of [-1,1]){
      box(x+s*(w/2-.019),y,-.095,.057,h,.305,returnStone);
      box(x+s*(w/2-.046),y,-.174,.061,h,.077,frame);
      box(x,y+s*(h/2-.025),-.164,w,.055,.081,frame);
    }
    box(x,top-.011,-.081,w+.079,.058,.324,stone);
    box(x,bottom+.012,-.084,w+.081,.058,.355,stone);
    const transom=bottom+h*(kind==='split'?.456:.328);
    if(!short)box(x,transom,-.128,w-.081,.062,.121,frame);
    const base=short||kind==='split'?bottom:transom;
    box(x,(base+top)/2,-.163,.051,top-base,.094,frame);
    if(kind==='vent'||kind==='new')box(x-w*.244,(bottom+transom)/2,-.141,.052,transom-bottom,.103,frame);
    if(kind==='fan'){
      box(x-w*.265,top-.481,-.175,.427,.399,.062,bronze);
      box(x-w*.265,top-.481,-.135,.366,.345,.023,deep);
      for(let j=-2;j<=2;j++)box(x-w*.265,top-.481+j*.057,-.111,.344,.019,.03,iron);
    }
    overhang(x,top-.013,-.096,w-.094,.414);
    overhang(x,bottom-.023,.018,w+.138,.53+(i%4)*.172);
    for(const s of [-1,1])overhang(x+s*(w/2-.14),bottom-.029,.022,.247,.61+(i%5)*.19);
  }
  // Model each opening as a real void in the brickwork. A continuous
  // row of piers leaves the returns visible from both pavements.
  function bays(w,h,n,pitch,width,rows){
    let y=-.23;
    for(const [k,[bottom,top,types]] of rows.entries()){
      masonry(0,w,y,bottom);
      let edge=0;
      for(let j=0;j<n;j++){
        const x=w/2+pitch*(j-(n-1)/2),a=x-width/2;
        masonry(edge,a,bottom,top);
        opening(x,(top+bottom)/2,width,top-bottom,2*k+5*j+n,types[j%types.length]);
        edge=a+width;
      }
      masonry(edge,w,bottom,top);
      y=top;
    }
    masonry(0,w,y,h-.079);
    coping(w,h);
  }
  function drain(x,h,r=.048){
    rod(x,.06,.086,x,h-.36,.086,r,iron);
    for(let y=.48;y<h-.33;y+=2.57)box(x,y,.06,2.61*r,.061,.171,zinc);
    rod(x,h-.36,.086,x,h-.21,-.03,r,iron);
  }
  function lightwell(w){
    // The campus ground is continuous. Keep the shaded bottom below
    // the sill and behind the low retaining wall without cutting the road.
    const mid=w/2;
    box(mid,.116,inset/2,w,.072,inset,0x2d2c27);
    box(mid,.252,inset-.132,w,.526,.272,plum,mat.brick);
    box(mid,.523,inset-.134,w+.018,.119,.365,returnStone);
    for(const y of [.64,1.964])box(mid,y,inset-.111,w,.054,.068,iron);
    const n=Math.round(w/2.03);
    for(let j=0;j<=n*14;j++){
      const thick=j%14===0;
      box(w*j/(14*n),1.278,inset-.111,thick?.064:.027,1.425,thick?.06:.033,iron);
    }
    obstacle(mid,inset/2,w,inset,2.01);
    for(const [x,height] of [[1.23,.72],[3.09,.99],[w-2.41,.81],[w-1.05,1.39]]){
      box(x,height/2+.14,.366,1.09,height,.559,0xa8a69a);
      for(let k=0;k<(height>1?2:1);k++){
        const y=.433+k*.578;
        solid(disc,x,y,.653,.282,.282,1,iron);
        for(let j=-3;j<=3;j++)box(x,y+j*.069,.663,Math.sqrt(.284-j*j*.017),.019,.018,zinc);
      }
      rod(x+.48,.308,.711,x+.48,.169,1.51,.036,iron);
    }
    for(const x of [4.67,10.83,16.92,23.08]){
      box(x,.55,.041,1.38,.81,.105,deep);
      for(let j=0;j<8;j++)box(x,.226+j*.091,.117,1.27,.022,.04,0x575a57);
    }
    for(let j=1;j<19;j++)box(w*j/19,.586,inset-.134,.017,.009,.365,0x65635b);
  }
  function plaque(w){
    const x=w-.622;
    box(x,2.16,.039,.986,.408,.078,0x685951);
    box(x,2.16,.088,.953,.378,.039,chalk);
    solid(sheet,x,2.16,.121,.87,.335,1,0xffffff,stencil,[.217,.015,.566,.101]);
    for(const s of [-1,1])for(const t of [-1,1])
      solid(disc,x+s*.437,2.16+t*.14,.119,.014,.014,1,iron);
    const pipe=w-1.28;
    for(const dx of [0,.092]){
      rod(pipe+dx,.54,.047,pipe+dx,7.54,.047,.024,zinc);
      rod(pipe+dx,7.54,.047,w-.39,7.54,.047,.025,iron);
    }
    box(w-.32,7.54,.092,.295,.119,.183,deep);
    box(w-.32,7.51,.197,.201,.062,.041,stone);
    // Paired green cabinets just round the corner of the service stair.
    for(const [j,u] of [w-1.73,w-.973].entries()){
      box(u,.516,.343,.706,.947,.451,j?0x283934:0x334139);
      box(u,1.021,.343,.73,.075,.493,0x414b40);
      box(u,.627,.574,.612,.622,.019,0x233532);
      box(u,.63,.592,.565,.568,.02,0x3c4a40);
      box(u+.164,.786,.623,.112,.067,.029,stone);
      obstacle(u,.34,.72,.49,1.06);
    }
  }
  function front(w,north){
    const low=north?[1.74,3.33,['low','low','low','low']]:[1.32,3.51,['split','clear','clear','split']];
    bays(w,pavilion,4,2.89,2.44,[low,
      [5.49,7.78,north?['clear','half','blind','clear']:['split','clear','vent','clear']],
      [9.74,11.96,north?['fan','blind','half','fan']:['clear','blind','half','blind']]]);
    if(north)plaque(w);
    for(const y of [4.51,8.98])for(let i=0;i<5;i++){
      const x=w/2+(i-2)*2.89;
      box(x,y,.012,.107,.072,.025,0x463733);
    }
  }
  function recessedBays(w){
    bays(w,centre,9,2.93,2.578,[
      [1.78,3.379,['low','blind','low','low','blind','blind','blind','half','low']],
      [5.51,7.721,['clear','vent','vent','half','vent','clear','vent','vent','vent']],
      [9.74,11.935,['half','vent','vent','vent','vent','clear','fan','blind','blind']]]);
    lightwell(w);
    for(const x of [.53,w-.51])for(const y of [4.37,8.65])box(x,y,.032,.098,.205,.075,iron);
  }
  function stair(w){
    const x=w*.512;
    function tread(a,b,y){
      if(!m.walks)return;
      const point=(s,z)=>new T.Vector3(x+s*.905,y,z).applyMatrix4(m.matrix).toArray();
      const p=point(-1,a),q=point(1,a),r=point(1,b),t=point(-1,b);
      m.walks.triangle(p,q,r,false);
      m.walks.triangle(p,r,t,false);
    }
    box(x,2.113,.048,1.267,2.403,.148,deep);
    box(x,2.08,.131,1.121,2.305,.045,0x475353);
    for(const y of [1.81,1.91])box(x,y,.198,.98,.043,.076,zinc);
    box(x,1.965,.164,.616,.164,.02,0x127466);
    solid(sheet,x,1.965,.18,.55,.132,1,0xffffff,stencil,[.016,.133,.358,.09]);
    box(x,3.591,.136,.472,.224,.212,iron);
    box(x,3.58,.252,.394,.142,.048,chalk);
    box(x,3.302,.16,1.487,.106,.465,0x6b6860);
    box(x,.536,.582,1.81,.949,1.164,returnStone);
    tread(0,1.16,1.0105);
    for(let j=0;j<5;j++) {
      const z=2.505-j*.299,y=.254+j*.151;
      box(x,y/2,z,1.81,y,.301,returnStone);
      box(x,y-.024,z+.119,1.84,.054,.116,stone);
      tread(z-.1495,z+.1495,y);
    }
    for(const s of [-1,1]){
      const a=x+s*.843;
      obstacle(a,1.337,.074,2.66,1.913);
      for(const [z,y] of [[2.51,.254],[1.054,1.01],[.227,1.01]])rod(a,y,z,a,y+.898,z,.022,zinc);
      for(const y of [.443,.903]){
        rod(a,.254+y,2.517,a,1.01+y,1.054,.024,zinc);
        rod(a,1.01+y,1.054,a,1.01+y,.135,.024,zinc);
      }
    }
    box(.367,2.21,.039,.259,.483,.054,0x253759);
    const tri=new T.CircleGeometry(1,3,Math.PI/2);
    solid(tri,.367,2.27,.074,.116,.127,1,0xe8ba3f);
    for(const y of [2.08,2.121])box(.367,y,.077,.167,.014,.009,chalk);
  }
  function loading(w){
    // Small square lights, taller frosted stair window and the covered
    // double doors facing the north yard.
    for(let j=0;j<4;j++){
      const x=.87+j*1.214;
      box(x,5.96,.047,.779,.937,.141,stone);
      box(x,5.96,.129,.653,.803,.043,0x596568);
      glass(x,5.96,.157,.629,.791);
    }
    box(7.09,5.91,.066,3.31,3.389,.141,stone);
    box(7.09,5.91,.152,3.08,3.228,.041,0x899998);
    glass(7.09,5.91,.184,3.08,3.228);
    for(const x of [6.4,7.774])box(x,5.91,.22,.062,3.23,.083,bronze);
    box(7.09,7.61,.18,3.452,.13,.489,stone);
    for(const x of [1.477,9.31,w-1.77])drain(x,13.39);
    box(4.667,3.682,1.59,9.41,.238,3.283,0x414744);
    box(4.667,3.81,1.59,9.45,.037,3.286,0x777974);
    overhang(5.84,3.56,.217,7.32,2.55);
    box(2.043,1.809,1.563,4.09,3.58,3.135,brick,mat.brick);
    box(2.79,1.766,3.144,2.28,3.372,.12,0x4a4c47);
    for(let i=0;i<23;i++)box(2.79,.207+i*.143,3.219,2.19,.079,.109,0x888c82);
    for(const x of [1.669,2.79,3.91])box(x,1.751,3.259,.041,3.29,.069,zinc);
    obstacle(2.043,1.565,4.09,3.13,3.77);
    box(6.613,1.761,.131,4.85,3.519,.265,0x364342);
    for(const s of [-1,1]){
      const x=6.61+s*.558;
      box(x,1.247,.292,1.118,2.464,.1,0x92958b);
      box(x,1.529,.356,.946,1.649,.044,deep);
      glass(x,1.531,.382,.926,1.629);
      box(x,.41,.351,.933,.492,.039,0x515756);
      rod(6.61+s*.147,.942,.446,6.61+s*.147,1.437,.446,.02,zinc);
    }
    box(6.61,2.795,.288,2.21,.593,.094,deep);
    box(6.61,2.506,.37,2.37,.081,.15,zinc);
    // Cast concrete screen and a line of mesh-fronted bottle stores.
    const x=13.39;
    box(x,1.57,1.327,8.49,3.171,2.58,0x847e70);
    box(x,3.149,1.36,8.72,.285,2.877,0x9d9585);
    for(let j=0;j<5;j++){
      const a=x+(j-2)*1.59;
      box(a,1.501,2.647,1.495,2.913,.081,deep);
      for(let i=-2;i<=2;i++){
        const u=a+i*.26;
        rod(u,.17,2.79,u,1.769,2.79,.116,[0x523850,0x373d3e,0x5a594e,0x484740,0x9d4031][j]);
        rod(u,1.771,2.79,u,1.94,2.79,.078,zinc);
      }
      for(let i=-5;i<=5;i++)box(a+i*.142,1.522,2.951,.018,2.87,.021,iron);
      for(const y of [.165,1.12,2.045,2.935])box(a,y,2.952,1.527,.038,.058,iron);
      box(a,2.285,2.989,.33,.123,.021,stone);
    }
    obstacle(x,1.47,8.53,2.94,3.27);
    for(const v of [4.57,8.59]){
      rod(v,.074,4.016,v,1.149,4.016,.073,zinc);
      obstacle(v,4.016,.163,.163,1.14);
    }
    box(10.66,4.602,.412,.861,.868,.635,zinc);
    solid(disc,10.66,4.602,.739,.343,.343,1,iron);
    for(let j=-4;j<=4;j++)box(10.66,4.602+j*.069,.753,.656-j*j*.016,.02,.019,zinc);
    rod(10.71,4.01,.392,10.71,3.74,.392,.045,iron);
  }
  function garden(i,w,h){
    const long=i===1||i===3;
    if(i===0||i===4){
      // The two ends on the East Garden have small service openings
      // and red ventilation grilles, with a dark door near each corner.
      const south=i===0,exit=south?1.29:w-1.24;
      for(const [row,y] of [1.95,6.09,10.13].entries()){
        let a=0;
        for(let j=0;j<5;j++){
          const u=(j+.5)*w/5;
          if(!row&&(Math.abs(u-exit)<1.5||(south&&j===2)))continue;
          const span=!row?1.32:1.79,b=y-(row?1.02:.91);
          masonry(a,u-span/2,y-1.14,y+1.14);
          masonry(u-span/2,u+span/2,y-1.14,b);
          masonry(u-span/2,u+span/2,2*y-b,y+1.14);
          if(row===1&&j%2===0){
            box(u,y,-.087,span,2.04,.19,0x511d1e);
            for(let k=-8;k<=8;k++)box(u,y+k*.114,.017,span-.087,.073,.114,0xa14338);
          }else opening(u,y,span,2*(y-b),j+row,row?'blind':'frost');
          a=u+span/2;
        }
        masonry(a,w,y-1.14,y+1.14);
      }
      for(const [a,b] of [[-.23,.81],[3.09,4.95],[7.23,8.99],[11.27,h-.079]])masonry(0,w,a,b);
      coping(w,h);
      box(exit,1.205,.029,1.39,2.352,.123,deep);
      box(exit,1.191,.098,1.271,2.201,.048,iron);
      box(exit,1.45,.133,.371,.134,.012,0x277556);
      box(exit,1.45,.143,.223,.042,.011,chalk);
      box(exit,2.628,.083,.447,.186,.153,stone);
      box(exit,.096,.255,1.659,.142,.566,returnStone);
      drain(w*.455,h);
      return;
    }
    if(i===5){
      for(let j=0;j<6;j++){
        const x=2.2+j*2.922;
        box(x,7.51,.05,2.65,3.19,.127,returnStone);
        box(x,7.51,.126,2.53,3.07,.033,0x5a6867);
        glass(x,7.51,.156,2.51,3.06);
        for(const s of [-1,1])box(x+s*.483,7.51,.189,.057,3.071,.066,stone);
        box(x,7.887,.189,2.56,.039,.078,stone);
      }
      // The lower link and the stair shaft separate the service and garden roofs.
      box(18.739,7.23,.664,3.05,10.46,1.353,0x464b4c);
      for(let j=0;j<20;j++)box(17.354+j*.143,7.24,1.351,.065,10.42,.081,0x777b7c);
      for(const x of [8.89,15.77,22.14,31.173])drain(x,h);
      return;
    }
    if(long||i===2){
      const count=i===3?10:long?12:9;
      const pier=i===3?5.17:0;
      if(pier){
        masonry(0,pier,-.23,h-.079);coping(pier,h);
        box(1.189,1.177,.025,1.197,2.229,.122,deep);
        box(1.189,1.201,.099,1.101,2.097,.045,iron);
        box(1.189,1.425,.132,.364,.126,.021,0x38705a);
        box(1.189,2.602,.081,.39,.164,.15,chalk);
      }
      local(pier,0,0,()=>bays(w-pier,h,count,(w-pier-1.23)/count,2.526,[
        [1.061,3.201,['split','clear','blind','half','clear']],
        [4.885,7.146,['vent','blind','vent','half','clear','split','vent']],
        [8.862,11.03,['clear','vent','half','clear','blind','vent']]]));
      for(const t of [.437,w-.44])drain(t,h);
    }
  }
  local(...labFrame.xy(0,0),labFrame.angle,()=>{
    for(const [a,b,c,d,h] of [[start,well,0,back,pavilion],[well,endWell,inset,back,centre],
      [endWell,end,0,back,pavilion],[labSection.loading,start,3.43,back,pavilion],
      [start,17.47,back,west,wing],[44.8,end,back,west,wing]]){
      // The visible fascia is brick. Keep roof-slab edges inside it so
      // the two surfaces never compete for the same pixels.
      const lo=a===labSection.loading||c===back?a+.14:a;
      const hi=b===17.47||b===end&&c===back?b-.14:b;
      const left=c+.14,right=d-.14;
      slab([[lo,left],[hi,left],[hi,right],[lo,right]],h-.24,.249,0x808589);
      if(h>wing)obstacle((a+b)/2,(c+d)/2,b-a,d-c,h,wing-.1);
    }
    const pts=[...labOutline,[end,0],[end,west]];
    for(let i=0;i<pts.length-1;i++){
      const h=[0,1,3,4,5,15].includes(i)?wing:i===12||i===2?centre:pavilion;
      wall(pts[i+1],pts[i],w=>{
        if(i===10||i===14)return front(w,i===10);
        if(i===12)return recessedBays(w);
        if(i<=4)return garden(i,w,h);
        if(i===15){
          // South face adjoining Donnan. Only the west return is exposed.
          const run=w-19.942;
          bays(run,h,11,2.978,2.49,[[1.22,3.26,['low','blind','clear']],
            [4.93,7.16,['vent','vent','half','clear']],[8.94,11.13,['vent','blind','clear']]]);
          masonry(run,w,wing-.59,pavilion-.06);
          for(const x of [.47,run-.45])drain(x,h);
          // The flues turn over the parapet towards the plant on the
          // south wing. The roof and the return share the same pitch.
          for(let j=0;j<4;j++){
            const x=29.12+j*.418;
            rod(x,.33,.392,x,h+.6,.392,.166,0xab6156);
            rod(x,h+.6,.392,x,h+.6,-3.89,.166,0xb87968);
            for(let y=.853;y<h+.6;y+=2.074)rod(x,y,.392,x,y+.082,.392,.187,zinc);
          }
          for(const y of [1.075,4.008,8.13,11.671])box(29.748,y,.192,2.09,.098,.187,iron);
          obstacle(29.75,.289,1.63,.59,h);
          return;
        }
        masonry(0,w,-.23,h-.079);
        coping(w,h);
        if(i===9)stair(w);
        if(i===7)loading(w);
        if(i===5)garden(i,w,h);
      });
    }
    // Close the steps in roof level above the lower cross-wings.
    for(const [a,b] of [[start,17.47],[44.8,end]])wall([a,back],[b,back],w=>{
      masonry(0,w,wing-.51,pavilion-.082);
      coping(w,pavilion);
    });
    for(const [a,b] of [[[well,inset],[well,back]],[[endWell,back],[endWell,inset]]])
      wall(a,b,w=>{masonry(0,w,pavilion-.52,centre-.069);coping(w,centre)});
  });
  finish('Robert Robinson Laboratories · Grove Street and Chemistry Garden');
}
