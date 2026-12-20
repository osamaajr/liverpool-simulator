// Ashton Street, from the sunken entrance of the two theatres to the
// higher Medical School lobby. Both share the same fascia and column line.
import {rng,walkableSurface} from '../geom.js';
import {bicycle} from './bicycle.js';
import {reflectPanes} from './glazing.js';
import {frontage,lower,upper,rail,foot,tread,riser,topStep,ramp,edgeLevel,kerb} from './sherrington-plan.js';

const blue=0x192b43,silver=0xbfc1bf,brick=0x965e4d,cream=0xd5d0c4,metal=0x80858a;
const pi=Math.PI,soffit=3.035,first=-15.85,last=18.85;
// The first post is inset from the end of the fascia, ahead of the
// service door. The sixth is level with the foot of the stairs.
const columns=Array.from({length:12},(_,i)=>first+1.20+i*2.94);

function paving(T,mat,blocks,tint){
  const g=mat.canvas(512,512),r=rng(311);
  g.fillStyle='#665b50';g.fillRect(0,0,512,512);
  for(let j=0;j<blocks;j++){
    const size=512/blocks;
    for(let i=-1;i<blocks;i++){
      const x=size*(i+(j%2)*.5),y=size*j,k=Math.round(r()*22)-11;
      g.fillStyle='rgb('+tint.map(t=>t+k).join(',')+')';
      g.fillRect(x+1,y+1,size-1.4,size-1.4);
      g.fillStyle='#ffffff36';g.fillRect(x+1,y+1,size-1,1.5);
    }
  }
  const pixels=g.getImageData(0,0,512,512);
  for(let i=0;i<pixels.data.length;i+=4){
    const noise=(r()-.5)*32;
    for(let j=0;j<3;j++)pixels.data[i+j]+=noise;
  }
  g.putImageData(pixels,0,0);
  const surface=new T.MeshLambertMaterial({vertexColors:true,map:mat.texture(g)});
  surface.userData.uv=true;
  return surface;
}

function approach(T,m,mat,buildings,base,grade){
  const {solid,box,rod,post,obstacle}=m;
  const path=walkableSurface(),triangles=[];
  const pavers=paving(T,mat,12,[132,126,115]),flags=paving(T,mat,4,[194,191,183]);
  const retaining=new T.BoxGeometry();
  // Build the walking surface and the visible floor from identical corners.
  // All dimensions are in metres along and out from the wall.
  function band(a,b,c,d,material,colour=0xffffff){
    const corners=[a,b,c,d];
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(corners.flat(),3));
    const scale=material===flags?2.4:1.32;
    g.setAttribute('uv',new T.Float32BufferAttribute(corners.flatMap(([x,,z])=>[x/scale,z/scale]),2));
    g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
    solid(g,0,0,0,1,1,1,colour,material);
    path.band(triangles,...corners.map(([x,y,d])=>{
      const [X,Z]=frontage.xy(x,d);return [X,base+y,Z];
    }));
  }
  const edge=x=>edgeLevel(x,grade);
  const curb=x=>grade(x,kerb(x))+.018;
  const upperLevel=x=>x<=11.8?upper:grade(x,0)+.062;
  // The lower walkway descends relative to the rising footway. Only the
  // brick coping is visible from the road. The retaining face is inside.
  const breaks=[foot,-11.3,-8.6,-5,0,topStep,topStep+2,9,11.8,13,18,24.5];
  for(let i=1;i<breaks.length;i++){
    const a=breaks[i-1],b=breaks[i],n=Math.ceil(b-a);
    for(let j=0;j<n;j++){
      const x=a+(b-a)*j/n,X=a+(b-a)*(j+1)/n;
      const surface=a>=topStep&&b<=11.8?flags:pavers;
      band([x,edge(x),rail],[x,curb(x),kerb(x)],[X,curb(X),kerb(X)],[X,edge(X),rail],surface);
      if(b<=0){
        band([x,ramp(x),-.26],[x,ramp(x),rail],[X,ramp(X),rail],[X,ramp(X),-.26],pavers,0xd2ada0);
      }else if(a>=topStep){
        band([x,upperLevel(x),-.2],[x,edge(x),rail],[X,edge(X),rail],[X,upperLevel(X),-.2],surface);
      }
      if(b<=topStep){
        const h=edge(x)+.054,H=edge(X)+.054;
        m.local((x+X)/2,rail-.035,0,()=>{
          m.matrix.elements[1]=(H-h)/(X-x);
          solid(retaining,0,(h+H)/2-.6,0,X-x,1.2,.23,brick,mat.brick,[x/4.72,0,(X-x)/4.72,.47]);
        });
        for(let k=0;k<10;k++){
          const t=(k+.5)/10;
          m.piece(x+(X-x)*t,h+(H-h)*t,rail-.035,(X-x)/10-.004,.029,.244,
            [0x945f4e,0x845544,0x925a48][k%3],Math.atan2(H-h,X-x));
        }
      }
    }
  }
  // Seven 140 mm risers, with the wall-mounted handrail on the left.
  for(let j=0;j<7;j++){
    const x=tread*j,y=lower+riser*(j+1);
    band([x,y,0],[x,y,rail],[x+tread,y,rail],[x+tread,y,0],flags,0xe5e0d9);
    box(x+.014,y-.099,1.32,.026,.198,2.64,0xb6ada4);
    if(j<6)box(x+.022,y+.002,1.34,.043,.006,2.57,0xd5cbbf);
  }
  m.local(0,.301,0,()=>{
    m.matrix.elements[1]=riser/tread;
    box(topStep/2,lower-.14,0,topStep,.72,.28,brick,mat.brick);
    box(topStep/2,lower+.232,0,topStep,.034,.303,0x955b4a);
  });
  obstacle(topStep/2,.30,topStep,.286,base+upper+.25,base+lower-.3);
  rod(.03,lower+1.015,.403,2.37,upper+.978,.403,.038,blue);
  for(const x of [.21,1.24,2.23])rod(x,lower+1+x*.40,.17,x,lower+1+x*.40,.406,.027,blue);
  // Guardrail panels end in rounded returns on each side of the columns.
  const railBreaks=[foot,...columns.filter(x=>x<topStep),topStep];
  for(let i=1;i<railBreaks.length;i++){
    const a=railBreaks[i-1]+.105,b=railBreaks[i]-.105,d=rail-.025;
    const n=Math.ceil((b-a-.54)/1.32),r=.132;
    const point=(x,h)=>[x,edge(x)+h,d];
    for(const h of [.2,.492,.786,1.08])
      rod(...point(a+r,h),...point(b-r,h),.023,blue);
    for(let j=0;j<=n;j++){
      const x=a+.272+(b-a-.544)*j/n;
      rod(...point(x,.053),...point(x,1.081),.027,blue);
    }
    for(const [x,s] of [[a,1],[b,-1]]){
      rod(...point(x,.2+r),...point(x,1.08-r),.023,blue);
      for(const h of [.492,.786])rod(...point(x,h),...point(x+s*r,h),.023,blue);
      for(const k of [-1,1]){
        const arc=t=>point(x+s*r*(1-Math.cos(t)),(k<0?.2+r:1.08-r)+k*r*Math.sin(t));
        for(let j=0;j<5;j++)rod(...arc(pi*j/10),...arc(pi*(j+1)/10),.023,blue);
      }
    }
    obstacle((a+b)/2,d,b-a+.21,.204,base+edge(b)+1.1,base-1.16);
  }
  // Pale tactile paving and a pair of slim posts at the crossing.
  for(let j=0;j<8;j++){
    const x=-13.92+j*.395,d=kerb(x)-.56;
    const height=u=>curb(u)+(edge(u)-curb(u))*.56/(kerb(u)-rail);
    m.local(x,d,0,()=>{
      m.matrix.elements[1]=(height(x+.2)-height(x-.2))/.4;
      m.matrix.elements[9]=(curb(x)-edge(x))/(kerb(x)-rail);
      box(0,height(x)+.011,0,.39,.018,1.025,0xb7a483);
      for(let k=0;k<4;k++)for(let l=0;l<9;l++)
        post((k-1.5)*.093,height(x)+.023,(l-4)*.107,.016,.007,0xd0ba92);
    });
  }
  for(const [d,col] of [[4.02,metal],[5.34,blue]]){
    const x=-14.17,y=edge(x)+(curb(x)-edge(x))*(d-rail)/(kerb(x)-rail);
    post(x,y+.464,d,.058,.94,col);post(x,y+.764,d,.061,.08,d<5?0xe1b947:0xbab8ad);
    obstacle(x,d,.12,.12,base+y+.94,base+y-.1);
  }
  buildings.theatreFloor=(x,z)=>path.heightAt(x,z,triangles)??undefined;
  return edge;
}

function lobby(T,m,mat,base,x,width,opening,level,theatre){
  const {box,face,rod,solid,obstacle,overhang}=m;
  const {art}=mat;
  const h=soffit-level,half=opening/2,side=(width-opening)/2;
  const frame=0xc5c9c9,oak=0x775a39,back=-1.88;
  // Actual recesses, with a second screen behind the transparent outer
  // doors. The illuminated back wall remains visible at shallow angles.
  box(x,level+h/2,back-.12,width,h,.16,theatre?0x443d31:0x383d39);
  box(x,level-.056,back/2,width,.11,-back,0x494338);
  box(x,level+.004,-.59,opening+.52,.012,1.04,0x35393b);
  box(x,soffit-.036,back/2,width,.07,-back,0x55554d);
  for(const s of [-1,1]){
    box(x+s*(width/2+.018),level+h/2,back/2,.094,h,-back,0x393c39);
    box(x+s*width*.25,soffit-.081,-.96,.76,.023,.27,0xffedba);
    box(x+s*width*.28,level+1.44,back+.03,width*.28,.7,.038,0x354358);
    for(let i=0;i<4;i++)box(x+s*width*.28+(i-1.5)*.32,level+1.45,back+.055,.248,.408,.017,
      [0xe8e2d7,0x748e92,0xc09974,0xe7dbbc][i]);
  }
  for(let i=-2;i<=2;i++)box(x+.74*i,level+1.17,-1.62,.075,2.34,.077,oak);
  for(const y of [.07,1.02,2.3])box(x,level+y,-1.61,3.04,.084,.083,oak);
  for(const s of [-1,1]){
    box(x+.37*s,level+.52,-1.61,.68,.88,.067,0x67635c);
    box(x+.127*s,level+1.28,-1.536,.032,.406,.034,silver);
  }
  const z=.048;
  solid(new T.PlaneGeometry(),x,level+h/2,z,width,h,1,0x192731,mat.lobbyGlass);
  for(const s of [-1,1]){
    const sideX=x+s*(half+side/2);
    const count=theatre?2:3;
    for(let j=0;j<=count;j++){
      const xx=x+s*(half+.036+j*(side-.036)/count);
      box(xx,level+h/2,z+.032,.072,h,.086,frame);
    }
    for(const y of [.07,1.015,2.165,h-.06])
      box(sideX,level+y,z+.038,side,.099,.094,frame);
    const mid=x+s*half/2;
    box(mid,level+.102,.112,half,.182,.068,frame);
    box(mid,level+1.007,.114,half,.09,.068,frame);
    box(x+s*.022,level+1.089,.107,.043,2.18,.077,frame);
    if(theatre){
      face(mid,level+1.573,.126,.143,.21,art.notice);
      // Grey safety cheeks flank both outward-opening automatic leaves.
      const u=x+s*(half+.146);
      box(u,level+.433,.619,.048,.805,.922,0x989793);
      box(u,level+.494,1.09,.046,.675,.051,metal);
      rod(u,level+.055,1.09,u,level+.798,1.09,.026,frame);
      rod(u,level+.055,.145,u,level+.055,1.09,.025,frame);
      rod(u,level+.948,.128,u,level+.948,.94,.025,frame);
      const arc=t=>[u,level+.798+.15*Math.cos(t),.94+.15*Math.sin(t)];
      for(let i=0;i<6;i++)rod(...arc(pi*i/12),...arc(pi*(i+1)/12),.025,frame);
      obstacle(u,.61,.064,1.012,base+level+.975,base+level);
    }else{
      face(mid,level+1.52,.126,.143,.105,art.pull);
      rod(x+s*.107,level+1.066,.22,x+s*.107,level+1.573,.22,.021,silver);
      for(const y of [1.066,1.573])rod(x+s*.107,level+y,.12,x+s*.107,level+y,.22,.019,silver);
    }
  }
  box(x,level+2.178,.112,opening+.14,.108,.11,frame);
  box(x,level+h-.07,.109,opening+.14,.135,.102,frame);
  if(theatre){
    box(x,level+2.291,.122,opening+.22,.166,.15,metal);
    box(x,soffit-.251,.106,width,.489,.15,0x897f73);
    m.local(x+half+.173,.678,pi/2,()=>face(0,level+.70,0,.142,.129,art.push));
  }
  box(x,level+.009,.112,opening,.018,.209,silver);
  const reader=x+(theatre?-1:1)*(width/2+.144),y=level+(theatre?1.10:1.40);
  box(reader,y,.202,.105,.151,.063,blue);
  box(reader,y+.027,.238,.058,.014,.012,0x83d7a6);
  overhang(x,soffit,.222,width,.64);
}

function canopy(T,m,mat,base,edge){
  const {solid,box,rod,post,face,local,obstacle}=m;
  const length=last-first,mid=(first+last)/2;
  const y=soffit+.234,depth=3.022;
  // Rolled leading edge, flat folded ends and fluted soffit.
  box(mid,y,depth/2-.047,length,.468,depth+.094,0xa5a9a9);
  const profile=new T.CylinderGeometry(.235,.235,length,28).rotateZ(pi/2);
  solid(profile,mid,y,depth,1,1,1,0xb2b7b7);
  for(let i=1;i<22;i++)box(mid,soffit-.009,.139*i,length,.018,.019,0x7e7d78);
  for(const x of [first,last]){
    box(x,y,1.524,.048,.477,3.051,0x939a9c);
    box(x,y,1.529,.063,.021,3.07,0x606568);
    box(x,y+.065,1.533,.056,.042,3.069,0x8c918f);
    box(x,soffit+.487,.457,.081,.13,.91,0x8f9496);
  }
  // Flashing and water staining along the exposed north return.
  local(first-.026,0,-pi/2,()=>{
    const weather=rng(1957);
    for(let i=0;i<44;i++){
      const w=.013+weather()*.05,h=.02+.145*weather()**3;
      box(.38+i*.058,y+.228-h/2,.006,w,h,.007,
        [0x7e8581,0x838984,0x797b71,0x8d9291][i%4]);
    }
  });
  // Round recessed lights between columns and dark rubber joints in the roll.
  const lamp=new T.MeshBasicMaterial({vertexColors:true});
  const lens=new T.CylinderGeometry(.132,.132,.016,16);
  const joint=new T.TorusGeometry(.235,.005,4,24).rotateY(pi/2);
  for(const x of columns){
    const y0=edge(x)-.075,d=rail+.016;
    post(x,(soffit+y0)/2,d,.068,soffit-y0,blue);
    post(x,y0+.113,d,.085,.22,blue);
    post(x,soffit-.074,d,.086,.154,blue);
    obstacle(x,d,.154,.154,base+soffit,base+y0-.1);
    post(x-.71,soffit-.034,1.625,.17,.062,0x777772);
    solid(lens,x-.71,soffit-.074,1.625,1,1,1,0xffefc3,lamp);
    solid(joint,x,soffit+.234,depth,1,1,1,0x868788);
  }
  for(const x of [columns[0]-.12,columns[9]-.105]){
    const a=edge(x);
    rod(x,a,rail-.136,x,soffit-.17,rail-.136,.044,0x868783);
    rod(x,soffit-.17,rail-.136,x,soffit-.02,rail-.4,.044,0x868783);
    for(let i=0;i<3;i++)post(x,.25+i*1.21,rail-.136,.053,.035,metal);
  }
  // Four back-to-back hanging banners. The fabric sits clear of the roof.
  for(const [i,x] of [-4.28,-1.24,1.8,4.84].entries()){
    post(x,5.928,2.813,.035,4.981,blue);
    local(x,2.813,-.53,()=>{
      const w=1.046,h=3.29;
      box(w/2,6.611,0,w,h,.018,i%2?0x992954:0x253665);
      face(w/2,6.611,.014,w,h,mat.art.flags[i%2]);
      local(w/2,-.014,pi,()=>face(0,6.611,0,w,h,mat.art.flags[i%2]));
      for(const y of [4.952,8.262])rod(0,y,0,w+.071,y,0,.022,metal);
    });
  }
}

export function sherringtonEntry(T,m,mat,buildings,base,heightAt){
  const {box,post,face,obstacle,local,matrix,profile,overhang,rod}=m;
  const {art}=mat;
  m.orient(frontage);
  const grade=(x,d)=>heightAt(...frontage.xy(x,d))-base;
  const edge=approach(T,m,mat,buildings,base,grade);
  // The stone facing stops well before the canopy. Keep the uninterrupted
  // brick pier on the right and the separate service door under the eaves.
  function wall(a,b,lo,hi,d,colour=brick,material=mat.brick){
    box((a+b)/2,(hi+lo)/2,d-.14,b-a,hi-lo,.28,colour,material);
  }
  wall(-31.5,-13.8,-1.46,8.68,.42);
  box(-22.65,8.729,.29,17.84,.157,.49,blue);
  box(-22.65,1,-.66,17.7,4.93,1.94,brick,mat.brick);
  box(-31.5,3.61,-.606,.11,10.22,2.08,brick,mat.brick);
  obstacle(-22.65,.11,17.7,.62,base+8.74,base-1.47);
  wall(-13.8,-8.615,-1.22,4.21,.25);
  wall(-1.965,.035,-1.22,4.21,.19);
  wall(-8.615,-1.965,soffit,4.21,.19);
  wall(-13.8,.035,4.19,4.35,.213,blue,mat.paint);
  // The two lobby boxes are independent of the street pavement and have
  // their own backing, returns, door stops and clear side panels.
  const shield=-21.51;
  for(let j=0;j<10;j++)for(let i=0;i<8;i++){
    const x=shield+(i-3.5)*.81;
    box(x,8.226-j*.91,.486,.804,.904,.14,
      [0xd7cfc0,0xccc5b7,0xd1cabe,0xded8ca][(i+j*j)%4]);
  }
  box(shield,8.737,.424,6.58,.152,.47,blue);
  obstacle(shield,.486,6.48,.14,base+8.7,base-.84);
  local(shield,0,0,()=>{
    profile([[-.875,6.76],[.875,6.76],[.791,5.45],[.52,4.98],[0,4.56],[-.52,4.98],[-.791,5.45]],.555,.143,0x887660);
    face(.04,5.66,.584,3.63,3.618,art.arms,0x63523f);
    face(0,5.75,.709,3.63,3.618,art.arms);
  });
  const utility=-12.71;
  box(utility,lower+1.04,.264,1.093,2.106,.066,0x352c2a);
  box(utility,lower+1.019,.291,.958,2.018,.041,0x232635);
  box(utility-.368,lower+.949,.355,.024,.216,.051,metal);
  face(utility-.18,lower+1.79,.318,.169,.255,art.staff);
  box(utility,lower+2.745,.329,.359,.163,.168,0x7e715f);
  box(utility,lower+2.742,.419,.311,.118,.022,0xffedc9);
  box(utility-1.61,lower+1.413,.435,.317,.228,.023,cream);
  box(utility-1.61,lower+1.356,.453,.302,.084,.016,0x963028);
  overhang(-11.22,soffit,.445,5.192,1.67);
  overhang(-1,soffit,.221,1.91,1.67);
  wall(0,2.94,-.69,3.15,.179,cream,mat.paint);
  wall(11.76,12.92,-.58,3.15,.179,cream,mat.paint);
  mat.lobbyGlass=reflectPanes(new T.MeshLambertMaterial({
    vertexColors:true,transparent:true,opacity:.51,depthWrite:false
  }),[],.14,1.6);
  lobby(T,m,mat,base,-5.29,6.65,1.57,lower,true);
  lobby(T,m,mat,base,7.35,8.82,1.30,upper,false);
  canopy(T,m,mat,base,edge);
  for(const [x,y,d,w,i] of [[-28.32,.24,.43,.58,0],[-16.04,edge(-16.04)+.604,rail+.026,.46,1],[12.34,upper+1.536,.192,.567,1]])
    face(x,y,d,w,w*.635,art.access[i]);
  // Litter bin beside the first landing, and pairs of guards on the
  // pavement at the exit to the cycle stands.
  box(-25.18,edge(-25.18)+.505,.842,.958,1.056,.674,blue);
  box(-25.18,edge(-25.18)+.859,1.185,.664,.164,.015,0x11191e);
  obstacle(-25.18,.842,.958,.674,base+edge(-25.18)+1.03,base-1.1);
  for(const x of [3.34,5.34,9.35,11.35]){
    const d=kerb(x)-.596;
    const y=edge(x)+(curbHeight(x)-edge(x))*(d-rail)/(kerb(x)-rail);
    post(x,y+.482,d,.078,.965,blue);
    obstacle(x,d,.158,.158,base+y+.976,base+y-.12);
  }
  function curbHeight(x){return grade(x,kerb(x))+.018}
  const cycle=bicycle(T,m);
  for(let j=0;j<9;j++){
    const x=14.03+j*1.108,y=grade(x,1.32)+.048;
    for(const d of [.468,2.066])rod(x,y-.04,d,x,y+.756,d,.037,metal);
    rod(x,y+.756,.468,x,y+.756,2.066,.037,metal);
    obstacle(x,1.268,.074,1.68,base+y+.796,base+y-.07);
    if([0,2,3,6,8].includes(j))local(x+.174,1.26,pi/2+(j%2)*pi,()=>{
      matrix.elements[13]=y;
      cycle();
      obstacle(0,0,1.69,.259,base+y+1.035,base+y-.074);
    });
  }
  m.finish('Sherrington · Ashton Street entrances',176);
}
