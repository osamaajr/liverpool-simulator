// University Place elevation. Stations increase southwards, depth is east
// into the court (negative local z). The entrance sits on the 17th mullion.
import {exterior,line} from './exterior.js';
import {mathsArt} from './maths-art.js';
import {bicycle} from './bicycle.js';
import {rng,walkableSurface} from '../geom.js';

const front=line([111.7,104.8],[107,165.8]),L=front.len,pitch=L/30,axis=17*pitch;
const left=24.9,right=38.12,soffit=4.08,low=8.87,high=20.82;
const cream=0xe7e5dc,white=0xf2f0ec,aluminium=0xc6cacf,fin=0x30303a,
  iron=0x17191e,concrete=0xb4ab9b,brick=0x875947;
const plan=list=>list.flatMap(([x,d])=>front.xy(x,-d));
export const mathsGround=[
  plan([[0,0],[0,13],[7.32,13],[7.32,35.25],[2.42,35.25],[2.42,45.48],
    [58.96,45.48],[58.96,33.7],[27,33.7],[27,11.94],[left,11.94],[left,0]]),
  plan([[right,0],[L,0],[L,11.94],[right,11.94]]),
  plan([[37.94,14.53],[48.35,14.53],[48.35,20.6],[53.7,20.6],
    [53.7,26.57],[48.35,26.57],[48.35,30.6],[37.94,30.6]])
];
export const mathsPaving=plan([[left,0],[right,0],[right,12],[axis+2.1,12],
  [axis+2.1,33.7],[axis-2.1,33.7],[axis-2.1,12],[left,12]]);

export default function maths(T,buildings){
  const mat=mathsArt(T),m=exterior(T,buildings,mat);
  const {orient,local,box,face,glass,obstacle,rod,overhang,finish,root}=m;
  orient(front);
  // Separate the wing walls from the bridge so the minimap, camera
  // and walking collisions all leave the opening clear.
  function block(a,b,d,e,top,col,material=mat.paint,bottom=0){
    box((a+b)/2,(bottom+top)/2,-(d+e)/2,b-a,top-bottom,e-d,col,material);
    obstacle((a+b)/2,-(d+e)/2,b-a,e-d,top,bottom);
  }
  block(0,left,0,11.94,soffit,0xb4a998);
  block(right,L,0,11.94,soffit,0xb4a998);
  block(0,L,0,11.94,low,0xb1aca2,mat.paint,soffit);
  block(0,7.32,11.94,13,low,cream);
  block(7.32,27,11.94,33.7,low,cream);
  block(7.32,27,33.7,35.25,high,brick,mat.brick);
  // A glazed stair hall, two flights deep, occupies the north-east corner.
  block(8,58.96,35.25,45.48,high,brick,mat.brick);
  block(2.42,8,35.25,42.05,high,brick,mat.brick);
  block(2.42,8,42.05,45.48,high,brick,mat.brick,soffit);
  obstacle(5.21,-43.765,5.58,3.43,soffit);
  block(27,58.96,33.7,35.25,high,brick,mat.brick);
  // The T-shaped wing is taller than the passage roof. Height samples
  // across the main span range from about 6.3 to 6.6 m above the lawn.
  block(37.94,48.35,14.53,30.6,6.29,0xbcb8aa);
  block(48.35,53.7,20.6,26.57,6.51,0xb4aa96);
  // Precast infill between projecting black steel fins. The transom
  // sits well below the middle of the aluminium window.
  function bays(w,n,base=4.67,storeys=1,street=false){
    const step=w/n,h=street?(high-base-.714)/storeys:storeys===1?3.49:3.26;
    box(w/2,base+storeys*h/2,.026,w,h*storeys,.07,0x6f6c66);
    for(let i=0;i<=n;i++){
      const x=i*step;
      box(x,base+h*storeys/2,.176,.233,h*storeys,.357,fin);
      if(i===n)continue;
      const u=x+step/2,b=step-.237;
      for(let j=0;j<storeys;j++){
        const sill=base+j*h+1.13,win=h-1.35,y=sill+win/2;
        const k=storeys===1?[7,6,2,6,5,4,2,3,2,3][i%10]:(i*11+j*7+Math.floor(i/4))%7;
        box(u,sill-.565,.147,b,1.13,.162,concrete);
        face(u,sill-.565,.231,b,1.13,mat.art.relief);
        box(u,y,.115,b,win+.063,.077,aluminium);
        face(u,y,.157,b-.104,win-.072,mat.art.windows[k]);
        box(u,sill+.554,.191,b,.052,.066,white);
        if(k===1||k===5||(k===6&&i%2)||(!k&&i%3===0))box(u+.07,y,.184,.036,win,.049,aluminium);
        box(u,sill,.196,b,.054,.137,cream);
        if(storeys>1)box(u,sill+win+.119,.15,b,.19,.13,j===1||j===3?iron:0x969288);
      }
    }
    const cap=base+h*storeys;
    for(const [mid,height] of [[base-.298,.596],[cap+.357,.714]]){
      if(street){
        box(w/2,mid,.156,w+.15,height,.34,fin);
        continue;
      }
      box(w/2,mid,.156,w+.25,height,.34,0xa8a59e);
      for(let i=0;i<n;i++)box((i+.5)*step,mid,.284,step-.016,height-.016,.191,white);
    }
    box(w/2,cap+.729,.213,w+.31,.058,.41,fin);
    overhang(w/2,base-.599,.091,w,.41);
  }
  function lower(w,n,clerestory=false){
    for(let i=0;i<n;i++){
      const u=(i+.5)*w/n,b=w/n;
      const bottom=clerestory?3.02:.92;
      face(u,bottom/2,.014,b-.009,bottom,mat.art.render);
      box(u,(3.93+bottom)/2,.04,b,3.93-bottom,.053,fin);
      face(u,(3.93+bottom)/2,.07,b-.16,3.81-bottom,mat.art.windows[clerestory?6:i%5]);
      box(u,bottom,.093,b,.07,.19,aluminium);
      box(u-b/2,(4+bottom)/2,.09,.085,4-bottom,.1,aluminium);
      box(u,3.62,.09,b,.055,.06,aluminium);
      if(!clerestory)box(u,1.6,.1,b,.055,.09,aluminium);
    }
  }
  function rail(w,y){
    for(const height of [.42,.87])box(w/2,y+height,-.54,w,.029,.029,fin);
    for(let i=0,n=Math.ceil(w/2.3);i<=n;i++)box(w*i/n,y+.445,-.54,.038,.89,.038,fin);
  }
  bays(L,30);lower(left,12);rail(L,low);
  box(L/2,low+.025,-5.96,L,.05,12,0x8a8882);
  for(let i=0;i<30;i++)box((i+.5)*pitch,low+.049,-5.96,.042,.035,11.84,0xaaa69f);
  for(const x of [5.1,17.2,40.68]){
    box(x,low+.142,-8.22,2.67,.186,1.33,fin);
    box(x,low+.252,-8.22,2.55,.081,1.21,0x738389);
    for(const u of [-1.27,0,1.27])box(x+u,low+.289,-8.22,.058,.063,1.24,aluminium);
  }
  local(40.79,0,0,()=>lower(L-40.79,5,true));
  local(0,-13,-Math.PI/2,()=>{bays(13,6);lower(13,6)});
  local(L,0,Math.PI/2,()=>{bays(11.94,6);lower(11.94,6,true)});
  local(L,-11.94,Math.PI,()=>{bays(L-27,17);lower(L-right,9)});
  local(27,-11.94,Math.PI/2,()=>{bays(21.76,11);lower(21.76,10)});
  local(7.32,-33.7,-Math.PI/2,()=>{bays(20.7,10);lower(20.7,9)});
  // Peach Street and the court share the same five ranks of offices.
  function offices(w,n,door){
    bays(w,n,3.8,5);rail(w,high);
    for(let j=0;j<n;j++){
      const b=w/n,x=(j+.5)*b;
      if(Math.abs(x-door)<3){
        box(x,1.67,.05,b,3.34,.12,fin);glass(x,1.66,.129,b-.06,3.19);
      }else{
        box(x,1.62,.06,b,3.23,.14,0xbcb19c);
        face(x,1.84,.14,b-.25,1.93,mat.art.windows[(j+3)%6]);
        box(x,1.13,.17,b-.2,.046,.08,aluminium);
      }
      box(j*b,1.6,.18,.22,3.22,.38,fin);
    }
  }
  local(27,-33.7,0,()=>offices(31.96,16,axis-27));
  local(7.32,-33.7,0,()=>bays(19.68,10,3.8,5));
  local(58.96,-45.48,Math.PI,()=>{
    const run=45.94;
    bays(run,23,4.58,6,true);rail(run,high);
    box(run/2,3.874,.177,run,.694,.342,0x434449);
    for(let j=0;j<23;j++){
      const w=run/23,x=(j+.5)*w;
      if(Math.abs(x-(58.96-axis))<2.91)continue;
      face(x,2.934,.082,w,1.33,mat.art.windows[(3*j+2)%8],0xc1cbce);
      box(x,2.239,.149,w,.086,.304,fin);
      box(x-w/2,2.932,.134,.068,1.416,.129,iron);
      face(x,1.582,.126,w-.014,1.292,mat.art.stone,0xdbe4de);
      box(x,.921,.116,w,.082,.244,aluminium);
      box(x,.42,.051,w,.834,.112,0x5e5752);
      if(j%2===0)box(x,.58,.117,w*.84,.56,.04,0x32373e);
      if(j%4===1){
        rod(x,3.76,.29,x,4.46,1.37,.04,iron);
        box(x,4.439,1.353,.31,.193,.271,fin);
        box(x,4.34,1.353,.276,.026,.216,0xfff3d6);
      }
    }
    stairCorner(m,mat,run);
  });
  for(const u of [2.42,58.96]){
    box(u,high,-40.3,.34,.27,10.65,fin);
    if(u===2.42)continue;
    for(const d of [36,44.7])box(u,high/2,-d,.182,high,.11,fin);
  }
  // Dark expansion joints and parapet cap on the car park gable.
  local(58.96,-33.7,Math.PI/2,()=>{
    for(const y of [4.07,7.24,10.57,13.85,17.11])
      box(5.89,y,.008,11.76,.041,.038,0x553936);
    box(5.89,high-.316,.038,11.94,.694,.178,fin);
    box(5.89,high+.09,.052,11.98,.098,.231,iron);
    for(const x of [.09,11.71])box(x,10,.065,.16,20,.157,0x706b68);
    overhang(5.89,high-.68,.05,11.81,.51);
  });
  // Glazed mechanical storey with a corrugated folded roof.
  const w=5.36;
  for(let i=0;i<5;i++){
    const x=5.1+w*i;
    box(x,high+1.13,-39.8,w,2.26,8.87,0x727779);
    for(const s of [-1,1]){
      local(x,-39.8+s*4.435,s>0?0:Math.PI,()=>{
        box(0,high+1.22,.03,w-.49,1.86,.08,0x2e363f);
        glass(0,high+1.22,.082,w-.64,1.69);
        for(const dx of [-1,0,1])box(dx*1.49,high+1.22,.091,.066,1.86,.073,cream);
        box(0,high+1.05,.094,w-.43,.072,.079,cream);
        m.profile([[-w/2,high+2],[w/2,high+2],[w/2,high+2.38],[0,high+3.01],[-w/2,high+2.38]],0,.42,aluminium);
        for(let j=-14;j<=14;j++){
          const h=.9-Math.abs(j)*.039;
          box(j*.181,high+2.02+h/2,.423,.033,h,.04,white);
        }
      });
      m.piece(x+s*w/4,high+2.69,-39.8,2.79,.14,9.93,cream,-s*.231);
    }
  }
  box(42,high+.73,-40.2,4.71,1.46,5.94,0xbfb3a2,mat.brick);
  for(const u of [6,axis+1.8,54]){
    rod(u,low,0,u,low+.35,.52,.045,fin);
    box(u,low+.36,.54,.49,.45,.22,fin);
    box(u,low+.36,.661,.32,.231,.027,0xf5eee0);
  }
  southRoofs(m);
  finish('Mathematics & Oceanography · office wings');
  gardenWing(m,mat);
  finish('Mathematical Sciences · south court',174);
  gateway(T,m,mat);
  courtyard(T,m,mat,buildings);
  finish('Mathematical Sciences · gate and courtyard');
  return root;
}

function gateway(T,m,mat){
  const {box,face,piece,local,obstacle,contact,overhang,solid,post,rod}=m;
  const {art}=mat;
  for(const x of [left-.39,14*pitch]){
    box(x,2.04,-.06,.446,soffit,.58,fin);
    obstacle(x,-.06,.446,.58,soffit);
  }
  local(left,0,Math.PI/2,()=>lowerReturn(11.94));
  local(right,-11.94,-Math.PI/2,()=>lowerReturn(11.94));
  function lowerReturn(w){
    for(let j=0;j<4;j++){
      const u=w/4*(j+.5);
      box(u,2.04,.027,w/4,soffit,.06,0x756e66);
      face(u,2.04,.061,w/4-.013,soffit,art.render,0x978e89);
      overhang(u,soffit,.065,w/4,2.65);
      if(j!==3){
        box(u,2.89,.031,2.11,1.24,.085,fin);
        face(u,2.89,.08,1.99,1.1,art.windows[0],0x899096);
      }
    }
  }
  // Deep cantilever with a weathered leading edge, recessed lamps and
  // an independently suspended direction board inside the passage.
  box((left+right)/2,soffit,-5.97,right-left,.047,11.94,0x928b81);
  box(axis,3.953,.72,5.68,.361,2.21,cream);
  box(axis,4.128,1.81,5.76,.161,.128,0x484639);
  box(axis,4.225,1.818,5.8,.048,.15,aluminium);
  box(axis,3.804,1.815,5.69,.067,.111,white);
  obstacle(axis,.72,5.68,2.21,4.19,3.77);
  for(const s of [-1,1]){
    box(axis+s*2.803,3.96,.79,.117,.42,2.19,white);
    post(axis+s*2.02,3.766,1.08,.126,.023,0x8f887a);
    post(axis+s*2.02,3.754,1.08,.088,.017,0xfff5d9);
    const x=axis+s*2.02;
    box(x,1.883,-.24,.126,3.766,.129,iron);
    box(x,.129,-.24,.414,.258,.42,fin);
    obstacle(x,-.24,.22,.25,3.77);
    rod(axis+s*1.85,3.32,-2.64,axis+s*1.85,soffit,-2.64,.028,iron);
  }
  box(axis,2.99,-2.65,4.09,.822,.137,fin);
  face(axis,2.99,-2.575,4.045,.795,art.direction,0xdad8d4);
  obstacle(axis,-2.65,4.09,.137,3.406,2.579);
  // Both leaves are open-work. Thick cut plates and much finer diagonal
  // stays span a continuous outer frame in front of the cycle store.
  function screen(a,b,depth){
    const z=-depth;
    function stroke(x,y,X,Y,t=.104,d=.092,offset=0){
      piece((x+X)/2,(y+Y)/2,z+offset,Math.hypot(X-x,Y-y)+.041,t,d,iron,Math.atan2(Y-y,X-x));
    }
    const n=Math.ceil((b-a)/2.65),w=(b-a)/n;
    for(let i=0;i<n;i++){
      const s=a+w*i;
      const join=(p,q,t,d,off)=>stroke(s+p[0]*w,p[1],s+q[0]*w,q[1],t,d,off);
      const chain=(ps,t,d,off)=>ps.slice(1).forEach((p,j)=>join(ps[j],p,t,d,off));
      const shapes=[
        [[.12,.21],[.04,.63],[.05,1.73],[.2,2.16],[.41,2.08],[.51,1.67],[.43,1.23],[.13,1.12],[.08,.73],[.24,.34],[.62,.27],[.76,.69],[.58,1.47],[.89,2.38]],
        [[.63,2.57],[.22,2.54],[.51,1.42],[.18,.27],[.78,.27],[.23,1.37],[.76,2.22],[.9,1.94],[.64,1.27],[.89,.65],[.68,.24]],
        [[.31,.09],[.1,.66],[.13,1.91],[.34,2.43],[.84,2.24],[.72,1.87],[.24,1.36],[.78,.48],[.71,.24],[.36,.96],[.54,1.71],[.43,2.54]],
        [[.26,2.53],[1,2.53],[.22,1.89],[.91,1.43],[.09,.32],[.24,1.56],[.79,.85],[.91,.23],[.47,.27],[.48,1.47]]
      ];
      chain(shapes[b-a<2?3:i%3],.19,.121,.021);
      for(const y of [.15,.32,2.53])stroke(s,y,s+w,y,.091);
      for(const x of [s,s+w])stroke(x,.039,x,2.58,.094,.15,.022);
      chain([[.02,.51],[.98,2.04],[.28,.21],[.93,.96],[.13,2.54],[.09,.34],[.87,2.51]],.031,.035,-.057);
      chain([[.04,2.11],[.96,1.49],[.07,1.31],[.92,.84]],.055,.073,-.088);
      for(const x of [.25,.77])post(s+x*w,.092,z,.042,.18,iron);
    }
    obstacle((a+b)/2,z,b-a,.211,2.58);
  }
  const north=axis-1.885,south=axis+1.885;
  screen(left,north,1.1);screen(south,right,1.1);
  local(north,-1.1,-Math.PI/2,()=>screen(-10.84,0,0));
  local(north,-11.94,Math.PI,()=>screen(0,north-27,0));
  local(south,-1.1,Math.PI/2,()=>screen(0,1.55,0));
  const cycle=bicycle(T,m);
  for(const d of [2.65,9.81]){
    for(let j=0;j<6;j++){
      const x=27.83+j*.806;
      local(x,-d,1.39,()=>cycle());
      box(x,.65,-d,.044,.06,1.01,aluminium);
      for(const s of [-1,1])box(x,.326,-d+.5*s,.044,.65,.044,aluminium);
    }
  }
  for(let j=0;j<3;j++){
    box(axis,4.026,-3.5-j*3.44,1.37,.082,.27,0x878378);
    box(axis,3.974,-3.5-j*3.44,1.22,.043,.19,0xfff5d2);
  }
  // Marble return, inscribed dedication and timber flower box.
  const pier=right+1.335;
  box(pier,2.04,.06,2.67,4.08,.16,0x88877f);
  face(pier,2.04,.146,2.67,4.08,art.stone);
  box(pier,1.88,.189,2.65,.894,.093,0x9a9079);
  face(pier,1.88,.241,2.635,.88,art.crest);
  overhang(pier,1.43,.152,2.63,.157);
  const plant=pier+.304;
  box(plant,.315,.48,1.95,.511,.61,0x503630);
  for(let i=0;i<5;i++)box(plant,.124+i*.109,.48,2,.1,.64,0xac5643,mat.timber);
  for(const x of [plant-.82,plant+.82])box(x,.048,.48,.109,.096,.5,fin);
  obstacle(plant,.48,2,.64,.69);
  contact(plant,.049,.17,2.13,1.07);
  contact(plant,.05,.72,2.04,.38);
  const leaf=new T.IcosahedronGeometry(1),rand=rng(46);
  for(let j=0;j<43;j++){
    const x=plant+(rand()-.5)*1.87,z=.46+rand()*.39-.18,y=.565+rand()*.102;
    solid(leaf,x,y,z,.107,.108,.127,j%2?0x659035:0x416935,mat.shrub);
    solid(leaf,x,y+.101,z,.045,.036,.049,j%4?white:0xe8af4e);
  }
}

function courtyard(T,m,mat,buildings){
  const {box,face,glass,local,solid,obstacle,piece,rod,overhang}=m;
  const {band,heightAt}=walkableSurface(),paving=[];
  const v=(x,d,y)=>{const [X,Z]=front.xy(x,-d);return [X,y,Z]};
  function floor(a,b,d,e,h,H=h){
    band(paving,v(a,d,h),v(b,d,h),v(b,e,H),v(a,e,H));
  }
  buildings.mathsFloor=(x,z)=>heightAt(x,z);
  // The canopy is narrower than the entrance. Cobbled margins run along
  // the two lines of posts outside the central three rows of paving flags.
  const sheet=new T.PlaneGeometry().rotateX(-Math.PI/2);
  const midGate=(left+right)/2;
  box(midGate,.012,-5,right-left,.05,14,0x917d6b);
  for(let i=-1;i<6;i++){
    const shade=[0xffffff,0xc7c4be,0xa5a29b,0x999792,0x999792,0xa5a29b,0xbbb8b1][i+1];
    solid(sheet,midGate,.041,-1-2*i,right-left,1,2,shade,mat.decals,mat.art.flags);
  }
  m.contact(midGate,.043,-2,right-left,3.25);
  local(midGate,-10,Math.PI,()=>m.contact(0,.043,0,right-left,2));
  const rise=.13/21.7;
  floor(left,right,-2,12,.041);
  floor(axis-2.1,axis+2.1,12,33.7,.041,.171);
  box(axis,3.133,-22.84,3.774,.235,22.6,0xd7d0be);
  obstacle(axis,-22.84,3.774,22.6,3.251,3.015);
  for(const s of [-1,1]){
    box(axis+1.855*s,3.2,-22.84,.118,.216,22.6,aluminium);
    box(axis+1.68*s,2.98,-22.84,.102,.168,22.6,iron);
    for(let j=0;j<6;j++){
      const d=11.75+3.58*j,x=axis+s*1.68;
      box(x,1.514,-d,.078,3.026,.078,iron);
      box(x,.187+rise*(d-12),-d,.166,.32,.166,fin);
      obstacle(x,-d,.134,.134,3.026);
    }
  }
  local(axis,-12,Math.PI/2,()=>{
    for(const s of [-1,1]){
      piece(10.85,-.004,s*1.787,21.72,.22,.625,0x988d7e,Math.atan(rise));
      for(let j=0;j<87;j++)piece(.125+j*.25,.021+j*.25*rise,s*1.787,.237,.052,.598,
        [0xac9c92,0x918b7f,0xb6ada4][j%3],Math.atan(rise));
    }
    for(let j=0;j<22;j++){
      const u=(j+.5)*21.7/22;
      for(let k=-1;k<=1;k++)piece(u,-.031+rise*u,k*.986,21.7/22-.012,.144,.974,
        [0xb7b1a8,0xc3bdb6,0xbeb7aa,0xbbb6af][(j*3+k+4)%4],Math.atan(rise));
    }
    piece(10.85,-.061,0,21.71,.177,2.97,0x767169,Math.atan(rise));
  });
  for(let i=0;i<6;i++){
    const d=13.53+i*3.58;
    box(axis,2.973,-d,.28,.088,1.18,0x847d70);
    box(axis,2.933,-d,.207,.06,1.06,0xfff3d6);
    box(axis,3.002,-d-1.78,3.48,.068,.055,0x948b81);
  }
  const rand=rng(313),bush=new T.DodecahedronGeometry(1,1);
  for(const [a,b] of [[27,axis-2.1],[axis+2.1,37.94]]){
    box((a+b)/2,.005,-22.82,b-a,.064,21.76,0x789644);
    for(let j=0;j<18;j++){
      const x=a===27?27.6:37.64;
      solid(bush,x,.368,-13.47-j*1.133,a===27?.87:.28,.385+rand()*.484,.814,
        j%2?0x587638:0x709543,mat.shrub);
    }
  }
  obstacle(27.55,-23,1.16,19.45,.9);
  local(37.94,-30.6,-Math.PI/2,()=>{
    for(let j=0;j<8;j++){
      const x=1.01+j*2;
      box(x,2.78,.05,1.65,1.36,.09,fin);
      face(x,2.78,.105,1.54,1.24,mat.art.windows[2+j%3]);
      box(x,2.08,.08,1.72,.069,.19,cream);
      box(x,.915,.163,1.98,1.83,.116,0x98694f,mat.timber);
      box(x-.951,.993,.237,.098,1.97,.115,0x765241);
    }
  });
  // Both vestibules are closed at the glass line, not the canopy edge.
  function doors(y){
    box(0,y+1.388,.24,4.45,2.819,.183,fin);
    face(0,y+1.276,.339,4.26,2.46,mat.art.vestibule);
    for(const s of [-1,1]){
      for(const x of [.596,1.675]){
        const z=x<1?.459:.398,w=x<1?1.195:.971;
        glass(x*s,y+1.139,z,w,2.226);
        for(const h of [.083,1.031,2.17])box(x*s,y+h,z+.014,w,.071,.055,aluminium);
      }
      for(const x of [1.199,2.162])box(x*s,y+1.115,.47,.082,2.23,.09,aluminium);
      face(s*.684,y+1.412,.485,.175,.239,mat.art.notice);
      box(s*2.36,y+1.416,.253,.344,2.85,.51,cream);
      for(let j=0;j<6;j++)box(s*(.117+.379*j),y+1.116,.481,.214,.031,.014,white);
    }
    box(0,y+1.12,.49,.084,2.23,.093,aluminium);
    box(0,y+2.447,.453,4.43,.495,.195,fin);
    face(0,y+2.452,.56,2.088,.384,mat.art.entrance);
    box(0,y+.022,.337,4.36,.063,.562,aluminium);
    obstacle(0,.29,5.07,.581,y+2.84);
  }
  local(axis,-33.7,0,()=>doors(.171));
  local(axis,-45.48,Math.PI,()=>{
    doors(.8);
    box(0,3.681,1.29,5.61,.319,3.21,white);
    box(0,3.83,2.906,5.66,.075,.067,fin);
    overhang(0,3.52,.581,4.65,.43);
    obstacle(0,1.29,5.61,3.21,3.85,3.52);
  });
  // Five risers to the Peach Street landing from the north, with the
  // parallel pavement ramp running down towards the south.
  const d=45.48,e=47.75,mid=(d+e)/2,a=31.9,b=37,end=49.5;
  for(let i=0;i<5;i++){
    const x=a-1.75+i*.35,h=.16*(i+1);
    box(x+.175,h/2,-mid,.35,h,e-d,0xbeb4a7);
    box(x+.019,h-.021,-mid,.048,.046,e-d,0x555356);
    floor(x,x+.35,d,e,h);
  }
  box((a+b)/2,.4,-mid,b-a,.8,e-d,0xb6ada1);
  floor(a,b,d,e,.8);
  const slope=.78/(end-b);
  m.profile([[b,0],[end,0],[end,.02],[b,.8]],-e,e-d,0xbcb2a3);
  band(paving,v(b,d,.8),v(end,d,.02),v(end,e,.02),v(b,e,.8));
  for(const z of [-e,-d-.45]){
    const spans=[[a-1.75,.16,a,.8],[b,.8,end,.02]];
    if(z===-e)spans.splice(1,0,[a,.8,b,.8]);
    for(const [x,y,X,Y] of spans){
      const n=Math.ceil((X-x)/1.38);
      for(let i=0;i<=n;i++){
        const u=x+(X-x)*i/n,h=y+(Y-y)*i/n;
        box(u,(h+.96)/2,z,.056,h+.96,.056,iron);
      }
      for(const t of [.224,.58,.96])rod(x,y+t,z,X,Y+t,z,.027,iron);
      obstacle((x+X)/2,z,X-x,.079,1.76);
    }
  }
  piece((b+end)/2,.374,-e,end-b,.162,.109,fin,-Math.atan(slope));
}

// The two stair flights meet at a half landing behind the centre transom.
function stairCorner(m,mat,run){
  const {box,face,glass,local,rod,piece,obstacle}=m;
  const a=50.96,b=56.54,mid=(a+run)/2,width=a-run,H=21.4;
  box(mid,H/2,.379,width,H,.806,0xc7c4bb);
  obstacle(mid,.39,width,.78,H);
  const masonry=(w,n)=>{
    for(let j=0;j<8;j++)for(let i=0;i<n;i++)
      face((i+.5)*w/n,(j+.5)*H/8,.009,w/n,H/8,mat.art.core);
  };
  local(run,.782,0,()=>masonry(width,3));
  local(a,.782,Math.PI/2,()=>masonry(.8,1));
  local(run,0,-Math.PI/2,()=>masonry(.79,1));
  box(mid,H,.391,width+.08,.093,.881,aluminium);
  box(mid+.43,1.703,.806,.387,.412,.043,0x34518c);
  for(let i=0;i<4;i++)box(mid+.43,1.808-.058*i,.832,.218,.016,.015,cream);
  // Glazed plant enclosure above the projecting masonry.
  box(mid,22.82,-.401,width-.22,2.93,2.13,0x3d464d);
  for(let i=0;i<4;i++){
    const u=mid+(i-1.5)*1.192;
    glass(u,23.03,.681,1.14,2.17);
    box(u-.596,23.04,.689,.072,2.42,.086,fin);
  }
  box(mid,21.64,.691,width-.13,.54,.121,concrete);
  box(mid,24.277,-.381,width+.039,.161,2.48,cream);
  // Four narrower bays with high-level vents in the lower storeys.
  const w=(b-a)/4,p=(high-4.58-.714)/6;
  box((a+b)/2,4.225,.184,b-a+.08,.727,.406,fin);
  for(let i=0;i<4;i++){
    const u=a+(i+.5)*w;
    box(u-w/2,12.34,.172,.161,15.67,.351,fin);
    for(let j=0;j<6;j++){
      const y=4.58+j*p,h=j<3?2.02:1.12;
      face(u,y+h/2,.173,w-.16,h,mat.art.relief);
      box(u,y+h+.035,.188,w-.15,.071,.106,aluminium);
      box(u,y+h+(p-h)/2,.049,w-.155,p-h,.123,iron);
      face(u,y+h+(p-h)/2,.119,w-.314,p-h-.184,mat.art.windows[(i+2*j)%7],0xb0bdc2);
    }
  }
  box(b-.041,12.33,.177,.127,15.64,.31,aluminium);
  box((a+b)/2,20.48,.169,b-a+.14,.753,.392,fin);
  box(53.75,2.028,-3.385,5.58,4.08,.089,0x535b5e);
  box(a+.042,2.04,-1.698,.101,4.08,3.396,0x8d8c84);
  box(53.75,.046,-1.679,5.58,.097,3.48,0x74716c);
  box(53.75,3.949,-1.679,5.58,.152,3.48,0x76716b);
  const left=a+.744,right=b-1.13;
  for(const s of [1,-1]){
    const z=s>0?-.857:-2.518,start=s>0?left:right,end=s>0?right:left;
    const y=s>0?.092:2.059,step=(end-start)/11;
    for(let j=0;j<11;j++){
      const x=start+step*j,h=y+(j+1)*.179;
      box(x+step/2,h-.087,z,Math.abs(step)+.012,.183,1.43,0x9c9b94);
      box(x,h-.012,z,.043,.03,1.431,0xc4c0af);
      if(j%2===0)box(x,h+.413,z+.681,.028,.91,.032,fin);
    }
    piece((start+end)/2,y+.885,z,Math.hypot(end-start,1.969),.167,1.43,0x96958e,s*Math.atan(1.969/(right-left)));
    for(const dy of [.577,1.037])rod(start,y+dy,z+.681,end,y+dy+1.969,z+.681,.026,iron);
  }
  box(b-.565,1.955,-1.69,1.13,.213,3.38,0xa19d93);
  glass(53.75,1.974,.052,5.595,3.826,0x889b9c);
  for(const u of [a,52.67,54.58,b])box(u,1.964,.073,.063,3.926,.119,iron);
  box(b-.143,1.946,.028,.318,3.907,.277,0xb4afa5);
  box(53.75,2.076,.079,5.59,.203,.105,iron);
  box(53.75,2.175,.149,.39,.196,.131,fin);
  box(53.75,2.168,.218,.285,.126,.027,0xe0e2cb);
  for(let i=0;i<4;i++){
    const x=a+.092+i*w;
    box(x,4.53,.32,.252,.146,.22,fin);
    box(x,4.47,.44,.188,.056,.033,0x989a97);
  }
  for(const h of [.114,2.076,3.832])box(53.75,h,.079,5.59,.105,.124,iron);
  local(b,0,Math.PI/2,()=>{
    box(5.11,4.241,.163,10.26,.77,.345,fin);
    box(2.406,1.93,-.43,2.273,3.86,1.036,0x9f998a);
    rod(.582,0,.176,.582,3.808,.176,.087,fin);
    for(const y of [.311,2.586,3.655])box(.582,y,.157,.196,.052,.243,aluminium);
    box(1.738,1.895,.166,1.015,3.79,.169,0x252429);
    glass(1.738,1.798,.264,.943,3.233);
    box(1.738,2.756,.289,1.006,.074,.068,aluminium);
    glass(.61,1.94,.059,1.29,3.79);
    box(1.249,1.933,.077,.082,3.91,.127,aluminium);
    box(.636,2.071,.078,1.261,.083,.125,fin);
    box(2.15,3.128,.177,.33,.166,.196,iron);
    box(2.15,3.107,.282,.28,.098,.026,0xfff5ca);
    for(const y of [7.14,9.71,12.27,14.84,17.4])box(5.11,y,.021,10.225,.05,.048,0x593d36);
    rod(3.56,.02,.109,3.56,3.88,.109,.066,fin);
  });
}

// The southern end of the University Place wing is capped in green metal.
// Split the two shallow pitches at the ridge, with a standing joint at
// every sheet. Keep the surrounding original precast fascia at the eaves.
function southRoofs({box,rod,local,piece,profile}){
  const start=L-12.04,mid=(L+start)/2;
  box(mid,low+.105,-5.97,12.12,.084,12.06,0x456862);
  local(mid,-5.97,Math.PI/2,()=>{
    for(const s of [-1,1]){
      for(let j=0;j<20;j++){
        const z=(j-9.5)*.6;
        piece(s*3,low+.53,z,6.05,.087,.606,
          [0x6aa499,0x73aa9c,0x669f93,0x76a799,0x71a297][(j*3+s+1)%5],-s*.116);
        rod(0,low+.929,z-.294,s*6,low+.233,z-.294,.022,0x416c66);
      }
      for(const z of [-5.98,5.98])
        piece(s*3,low+.477,z,6.07,.133,.086,0x45605a,-s*.116);
    }
    profile([[-6,low+.135],[6,low+.135],[0,low+.853]],-5.96,11.92,0x51877e);
    box(0,low+.91,.02,.132,.189,12.08,0x55796f);
  });
  // Waterproofing over the office slab, with flashings and the small
  // ventilator cowls visible behind the guard rails at the south end.
  box(33.49,high+.026,-39.565,50.91,.066,11.716,0x545657);
  for(let j=0;j<23;j++)box(8.29+j*2.25,high+.063,-39.57,.031,.016,11.46,0x696969);
  for(const d of [33.85,45.34])box(33.49,high+.115,-d,50.95,.198,.173,0x35383b);
  for(const [x,d] of [[35,38.1],[45,41.6],[48.8,37.7],[49.4,42],[52,39],[54.1,39],[56,40.5],[57.1,42.3]]){
    box(x,high+.201,-d,.51,.318,.54,0x43474a);
    box(x,high+.383,-d,.63,.095,.643,aluminium);
  }
  for(const y of [.42,.87])box(58.4,high+y,-39.6,.029,.029,10.71,fin);
  for(let i=0;i<=5;i++)box(58.4,high+.46,-34.22-i*2.15,.035,.85,.035,fin);
}

// Preserve the sight line between the wings. Repeat the window sections,
// dark uprights and ribbed panels of the existing north return. The garden
// faces and door details are inferred where the tree canopy hides them.
function gardenWing(m,mat){
  const {box,local,rod,face,overhang,contact,obstacle}=m;
  const pi=Math.PI;
  for(const [x,z,w,d,h] of [[43.145,-22.565,10.41,16.07,6.29],[51.025,-23.585,5.35,5.97,6.51]]){
    box(x,h+.04,z,w+.04,.079,d+.044,0x72736a);
    for(let j=0;j<Math.floor(d);j++)box(x,h+.085,z-d/2+j+.53,w,.026,.037,0x575c57);
    for(const s of [-1,1]){
      box(x,h+.122,z+s*d/2,w+.19,.24,.139,0x86857b);
      box(x,h+.246,z+s*d/2,w+.22,.063,.194,0xb5afa4);
      box(x+w*s/2,h+.116,z,.154,.24,d,0x8a887d);
      box(x+w*s/2,h+.246,z,.181,.063,d,0xb4afa5);
    }
  }
  function side(w,n,h,door=-1){
    const span=w/n;
    box(w/2,.255,.061,w,.51,.13,0x52514e);
    box(w/2,h-.304,.061,w+.149,.62,.202,0xb5b2a7);
    box(w/2,h-.629,.145,w+.21,.078,.209,fin);
    overhang(w/2,h-.674,.158,w,.538);
    contact(w/2,.043,.097,w,.52);
    for(let j=0;j<n;j++){
      const x=span*(j+.5),b=span-.134;
      box(j*span,2.87,.109,.126,5.69,.22,0x464545);
      box(x,h-1.254,.047,b,1.16,.093,fin);
      face(x,h-1.25,.106,b-.091,1.007,mat.art.windows[(j+3)%6],0x96a4aa);
      box(x,h-1.847,.152,b,.086,.231,aluminium);
      box(x,h-1.269,.13,.054,1.198,.054,aluminium);
      const cap=h-1.89;
      face(x,(cap+.51)/2,.079,b,cap-.51,mat.art.render,0xb8afa0);
      if(j!==door){
        box(x,2.91,.113,b-.058,1.55,.095,fin);
        face(x,2.91,.167,b-.152,1.416,mat.art.windows[(j*3+1)%6]);
        box(x,2.13,.179,b,.069,.231,cream);
        box(x,3.29,.178,b,.048,.049,aluminium);
        continue;
      }
      box(x,1.488,.146,b,2.976,.144,iron);
      for(const s of [-1,1]){
        const u=x+s*b*.25;
        face(u,1.47,.223,b*.5-.071,2.66,mat.art.windows[6],0x727e7f);
        for(const y of [.294,1.044,2.43])box(u,y,.238,b*.5-.04,y<.5?.27:.086,.045,fin);
        rod(x+s*.097,.93,.297,x+s*.097,1.44,.297,.019,cream);
      }
      box(x,3.016,.531,b+.414,.155,1.087,0x696c6c);
      obstacle(x,.531,b+.414,1.087,3.101,2.935);
      face(x+.563,1.61,.26,.206,.284,mat.art.notice);
      overhang(x,2.928,.27,b,.45);
    }
    box(w,2.87,.109,.126,5.69,.22,0x464545);
    box(.211,2.76,.273,.096,5.52,.084,fin);
    for(const y of [.4,2.44,4.88])box(.211,y,.249,.145,.049,.158,aluminium);
  }
  local(37.94,-14.53,0,()=>side(10.41,5,6.29));
  local(48.35,-30.6,pi,()=>side(10.41,5,6.29));
  local(48.35,-14.53,pi/2,()=>side(6.07,3,6.29));
  local(48.35,-26.57,pi/2,()=>side(4.03,2,6.29));
  local(48.35,-20.6,0,()=>side(5.35,2,6.51,0));
  local(53.7,-20.6,pi/2,()=>side(5.97,3,6.51));
  local(53.7,-26.57,pi,()=>side(5.35,2,6.51));
  local(37.94,-30.6,-pi/2,()=>{
    box(8.035,5.96,.116,16.28,.585,.226,cream);
    box(8.035,5.65,.125,16.26,.069,.235,fin);
    for(let i=0;i<8;i++){
      const x=(i+.5)*16.07/8;
      box(x,4.95,.068,1.976,1.3,.136,fin);
      face(x,4.95,.147,1.868,1.174,mat.art.windows[(i+2)%6]);
      box(x,4.23,.073,1.98,.145,.149,aluminium);
    }
  });
}
