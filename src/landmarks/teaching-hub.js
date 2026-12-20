import {line,exterior} from './exterior.js';
import {campusArt} from './campus-art.js';
import {hubGarden} from './hub-garden.js';
import {rng} from '../geom.js';

// The north elevation faces Crown Place. The surveyed outline follows the
// upper theatres, while the frieze and entrance are well behind this line.
const front=line([265.3,134.7],[254,133.9]);
const door=10.91, jambs=[9.21,12.61],left=1.23,right=27.46;
// The end of the old brick wing meets the north corner of the Labs.
const sw=[34.93,-31.45],join=[22.434,-31.463];
export const hubPaving=[[-3.2,13.8],[35.1,13.8],[35.1,-24.35],[42.6,-24.35],[42.6,-36.25],[22.3,-36.25],[22.3,-31.2],[29.4,-31.2],[29.4,-16.2],[27.2,-16.2],[27.2,-9],[-3.2,-9]].flatMap(p=>front.xy(...p));
const base=[[34.93,-15.89],sw,join,
  [-21.74,-32.35],[-22.26,-10.2],[left,-10.2],
  [left,-5.04],[jambs[0],-5.04],[jambs[0],-8.58],[jambs[1],-8.58],
  [jambs[1],-6.08],[right,-6.08],[right,-12.96],[29.45,-12.96],[29.45,-15.89]];
export const hubGround=base.flatMap(p=>front.xy(...p));

export default function teachingHub(T,buildings){
  const materials=campusArt(T),{art,brick}=materials;
  const model=exterior(T,buildings,materials);
  const {root,orient,box,local,face,label,glass,solid,obstacle,contact,overhang,profile,slab,rod,post,finish}=model;
  const pi=Math.PI,rand=rng(1965);
  const chalk=0xe8e5de,pale=0xd8d5cc,grey=0xb4ada2,concrete=0xc3bdb4,steel=0x797e7f,alum=0x9ba3a5,
    iron=0x3d4546,shadow=0x59544e,navy=0x1e315a;
  orient(front);
  // Slightly darkened arrises keep the flutes readable from across the lawn.
  const cast=materials.canvas(32,256),pixels=cast.createImageData(32,256),grain=rng(1966);
  for(let v=0;v<256;v++)for(let u=0;u<32;u++){
    const edge=u<2?24:u===31?13:0;
    const stain=13*Math.exp(-v/27)+8*Math.exp((v-255)/16)+Math.sin(u*2.71)*2;
    const k=255-edge-stain-grain()*13;
    pixels.data.set([k,k,k,255],(v*32+u)*4);
  }
  cast.putImageData(pixels,0,0);
  const plank=new T.MeshLambertMaterial({map:materials.texture(cast),vertexColors:true});
  plank.userData.uv=true;
  // Each grooved plank is a separate shallow projection. The bottom row
  // follows the rake of the auditorium while the panel heads stay level.
  function ribs(w,top,sill,rows){
    const n=Math.round(w/.201),pitch=w/n;
    for(let i=0;i<n;i++){
      const x=(i+.5)*pitch;
      const bottom=sill(x),col=[0xeeeae5,0xf0efe8,0xf1f0ec,0xeae8e2][i%4];
      let y=bottom;
      for(const next of [...rows,top]){
        if(next>y+.07)box(x,(y+next)/2,.022,pitch-.026,next-y-.047,.089,col,plank);
        y=next;
      }
    }
    for(const y of rows)box(w/2,y,.001,w,.025,.016,0x85847f);
    box(w/2,top+.023,.007,w+.051,.09,.214,0x908d87);
    box(w/2,top+.089,.004,w+.058,.045,.221,pale);
  }
  function rails(x0,z0,x1,z1,y){
    const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/2.18);
    for(let i=0;i<=n;i++){
      const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n;
      rod(x,y,z,x,y+.881,z,.023,steel);
    }
    for(const ht of [.435,.864])rod(x0,y+ht,z0,x1,y+ht,z1,.023,iron);
  }
  function theatre(x0,x1,z,large){
    const w=x1-x0,depth=16.5+z,top=large?11.48:11.31;
    const ledge=x=>large?4.39+1.45*Math.min(1,Math.max(0,(x-5.58)/9.51)):5.285;
    const feet=large?[0,5.58,15.09,w]:[0,w],courses=[7.743,9.628];
    local(x0,z,0,()=>{
      const section=feet.map(x=>[x,ledge(x)]);
      profile([...section,[w,top],[0,top]],-depth,depth,0x8f8b85);
      profile([...section,...feet.slice().reverse().map(x=>[x,ledge(x)+.56])],-.043,.079,chalk);
      ribs(w,top,x=>ledge(x)+.55,courses);
      // The fluted concrete turns at each corner. Recessed soffit strips
      // run all the way back to the wall behind the sculpture.
      for(const s of [-1,1]){
        const x=s<0?0:w;
        local(x,s<0?-depth:0,s*pi/2,()=>{
          box(depth/2,ledge(x)+.26,.012,depth,.55,.064,pale);
          ribs(depth,top,()=>ledge(x)+.55,courses);
        });
      }
      for(let i=0;i<Math.round(w/.163);i++){
        const x=(i+.5)*w/Math.round(w/.163),d=large?6.4:7.2;
        box(x,ledge(x)-.003,-d/2-.053,.119,.047,d,0xa8a397);
      }
      box(w/2,top-.038,-depth/2,w-.41,.135,depth-.38,0x91918c);
      rails(.41,-.618,w-.41,-.618,top);
      rails(.41,-.618,.41,-depth+.6,top);
      rails(w-.41,-.618,w-.41,-depth+.6,top);
      if(large){
        face(3.76,9.408,.091,5.236,1.37,art.brand,0x858380);
        face(3.728,9.46,.185,5.236,1.37,art.brand);
        label('CENTRAL TEACHING HUB',3.795,5.466,.181,5.798,.508,navy,false);
        for(const x of [2.04,14.19]){
          box(x,top+.312,-.453,.053,.487,.053,steel);
          box(x,top+.526,-.396,.341,.191,.176,steel);
          box(x,top+.537,-.299,.308,.144,.029,0xeae5cd);
        }
      }else{
        for(const x of [.756,3.36]){
          rod(x,top,-.45,x,top+1.45,-.45,.042,steel);
          rod(x,top+1.45,-.45,x-.43,top+1.45,-.45,.034,steel);
          box(x-.43,top+1.35,-.45,.146,.182,.294,0xd8d9d6);
          box(x-.43,top+1.32,-.29,.102,.092,.045,iron);
        }
      }
    });
  }
  theatre(0,11.327,0,false);theatre(11.976,29.45,-2.676,true);
  box(11.61,8.079,-9.55,1.23,6.918,11.46,concrete);
  for(let i=0;i<22;i++)box(11.619,4.765+i*.308,-3.816,1.073,.022,.057,0x938d85);
  // Plant screens and lift headhouse rise above the two different roof levels.
  box(15.52,12.35,-9.526,19.41,2.31,5.173,pale);
  box(15.52,13.552,-9.526,19.619,.115,5.256,steel);
  for(let i=0;i<62;i++)box(6.05+i*.31,12.45,-6.893,.17,1.959,.144,0x90979a);
  box(26.988,13.101,-8.098,3.052,3.354,3.622,0xd4d3ce);
  box(26.988,14.802,-8.098,3.14,.134,3.751,steel);
  local(25.462,-6.287,0,()=>ribs(3.055,14.73,()=>11.472,[13.18]));
  local(28.514,-6.287,pi/2,()=>ribs(3.62,14.73,()=>11.472,[13.18]));
  finish('Central Teaching Hub · projecting lecture theatres');

  // A local reconstruction of Frederick Bushe's Abstract Frieze. The
  // monolithic ends separate into smaller fragments beside the doorway.
  // Coordinates below are in units of one panel. Front faces vary in depth.
  const designs=[
    [[[0,0],[.49,.04],[.55,.61],[.72,.61],[.65,.03],[1,0],[1,1],[.09,1]]],
    [[[0,.075],[.96,.01],[1,1],[.065,1],[.05,.73],[.32,.73],[.32,.57],[.04,.57]],
     [[0,.56],[.3,.56],[.3,.715],[0,.715]]],
    [[[0,0],[1,.05],[.988,.58],[.8,.56],[.8,.286],[.46,.286],[.46,1],[.09,1],[.14,.51],[.02,.51]],
     [[.52,.61],[1,.67],[1,1],[.52,1]],[[.5,.31],[.76,.33],[.76,.55],[.5,.55]]],
    [[[.02,.12],[.92,.02],[.96,.29],[.48,.29],[.48,.465],[.73,.46],[.71,.655],[.3,.65],[.3,1],[0,1]],
     [[.316,.69],[.985,.72],[.98,1],[.32,1]],[[.79,.35],[.98,.32],[.98,.644],[.79,.637]]],
    [[[.02,.03],[.44,.03],[.44,.143],[.95,.143],[.9,.59],[.07,.59]],
     [[0,.602],[.239,.602],[.2,.998],[.01,.99]],[[.31,.73],[.8,.73],[.72,1],[.31,.97]],
     [[.32,.62],[.83,.62],[.8,.7],[.32,.7]],[[.839,.62],[1,.61],[1,1],[.84,1]]],
    [[[0,.35],[.59,.155],[.62,0],[.95,.018],[.92,.24],[.35,.42],[.35,.554],[.95,.554],[.95,.995],[.6,.995],[.6,.773],[.086,.768]],
     [[0,0],[.47,.01],[.48,.131],[.02,.273]],[[.28,.8],[.55,.815],[.53,1],[.27,1]]],
    [[[.02,.51],[.21,.51],[.21,.02],[.45,.02],[.49,.46],[.84,.59],[.85,.73],[.37,.7],[.02,.62]],
     [[.56,.046],[.963,.025],[.988,.491],[.59,.431]],[[.03,.68],[.23,.72],[.22,1],[.02,1]],
     [[.34,.78],[.68,.79],[.66,1],[.39,1]],[[.74,.785],[.934,.81],[.94,1],[.79,1]]],
    [[[.04,.03],[.23,.013],[.34,.43],[.19,.46]],[[.38,.02],[.65,.06],[.61,.3],[.75,.32],[.652,.59],[.4,.608]],
     [[.788,.14],[.95,.129],[.95,.495],[.84,.441]],[[.09,.53],[.34,.51],[.28,1],[.15,.99]],
     [[.39,.686],[.712,.65],[.707,.815],[.58,.805],[.58,.98],[.45,.99]],[[.814,.62],[.97,.69],[.92,1],[.76,.93]]]
  ];
  function frieze(x0,x1,z,small){
    const w=x1-x0,count=small?6:11,span=w/count,top=small?5.58:6.21;
    local(x0,z,0,()=>{
      box(w/2,top/2,-2.79,w,top,5.051,concrete);
      box(w/2,1.533,-.174,w,2.49,.213,0x5e564c);
      box(w/2,.235,-.092,w,.482,.697,0xc6c0b4);
      box(w/2,.49,.026,w,.093,.542,pale);
      for(let i=0;i<count;i++){
        const u=i*span,x=u+span/2,k=Math.round((small?i:count-1-i)*7/(count-1));
        box(x,1.606,-.066,span-.026,2.132,.058,0x686156);
        for(const [j,p] of designs[k].entries()){
          const depth=.141+rand()*.186;
          profile(p.map(([s,t])=>[u+.026+(small?1-s:s)*(span-.052),.611+t*2.016]),-.057,depth,
            [0xe6e0d6,0xd4cdbf,0xdad4ca,0xc8c0b3][(i+j)%4]);
          if(!j&&[1,3,4].includes(k)){
            const px=u+(small?.31:.69)*span;
            box(px,1.315,depth-.041,.237,.28,.043,0x605a54);
            box(px,1.295,depth-.018,.192,.228,.015,0x908b82);
          }
        }
        if(k===4)for(let j=0;j<3;j++)box(u+.258,1.193+j*.152,.265,.303,.027,.03,0x796e62);
      }
      for(let i=0;i<=count;i++)box(i*span,1.584,-.014,.023,2.09,.047,shadow);
      box(w/2,2.676,-.031,w,.078,.27,grey);
      box(w/2,2.725,-.049,w,.024,.28,shadow);
      const n=small?4:8;
      for(let i=0;i<n;i++){
        const x=(i+.5)*w/n;
        box(x,top/2+1.357,-.16,w/n-.024,top-2.722,.273,0xb1aca4);
        box(x,3.209,.017,.216,.139,.115,steel);
        for(const s of [-1,1]){
          box(x+s*.154,3.236,.113,.134,.129,.188,iron);
          box(x+s*.154,3.166,.167,.118,.017,.094,0xffedc6);
        }
      }
      overhang(w/2,small?5.24:4.398,.08,w,2.02);
      overhang(w/2,2.65,.287,w,.513);
      contact(w/2,.047,.076,w,2.34);
    });
  }
  frieze(left,jambs[0],-5.04,true);frieze(jambs[1],right,-6.08,false);
  // Sheltered forecourt between the separate stairs to the two auditoria.
  function entry(width,depth){
    const half=width/2;
    box(0,2.325,-.206,width,4.65,.312,0x192128);
    face(0,1.49,-.034,width,2.89,art.lobby,0xa1a5a4);
    for(const s of [-1,1]){
      box(s*(half+.16),2.317,depth/2,.321,4.634,depth,0x928c85);
      for(const m of [.35,.85]){
        const w=m<.5?half*.7:half*.3;
        box(half*m*s,1.089,.052,w-.023,.055,.026,steel);
        glass(half*m*s,1.49,.025,w-.057,2.839);
        box(half*m*s,.119,.056,w,.175,.101,iron);
        for(let j=-2;j<=2;j++)box(half*m*s+j*.085,1.437,.067,.041,.042,.015,0xe2e2da);
      }
      box(s*half*.7,1.511,.053,.054,3.07,.135,iron);
      box(s*.107,1.186,.112,.031,.643,.068,0xe2e2df);
      box(s*half*.49,2.692,.095,.961,.037,.163,grey);
      box(s*.81,4.23,1.445,.12,.029,1.11,0xffedcf);
    }
    box(-half+.284,1.818,.097,.24,.292,.043,0xdedbd3);
    box(-half+.284,1.818,.122,.203,.061,.012,navy);
    box(half-.225,1.242,.117,.137,.274,.089,iron);
    box(half-.225,1.294,.167,.103,.047,.021,0x63ca98);
    box(0,1.491,.061,.085,2.983,.144,iron);
    box(0,3.317,.035,width,.674,.166,0x242934);
    label('CENTRAL TEACHING HUB',0,3.303,.165,width-.38,.273,0xf4f2ed,false);
    box(0,4.389,depth/2,width,.313,depth+.04,0x756d65);
    box(0,.043,.627,width-.328,.017,1.218,0x5b5754);
    contact(0,.059,.026,width,depth);
  }
  local(door,-8.58,0,()=>entry(3.4,2.727));
  box(9.37,2.202,-5.573,.319,4.55,1.066,concrete);
  box(door,4.458,-6.868,3.489,.344,3.612,0x908d84);
  box(door,5.753,-6.68,3.519,2.412,2.314,grey);
  box(14.22,2.3,-13.31,26.032,4.6,6.35,grey);
  box(.616,3.07,-10.364,1.25,6.14,.386,concrete);
  // Give the ends of the frieze enough clearance for the player's shoulders.
  obstacle(5.22,-4.953,7.981,.328,2.68);
  obstacle(20.035,-5.989,14.851,.328,2.68);
  finish('Central Teaching Hub · Abstract Frieze and entrance');

  // Brown brick academic wing with a concrete frame and a glazed top floor.
  // Its western end steps out beyond the end wall of the larger theatre.
  function wing(a,b,h){
    const f=line(a,b),w=f.len,n=Math.max(1,Math.round(w/5.16)),span=w/n;
    local(...a,f.angle,()=>{
      box(w/2,h/2,-.165,w,h,.328,0x785249,brick);
      box(w/2,h-.388,0,w+.09,.796,.313,concrete);
      box(w/2,h+.046,0,w+.16,.136,.417,steel);
      box(w/2,h-4.367,0,w+.09,.457,.417,pale);
      box(w/2,.275,.022,w,.554,.252,grey);
      for(let i=0;i<=n;i++){
        box(i*span,h/2,.073,.311,h,.269,pale);
        if(i===n)break;
        const x=(i+.5)*span;
        box(x,h-2.47,.036,span-.308,3.421,.16,chalk);
        for(const s of [-1,1]){
          const xx=x+s*span*.191;
          box(xx,h-2.387,.131,span*.341,2.809,.076,iron);
          face(xx,h-2.387,.18,span*.314,2.703,art.glass);
          box(xx,h-2.226,.27,span*.338,.094,.135,alum);
          box(xx,h-3.824,.203,span*.38,.119,.322,concrete);
        }
        if(i%3===1){
          for(const y of [2.431,6.023]){
            box(x,y,.048,2.622,2.307,.14,pale);
            for(const s of [-1,1])face(x+s*.595,y,.129,1.105,2.056,art.glass);
            box(x,y+.448,.195,2.469,.063,.126,alum);
          }
        }
      }
    });
  }
  const se=[-21.74,-32.35];
  slab([[-22.26,-10.2],[0,-10.2],[0,-16.5],[29.45,-16.5],[29.45,-15.89],[34.93,-15.89],sw,join,se],12.31,.38,0x97948c);
  wing([-22.26,-10.2],[0,-10.2],12.31);
  wing(se,[-22.26,-10.2],12.31);
  wing(join,se,12.31);
  wing([29.45,-15.89],[34.93,-15.89],12.31);
  wing([34.93,-15.89],sw,12.31);

  // Planting is fixed to the south face of the existing wing. Keep the
  // full brick corner visible from Chatham Street and the roof continuous.
  const wall=line(sw,join),leaf=new T.IcosahedronGeometry(1);
  local(...sw,wall.angle,()=>{
    const w=wall.len;
    box(w/2,6.155,-.17,w,12.31,.34,0x755048,brick);
    box(w/2,12.29,0,w,.18,.42,steel);
    const length=w-1.14;
    box(length/2,5.95,.095,length,11.6,.19,0x344229);
    obstacle(length/2,.23,length,.46,11.8);
    for(const x of [.015,length-.015])box(x,5.96,.23,.125,11.88,.48,iron);
    for(const y of [.16,11.8])box(length/2,y,.23,length,.096,.46,iron);
    for(let j=0;j<24;j++){
      const x=.37+j*(length-.74)/23;
      for(let i=0;i<35;i++){
        const col=[0xd4ca77,0x9eb368,0x839359,0xc4a667,0xbfcd84][(j+Math.floor(rand()*1.3))%5];
        solid(leaf,x+rand()*.049,.41+i*.323,.18+rand()*.116,.336,.31+rand()*.145,.17,col,materials.shrub);
      }
    }
    contact(w/2,.048,0,w,1.04);
  });

  // One laboratory entrance in the first bay of the long white building.
  // This uses the Labs footprint for collision, including the threshold.
  const labs=buildings.records.find(b=>b.id==='w193369808').rings[0];
  const west=line(labs[1],labs[0]);
  local(...join,west.angle-front.angle,()=>{
    const frame=0x302e32,centre=2.64,run=18.5;
    box(4,8.85,.036,8,17.7,.071,frame);
    face(centre,1.43,.089,3.68,2.81,art.lobby);
    for(let i=0;i<4;i++){
      const x=centre+(i-1.5)*.92;
      glass(x,1.43,.13,.88,2.74,0xadc2ce);
      box(x-.46,1.42,.162,.05,2.84,.093,iron);
      box(x,.115,.18,.9,.14,.071,steel);
      for(let k=-2;k<=2;k++)box(x+k*.106,1.29,.194,.053,.043,.012,chalk);
      if(i===1||i===2){
        box(x,1.68,.19,.234,.25,.016,chalk);
        box(x,1.72,.205,.216,.078,.017,navy);
      }
    }
    for(const [x,w,bottom] of [[.38,.7,.12],[centre,3.68,3.33],[5,.98,.12],[6.93,2.13,.47]]){
      const h=17.6-bottom;
      face(x,bottom+h/2,.089,w,h,art.glass);
      glass(x,bottom+h/2,.113,w,h,0xb9c3cd);
      for(let y=bottom;y<17.6;y+=.81)box(x,y,.151,w,.052,.11,frame);
      for(const side of [-1,1])box(x+side*w/2,bottom+h/2,.16,.067,h,.139,frame);
    }
    box(5.67,8.85,.143,.36,17.7,.23,0x403837);
    box(centre,3.095,.22,3.84,.5,.206,frame);
    label('CENTRAL TEACHING HUB',centre,3.09,.345,3.38,.25,chalk,false);
    box(centre,.051,.78,3.56,.018,1.296,0x373737);
    contact(4,.065,.1,8,2.7);
    // Paved walk, gravel margin and raised timber beds beside the approach.
    box(centre,.025,run/2,3.62,.014,run,0x484947);
    for(let i=0;i<42;i++)for(let j=0;j<6;j++)
      box(centre+(j-2.5)*.6,.032,(i+.5)*run/42,.589,.022,run/42-.012,[0x656569,0x74747a,0x858587][Math.floor(rand()*3)]);
    for(const side of [-1,1])box(centre+side*1.841,.032,run/2,.093,.064,run,pale);
    box(.43,.021,6.25,.78,.033,12.5,grey);
    for(let i=0;i<4;i++){
      const z=2.18+i*2.91;
      box(9.33,.195,z,8.32,.39,2.44,0x995d40);
      box(9.33,.391,z,8.07,.022,2.22,0x574334);
      obstacle(9.33,z,8.32,2.44,.41);
      for(const side of [-1,1]){
        box(9.33,.408,z+side*1.17,8.36,.045,.112,0xb57850);
        box(9.33,.206,z+side*1.222,8.32,.012,.009,0x623d2b);
      }
      for(let j=0;j<48;j++){
        const x=5.51+rand()*7.63,h=.12+rand()*.34;
        solid(leaf,x,.398+h*.42,z+rand()*1.74-.87,.287,h,.285,
          [0xb6cc83,0xd8bd7b,0x97b497,0x9ba979][(i+j)%4],materials.shrub);
      }
    }
    local(5.32,12.66,-.91,()=>{
      box(0,1.069,0,1.05,2.138,.152,alum);
      face(0,1.103,.079,1.027,1.994,art.pylon);
      obstacle(0,0,1.05,.152,2.14);
    });
  });
  // Returns at ground level and a narrow service yard beside the ramp.
  local(left,-10.2,-pi/2,()=>{
    box(2.58,2.75,-.15,5.16,5.5,.3,concrete);
    face(2.51,1.53,.018,2.39,3.02,art.glass);
    box(2.51,1.47,.076,.061,3.01,.131,iron);
  });
  local(right,-6.08,pi/2,()=>{
    box(3.44,3,-.136,6.88,6,.279,concrete);
    box(8.77,2.869,.884,3.8,5.766,2.022,grey);
    box(5.23,1.716,.063,2.934,3.491,.202,iron);
    for(const s of [-1,1]){
      face(5.23+s*.653,1.615,.188,1.261,3.102,art.glass,0x7f8282);
      box(5.23+s*.115,1.236,.272,.041,.608,.062,pale);
    }
    face(8.32,1.88,1.913,2.048,2.56,art.glass);
    for(const y of [.413,2.901,3.71,4.61,5.36])box(3.44,y,.023,6.88,.019,.024,0x87827d);
    for(let i=1;i<=3;i++)box(i*1.081,2.874,.036,.017,5.737,.03,0x9d958c);
    box(5.21,3.515,.396,3.28,.153,.929,iron);
    box(5.21,3.422,.551,1.669,.066,.184,chalk);
    face(3.298,1.526,.077,.395,.657,art.pylon);
    overhang(5.214,3.36,.215,3.162,1.43);
    contact(5.21,.033,.082,3.17,1.384);
    box(6.21,.932,3.672,7.14,1.862,.271,pale);obstacle(6.21,3.672,7.14,.271,1.86);
    box(6.21,1.886,3.672,7.19,.106,.334,grey);
    for(let i=0;i<4;i++)box(6.21,.415+i*.434,3.812,7.13,.016,.017,0x9b958c);
  });
  // Walkable side ramp. Ramp run, landing, rails and floor share the same section.
  const ramp={x:32.412,width:1.71,foot:-9.14,head:-14.39,end:-15.89,h:.61};
  const {x,width,foot,head,end,h}=ramp,run=foot-head;
  local(x-width/2,foot,pi/2,()=>{
    profile([[0,.021],[run,.021],[run,h]],0,width,0xa6a49d);
    box(run+(head-end)/2,h/2,width/2,head-end,h,width,concrete);
    for(const z of [.064,width-.064]){
      rod(0,.919,z,run,h+.914,z,.041,steel);
      rod(run,h+.914,z,foot-end,h+.914,z,.041,steel);
      for(let i=0;i<5;i++)post(i*run/4,.469+i*h/4,z,.032,.93,steel);
      post(foot-end-.14,.46+h,z,.032,.93,steel);
      obstacle((foot-end)/2,z,foot-end,.063,1.59);
    }
  });
  box(x,h+1.343,end+.023,2.031,2.721,.243,iron);
  for(const t of [-1,1]){
    face(x+t*.469,h+1.307,end+.151,.851,2.456,art.glass);
    box(x+t*.087,h+1.123,end+.216,.043,.478,.089,pale);
  }
  box(x,h+2.747,end+.439,2.272,.171,.942,steel);
  const worldToHub=model.matrix.clone().invert(),p=new T.Vector3();
  buildings.hubFloor=(u,v)=>{
    if(u<229||u>237||v<137||v>151)return 0;
    p.set(u,0,v).applyMatrix4(worldToHub);
    if(Math.abs(p.x-x)>width/2||p.z>foot||p.z<end)return 0;
    return .021+(h-.021)*Math.min(1,(foot-p.z)/run);
  };
  finish('Central Teaching Hub · laboratory returns');
  hubGarden(T,model,materials);
  return root;
}
