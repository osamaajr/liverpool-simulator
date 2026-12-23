import {exterior,line} from './exterior.js';
import {axis} from './chatham-plan.js';
import {lodgeWings,passage,researchFront} from './lodge-plan.js';
import {lodgeArt} from './lodge-art.js';
import {lodgeEast} from './lodge-east.js';
import {lodgeCourt} from './lodge-court.js';
import {rng} from '../geom.js';

const pi=Math.PI,ink=0x232931,metal=0x51585a,zinc=0x9ca2a2,white=0xf4f4ef,bronze=0x967557;
const {left:L,right:R,north:N,south:S,clear,roof,door}=passage;
const width=R-L,centre=(L+R)/2;

export function oliverLodge(T,buildings,common){
  const mat=lodgeArt(T,common),m=exterior(T,buildings,mat);
  const {box,face,local,slab,finish,rod,post,glass,obstacle,overhang,label,contact}=m;
  const {brick,art}=mat,r=rng(1969);
  m.orient(axis);
  const wall=(x,y,z,w,h,d,tint=0xfff7f7)=>box(x,y,z,w,h,d,tint,brick);
  const edge=(a,b,draw)=>{
    const f=line(a,b);
    local(...a,f.angle,()=>draw(f.len));
  };
  function ribbon(left,y,w,h,n,options={}){
    const {z=.108,tint=0xffffff,panels=[],openings=[],frame=ink,lab=false}=options;
    const windows=lab?art.lab:art.office;
    box(left+w/2,y,z-.076,w+.094,h+.092,.135,0x202327);
    const pitch=w/n;
    for(let i=0;i<n;i++){
      const x=left+pitch*(i+.5);
      if(panels.includes(i)){
        for(let j=-1;j<=1;j++)box(x+pitch*j/3,y,z+.01,pitch/3-.019,h,.068,j===0?0x977651:0x866546);
      }else{
        face(x,y,z+.003,pitch-.033,h-.027,windows[Math.floor(r()*windows.length)],tint);
        if(openings.includes(i)){
          box(x,y+h*.233,z+.052,pitch,.052,.093,frame);
          box(x,y+h*.383,z+.017,pitch-.072,h*.199,.022,0x485357);
          box(x,y+h*.264,z+.077,pitch-.048,.031,.061,zinc);
        }
      }
      box(x-pitch/2,y,z+.023,.044,h+.028,.112,frame);
    }
    box(left+w,y,z+.023,.046,h+.028,.112,frame);
    for(const sign of [-1,1])box(left+w/2,y+h/2*sign,z+.038,w+.068,.056,.122,frame);
    box(left+w/2,y-h/2-.044,z+.069,w+.091,.042,.211,metal);
    overhang(left+w/2,y+h*.5,z+.082,w,Math.min(h*.16,.32));
  }

  // Close each stepped footprint right up to its roof. A horizontal
  // laboratory roof inside the perimeter sits below the main roof.
  for(const [i,{ring,h}] of lodgeWings.entries()){
    slab(ring,h-.044,h+.026,0x594342);
    slab(ring,h,.092,i===2?0xaaa695:0x585753);
    for(let j=0;j<ring.length;j++){
      const a=ring[(j+1)%ring.length],b=ring[j];
      edge(a,b,w=>{
        const shade=i===3||i===2?0x8b9397:i>4?0xbdbec5:0xfff9fc;
        wall(w/2,h/2-.06,-.054,w+.013,h+.19,.166,shade);
        box(w/2,h-.04,.021,w+.076,.113,.198,metal);
        if((i===5&&(j===0||j===2))||(i===6&&j===5)||(i===7&&j===5)){
          const n=Math.max(1,Math.floor(w/1.74));
          for(let y=h-1.74;y>1.44;y-=3.41)ribbon(.78,y,w-1.56,1.72,n,{lab:true});
        }
      });
    }
  }
  // West service additions, visible through the side lane beside 210.
  local(-15.38,161.418,pi/2,()=>{
    ribbon(-3.228,3.136,6.456,1.11,6,{lab:true});
    face(1.56,1.349,.097,2.26,2.44,art.louvres);
    box(-1.714,1.192,.039,1.16,2.35,.109,metal);
    box(-1.714,1.626,.108,.864,.964,.061,0x354550);
    box(-1.714,2.394,.188,1.296,.108,.481,ink);
    contact(0,.052,.115,7.612,.83);
  });
  for(const s of [-1,1])local(-48.33+s*2.14,170.035,s*pi/2,()=>{
    for(const y of [2.19,5.32,8.12])for(const x of [-3.33,0,3.33])
      ribbon(x-.737,y,1.47,1.673,2,{lab:true});
    rod(5.37,.11,.138,5.37,9.78,.138,.069,metal);
  });
  for(let i=0;i<5;i++){
    const u=-33.49+i*1.655;
    box(u,2.83,158.2,1.57,.098,13.859,0x797b79);
    face(u,1.397,165.32,1.579,2.48,art.louvres);
    box(u-.816,1.402,165.33,.088,2.77,.104,metal);
  }
  finish('Oliver Lodge · stepped wings and west service courts');

  // The clear opening is five window pitches wide. The bridge, higher
  // laboratories and enclosing jambs all use the same measured edges.
  wall(centre,(roof+clear)/2,(N+S)/2,width+.015,roof-clear,S-N);
  obstacle(centre,(N+S)/2,width,S-N,roof,clear);
  box(centre,roof-.033,(N+S)/2,width+.02,.091,S-N+.15,metal);
  local(0,S,0,()=>{
    wall(4.96,10.63,-.061,17.52,11.24,.21);
    wall(-5.74,2.03,.024,8.116,4.15,.124,0xb8bfc3);
    box(centre,clear+.031,.082,width,.093,.192,0x36302b);
    for(const [i,[y,h]] of [[7.53,1.94],[11.16,1.42],[14.62,1.39]].entries()){
      ribbon(L+.094,y,13.32,h,9,{panels:[6],openings:[1,4,8],tint:i?0xe4ecf1:0xd8e1df});
      ribbon(-7.72,y-.315,1.41,1.27,1,{openings:[0],tint:0x9da9ac});
      ribbon(-22.4,y,11.6,h,8,{panels:[4],openings:[2,6]});
    }
    // Thin glazed stair between the solid service core and the arch.
    box(-3.06,10.16,.093,1.126,12.045,.131,ink);
    for(let j=0;j<12;j++){
      const y=4.64+j;
      face(-3.06,y,.166,1.04,.973,j<6?art.stair:art.office[4],j<4?0x778a95:0xd7e3ed);
      box(-3.06,y+.478,.207,1.067,.046,.078,metal);
      if(j===7||j===9)box(-3.06,y+.163,.194,1.034,.054,.088,ink);
    }
    for(const x of [-3.61,-2.51])box(x,10.16,.206,.037,12.046,.089,metal);
    for(const x of [7.31,11.45]){
      for(const y of [1.57,4.09])ribbon(x-.64,y,1.26,1.42,1,{openings:[0],tint:0x859597});
      for(let j=-1;j<=1;j++)box(x+.43*j,2.84,.092,.418,1.08,.132,0x806249);
    }
    for(const y of [11.42,14.51]){
      box(25.91,y,.029,26.44,3.13,.106,0x9b7e5c);
      for(let k=0;k<43;k++)box(12.75+k*.617,y,.087,.022,3.1,.036,0x564435);
      ribbon(12.83,y,26.29,1.73,19,{z:.132,openings:[1,5,9,14],tint:0xadc8de});
    }
    rod(-9.717,4.11,.15,-9.717,16.26,.15,.035,metal);
    rod(-9.717,4.09,.15,-2.216,4.09,.15,.036,metal);
    rod(-2.216,.154,.15,-2.216,4.13,.15,.036,metal);
    // Three offset ducts return to the two-storey service wing.
    for(let k=0;k<3;k++){
      const x=12.22+.355*k,y=5.41+.45*k,z=.483+k*.11;
      rod(x,y+.29,z,x,10.87,z,.151,0xa4a8a4);
      rod(x,10.86,z,x,11.26,-.07,.151,zinc);
      rod(x,y+.32,z,x+.31,y,z,.151,0x959c9e);
      rod(x+.30,y,z,14.11,y,z,.15,0x80898e);
      for(const Y of [7.01,8.72,10.49])rod(x,Y,z,x,Y+.08,z,.166,0x4c575d);
    }
  });
  finish('Oliver Lodge · brick south elevation and copper infill');

  // The projecting return above the lawn and the recessed uppermost
  // row are visible from the running track and the sand court.
  local(0,N,pi,()=>{
    for(let j=0;j<3;j++){
      const y=7.19+j*3.48;
      ribbon(-11.82,y,13.27,j?1.55:2.01,9,{panels:[2],openings:[1,5,8]});
      ribbon(4.22,y,17.43,1.72,12,{openings:[2,6,10]});
    }
    for(const x of [2.73,22.31,-12.84]){
      wall(x,8.26,.55,1.65,16.48,1.29,0x9d8488);
      box(x,9.48,1.218,.71,13.13,.074,0x42545c);
      for(let i=0;i<10;i++)box(x,3.43+i*1.31,1.274,.73,.058,.068,metal);
      obstacle(x,.56,1.66,1.29,16.54);
    }
    for(const x of [4.53,8.61,14.39,18.38]){
      ribbon(x,2.49,3.18,2.73,3,{lab:true});
      box(x+1.6,3.96,.166,3.39,.24,.476,bronze);
    }
  });
  function outerLab(w,count,depth,levels){
    const step=w/count;
    for(let i=0;i<count;i++){
      const u=step*i;
      wall(u+.24,4.99,depth-.051,.67,10.05,.898,0x736e73);
      for(let j=0;j<3;j++){
        const y=1.92+j*3.26;
        ribbon(u+.58,y,step-.694,2.27,4,{lab:true,z:depth+.113,tint:0x9cb1b3,frame:0x263d40});
        box(u+step*.5+.23,y+.718,depth+.18,step-.61,.064,.093,ink);
        box(u+step*.5+.23,3.168+j*3.26,depth+.172,step-.422,.246,.481,0x635f58);
        box(u+step*.5+.23,3.029+j*3.26,depth+.26,step-.395,.083,.486,ink);
        box(u+step*.5+.23,y-1.506,depth+.174,step-.67,.648,.283,0x68655e);
      }
    }
    if(levels<4)return;
    box(w/2,10.34,depth+.254,w+.23,1.03,.793,0x726e65);
    for(let j=0;j<levels-3;j++){
      const y=11.93+j*2.86,z=depth+.52-j*.382;
      ribbon(.05,y,w-.09,2.19,count*4,{lab:true,z,tint:0xb8d1db});
      box(w/2,y+1.31,z-.142,w+.22,.416,.531,0x605f59);
    }
  }
  edge([39.43,N],[13.93,N],w=>outerLab(w,4,0,5));

  local(39.41,N,0,()=>{
    wall(0,5.04,0,1.025,10.18,.973,0x68656b);
    box(.078,10.372,-.071,1.204,1.035,1.212,0x716d65);
    for(const y of [11.93,14.79]){
      const z=y<13?.52:.154;
      box(z/2,y,-z/2,z+.103,2.21,z+.102,0x232c33);
      box(z/2,y+1.303,-z/2,z+.235,.438,z+.235,0x605f59);
    }
  });
  for(const [x,z,w,d,h] of [[-11.43,141.72,16.41,9.29,3.21],[10.13,141,5.41,11.02,4.37]]){
    box(x,roof+h/2,z,w,h,d,0xb3ae97);
    box(x,roof+h,z,w+.24,.149,d+.25,0x86877f);
    for(const s of [-1,1]){
      for(let j=.12;j<w;j+=.17)box(x-w/2+j,roof+h*.5,z+s*d/2,.057,h,.07,0xd3cdb8);
      box(x,roof+h*.56,z+s*(d/2+.074),w*.54,h*.514,.091,ink);
      face(x,roof+h*.56,z+s*(d/2+.125),w*.54,h*.514,art.louvres);
    }
    obstacle(x,z,w,d,roof+h,roof);
  }
  for(let i=0;i<3;i++){
    const x=7.43+i*.44;
    rod(x,roof,146.92,x,22.44,146.92,.162,0x9da39e);
    for(const y of [19,21.94])rod(x,y,146.92,x,y+.12,146.92,.186,metal);
  }
  // The louvred casings sit behind the pale screen seen from Oxford Street.
  box(-2.08,17.864,147.56,29.983,3.218,.146,0xd1cbb8);
  box(-2.08,19.465,147.564,30.06,.126,.227,0x939794);
  for(let j=0;j<158;j++)box(j*.19-16.99,17.838,147.641,.041,3.17,.042,0xaca99a);
  obstacle(-2.08,147.56,29.983,.146,19.53,roof);
  for(const u of [-.884,3.365])for(let j=0;j<4;j++){
    const z=137.089+j*2.513;
    box(u,16.945,z,2.667,1.229,2.148,0x93988e);
    box(u,17.549,z,2.749,.119,2.163,0xb3b6ad);
    for(const side of [-1,1]){
      post(u+side*.602,17.651,z,.481,.104,metal);
      post(u+side*.602,17.714,z,.379,.049,ink);
      for(let k=-2;k<=2;k++)box(u+side*.602+k*.121,17.751,z,.031,.022,.613,zinc);
    }
    obstacle(u,z,2.67,2.15,17.75,roof);
  }
  for(const x of [.838,1.168,1.5])rod(x,17.05,135.338,x,17.05,146.82,.124,zinc);
  finish('Oliver Lodge · Chatham Street elevation and plant rooms');

  // Black steel glazing with high and low opening lights, plant and ducts.
  edge([14.03,S],[14.19,176.35],w=>{
    for(let i=0;i<5;i++){
      const u=i*w/5,f=w/5;
      ribbon(u+.035,7.13,f-.064,4.18,4,{lab:true,frame:metal});
      for(const y of [6.19,8.54])box(u+f/2,y,.183,f,.071,.084,metal);
      face(u+f/2,3.05,.103,f-.075,3.09,art.louvres);
      ribbon(u+.055,4.34,f-.11,.63,4,{tint:0x89959d});
      if(i!==2)box(u+.44,4.08,.191,.101,8.18,.21,0x353938);
      box(u+f/2,10.66,.08,f-.062,1.09,.04,0x4c555a);
      glass(u+f/2,10.66,.109,f-.091,1.055,0xbcc5c2);
      for(let j=0;j<=2;j++)box(u+j*f/2,10.66,.14,.069,1.34,.061,ink);
    }
    for(const y of [4.81,9.62])box(w/2,y,.098,w,.41,.413,0x393b3d);
    for(const y of [4.55,9.32])box(w/2,y,.19,w,.074,.284,0xd3cbbe);
    for(let j=0;j<4;j++){
      const x=4.28+j*5.22;
      wall(x,1.29,.79,5.247,2.58,1.59,0xbaa087);
      box(x,2.61,.81,5.31,.179,1.76,ink);
      face(x,1.24,1.598,4.41,2.43,art.louvres);
      box(x+.56,1.49,1.644,.218,.312,.047,0xe5bf43);
      obstacle(x,.79,5.25,1.59,2.71);
    }
  });
  // Return to Oxford Street. The pair of bronze-clad shafts faces west.
  function stack(x){
    box(x,6.63,.039,1.436,11.92,.113,ink);
    for(const y of [2.68,6.67,10.68]){
      ribbon(x-.647,y,1.294,2.61,1,{z:.16,tint:0x95a9ba});
      box(x,y+.653,.22,1.288,.064,.107,ink);
      if(y<8){
        box(x,y-.735,.191,1.268,.046,.63,metal);
        box(x,y-.732,.501,1.216,.067,.052,zinc);
      }
      if(y<9)for(const s of [-1,1])box(x+s*.329,y+2.02,.094,.649,1.303,.08,0x60473a);
    }
  }
  const end=lodgeWings[4].ring;
  edge(end[0],end[5],w=>{
    for(const x of [1.29,7.21,10.12])stack(x);
    box(w-1.32,7.53,.031,2.63,10.64,.061,0x766f6b,brick);
    box(w/2,.175,.069,w,.285,.186,0x424145);
  });
  edge(end[5],end[4],w=>{
    box(1.17,7.52,.045,2.34,10.64,.067,0x797a83,brick);
    box(w/2,.175,.053,w,.303,.16,0x343635);
    stack(5.21);
    for(let i=0;i<6;i++){
      const x=18+i*1.8;
      ribbon(x,3.19,1.27,4.31,1,{openings:[0]});
      box(x+.635,2.81,.168,1.28,.074,.117,ink);
    }
    ribbon(17.82,7.175,10.83,1.91,12);
    const door=w-4.45;
    box(door,4.13,.089,1.48,8.22,.204,ink);
    box(door,1.282,.206,1.08,2.427,.064,0x838483);
    box(door-.41,1.086,.281,.05,.367,.058,white);
    ribbon(door-.55,4.268,1.105,3.04,1,{z:.246,openings:[0]});
    ribbon(door-.55,7.175,1.105,1.91,1,{z:.246});
    ribbon(17.5,11.32,16.12,2.13,12);
    for(const y of [10.19,12.51])box(25.59,y,.171,16.39,.18,.284,ink);
  });
  edge(end[4],[39.43,N],w=>lodgeEast(T,m,mat,common,w));
  // The pale service roof has four separate round vents and a
  // screened plant bank against its western edge.
  for(const [x,z] of [[21.22,163.8],[24.62,162.2],[26.23,166.12],[28.75,160.4]]){
    box(x,10.29,z,1.79,.386,1.79,0xb0aa9c);
    post(x,10.67,z,.728,.533,0x8d8880);
    post(x,10.96,z,.824,.098,metal);
    post(x,11.019,z,.661,.036,ink);
  }
  for(let i=0;i<5;i++){
    const z=165.3+i*1.954;
    box(15.86,10.74,z,2.61,1.22,1.827,0xc2c1ba);
    for(const x of [15.25,16.46])post(x,11.378,z,.512,.086,metal);
  }
  for(const x of [14.31,17.47])for(const y of [10.72,11.28])box(x,y,169.1,.06,.056,10.18,metal);
  for(const x of [14.31,17.47])for(let j=0;j<7;j++)post(x,10.72,164.03+j*1.69,.036,1.16,metal);
  finish('Oliver Lodge · east service court and Oxford Street return');

  portals(T,m,mat,edge);
  lodgeCourt(T,m,mat,edge);
  return m.root;
}

// A passer-by walking north reaches Physics on the east (right) wall.
// The glazed 210 lobby has its own door outside the western jamb.
function portals(T,m,mat,edge){
  const {art}=mat,{box,face,label,post,local,rod,contact,overhang,obstacle}=m;
  const cyan=0x76b0ce,steel=0x9a9f9d;
  box(centre,clear+.06,(S+N)/2,width,.124,S-N,0x343230);
  for(let j=0;j<55;j++)box(L+.095+j*.135,clear-.021,(S+N)/2,.052,.044,S-N-.14,0x242628);
  for(const z of [134.46,137.35,140.3,143.25,146.27]){
    box(centre,clear-.061,z,1.321,.095,.683,ink);
    for(let j=-1;j<=1;j++)box(centre,clear-.118,z+j*.165,1.1,.027,.113,0xeee9ce);
  }
  local(L,(N+S)/2,pi/2,()=>{
    box(0,2.48,-.02,S-N-.071,4.89,.128,0x9e9092,mat.brick);
    for(const x of [-6.44,-3.33,1.37,5.71]){
      box(x,2.282,.094,.372,.211,.144,ink);
      box(x,2.273,.17,.311,.161,.03,0xfff3be);
      box(x,2.46,.138,.418,.035,.227,metal);
    }
    overhang(0,4.93,.071,15.39,2.07);
    box(0,.149,.087,15.41,.183,.104,0x494246);
    contact(0,.078,0,15.43,.62);
  });
  local(R,door,-pi/2,()=>{
    for(const s of [-1,1]){
      box(s*5.21,2.51,.033,4.93,4.91,.087,0xb7b0b4,mat.brick);
      box(s*4.08,2.34,.111,.418,.225,.153,metal);
      box(s*4.08,2.332,.201,.34,.168,.026,0xffefc3);
    }
    const lit=new T.MeshBasicMaterial({map:mat.decals.map,vertexColors:true});
    m.solid(new T.PlaneGeometry(),-.145,2.47,.098,5.31,4.83,1,0xede6db,lit,art.lobby);
    box(2.167,2.49,.081,1.258,4.883,.099,0xb7b0b4,mat.brick);
    box(-1.935,2.48,.193,.63,4.92,.316,cyan);
    box(-2.63,1.19,.147,.78,2.25,.13,0x253047);
    box(-2.63,2.68,.175,.78,.619,.16,0xb7c8c8);
    // Two central automatic sliding leaves have a 1.35 metre clear opening.
    for(const s of [-1,1]){
      for(const u of [.3375,1.063]){
        const x=s*u;
        box(x,.968,.226,u*2>1?.8:.675,.122,.086,cyan);
        box(x,2.194,.223,u*2>1?.8:.675,.085,.077,cyan);
        face(x,1.235,.279,.112,.127,art.dot);
      }
      for(const u of [.675,1.49])box(s*u,1.23,.222,.085,2.24,.141,cyan);
    }
    box(0,1.186,.249,.069,2.103,.123,cyan);
    box(0,.208,.236,3.02,.08,.175,cyan);
    box(0,2.608,.235,3.288,.71,.27,0x204c99);
    label('OLIVER  LODGE  BUILDING',0,2.616,.399,3.066,.294,white,true);
    box(0,2.212,.336,.142,.067,.115,ink);
    for(const x of [-1.536,.01,1.516])box(x,3.909,.175,.055,1.911,.074,steel);
    box(0,3.94,.167,3.11,.05,.081,steel);
    box(2.095,1.755,.168,.914,1.222,.12,0x212d3c);
    face(2.095,1.755,.235,.901,1.209,art.physics);
    box(1.66,2.57,.196,.29,.228,.148,metal);
    box(1.66,2.57,.281,.242,.181,.041,0xfdf1c8);
    box(1.881,2.586,.186,.125,.138,.063,0xffca50);
    box(1.883,2.587,.229,.056,.068,.025,0xaa2f1e);
    contact(0,.166,.22,4.62,.531);
    obstacle(0,.147,3.363,.263,3.04);
    obstacle(-2.033,.171,.668,.32,4.92);
    overhang(0,clear,.314,15.42,1.42);
  });
  // The rail protects the narrow landing. Both ends remain open.
  for(const z of [136.48,137.83,139.19,140.54,141.89,143.24,144.59])rod(3.678,.056,z,3.678,1.15,z,.032,steel);
  for(const y of [.504,1.153])rod(3.678,y,136.48,3.678,y,144.59,.036,steel);
  for(const z of [136.48,144.59])rod(3.678,.104,z,3.678,1.143,z,.039,zinc);
  obstacle(3.678,140.535,.084,8.11,1.19);
  m.finish('Oliver Lodge 208 · passage and automatic doors',145);

  // Faceted glass lobby on the splayed return. Its entrance is on the
  // middle face, between two short sidelights and under a dark fascia.
  for(let i=2;i<4;i++)edge(researchFront[i],researchFront[i+1],w=>{
    face(w/2,1.659,.051,w,3.249,art.surface);
    box(w/2,3.457,.108,w+.126,.284,.337,0x29343a);
    box(w/2,3.612,.124,w+.161,.042,.36,0x999d9e);
    box(w/2,2.406,.099,w,.135,.148,steel);
    box(w/2,.946,.125,w,.178,.104,steel);
    for(const x of [0,w])box(x,1.692,.12,.114,3.267,.148,steel);
    box(w/2,.135,.12,w,.093,.151,steel);
    if(i===3){
      for(const dx of [-.739,0,.739])box(w/2+dx,1.198,.134,.089,2.283,.138,steel);
      box(w/2,2.34,.219,.252,.066,.079,ink);
      face(w/2,3.054,.207,2.063,.375,art.text('Surface Science'));
      face(w/2,2.742,.207,2.176,.366,art.text('Research Centre'));
      for(const s of [-1,1]){
        face(w/2+s*.297,1.561,.209,.142,.165,art.dot);
        face(w/2+s*1.107,1.676,.198,.591,.111,art.text('LIVERPOOL',true));
        post(w/2+s*1.118,3.187,.107,.086,.038,0xfff4da);
      }
    }
    contact(w/2,.072,.12,w,.45);
  });
  edge(researchFront[4],researchFront[5],w=>{
    box(w/2,1.59,.082,.59,.795,.133,ink);face(w/2,1.59,.158,.561,.773,art.research);
    box(.451,1.04,.18,.087,.081,.057,metal);
    rod(w-.12,.134,.123,w-.12,3.55,.123,.031,metal);
  });
  edge(researchFront[0],researchFront[1],w=>{
    box(w/2,1.173,.06,.994,2.326,.117,0x312e2b);
    box(w/2,2.43,.143,1.166,.115,.237,0xc2b6a0);
    box(w/2+.361,1.114,.173,.112,.059,.061,steel);
    box(w/2,2.88,.092,.341,.128,.086,0xf5edd8);
  });
  m.finish('Surface Science Research Centre 210 · entrance',153);
}
