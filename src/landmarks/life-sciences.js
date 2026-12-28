import {southLabs,serviceGate} from './life-south.js';
import {researchPlaza} from './research-plaza.js';
import {crownGraphics} from './crown-verges.js';
import {line,exterior} from './exterior.js';
import {lifeArt} from './life-art.js';
import {lab,lifeDoor,roof,northHall,southHall,westLink,landing,theatreBases,spine,southWing as returns,plinth} from './life-plan.js';
import {biosciences} from './biosciences.js';
import {researchCourt} from './research-court.js';
import {crownCourt} from './crown-court.js';

const pi=Math.PI,stone=0xd7d2c5,brick=0x654b48,brown=0x513d39,roofing=0x555658,
  silver=0xa8a9a7,frame=0xe4e3de,slate=0x40424a,iron=0x2c3139;

export function lifeSciences(T,buildings){
  const mat=lifeArt(T),m=exterior(T,buildings,mat),{art}=mat;
  const {root,local,solid,face,box,obstacle,finish,slab,contact}=m;
  const flat=new T.PlaneGeometry().rotateX(-pi/2);
  function walls(points,draw){
    points.forEach((p,i)=>{
      const b=points[(i+1)%points.length],f=line(b,p);
      local(...b,f.angle,()=>draw(f.len,i));
    });
  }
  // Paired service units with recessed coils, louvres and a duct run.
  function cooler(x,z,y,w=2.15,d=4.55,h=1.32){
    box(x,y+h/2,z,w,h,d,silver);
    for(const s of [-1,1]){
      local(x+s*w/2,z,s*pi/2,()=>face(0,y+h*.5,.018,d-.22,h*.72,art.grille));
      solid(flat,x,y+h+.016,z+s*d*.245,w*.88,1,Math.min(w*.88,d*.45),0xffffff,mat.decals,art.fan);
    }
  }
  function door(width,y,col,access=false){
    const w=width/2;
    box(0,y+1.22,.14,width+.18,2.44,.18,iron);
    for(const s of [-1,1]){
      face(s*w/2,y+1.21,.241,w-.051,2.29,art.light[13]);
      box(s*(w+.034),y+1.22,.257,.077,2.43,.087,col);
      box(s*.021,y+1.18,.26,.04,2.29,.07,col);
      box(s*w/2,y+.105,.28,w,.12,.07,col);
      if(access){
        box(s*.128,y+1.18,.284,.141,.128,.014,0xe6c645);
        box(s*.128,y+1.18,.295,.101,.024,.013,iron);
      }
    }
    box(0,y+2.385,.25,width+.23,.162,.159,col);
    obstacle(0,.14,width+.15,.28,2.45);
  }
  const kit={...m,mat,walls,cooler,door};
  kit.graphic=crownGraphics(T,kit);
  // The two theatres share a low connector with the main laboratories.
  // The split and the narrow western recess are visible from Crown Street.
  m.orient(lab);
  for(const [index,p] of [northHall,southHall,westLink].entries()){
    const h=index===2?9.61:roof.theatre;
    const link=index===2;
    if(link){
      slab(p,h-.1,.29,roofing);
      walls(p,(w,i)=>{
        if(i===0||i===4||i===6)return;
        box(w/2,h/2,-.127,w,h,.245,brick,mat.brick);
        for(const y of [1.47,4.69,7.79]){
          box(w/2,y,.008,w,2.87,.178,stone);
          face(w/2,y,.107,w-.28,2.45,art.light[4]);
        }
      });
      continue;
    }
    // The faceted auditorium boxes bear on narrower brick plinths. The
    // underside, projected concrete bands and roof rails turn each corner.
    const base=theatreBases[index];
    slab(base,3.21,3.47,0x392e2b);
    walls(base,(w,i)=>{
      box(w/2,1.521,-.087,w+.041,3.38,.196,0x514745,mat.brick);
      m.overhang(w/2,3.26,.057,w,1.351);
      if(i===1||index===0&&i===4){
        box(w/2,1.179,.06,2.45,2.4,.12,iron);
        for(const s of [-1,1])box(w/2+s*.59,1.171,.134,1.151,2.271,.073,slate);
      }
      if(index&&i===4){
        box(.98,1.89,.086,1.81,.688,.072,0x223961);
        kit.graphic('School of Biosciences  →',.98,1.92,.141,1.717,.246);
      }
    });
    slab(p,3.57,.391,0x6b6660);slab(p,h-.071,.288,roofing);
    walls(p,(w,i)=>{
      const n=Math.ceil(w/4.9);
      box(w/2,(h+3.31)/2,-.15,w+.11,h-3.31,.326,0x574b4a,mat.brick);
      for(const y of [3.608,h-.422])box(w/2,y,.038,w+.166,.857,.248,0xd1c6b0);
      box(w/2,h-.014,.044,w+.12,.074,.284,0xb6b2a7);
      for(let j=0;j<n;j++)box(j*w/n,(h+3.2)/2,.094,.184,h-3.24,.237,0xd9cdb6);
      for(let j=0;j<=2*n;j++)m.post(j*w/(2*n),h+.395,-.111,.026,.866,iron);
      for(const y of [h+.405,h+.813])box(w/2,y,-.11,w+.036,.043,.045,iron);
      if(index===1&&i===4){
        m.solid(new T.PlaneGeometry(),w*.5,8.37,.106,w*.756,w*.181,1,0xe7edf2,mat.campus.decals,mat.campus.art.brand);
        kit.graphic('life',w*.5,4.57,.111,w*.836,.589);
      }
      if(index===1&&i===3){
        box(w*.87,6.811,.034,1.417,5.653,.104,frame);
        for(let j=0;j<2;j++)face(w*.87,5.43+2.77*j,.116,1.263,2.682,art.light[14]);
      }
    });
  }
  // Tall laboratory spine and lower return around the open lightwell.
  const W=lab.len,H=roof.lab,J=roof.south;
  slab(spine,H-.12,.32,0x838583);
  slab(returns,J-.12,.26,roofing);
  slab(returns,4.12,.37,0x998e81);
  walls(plinth,(w,i)=>{
    if(i===0||i===4)return;
    if(i===6)return serviceGate(kit,w);
    box(w/2,1.91,-.13,w+.05,4.04,.27,0x88574c,mat.brick);
    const n=Math.ceil(w/6.52);
    for(let j=0;j<n;j++){
      const x=(j+.5)*w/n;
      face(x,2.25,.048,Math.min(3.35,w/n-.41),1.08,art.light[j%4]);
    }
    contact(w/2,.024,0,w,2.42);
  });
  function ribbons(w,start,top,count,step,style){
    const n=Math.round(w/step),pitch=(top-start)/count,bay=w/n;
    box(w/2,(top+start)/2,-.184,w+.036,top-start,.37,stone);
    for(let j=0;j<count;j++){
      const y=start+j*pitch;
      box(w/2,y+.63,.014,w,.99,.076,style?brown:0x71625b,mat.brick);
      box(w/2,y+.07,.091,w+.18,.21,.36,stone);
      box(w/2,y+1.18,.111,w+.1,.117,.32,silver);
      for(let k=0;k<n;k++){
        const x=bay*(k+.5);
        face(x,y+pitch*.505+.27,.064,bay-.11,pitch-1.89,art.light[style+(k*7+j+Math.floor(k/3))%4]);
        box(x,y+pitch-.466,.048,bay-.12,.62,.056,0x8e9c9e);
      }
    }
    for(let j=0;j<=n;j++)box(j*bay,(start+top)/2,.102,.121,top-start,.242,frame);
    box(w/2,top-.16,.021,w+.163,.4,.354,stone);
    box(w/2,top+.057,.03,w+.187,.079,.43,slate);
  }
  walls(returns,(w,i)=>{
    if(i===6||i===7)return southLabs(kit,w,J,i===6);
    if(i!==0&&i!==4)ribbons(w,3.84,J,2,4.33,0);
  });
  walls(spine,(w,i)=>{
    if(i===2){
      local(w-39.16,0,0,()=>ribbons(19.16,3.84,H,3,3.84,4));
      box(w/2,(H+J)/2,-.2,w,H-J,.34,0x999892);
      // Close the short returns beyond the two projecting wings.
      for(const [x,span] of [[0,w-55.44],[w-6.42,6.42]]){
        box(x+span/2,1.91,-.13,span,4.04,.27,brick,mat.brick);
        box(x+span/2,(J+3.9)/2,-.14,span,J-3.9,.28,brick,mat.brick);
      }
      return;
    }
    if(i===1){
      // Only the northern 4.64 m meet the Biosciences link.
      box(w-2.32,H/2,-.14,4.64,H,.28,slate);
      w-=4.64;
    }
    if(i===3){
      box(w/2,H/2,-.184,w,H,.372,0x574948,mat.brick);
      for(const y of [4.11,8.14,12.26,16.12,H-.448]){
        box(w/2,y,.039,w+.22,.843,.243,stone);
        if(y<H-2)face(w/2,y+.92,.096,w-.41,.936,art.light[5]);
      }
      for(let j=0;j<=3;j++)box(w*j/3,H/2,.113,.193,H,.244,stone);
      return;
    }
    ribbons(w,3.89,H,3,4.39,4);
    m.overhang(w/2,3.83,.27,w,1.38);
    box(w/2,1.87,-.11,w,4,.235,0x644b47,mat.brick);
    if(i===0){
      for(let i=0;i<13;i++){
        const x=w*(i+.5)/13;
        face(x,2.73,.039,w/13-.14,1.65,art.light[4+i%4]);
        face(x,1.24,.043,w/13-.16,1.27,art.grille);
        for(const dx of [-1.09,1.09])box(x+dx,2.01,.145,.076,3.8,.244,iron);
      }
      for(let i=0;i<=13;i++)box(i*w/13,1.923,.133,.178,3.846,.325,iron);
    }
    contact(w/2,.031,0,w,1.88);
  });
  // The lightwell's north ground-floor wall and upper link fascia.
  box(29.58,1.89,17.63,19.16,4.12,.26,brick,mat.brick);
  box(-3.82,6.23,.978,7.69,7.05,.18,stone);
  for(let j=0;j<3;j++)face(-6.26+j*2.52,6.21,.878,2.43,5.66,art.light[4+j]);
  // Above the flat roof, the two lift overruns are taller than the
  // intermediate plant. The lower roof has four groups of small exhausts.
  // The western plant room screens the first section of the glass spine.
  local(7.28,8.84,0,()=>{
    box(0,H+1.39,0,12.37,2.87,14.19,0x604f4b,mat.brick);
    box(0,H+2.744,0,12.57,.691,14.51,stone);
    for(const z of [-7.11,7.11])for(let j=-2;j<=2;j++)box(j*2.408,H+1.48,z,.139,2.704,.192,stone);
    for(let i=0;i<2;i++)local(0,3.17*i-1.59,0,()=>{
      for(const z of [-1.5,1.5])box(0,H+4.113,z,8.38,.072,.119,silver);
      for(let j=-4;j<=4;j++){
        for(const s of [-1,1]){
          m.rod(j,H+3.09,1.5*s,j,H+4.119,1.5*s,.043,silver);
          m.rod(j,H+4.119,1.5*s,j,H+5.03,0,.044,silver);
        }
      }
    });
  });
  for(const x of [13.8,45.52]){
    box(x,H+1.83,9.3,5.33,3.91,14.12,0xbfc0b9);
    box(x,H+3.864,9.3,5.594,.22,14.33,0xe1dfd7);
    for(const s of [-1,1])local(x,9.3+s*7.06,s>0?0:pi,()=>face(0,H+1.83,.02,4.51,2.96,art.grille));
  }
  box(29.7,H+.92,11.76,21.77,2.02,7.26,0x888e90);
  box(29.7,H+1.98,11.76,22.11,.178,7.45,silver);
  for(const x of [4.2,7.29,18.5,22.06,34.79,39.2,50.78,53.56])cooler(x,6.53,H);
  for(const x of [24.12,28.44,32.76])cooler(x,12.2,H+2.06,3.4,5.7,.82);
  for(const x of [9,16.3,43.17,51.33]){
    for(let j=0;j<5;j++){
      const z=21.7+j*2.63;
      m.post(x,J+.43,z,.25,1.17,silver);
      m.post(x,J+1.04,z,.32,.17,0x373b40);
    }
    box(x+.44,J+.13,26.94,.38,.44,12.8,0x8c8c87);
  }
  for(const [x,z,n] of [[11.92,36.28,5],[40.04,36.87,3],[47.82,34.75,4]]){
    for(let j=0;j<n;j++){
      const u=x+j*.866;
      m.rod(u,J,z,u,J+.755,z,.143,slate);
      box(u,J+.81,z,.441,.156,.439,silver);
    }
    box(x+.433*(n-1),J+.094,z+.49,n*.87,.17,.23,slate);
  }
  finish('Life Sciences · lecture theatres, research wing and lightwell');
  m.orient(lifeDoor);
  const y=landing;
  box(-.25,y+1.68,.065,7.6,3.35,.139,slate);
  for(const [x,w] of [[-3.18,1.51],[-2.15,.52],[1.55,1.39],[2.91,1.3]]){
    face(x,y+1.25,.155,w,2.48,art.light[x>0?14:15]);
    box(x,y+.81,.18,w,.058,.066,frame);
    box(x-w/2,y+1.57,.199,.057,3.14,.104,frame);
  }
  door(1.6,y,frame,true);
  local(-1.36,0,0,()=>{
    box(0,y+1.22,.14,1.089,2.44,.183,iron);
    face(0,y+1.21,.242,1,2.32,art.light[13]);
    for(const s of [-1,1])box(s*.51,y+1.21,.259,.066,2.4,.057,frame);
    for(const h of [0.07,2.35])box(0,y+h,.259,1.01,.135,.057,frame);
    box(.43,y+1.03,.313,.044,.58,.061,iron);
    m.label('Swipe Access',0,y+1.54,.27,.58,.088,frame,false);
    m.label('1730 to 0830',0,y+1.429,.27,.53,.082,frame,false);
    obstacle(0,.14,1.09,.28,2.59);
  });
  box(-1.977,y+1.12,.31,.129,.234,.09,iron);
  box(-1.977,y+1.19,.361,.071,.018,.012,0x97ca6b);
  m.overhang(-.17,y+3.05,.358,7.35,1.48);
  for(let i=0;i<6;i++){
    face(-3.31+1.255*i,y+2.767,.158,1.202,.63,art.light[8+i%4]);
    box(-3.93+1.255*i,y+2.767,.186,.052,.68,.07,frame);
  }
  box(-.15,y+2.44,.2,7.54,.07,.071,frame);
  box(-.15,y+3.133,1.61,8.41,.163,3.42,0xc8c4bb);
  for(const s of [-1,1]){
    box(-.15+s*4.152,y+3.27,1.62,.149,.549,3.54,slate);
    for(const z of [.89,2.68])m.post(s*2.41,y+3.044,z,.094,.06,0xf7edcc);
  }
  box(-.15,y+3.27,3.35,8.54,.56,.162,0x49474e);
  box(-.15,y+3.558,3.35,8.63,.052,.214,0x28272b);
  m.label('LIFE SCIENCES BUILDING',-.15,y+3.281,3.462,4.55,.369);
  box(-2.55,y+1.21,1.54,.227,2.42,3.09,0x874f45);
  box(-2.99,y+1.21,3.06,1.62,2.42,.192,0x8c534a);
  m.post(-2.52,y+2.742,2.42,.097,.69,iron);
  obstacle(-2.55,1.54,.227,3.09,2.61);obstacle(-2.99,3.06,1.62,.19,2.61);
  box(-2.125,y+.28,1.67,.53,.56,.48,0x234737);
  box(-2.125,y+.58,1.67,.57,.089,.524,0x33634b);obstacle(-2.125,1.67,.56,.51,.82);
  contact(0,y+.013,0,4.63,2.24);
  finish('Life Sciences · Crown Street entrance');
  biosciences(T,buildings,kit);
  researchCourt(T,buildings,kit);
  crownCourt(T,buildings,kit);
  researchPlaza(T,buildings,kit);
  return root;
}
