import {line} from './exterior.js';
import {hotelPlan} from './paddington-plan.js';
import {novotelArt} from './novotel-art.js';
import {rng} from '../geom.js';

const ink=0x22272d,steel=0x626e77,bronze=0x483835,fold=0x854527;
const deck=11.06,podium=8.84;

export function novotel(T,m,materials,footprint,h,around){
  const {orient,slab,box,glass,solid,local,obstacle}=m;
  const {axis,tower,ground,l}=hotelPlan(footprint);
  const sheet=new T.PlaneGeometry(),art=novotelArt(T,materials),random=rng(819);
  const pick=tiles=>tiles[Math.floor(random()*tiles.length)];
  function face(x,y,z,w,h,tile,tint=0xffffff){
    solid(sheet,x,y,z,w,h,1,tint,art.material,tile);
  }
  function logo(x,y,z,w,h,stacked=false){
    const tile=stacked?art.logo:art.name;
    face(x-w*.009,y-h*.035,z-.046,w,h,tile,0x342d2c);
    face(x,y,z,w,h,tile);
  }
  // Steel cassettes sit proud of a dark backing. Return the edges into
  // the slots so the glass disappears behind the piers at grazing angles.
  function panels(a,b,lo,hi,n,rows=1){
    const pitch=(b-a)/n,dy=(hi-lo)/rows;
    for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
      face(a+(i+.5)*pitch,lo+(j+.5)*dy,.112,pitch-.018,dy-.019,pick(art.steel),0xf5f6f8);
    }
  }
  function pier(a,b,lo,hi,rows=1,n=Math.max(1,Math.round((b-a)/1.26))){
    box((a+b)/2,(lo+hi)/2,-.056,b-a,hi-lo,.304,fold);
    panels(a,b,lo,hi,n,rows);
  }
  function jambs(x,w,lo,hi){
    for(const side of [-1,1]){
      box(x+side*(w/2-.038),(lo+hi)/2,-.023,.076,hi-lo,.245,0x3b302d);
    }
  }
  orient(line([0,0],[1,0]));
  slab([ground[4],tower[2],ground[2],ground[3]],podium,.34,0x85857f);
  slab(tower,deck,.23,0x643821);slab(tower,h,.2,0x5b5451);

  // Mount Vernon Road, east stair, south return and Grove Street. The
  // short slot over the western cantilever stops three storeys early.
  const north=[.111,.198,.284,.371,.458,.545,.632,.739,.894];
  const slots=[north,[.55],[.105,.195,.282,.371,.458,.545,.632,.719,.806,.893],[.152,.303,.5,.697,.848]];
  const floors=13,pitch=2.935,head=deck+floors*pitch;
  around(tower,(w,i)=>{
    const width=i%2?1.55:1.63;
    box(w/2,(h+deck-.04)/2,-.32,w,h-deck-.04,.26,0x392721);
    let edge=0;
    slots[i].forEach((fraction,j)=>{
      const x=w*fraction,first=i===0&&j===8?3:0,base=deck+pitch*first;
      pier(edge,x-width/2,deck,head,floors);
      if(first)pier(x-width/2,x+width/2,deck,base,first,1);
      jambs(x,width,base,head);
      for(let k=first;k<floors;k++){
        const y=deck+k*pitch;
        face(x,y+pitch/2,-.128,width-.139,pitch,pick(art.rooms),i===1?0x94a2ac:0xe7f1f6);
        box(x,y+.062,-.019,width,.121,.254,0x915033);
      }
      edge=x+width/2;
    });
    pier(edge,w,deck,head,floors);
    pier(0,w,head,h,2);
    box(w/2,h+.017,.015,w+.21,.12,.24,0x5d3529);
    if(i===0)logo(w-9.09,h-1.54,.253,14.19,2.23);
    if(i===3)logo(w-4.21,h-1.72,.253,3.09,3.19,true);
  });

  function glazedBay(x,w,lo,hi,split){
    jambs(x,w,lo,hi);
    const [u,v,s,t]=art.lobby;
    face(x,(lo+hi)/2,-.125,w-.135,hi-lo,[u+random()*s*.75,v,s*.24,t*.46]);
    glass(x,(lo+hi)/2,-.079,w-.151,hi-lo,0x91b7cf);
    if(split)box(x,split,-.02,w,.074,.116,ink);
    box(x,lo+.04,0,w,.08,.206,0x483532);
  }
  around(ground,(w,i)=>{
    const top=i===2||i===3?podium:deck;
    if(i!==1&&i!==5)box(w/2,top/2,-.338,w,top,.274,ink);
    if(i===0){
      // The A5047 elevation has three paired conference windows between
      // the narrower slots. The solid piers continue up between the pairs.
      const xs=north.slice(0,8).map(v=>l*v),ww=1.64;
      let edge=0;
      xs.forEach((x,k)=>{
        const mid=k>0&&k<7;
        const a=x-ww/2,b=x+ww/2;
        pier(edge,a,0,6.72,3);
        if(mid)glazedBay(x,ww,0,6.72,3.17);
        else{
          jambs(x,ww,0,deck);
          for(let j=0;j<3;j++)face(x,(j+.5)*deck/3,-.116,ww-.14,deck/3,pick(art.rooms));
        }
        edge=b;
      });
      pier(edge,w,0,deck,5);
      edge=xs[0]+ww/2;
      for(let j=1;j<7;j++){
        const x=xs[j],pair=j>=3&&j<=5,width=pair?2.99:1.42;
        pier(edge,x-width/2,6.72,deck,2);
        glazedBay(x,width,6.72,10.27);
        if(pair)box(x,8.495,.04,.084,3.55,.182,ink);
        pier(x-width/2,x+width/2,10.27,deck,1,1);
        edge=x+width/2;
      }
      pier(edge,xs[7]-ww/2,6.72,deck,2);
      pier(0,xs[0]-ww/2,6.72,deck,2);
      return;
    }
    if(i===1||i===3){
      // This edge runs from south to north at the service end, so the
      // low wing comes first. The gable below the stair is solid.
      const low=i===1?w-17.3:w,bay=low/7;
      if(i===1)pier(low,w,0,deck,5);
      for(let j=0;j<7;j++){
        const x=(j+.5)*bay;
        if(j%2===0)pier(j*bay,(j+1)*bay,0,podium,4,1);
        else{
          if(i===3)glazedBay(x,bay,0,3.54,1.98);
          else pier(j*bay,(j+1)*bay,0,3.54,2,1);
          pier(j*bay,(j+1)*bay,3.54,4.45,1,1);
          glazedBay(x,bay,4.45,7.17);
          pier(j*bay,(j+1)*bay,7.17,podium,1,1);
        }
      }
      box(low/2,podium+.205,-.065,low,.45,.27,0xa95b35);
      return;
    }
    if(i===2){
      // Restaurant glazing returns towards The Spine. Solid back-of-house
      // bays and louvred service doors are at the east end of the lane.
      const n=18,d=w/24;
      for(let j=0;j<n;j++){
        const x=(j+.5)*d;
        const [u,v,s,t]=art.lobby;
        face(x,4.02,-.12,d,8.04,[u+j%8*s/8,v,s/8,t]);
        box(x-d/2,4.02,-.019,.127,8.04,.246,ink);
      }
      for(const y of [3.34,4.38,7.92])box(n*d/2,y,.055,n*d,.106,.126,ink);
      pier(0,n*d,8.04,podium+.42);
      pier(n*d,w,0,podium+.42,4);
      for(const x of [20*d,22.65*d]){
        box(x,1.53,.15,2.52,3.06,.112,ink);
        face(x,1.54,.218,2.38,2.89,art.fins);
        box(x,1.53,.249,.069,3.06,.094,steel);
      }
      return;
    }
    if(i===4){
      pier(0,w,0,deck,5);
      return;
    }
    // Outer bronze-panel return, fire doors and double-height lobby.
    const left=8.28,u=(w+left)/2,pane=(w-left)/4;
    box(left/2,deck/2,-.338,left,deck,.274,bronze);
    for(let j=0;j<6;j++)for(let k=0;k<5;k++){
      const y=(k+.5)*deck/5;
      box((j+.5)*1.38,y,-.063,1.365,deck/5-.018,.295,k===4?0x473636:j%2?0x68504a:0x624a45);
    }
    box(5.51,1.28,.096,2.75,2.56,.034,ink);
    for(const s of [-1,1]){
      box(5.51+s*.686,1.271,.131,1.345,2.523,.054,0x604843);
      for(const y of [.24,1.25,2.34])box(5.51+s*1.33,y,.17,.031,.122,.024,steel);
    }
    // Let the camera see past the glass and through the vestibule.
    // Pale reveals, timber desk and the brass pendants stand forward
    // of the room painting so their silhouettes move across it.
    const span=w-left;
    face(u,3.33,-3.68,span,6.66,art.lobby);
    box(u,.018,-1.85,span,.065,3.75,0xb5ae9e);
    box(u,6.66,-1.85,span,.163,3.69,0xd7c1a1);
    box(u,3.93,-2.6,span,.188,2.16,0xc4ad90);
    for(const s of [-1,1]){
      box(u+s*(span/2-.07),3.3,-1.85,.136,6.61,3.69,0xbcaa96);
      box(u+s*3.36,3.3,-1.32,.52,6.61,.54,0xf5e7d6);
      box(u+s*3.36,1.7,-1.017,.28,1.48,.066,0xb08057);
      box(u+s*3.36,1.7,-.963,.134,1.326,.059,0xffdda1);
    }
    box(u-1.39,.508,-2.388,3.33,1.016,.765,0xb27143);
    box(u-1.39,1.054,-2.388,3.47,.093,.88,0xf4ddb8);
    for(let k=0;k<25;k++)box(u-2.97+k*.132,.544,-1.986,.056,.943,.066,0xdf9856);
    for(const x of [u-2.26,u-1.02])box(x,1.274,-2.431,.493,.332,.044,0x292a2b);
    for(const level of [3.82,6.56]){
      for(const x of [u-2.46,u-.32,u+1.82])box(x,level-.02,-2.48,1.38,.063,.112,0xffe5bf);
      for(let k=0;k<7;k++){
        const x=u-2.76+.918*k,drop=.36+.19*(k%3);
        box(x,level-drop/2,-1.62,.019,drop,.019,bronze);
        box(x,level-drop-.19,-1.62,.092,.38,.092,0xffe5b2);
        box(x,level-drop,-1.62,.119,.07,.119,0xb67a41);
      }
    }
    for(let j=0;j<4;j++){
      const x=left+(j+.5)*pane;
      glass(x,5.296,.022,pane-.048,10.59,0x9bc3df);
      box(x-pane/2,5.3,.046,.078,10.6,.164,ink);
      const [a,b,c,d]=art.rooms[(j+1)%7];
      face(x,9.19,-.086,pane-.04,2.76,[a,b+d*.28,c,d*.65],0xdaf2fb);
    }
    box(u,7.21,-.025,w-left,1.18,.068,0x6489a5);
    for(const y of [3.84,4.81,6.61,7.81,9.07,10.51])box(u,y,.085,w-left,.078,.102,ink);
    // Individual white letters fixed on rails, clear back to the glass.
    for(const y of [3.87,4.30])box(u,y,.198,4.98,.061,.099,ink);
    logo(u,4.157,.334,5.06,.737);
    // Slim glass box. Two automatic sliding leaves between fixed
    // sidelights, with an inner header, manifestation marks and sensors.
    box(u,3.099,.582,4.74,.079,1.133,ink);
    box(u,2.742,.943,4.56,.182,.222,0xbac3c2);
    box(u,2.699,1.077,.253,.096,.053,ink);
    for(const s of [-1,1]){
      local(u+s*2.337,.591,s*Math.PI/2,()=>glass(0,1.525,0,1.05,3.05,0xa1b8be));
      box(u+s*2.333,1.55,1.103,.071,3.1,.074,ink);
      box(u+s*2.097,1.33,.923,.123,2.66,.11,0xc0cbca);
      box(u+s*1.109,1.34,1.096,.049,2.68,.061,steel);
      for(const d of [.55,1.71]){
        const x=u+s*d;
        glass(x,1.365,1.093,1.131,2.73,0x92bfc3);
        for(const y of [.915,1.47])for(const t of [-.285,0,.285])box(x+t,y,1.128,.047,.031,.015,0xe5eadf);
      }
      box(u+s*.921,1.42,1.125,.119,.153,.029,0xf2f0e5);
      box(u+s*.921,1.43,1.143,.086,.021,.012,steel);
    }
    box(u,1.335,1.105,.046,2.67,.064,steel);
    box(u,.041,.652,4.696,.059,1.32,0x393d40);
    obstacle(u,.575,4.75,1.15,3.2);
    const sign=left+pane*.55;
    box(sign,.93,1.501,.823,1.86,.174,0xf1efea);
    face(sign,.93,1.598,.821,1.849,art.directory);
    obstacle(sign,1.501,.823,.174,1.86);
  });

  orient(axis);
  local(0,17.3,0,()=>pier(0,l,podium,deck,1,34));
  // The deep soffit turns down at both exposed edges. Thin dark joints
  // separate its four rows of perforated copper-coloured cassettes.
  for(let i=0;i<13;i++)for(let j=0;j<4;j++){
    box((j+.5)*1.275,deck-.346,(i+.5)*17.3/13,1.255,.264,17.3/13-.02,
      (i+j)%3?0xb36337:0xba6a3a);
  }
  box(2.55,deck-.24,-.02,5.11,.48,.13,0xad6039);
  box(.012,deck-.24,8.65,.188,.48,17.3,0xab5c34);
  const fan=new T.CylinderGeometry(1,1,1,12);
  // Roof plant follows the long central duct visible from above. The
  // pale access hatch, fan banks and branch runs leave a perimeter walk.
  for(const z of [.23,17.07])box(l/2,h+.311,z,l,.632,.225,0x9b5637);
  for(const x of [.154,l-.154])box(x,h+.311,8.65,.221,.632,17.3,0x9b5637);
  for(const [x,z,w,d] of [[7.14,6.55,3.79,4.3],[22.68,4.36,11.44,3.4],[34.23,4.65,6.82,3.82],
    [8.14,12.92,10.27,3.02],[22.17,13.5,11.36,2.43],[36.48,13.4,7.42,2.42]]){
    box(x,h+.91,z,w,1.82,d,0x686d72);
    box(x,h+1.86,z,w+.129,.108,d+.129,0xb6b7b4);
    for(let k=1;k<w-.8;k+=1.91){
      solid(fan,x+k-w/2,h+1.924,z,.771,.066,.771,0x343d45);
      solid(fan,x+k-w/2,h+1.967,z,.241,.042,.241,0x888e91);
    }
  }
  box(24.77,h+.77,8.28,32.8,1.168,1.72,0xcac8be);
  for(const x of [11.11,14.36,29.72,31.28,40.1])box(x,h+.742,8.98,1.44,1.116,6.82,0xb5b8b9);

  // Three dark inset bays, light maintenance strips and an uncovered
  // sedum bed at the eastern end of the lower roof.
  box(23.48,podium+.042,23.69,38.31,.084,10.68,0xaca99d);
  for(const [x,width] of [[10.46,8.18],[19.18,7.26],[28.39,9.22],[37.48,7.51]]){
    box(x,podium+.14,23.98,width,.145,8.67,x>35?0x748741:0x1f3043);
    if(x>35)continue;
    for(let j=1;j<5;j++)box(x,podium+.22,19.65+j*1.732,width,.029,.038,0x667380);
    for(let j=1;j<7;j++)box(x+(j/7-.5)*width,podium+.22,23.98,.033,.029,8.67,0x667380);
  }
  orient(line(ground[4],ground[3]));
  m.local(3.99,.09,0,()=>{
    glass(0,podium+.999,0,7.96,1.248,0x9cb7c9);
    box(0,podium+1.635,0,7.994,.052,.065,steel);
  });
  m.finish('Novotel · projecting weathering steel tower and restaurant');
}
