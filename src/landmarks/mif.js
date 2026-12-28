import {campusArt} from './campus-art.js';
import {mifFront,landing} from './chatham-plan.js';
import {exterior} from './exterior.js';
import {clearGlass} from './glazing.js';
import {factoryArt} from './mif-art.js';
import {factoryGarden} from './mif-garden.js';
import {rng} from '../geom.js';

const pi=Math.PI,iron=0x25323f,shadow=0x16232c,metal=0x99a2a5,cream=0xe9e7da;
const floor=4.68,top=18.94,glassWidth=6.9;
const divisions=[3.28,3.89,4.5,5.11,5.72];

function factoryModel(T,m,art){
  const {box,face,local,post,overhang,contact,slab}=m;
  const rand=rng(9907);
  const patina=[0xeae2df,0xf1e9e6,0xf8eae2,0xfef4ed,0xfcece3,0xf1ddda];
  // Each sheet folds over at one side. Alternate courses start half a
  // panel higher. Leave the plinth recessed beneath the steel soffit.
  function screen(a,b,z,count,signed=false){
    const w=b-a,x=(a+b)/2,h=3.29,y=19.7;
    box(x,1.59,z-.82,w,3.34,.25,0xded2ba);
    box(x,.112,z-.68,w,.222,.12,0x493638);
    for(let i=1;i<count;i++)box(a+i*w/count,1.75,z-.69,.016,3.02,.016,0xb8ac98);
    overhang(x,h-.01,z-.666,w,1.28);
    contact(x,.044,z-.63,w,.86);
    box(x,(y+h)/2,z-.443,w,y-h,.86,0x713928);
    box(x,h,z-.417,w,.081,.995,0x693b2b);
    for(let j=0;j<count;j++){
      const left=a+j*w/count,d=z+(j%2?.042:0);
      for(let k=0;k<10;k++){
        const base=h+.022+Math.max(0,(k-.5*(j%2))*1.93);
        const end=Math.min(y,h+(k+1-.5*(j%2))*1.93);
        if(end>base)face(left+w/count/2,(base+end)/2,d+.014,w/count-.014,end-base,art.steel,patina[Math.floor(rand()*6)]);
      }
      box(left,(h+y)/2,z+.022,.032,y-h,.098,j%2?0x713e28:0x894a2f);
    }
    box(x,y,z-.37,w+.04,.072,.916,0x733e29);
    for(const u of [.29,.71])post(a+w*u,h-.051,z-.38,.079,.023,0xfff7ce);
    if(signed){
      face(x,1.684,z-.674,w,2.63,art.wall);
    }
  }
  screen(8.05,20.61,7.91,11,true);
  screen(-16.08,-5.9,-18.32,10);
  // Expanded metal behind the staircase and around the two end returns.
  function mesh(x,z,angle,len){
    local(x,z,angle,()=>{
      box(0,11.48,-.15,len,16.44,.25,0x563329);
      const n=Math.ceil(len/1.33),h=16.33/6;
      for(let j=0;j<n;j++)for(let k=0;k<6;k++)
        face(((j+.5)/n-.5)*len,3.305+(k+.5)*h,0,len/n-.018,h,art.mesh);
      box(0,19.57,.045,len,.29,.2,0x995235);
    });
  }
  mesh(8.05,3.95,-pi/2,7.9);
  mesh(20.61,3.95,pi/2,7.9);
  mesh(-16.08,-21.4,-pi/2,6.16);
  box(14.33,9.78,-20.16,12.54,19.55,54.5,0x674336);
  box(-10.61,9.78,-37.66,10.9,19.55,36.78,0x68453c);
  box(-1.61,9.24,-40.45,19.32,18.44,31.52,0x354656);
  box(2.67,9.33,-51.8,20.9,18.62,8.8,0x4d5861);
  box(8.04,1.59,5.94,.093,3.33,2.56,0xd1c7b7);
  box(8.01,9.4,-.9,.086,18.8,11.14,0x9da6a8);
  box(5.73,9.36,-15.54,4.69,18.74,18.34,0x5d7681);
  box(5.75,18.77,-3.24,4.6,.29,6.53,iron);
  box(-7.22,18.81,-9.46,7.57,.24,18.95,iron);
  box(-4.49,9.25,-21.88,2.44,18.52,6.05,iron);
  // A glazed link meets the Donnan building at the east end.
  box(-3.9,9.33,-58.89,12.84,18.66,5.85,0x36414b);
  function labs(x,z,angle,length,shades){
    local(x,z,angle,()=>{
      const south=shades&&angle===pi/2;
      const n=south?28:Math.round(length/1.54);
      box(0,9.37,-.16,length,18.8,.29,iron);
      for(let i=0;i<n;i++)for(let j=0;j<4;j++){
        const u=(i+.5)*length/n-length/2;
        const image=Math.floor(rand()*8);
        const blind=south&&j>0&&i%9!==1;
        face(u,2.35+floor*j,.017,length/n-.038,4.63,art.office[blind?6+image%2:image]);
        if(blind){
          // The closed pale roller blinds are visible between the screens.
          const h=image===4?1.46:2.19;
          box(u,3.408+floor*j-h*.5,.033,length/n-.058,h,.017,image%3?0xb1bdc0:0x9dacae);
          box(u,3.394+floor*j-h,.056,length/n-.068,.055,.037,metal);
        }
      }
      for(let i=0;i<=n;i++)box((i/n-.5)*length,9.42,.065,.067,18.85,.18,iron);
      box(0,18.78,.05,length+.07,.22,.42,metal);
      if(!shades)return;
      // The outer silver sun screens are carried on a separate steel frame.
      const bays=south?14:Math.ceil(length/4.71);
      if(south){
        // The rear screen faces the volleyball court across the service yard.
        for(let k=1;k<bays;k++){
          const u=(k/bays-.5)*length;
          box(u,10.63,1.128,.094,15.73,.659,0x626f76);
          box(u,10.63,1.448,.219,15.75,.083,0xc1c7c7);
        }
        box(0,19.22,.272,length+.11,1.455,.668,0x944b36);
        for(let i=0;i<36;i++){
          const u=length*((i+.5)/36-.5);
          face(u,19.22,.61,length/36-.019,1.416,art.steel,patina[i%patina.length]);
        }
        box(0,19.989,.288,length+.16,.097,.788,0x733f32);
        box(-length/2+.185,11.34,.32,.424,15.41,.812,0x884b37);
        for(let j=0;j<8;j++){
          const u=-length*.5+11.79+j*1.888;
          post(u,20.783,-2.73,.194,2.473,0x78858a);
          post(u,22.036,-2.73,.225,.077,metal);
        }
      }
      for(let j=0;j<4;j++){
        const y=3.01+floor*j;
        for(let k=0;k<7;k++)box(0,y+k*.236,1.11,length,south?.092:.073,.338,south?0x5c686d:0x82919b);
        box(0,y-.17,.59,length,.121,1.18,0x586574);
        for(let k=0;k<=bays;k++){
          const u=(k/bays-.5)*length;
          if(!south)box(u,y+.63,1.238,.107,1.89,.12,0xa2a9ab);
          box(u,y+.13,.65,.083,.085,1.2,0x707b81);
        }
      }
      for(const u of [-1,1])box(u*length/2,10.86,1.23,.15,15.96,.184,metal);
    });
  }
  labs(23.35,-20.11,pi/2,54.66,true);
  labs(-18.1,-37.55,-pi/2,37.1,true);
  labs(-17.08,-19,0,2.04,true);labs(21.98,7.22,0,2.74,true);
  labs(18.25,-47.44,pi,10.2,false);labs(13.18,-51.82,pi/2,8.82,false);
  labs(7.87,-56.23,pi,10.62,false);labs(-14.23,-56.1,pi,7.74,false);
  for(const x of [-10.36,2.56])labs(x,-58.92,Math.sign(x)*pi/2,5.75,false);

  // Plant decks flank the long strip of roof glazing in the aerial view.
  {
    // Return the roof and its soffit all the way to the glass line.
    // Leave the external sun screen and its maintenance gap open.
    const x=14.32,z=-20.11,w=15.27,d=54.66,n=7,cx=15.705;
    box(21.94,19.14,z,2.82,.86,d,0x474f53);
    box(cx,19.64,z,w,.18,d,0x767879);
    for(const side of [-1,1]){
      box(cx+side*(w/2-.18),19.94,z,.3,.63,d,0xb8b7ad);
      box(cx,19.94,z+side*(d/2-.18),w,.63,.3,0xb8b7ad);
    }
    // Two uninterrupted service paths run beside the extract plant.
    for(const bank of [10.37,21.02]){
      for(const sign of [-1,1])box(bank+sign*.82,19.798,z,.12,.14,51.4,iron);
      for(let i=0;i<48;i++){
        const u=z+(i-23.5)*1.07;
        box(bank,19.89,u,2.11,.09,1.046,metal);
        box(bank,19.942,u,2.04,.025,.995,i%5?0x29394d:0x303e51);
      }
    }
    for(let i=0;i<n;i++){
      const u=z+(i-(n-1)/2)*5.42;
      box(x,20.37,u,3.9,1.45,4.91,0xafb4b3);
      for(const q of [-1,1]){
        post(x+q*.96,21.13,u,.79,.12,0x586468);
        post(x+q*.96,21.21,u,.53,.04,0x343d41);
      }
      post(x+3.59,20.68,u,.199,2.24,metal);
    }
  }
  // The shorter north wing has a different roof. Two photovoltaic
  // banks flank the eight short extract stacks above the Regius court.
  local(-11.42,-37.55,0,()=>{
    box(0,19.573,0,13.42,.239,37.12,0xb3b9b8);
    for(const s of [-1,1]){
      box(s*6.61,19.744,0,.179,.377,37.12,0x8f4f3c);
      box(0,19.744,s*18.45,13.37,.377,.19,0x985542);
    }
    for(let i=0;i<36;i++)for(let j=0;j<6;j++){
      if(j===4&&i>5&&i<31)continue;
      const x=-4.823+1.934*j,z=(i-17.5)*.978;
      box(x,19.762,z,1.904,.114,.946,(i+j)%3?0x243144:0x303a54);
      box(x,19.822,z,.015,.012,.939,0x747985);
    }
    for(let i=0;i<8;i++){
      const z=(i-3.5)*3.042;
      post(2.86,20.439,z,.274,1.497,0xc7c6bb);
      post(2.86,21.157,z,.329,.136,metal);
      post(2.86,21.228,z,.249,.028,iron);
    }
  });
  slab([[3.45,0],[8.05,0],[8.05,4.68],[3.45,4.68]],top,.17,iron);
  atrium(T,m,art);
  entrance(m,art);
}

export function materialsFactory(T,buildings){
  const campus=campusArt(T),sheet=factoryArt(T,campus);
  const m=exterior(T,buildings,{...campus,...sheet,panes:clearGlass(T,.57,1.93)});
  m.orient(mifFront);
  factoryModel(T,m,sheet.art);
  m.finish('Materials Innovation Factory · west atrium, lab wings and Donnan link');
  factoryGarden(T,m,campus,sheet.art,sheet.decals);
  return m.root;
}

// Behind the glass, the two bays have different functions and depths.
// Wrap the projecting blades around their corners in bands of five.
function atrium(T,m,art){
  const {box,face,local,rod,piece,glass,solid,post}=m;
  const clear=clearGlass(T,.28,1.85),pane=new T.PlaneGeometry();
  function curtain(x,z,a,w,count,stair=false){
    local(x,z,a,()=>{
      box(0,.129,0,w,.26,.14,0x463832);
      glass(0,9.56,0,w,18.63);
      for(let i=0;i<=count;i++)box((i/count-.5)*w,9.52,.018,.07,18.79,.164,iron);
      for(let j=0;j<4;j++){
        for(const [i,y] of divisions.entries()){
          const h=y+j*floor;
          if(h>top)break;
          box(0,h,.025,w+.11,.066,.113,iron);
          const cut=stair&&j===2?i*.21:0;
          if(!stair||j>1)box(-cut/2,h+.022,.211,w+.53-cut,.086,.386,iron);
        }
        box(0,.36+j*floor,-.078,w,.39,.1,0x425866);
      }
      box(0,top-.071,0,w+.23,.16,.38,iron);
    });
  }
  curtain(-7.225,0,0,7.55,4);
  curtain(-11,-9.5,-pi/2,19,11);
  curtain(5.75,4.68,0,4.6,3,true);
  curtain(3.45,2.34,-pi/2,4.68,3);
  box(-7.24,9.45,-18.94,7.58,18.92,.16,0x7e837c);
  box(5.75,9.43,-6.36,4.65,18.9,.14,0x888781);
  for(let i=0;i<4;i++){
    box(5.73,i*floor+.11,-3.13,4.56,.26,6.24,0x8e9696);
    box(5.73,i*floor+4.02,-1.72,2.41,.083,.127,0xfff3cf);
  }
  for(let i=0;i<3;i++)piece(5.87,2.98+i*floor,.56,1.53,.076,.094,0xfff0cc,.631);
  box(5.75,.081,-.82,4.6,.247,11,0x7f8989);
  box(0,.077,-12.6,glassWidth,.251,25.2,0xc2bbb0);
  box(0,9.32,-24.45,glassWidth,18.65,.24,0x73828a);
  for(let j=0;j<4;j++){
    const y=landing+j*floor;
    // Left bay with ceiling lights, desks and partly lowered blinds.
    box(-7.225,y-.16,-9.46,7.54,.32,18.94,0x989c96);
    box(-7.225,y+4.1,-9.46,7.53,.42,18.92,0xd5dace);
    for(const u of [-5.3,-8.98])for(let k=0;k<5;k++)box(u,y+3.877,-2.26-3.5*k,2.11,.04,.112,0xfff6db);
    for(let k=0;k<10;k++){
      const z=-1.21-k*1.76;
      box(-9.87,y+.74,z,1.21,.096,1.6,0xdddcd1);
      box(-9.68,y+.36,z-.51,.71,.72,.51,metal);
      box(-9.76,y+1.1,z,.129,.54,.63,iron);
      if((k+3*j)%5<2)box(-10.84,y+3.23,z,.036,1.4,1.72,0xbdbdaf);
    }
    for(const x of [-9.46,-7.49,-5.56]){
      box(x,y+.87,-2,1.78,.81,.78,0xabb0ab);
      box(x,y+1.45,-2,.74,.48,.087,iron);
      if(j===0)face(x,y+1.45,-1.944,.69,.397,art.display);
    }
    // Two flights turn on half landings behind the right corner window.
    if(j<3)for(const s of [1,-1]){
      const base=y+(s===1?0:floor/2),z=s===1?3.36:1.49;
      for(let i=0;i<14;i++){
        box(5.74+s*(i-6.5)*.227,base+(i+1)*floor/28-.083,z,.23,.168,1.63,0xd4d1c5);
      }
      const u=5.74+s*1.589;
      box(u+s*.33,base+floor/2-.126,2.43,.735,.252,3.65,cream);
      for(const d of [z-.799,z+.799]){
        piece(5.74,base+1.08,d,3.95,.21,.078,0xb5ada0,s*.635);
        rod(5.74-s*1.59,base+1.04,d,u,base+3.38,d,.039,iron);
        for(let i=0;i<=4;i++)post(5.74+s*(i-2)*.781,base+.52+i*.585,d,.023,1.04,metal);
      }
    }
    for(const s of [-1,1]){
      const end=s<0?-19:0;
      box(s*3.56,y+.53,-12.33,.29,1.42,24.53,0xd7d9d3);
      box(s*3.56,y+3.85,-12.33,.29,1.36,24.53,cream);
      box(s*3.66,y+2.19,(end-24.5)/2,.113,1.98,24.5+end,0x577683);
      local(s*3.44,-12.27,-s*pi/2,()=>glass(0,y+2.2,0,24.51,1.93));
      for(let k=1;k<10;k++)box(s*3.41,y+2.21,-2.52*k,.072,1.99,.069,metal);
    }
    if(j){
      box(0,y-.18,-2.41,glassWidth,.356,1.86,cream);
      box(0,y-.106,-1.47,glassWidth,.16,.063,iron);
      glass(0,y+.558,-1.5,glassWidth,1.1);
      box(0,y+1.103,-1.5,glassWidth,.039,.07,metal);
    }
    // Steep straight timber stair visible down the axis of the atrium.
    if(j<3)for(let k=0;k<27;k++)
      box(-1.67,y+k*floor/27-.07,-6.5-j*5.74-k*.21,1.91,.152,.238,0xb88757);
  }
  // The skylight continues back between the plant decks.
  box(0,19.34,0,glassWidth,1.26,.228,0xd0d3d2);
  box(0,19.89,-21.81,glassWidth,.164,43.4,0x7597a7);
  for(let i=0;i<23;i++)box(0,19.997,-.15-i*1.96,glassWidth,.082,.061,metal);
  for(const s of [-1,1])box(s*3.48,19.33,-21.81,.127,1.32,43.51,0xc6cbcc);
  for(let k=0;k<42;k++)box(0,18.57,-.33-k*.58,glassWidth,.205,.139,0x668193);
  for(const x of [-2.33,0,2.33])box(x,18.42,-12.25,.084,.132,24.5,0xa8b5b9);
  // The 18.5 metre structural wall has fine glass fins and point fixings.
  solid(pane,0,landing+9.25,.021,glassWidth,18.5,1,0xcce1e6,clear);
  for(let k=0;k<=4;k++){
    const x=(k/4-.5)*glassWidth;
    box(x,9.46,-.105,.019,18.5,.258,0x6c9296);
    for(let i=1;i<8;i++){
      const y=landing+i*18.5/8;
      if(!k)box(0,y,.026,glassWidth,.012,.012,0x719298);
      if(k&&k<4)for(const s of [-1,1])rod(x+s*.083,y+.077,.02,x+s*.083,y+.077,.098,.035,metal);
    }
  }
}

function entrance(m,art){
  const {box,local,face,glass,post,contact,obstacle}=m;
  // Suspended copper canopy inside a deeper graphite frame.
  for(const x of [-3.05,3.02]){
    box(x,4.45,2.55,.271,.337,5.52,iron);
    for(const z of (x<0?[.42,2.74,5.14]:[5.14])){
      box(x,2.26,z,.283,4.48,.277,iron);
      obstacle(x,z,.29,.29,4.5);
    }
  }
  for(const z of [2.74,5.14])box(-.01,4.45,z,6.35,.329,.277,iron);
  box(.32,3.902,3.1,5.29,.64,6.22,0x99573c);
  box(.32,3.59,3.07,5.25,.054,6.16,0x805544);
  box(-1.94,1.859,1.8,.48,3.47,3.73,cream);obstacle(-1.94,1.84,.48,3.71,3.59);
  for(const x of [-1.37,.36,2.09])for(const d of [1,3.02,5.04])post(x,3.552,d,.105,.03,0xfff8df);
  for(const x of [-2.23,2.89]){
    post(x,3.515,6.1,.091,.163,cream);post(x,3.407,6.1,.066,.063,iron);
  }
  box(0,.14,-.5,3.46,.161,4.05,0x484544);
  for(const d of [1.52,-2.17]){
    box(0,2.619,d,3.67,.314,.173,iron);
    box(0,2.63,d+.108,.33,.071,.073,metal);
    box(0,2.674,d+.125,.119,.057,.042,shadow);
    for(const x of [-1.716,-.763,0,.763,1.716])box(x,1.346,d,.043,2.284,.078,iron);
    for(const y of [.249,2.47])box(0,y,d,3.45,.081,.1,iron);
    glass(0,1.87,d,3.43,3.34);
    for(const y of [1.047,1.71])for(let i=-15;i<=15;i++)
      box(i*.107,y,d+.042,.069,.051,.008,0xdce0db);
    if(d<0)for(const x of [-1.19,1.18]){
      face(x,1.93,d+.055,.401,.445,x<0?art.reception:art.display);
      box(x,1.377,d+.054,.385,.456,.018,0xf4f1e9);
    }
  }
  local(1.74,.76,pi/2,()=>glass(0,1.88,0,1.53,3.4));
  box(1.49,.775,1.72,.095,1.127,.125,metal);
  box(1.49,1.252,1.804,.117,.186,.069,iron);
  box(1.49,1.301,1.844,.081,.014,.01,0x6ac37c);
  box(-1.61,1.26,1.732,.135,.23,.05,0x414444);
  box(-1.61,1.308,1.765,.085,.069,.019,shadow);
  box(2.62,.453,1.59,.581,.52,.55,0x126550);
  box(2.62,.746,1.59,.643,.129,.591,0x207a60);
  obstacle(2.62,1.59,.64,.59,.81);
  contact(0,.224,1.527,3.37,.57);
  // The inner doors look through to reception and the stainless entry gates.
  box(-2.35,.68,-5,1.98,.91,1.13,0x9c6d45);
  box(-2.35,1.255,-5,2.07,.281,1.26,cream);
  face(-2.35,1.251,-4.344,1.07,.23,art.reception);
  for(let i=-1;i<3;i++)post(i*.86,.734,-4.77,.154,1.06,metal);
}
