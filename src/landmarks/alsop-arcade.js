import {exterior,line} from './exterior.js';
import {west} from './alsop-passage.js';
import {crownArt} from './crown-art.js';

// Looking south, station zero is the Peach Street end of the canopy.
// The ground floor is set back behind the drip edge. The shop doors face
// each other across a deeper, sheltered aisle.
export const arcade=line(west.xy(-5.46,-46.28),west.xy(-1.94,-16.4));
const left=9.98,right=13.94,front=-2.63,back=-10.4;
export const shopLine=[[30.49,-3.47],[21.67,-3.47],[21.67,front],[right,front],
  [right,back],[left,back],[left,front],[.38,front]].map(p=>arcade.xy(...p));
const ink=0x242630,metal=0xadb1ad,blue=0x1d3674,cream=0xf0e9d7,brown=0x795554;

// Small cast café tables, with seats facing the table and a clear side
// to approach from. The two cafés have different chairs and finishes.
export function cafeTable(model,x,z,a,nero=false){
  const {local,rod,box,sit,obstacle}=model;
  const frame=nero?0x977348:metal,seat=nero?0x313238:0xa1a5a3;
  local(x,z,a,()=>{
    const disk=(y,r,h,c)=>rod(0,y,0,0,y+h,0,r,c);
    disk(.048,.23,.045,ink);disk(.09,.046,.66,ink);
    disk(.732,.316,.036,frame);disk(.767,.308,.016,nero?0x403936:0xc2bbb1);
    obstacle(0,0,.58,.58,.78);
    for(const side of [-1,1])local(.682*side,0,side*Math.PI/2,()=>{
      box(0,.47,0,.42,.046,.403,seat);
      for(const s of [-1,1]){
        const u=s*.183;
        rod(u,.05,-.221,u,.46,-.151,.019,frame);
        rod(u,.05,.229,u,.814,.183,.019,frame);
        rod(u,.455,-.162,u,.688,-.136,.016,frame);
        rod(u,.688,-.136,u,.715,.189,.016,frame);
      }
      for(let i=0;i<3;i++)box(0,.678+i*.069,.194,.405,.056,.043,seat);
      sit(0,.493,0,0,0,'table');obstacle(0,0,.43,.43,.85);
    });
  });
}

export function arcadeTables(model){
  for(const x of [10.61,13.29])for(const z of [-5.49,-8.32])cafeTable(model,x,z,Math.PI/2);
  for(const x of [15.84,20.028])cafeTable(model,x,-1.712,0);
}

export function menuBoard({local,box,face,obstacle,rod},x,z,yaw,tile){
  local(x,z,yaw,()=>{
    for(const s of [-1,1]){
      local(0,0,s<0?Math.PI:0,()=>{
        box(0,.62,.177,.54,.84,.048,0x64402a);
        face(0,.616,.207,.487,.784,tile);
        for(const u of [-.258,.258])rod(u,.04,.27,u,1.06,.097,.027,0x815039);
      });
    }
    box(0,1.055,0,.593,.054,.228,0x976942);
    obstacle(0,0,.56,.51,1.08);
  });
}

export default function alsopArcade(T,buildings){
  const mats=crownArt(T),{art,brick}=mats,model=exterior(T,buildings,mats);
  const {root,orient,local,slab,face,box,glass,overhang,finish,obstacle,contact,rod}=model;
  const pi=Math.PI;
  orient(arcade);
  // Across the two brick ranges the roof line follows University Square,
  // while the canopy turns to follow the road.
  const canopy=[[-.05,.15],[30.28,.15],[30.88,-6.44],[31.97,-15.92],[2.35,-16.04]];
  slab(canopy,3.91,.464,0xe1dace);slab(canopy,4.004,.096,0x494548);
  box(15.1,3.48,.174,30.48,.056,.049,0x999384);
  box(15.1,3.931,.161,30.47,.094,.11,ink);
  for(let i=0;i<10;i++){
    const x=1.5+i*3;
    box(x,3.427,-1.06,.304,.07,.365,0x605f5b);
    box(x,3.387,-1.06,.25,.02,.308,0xfff2ce);
    box(x-1.5,3.442,-1.72,.018,.011,3.67,metal);
  }
  for(const [x,w,z,d] of [[1.29,1.82,-2.92,.58],[14.203,.51,-3.41,1.74],
    [21.51,.57,-2.86,2.72],[29.42,1.44,-2.92,2.38]]){
    box(x,1.73,z,w,3.46,d,brown,brick);obstacle(x,z,w,d,3.45);
    contact(x,.065,z+d/2,w,.67);
  }
  function display(a,b,n,k){
    const w=b-a,x=(a+b)/2,market=k===0,f=market?cream:blue;
    const y0=market?.58:.13,y1=market?2.336:2.43;
    box(x,1.715,front-.17,w,3.46,.325,ink);
    face(x,(y0+y1)/2,front+.003,w,y1-y0,art.display[k]);
    // Carry the display shelving round the two glazed returns.
    for(let j=0;j<(market?4:3);j++){
      const y=market?.649+j*.333:.338+j*.399;
      box(x,y,front+.029,w-.047,.029,.042,market?0xc6c8cb:0x9e7f54);
    }
    glass(x,(y0+y1)/2,front+.056,w,y1-y0);
    for(let i=0;i<=n;i++)box(a+i*w/n,(y0+y1)/2,front+.057,.069,y1-y0,.145,f);
    for(const y of [y0,y1])box(x,y,front+.055,w,.076,.152,f);
    if(market){
      face(x,.316,front+.029,w,.49,art.packets);
      box(x,2.887,front+.115,w+.19,1.119,.255,blue);
      face(x,2.887,front+.25,w+.155,1.102,art.market);
      box(x+1.36,2.087,front+.129,1.714,.304,.04,ink);
      model.label('MINI MARKET',x+1.36,2.088,front+.178,1.553,.257,0xffe972,false);
    }else{
      box(x,2.939,front+.09,w+.035,1.03,.198,ink);
      face(x,2.782,front+.196,w,.703,art.bakery);face(x,3.292,front+.2,w,.308,art.breakfast);
      box(x+.916,1.032,front+.101,.059,1.866,.058,f);
      box(x+.664,1.024,front+.137,.517,.04,.091,cream);
      face(a+.421,.94,front+.093,.735,.864,art.menus[1]);
      box(x+.919,.057,front+.454,1.648,.016,.815,ink);
    }
    overhang(x,y1-.05,front+.095,w,.396);
  }
  display(2.18,left,3,0);display(14.45,21.25,4,1);
  // Shop returns, service counter and lit ceiling in the arcade.
  for(const s of [-1,1]){
    const width=front-back;
    local(s<0?left:right,back+width/2,-s*pi/2,()=>{
      box(0,1.72,-.139,width,3.458,.273,ink);
      for(let j=-2;j<=2;j++){
        const x=j*width/5;
        const [u,v,w,h]=art.display[s<0?0:1];
        face(x,1.396,.012,width/5-.039,2.517,[u+(j+2)*w/5,v,w/5,h],0xb4b5b0);
        box(x-width/10,1.42,.037,.065,2.761,.126,metal);
        if(j===-s){
          for(const k of [-1,1])box(x+k*.11,1.176,.129,.031,.49,.066,cream);
          box(x,1.394,.086,.054,2.622,.064,metal);
        }
      }
      box(0,2.652,.041,width,.133,.144,metal);
      face(s*(width/2-1.28),3.035,.059,2.56,.763,s<0?art.market:art.breakfast);
      if(s<0)face(0,.316,.098,width,.49,art.packets);
    });
  }
  box(11.96,1.72,back-.13,4,3.46,.26,0x736f66);
  face(11.94,1.56,back+.012,3.67,2.46,art.display[1],0xaaa595);
  for(const x of [10.175,11.336,12.51,13.712])box(x,1.416,back+.072,.081,2.823,.137,metal);
  for(const y of [.139,2.723])box(11.95,y,back+.064,3.68,.097,.157,metal);
  box(11.96,3.349,-6.55,4,.199,7.91,0x484340);
  for(const z of [-3.46,-5.85,-8.24])box(11.96,3.242,z,1.556,.029,.162,0xfff6dc);
  // Shuttered former unit and small bank of notices at the western end.
  box(26.12,1.703,-3.65,8.76,3.47,.36,0xc6beb0);
  box(23.482,1.461,-3.397,3.146,2.919,.15,0x534e47);
  for(const x of [22.775,24.18]){
    box(x,1.316,-3.289,1.355,2.52,.083,0x65605c);
    box(x,1.728,-3.241,.894,.949,.037,ink);
    box(x,1.14,-3.202,.326,.048,.058,metal);
  }
  for(let i=0;i<7;i++){
    const x=25.56+i*.344;
    box(x,1.608,-3.437,.325,.485,.023,[0x9c4845,cream,0x808689][i%3]);
    for(let j=0;j<5;j++)box(x,1.568+j*.039,-3.421,.237,.017,.009,ink);
  }
  face(28.01,1.214,-3.432,.88,1.39,art.let);
  box(29.07,1.743,-3.411,.64,2.87,.061,metal);
  for(let i=0;i<13;i++)box(28.79+i*.046,1.81,-3.367,.02,2.651,.04,cream);
  contact(15,.06,-3.4,30,3.95);
  finish('Alsop Arcade · Life Express, Post Office and Oven Door Bakery',235);

  arcadeTables(model);
  menuBoard(model,13.92,.038,-.51,art.menus[0]);
  menuBoard(model,16.78,.064,.35,art.menus[1]);
  // Double aperture pillar box on a cast iron plinth.
  local(15.193,.013,-.05,()=>{
    const red=0xbf1621;
    for(const [y,w,h,d,c] of [[.127,.94,.231,.56,ink],[.787,.877,1.16,.535,red],
      [1.367,.978,.069,.613,0x99101c],[1.425,.912,.065,.556,red]])box(0,y,0,w,h,d,c);
    for(const s of [-1,1]){
      const x=s*.21;
      box(x,1.158,.273,.334,.091,.014,ink);box(x,1.22,.297,.389,.046,.089,red);
      box(x,.928,.281,.183,.242,.03,cream);
      for(let i=0;i<5;i++)box(x,.992-i*.026,.299,.149,.009,.007,ink);
    }
    model.label('Royal Mail',0,.537,.301,.464,.133,0xffce72,true);
    obstacle(0,0,.922,.564,1.44);
  });
  for(const x of [4.03,23.823]){
    rod(x,.04,.696,x,2.62,.696,.037,metal);
    box(x,2.461,.717,.358,.443,.041,metal);face(x,2.46,.745,.35,.433,art.parking);
    obstacle(x,.7,.081,.081,2.56);
  }
  face(1.21,2.277,-2.61,1.57,.754,art.way);
  finish('Alsop Arcade · sheltered tables and postbox',115);

  orient(west);
  // Two narrow parallel ranges, with a lower service roof between.
  slab([[1,-16.4],[1,-46.04],[32.45,-45.28],[31.12,-36.3],[27.7,-36.52],[26.64,-15.13]],3.44,.21,0x858381);
  for(const [start,d,w,H] of [[6.65,45.91,29.58,10.11],[20.04,45.57,29.81,9.42]]){
    const depth=start<10?6.9:6.47;
    local(start,-d,-pi/2,()=>{
      box(w/2,(H+3.42)/2,-depth/2,w,H-3.42,depth,brown,brick);
      box(w/2,H,-depth/2,w+.166,.148,depth+.16,0xcac5b9);
      box(w/2,H+.084,-depth/2,w-.223,.044,depth-.32,0xa9a8a1);
      for(const s of [1,-1])local(w/2,s>0?0:-depth,s>0?0:pi,()=>{
        for(let i=-4;i<=4;i++){
          const x=i*3.08;
          for(const y of [H-4.414,H-1.522]){
            box(x,y,.02,1.603,1.707,.098,cream);
            face(x,y,.078,1.466,1.586,art.windows[8+(i+4)%4],0xd7dae1);
            box(x,y+.413,.099,1.498,.066,.075,cream);
            box(x,y,.114,.063,1.58,.069,cream);
            box(x,y-.833,.079,1.712,.114,.26,0xbcb5a8);
          }
        }
        for(const x of [-10.68,7.678])rod(x,3.95,.082,x,H,.082,.06,ink);
      });
    });
  }
  // Loading doors along Peach Street, terminating at the pub's low return.
  const side=line([32.45,-45.28],[-5.46,-46.28]);
  local(32.45,-45.28,side.angle,()=>{
    const len=side.len-2.69;
    box(len/2,1.718,-.178,len,3.436,.36,brown,brick);
    box(len/2,3.42,-.091,len,.168,.29,0x4d4340);
    for(const x of [4.9,11.6,15.04,22.5]){
      const w=x===11.6?3.1:1.93;
      box(x,1.413,.03,w,2.83,.117,ink);
      for(let j=0;j<22;j++)box(x,.131+j*.117,.11,w-.156,.076,.089,0x686568);
      box(x,2.979,.102,.651,.143,.211,cream);
      box(x+w/2+.213,1.327,.074,.235,.331,.054,0x9f3730);
    }
    for(const x of [7.48,8.93,19.67,27.23]){
      box(x,.627,.636,1.269,.937,.862,x<9?0x234b81:0x773039);
      box(x,1.147,.628,1.341,.113,.964,ink);box(x,.663,1.078,.452,.277,.03,cream);
      for(const s of [-1,1])box(x+s*.476,.142,.931,.124,.222,.214,ink);
      obstacle(x,.614,1.31,.92,1.18);
    }
    box(32.5,2.017,.035,1.706,.83,.06,cream);face(32.5,2.017,.073,1.678,.805,art.way);
    contact(len/2,.056,0,len,1.27);
  });
  const tail=line([31.12,-36.3],[32.45,-45.28]);
  local(31.12,-36.3,tail.angle,()=>box(tail.len/2,1.524,-.085,tail.len,3.048,.17,cream));
  box(1.29,1.733,-16.578,4.19,3.464,.36,brown,brick);
  finish('Alsop · Brownlow Hill brick ranges and Peach Street deliveries');
  return root;
}
