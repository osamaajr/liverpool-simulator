import {lip,laneSurface,grade} from './chatham-grade.js';
import {chatham,mouth} from './chatham-lane-plan.js';
import {hillFurniture,hillEast as grove,layby,cage} from './hill-stop.js';
import {hillWidth,approachEnd,brickWalk} from './hill-corner.js';
import {crownTurn} from './crown-turn.js';
import {line,exterior} from './exterior.js';
import {crownArt} from './crown-art.js';
import {campusArt} from './campus-art.js';
import {surface} from '../garden.js';

const pi=Math.PI,ivory=0xebe7d8,steel=0x989ea5,iron=0x343940,yellow=0xedca58;
export const hill=line([112.9,45.7],[267.2,29.8]);
// The tree pits and crossing take over here, just beyond the café.
const junction=[168.8,40.2],peach=line(junction,[164.68,80.06]);
const crown=line([267.2,29.8],[266.1,21.1]);
export const peachPaving=[
  [116,42,175,35,163,105,158,104,159,82,131,61,114,57],
  [168,43,244,32,236,112,221,110,170,92,163,87],
  [244,33,348,28,346,116,301,121,244,110]
];
export const hillTrees=[
  [186.11,43.411,.89,true,true],[229.42,39.52,.97,true,true],
  [193.76,68.41,.835,true],[198.05,68.32,.964,true],[207.7,68.12,1.12,true],
  [264.99,65.49,.78,true,true],[264.53,75.4,.84,true,true],[263.91,86.97,.91,true,true],
  [312.02,68.57,.88,true],[319.93,85.24,.87,true],[323.58,105.99,.74,true,true],
  [258.78,111.71,.757,true,true],[270.35,114.19,.87,true,true],[284.1,113.4,.749,true,true],
  [258.56,119.32,.73,true,true],[287.77,120.09,.904,true,true],[285.07,134.94,.811,true,true],
  [297.69,137.79,.93,true,true],[342.72,129.81,.76,true,true]
];

// Share asphalt and flagstone textures with the western half of Brownlow.
// Stations on each leg are metres along its centreline.
export function brownlowEast(T,buildings,{road,orient,slab,line:mark,box,add}){
  let frame;
  const set=f=>{frame=f;orient(...f.xy(0,0),f.angle)};
  function tar(f,points,h){
    const s=new T.Shape(points.map(p=>{
      const [x,z]=f.xy(...p);return new T.Vector2(x,-z);
    }));
    const g=new T.ShapeGeometry(s).rotateX(-pi/2).translate(0,h,0);
    const {position:p,uv}=g.attributes;
    for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)*.22,-p.getZ(i)*.22);
    if(f===chatham){
      // Match the flat tarmac right up to the first downhill triangle.
      const vertex=i=>[p.getX(i),h,p.getZ(i)];
      const idx=g.index.array;
      for(let i=0;i<idx.length;i+=3)
        buildings.walks.triangle(vertex(idx[i]),vertex(idx[i+1]),vertex(idx[i+2]),false,'asphalt');
    }
    road.push(g);
  }
  function stroke(x,z,u,v,tint=yellow,w=.093,h=.05){
    const d=Math.hypot(u-x,v-z);
    if(d<.012)return;
    add(new T.PlaneGeometry(d,w).rotateX(-pi/2),tint,(x+u)/2,h,(z+v)/2,Math.atan2(z-v,u-x));
  }
  // Cool grey flags continue around the two dropped returns.
  const crownFlags=x=>x>229.1&&x<255.3?0xbcbfc3:0xeee6d9;
  function kerb(a,b,z,paint=true,cage=null){
    const x=(a+b)/2,w=b-a;
    const side=Math.sign(z);
    // Crown Street already has its own graded flagstone strips.
    if(frame===grove&&side<0){
      // Grey flags give way to block paving around the shelter.
      const options={width:hillWidth,rise:.12,road:.037,base:.044,taper:0};
      buildings.walks.run(frame.xy,a,36.81,-4.089,-1,{...options,startTaper:1.45,tint:0xd7d7d3});
      buildings.walks.run(frame.xy,36.81,b,-4.089,-1,{...options,surface:brickWalk(T).map,tint:0xfff6ea});
    }else if(frame===crown)box(x,.052,z,w,.069,.191,0xb7b6b3);
    // The south side of the Grove approach is swept with the lay-by.
    else if(frame!==grove)buildings.walks.run(frame.xy,a,b,z-side*.091,side,
      {road:.036,width:frame===hill?2.69:2.12,tint:frame===hill&&side>0?crownFlags:0xeee6d9});
    for(let u=a+5.9;u<b-1;u+=25.2){
      const v=z-.327*Math.sign(z);
      mark(u,v,.437,.348,0x23252c);
      for(let j=-3;j<=3;j++)mark(u+j*.056,v,.024,.301,steel,.054);
    }
    if(paint)for(const [lo,hi] of cage?[[a,cage[0]],[cage[1],b]]:[[a,b]])
      for(const d of [.255,.462])mark((lo+hi)/2,z-side*d,hi-lo,.081,yellow);
  }
  function lattice(x,z,w,d){
    for(const s of [-1,1]){
      mark(x,z+s*d/2,w+.115,.12,yellow);
      mark(x+s*w/2,z,.12,d,yellow);
      for(let k=-Math.floor((w+d)/4.68);k<=(w+d)/4.68;k++){
        const v=k*2.34,l=Math.max(-w/2,v-d/2),r=Math.min(w/2,v+d/2);
        stroke(x+l,z+s*(l-v),x+r,z+s*(r-v),yellow,.108);
      }
    }
  }
  // A shallow parallel parking bay outside the arcade. Keep the yellow
  // lines on the through road either side of the white dashed bay edge.
  set(hill);
  // The normal flagstone backing must stop before the sunken car park.
  slab(60.46,2.6,121.08,20.44,.018);
  slab(132,-.26,22,14.72,.018);
  slab((143+hill.len+.08)/2,2.6,hill.len-143+.08,20.44,.018);
  tar(hill,[[-.11,-4.148],[hill.len+.32,-4.148],[hill.len+.32,4.148],[47.86,4.148],
    [45.62,6.285],[7.03,6.285],[4.73,4.148],[-.11,4.148]],.036);
  kerb(0,148.264,-4.18);kerb(0,4.73,4.18);kerb(7.03,45.62,6.31,false);
  for(const [a,b] of [[4.73,7.03],[47.86,45.62]]){
    const angle=Math.atan2(-2.13,b-a);
    box((a+b)/2,.052,5.242,Math.hypot(a-b,2.13)+.089,.069,.19,0xb7b6b3,angle);
    stroke(b,4.013,b,6.117,ivory,.094);
  }
  for(let i=7.37;i<45.5;i+=1.024)mark(i,4.016,.585,.087,ivory);
  for(let i=13.46;i<45.58;i+=6.43)for(const z of [4.254,5.928])mark(i,z,.093,.472,ivory);
  kerb(47.86,49.68,4.18);kerb(61.46,126.96,4.18,true,[91.28,116.11]);
 kerb(138.44,hill.len,4.18);
  for(let x=3;x<hill.len-3;x+=6){
    if((x>49&&x<62)||(x>127&&x<140))continue;
    mark(x,0,2,.108);
  }
  lattice(56.03,1.96,10.11,3.769);
  for(let x=50.29;x<62;x+=1.239)mark(x,4.161,.637,.115,ivory);
  // Bus cage and the second box at Crown Street.
  for(let x=91.591;x<116.111;x+=1.32)mark(x,1.463,.729,.094,yellow);
  for(const x of [91.28,116.11])for(const z of [1.84,3.496])mark(x,z,.101,.792,yellow);
  mark(103.695,3.861,24.831,.153,yellow);
  // The yellow box spans the entire turn, but just the eastbound lane.
  lattice(hill.len-1.42,-2.02,20.12,3.76);
  set(grove);
  // End the flags short of the adjoining carriageways at both ends.
  slab(40.64,5.55,81.38,28.8,.0185);slab(41.54,0,83.76,8.285,.0367,true);
  // Recess the westbound loading bay in front of the Crown Place
  // louvres. The short angled ends return to the double yellow lines.
  tar(grove,[[33.22,4.04],[36.37,6.18],[56.25,6.18],[59.52,4.04]],.0386);
  // Join both ends on the same mitres as the lay-by. This keeps the
  // flagstones continuous on the two short angled returns.
  buildings.walks.add([[0,4.089],...layby,[73.81,4.089]].map(q=>grove.xy(...q)),1,
    {road:.0386,rise:.116,width:2.66,tint:0xd3d1cd});
  kerb(0,33.22,4.18);kerb(59.52,73.81,4.18);
  for(let x=33.47;x<59.39;x+=1.14)mark(x,3.982,.633,.091,ivory);
  for(const x of [36.42,56.2])mark(x,5.064,.105,1.89,ivory);
  for(const [x,z,w,d] of [[37.82,5.19,2.31,1.243],[45.7,5.21,2.614,.756],[54.81,4.745,1.169,.667]])
    mark(x,z,w,d,0x585858,.042);
  kerb(6.54,approachEnd,-4.18,true,cage);
  for(let x=cage[0]+.42;x<cage[1]-.25;x+=1.32)mark(x,-1.463,.729,.094,yellow);
  for(const x of cage)for(const z of [-1.84,-3.496])mark(x,z,.101,.792,yellow);
  mark((cage[0]+cage[1])/2,-3.861,cage[1]-cage[0],.153,yellow);
  for(let x=3;x<68;x+=6)mark(x,0,2,.108);

  // Project the two kerb ends onto the side street. A quadratic curve
  // through their tangent intersection keeps the paint parallel to the
  // kerb, including at Peach Street where the junction is oblique.
  function sideStreet(f,width,joins,y,pave=true){
    set(f);
    const len=f===chatham?mouth.end:f.len,[X,Z]=f.xy(0,0),c=Math.cos(f.angle),s=Math.sin(f.angle);
    if(pave&&f!==chatham)slab((len+7)/2,0,len-4,12.38,.021);
    const points=[];
    for(const [index,[main,station]] of joins.entries()){
      const sign=index?1:-1,edge=f===chatham?(index?mouth.west:mouth.east):sign*width;
      const [x,z]=main.xy(station,pave?4.18:-4.18);
      const a=(x-X)*c-(z-Z)*s,b=(z-Z)*c+(x-X)*s;
      const mid=a+(edge-b)/Math.tan(f.angle-main.angle);
      const end=Math.min(mid+3.412,(f===chatham?lip:len)-.185);
      const path=[];
      for(let i=0;i<=12;i++){
        const t=i/12,v=1-t,u=v*v*a+2*t*v*mid+t*t*end,w=edge+v*v*(b-edge);
        const du=v*(mid-a)+t*(end-mid),dw=v*(edge-b),d=Math.hypot(du,dw);
        path.push([u,w,sign*dw/d,-sign*du/d]);
      }
      const outline=path.map(([u,w])=>[u,w]);
      outline.push([f===chatham?lip:len,edge]);
      points.push(...(index?outline.reverse():outline));
      for(let i=1;i<path.length;i++){
        const [u,v,n,m]=path[i-1],[U,V,N,M]=path[i];
        box((u+U)/2,.052,(v+V)/2,Math.hypot(U-u,V-v)+.034,.069,.19,0xb7b6b3,Math.atan2(v-V,U-u));
        for(const d of [.255,.462])stroke(u+n*d,v+m*d,U+N*d,V+M*d,yellow,.081);
      }
      if(f===chatham){
        // Paint and dropped stones follow the grade into the entrance.
        for(const d of [.255,.462]){
          const v=edge-sign*d;
          mark((end+lip)/2,v,lip-end,.081,yellow);
          const g=new T.PlaneGeometry(len-lip,.081).rotateX(-pi/2);
          const p=g.attributes.position;
          for(let i=0;i<p.count;i++)p.setY(i,p.getX(i)>0?grade(len,v)-grade(lip,v):0);
          add(g,yellow,(lip+len)/2,.051,v);
        }
        box((end+len)/2,.024,edge,len-end,.058,.185,0xb7b6b3);
      }else kerb(end,len,edge);
    }
    points.push([3.64,0]);
    tar(f,points,y);
    // The private entrance has no give-way dashes. Double yellows stop
    // at the returns and continuous asphalt reaches the drop-off setts.
    if(f===chatham){road.push(laneSurface(T,buildings.walks,'asphalt'));return}
    for(const x of [5.33,5.747])for(let z=.33;z<width;z+=.82)mark(x,z,.154,.483,ivory);
  }
  sideStreet(peach,2.54,[[hill,61.46],[hill,49.68]],.0377);
  sideStreet(chatham,(mouth.west-mouth.east)/2,[[hill,138.44],[hill,126.96]],.0381);
  sideStreet(crown,4.118,[[hill,148.264],[grove,6.54]],.0384,false);
  return streetDetails(T,buildings);
}

function streetDetails(T,buildings){
  const mats=crownArt(T),{art}=mats,m=exterior(T,buildings,mats);
  const {root,orient,box,post,solid,finish,local,face,rod,glass,obstacle,contact,sit}=m;
  const tile=surface(false,'granite'),grass=surface(true),campus=campusArt(T),{shrub}=campus;
  for(const mat of [tile,grass]){mat.vertexColors=true;mat.userData.uv=true}
  const world=line([0,0],[1,0]);
  const flat=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-pi/2);
  const sheet=new T.PlaneGeometry();
  function lamp(x,z,side=1,h=8.14){
    local(x,z,side>0?0:pi,()=>{
      solid(new T.CylinderGeometry(.051,.102,h,9),0,h/2,0,1,1,1,iron);
      post(0,.58,0,.129,1.157,0x292d34);
      for(const y of [.18,1.13,h-.27])post(0,y,0,y>3?.07:.135,.053,steel);
      rod(0,h-.58,0,0,h-.057,-.71,.026,iron);
      box(0,h-.068,-.427,.099,.092,1.046,iron);
      box(0,h-.03,-1.116,.364,.136,.828,iron);
      box(0,h-.11,-1.146,.298,.055,.678,0xfff3cc);
      obstacle(0,0,.222,.222,h);
    });
  }
  function bollard(x,z){
    post(x,.525,z,.089,1.042,iron);
    for(const y of [.855,1.04])post(x,y,z,.094,.066,ivory);
    obstacle(x,z,.18,.18,1.08);
  }
  function bin(x,z){
    post(x,.553,z,.333,1.098,iron);
    post(x,1.11,z,.351,.103,0x25262a);
    for(const y of [.23,.749,1.038])post(x,y,z,.338,.025,y<1?0xb59955:steel);
    box(x,.886,z,.365,.182,.646,0x14171c);
    obstacle(x,z,.647,.647,1.167);
  }
  orient(hill);
  for(const x of [17.12,47.91,83.15,118.81,147.63])lamp(x,x<46?6.898:4.862);
  for(const x of [48.66,76.97,112.39,141.572])lamp(x,-4.811,-1);
  bin(49.33,5.111);bin(108.9,4.866);
  // The flat street lettering and the bowed roof share the stop's centreline.
  local(102.61,2.727,0,()=>{
    solid(sheet,0,.054,0,6.69,1.362,1,yellow,mats.decals,art.stop,flat);
  });
  function shelter(x,z,angle,flag){
    local(x,z,angle,()=>{
      const ribs=[-2.66,-1.33,0,1.33,2.66];
      for(const x of ribs){
        post(x,1.232,.611,.054,2.428,steel);post(x,.178,.611,.09,.337,iron);
        rod(x,1.965,.611,x,2.389,-.607,.027,steel);
        box(x,2.351,0,.081,.076,1.717,steel);
      }
      for(let j=0;j<10;j++){
        const a=-.892+j*.1784,b=a+.1784,h=2.587-.279*a*a,k=2.587-.279*b*b;
        const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-pi/2+Math.atan2(k-h,b-a));
        solid(sheet,0,(h+k)/2,(a+b)/2,5.458,Math.hypot(b-a,k-h),1,0x95b3bd,mats.panes,m.full,q);
        for(const x of ribs)rod(x,h,a,x,k,b,.027,steel);
      }
      for(const s of [-1,1]){
        box(0,2.378,s*.883,5.529,.095,.083,steel);
        box(0,2.311,s*.887,5.542,.041,.09,yellow);
        local(2.644*s,0,s*pi/2,()=>{
          glass(0,1.216,0,1.217,2.16);
          for(const y of [.138,.758,.845,2.286])box(0,y,0,1.23,.054,.063,y<.4||y>1?steel:yellow);
          post(s*.611,1.213,0,.053,2.415,steel);
          obstacle(0,0,1.32,.115,2.36);
        });
      }
      glass(0,1.249,.608,5.296,2.191);
      obstacle(0,.608,5.423,.106,2.39);
      for(const y of [.166,.83,.93,2.21])box(0,y,.615,5.32,.039,.061,y<.4||y>1?steel:yellow);
      for(const x of [-1.982,1.982]){
        box(x,1.179,.605,1.221,1.951,.112,iron);
        for(const a of [0,pi])local(x,.605,a,()=>{
          box(0,1.195,.062,1.115,1.794,.04,ivory);
          flag(1.565,.093,.97,.387);
          for(let j=0;j<12;j++)box(0,1.283-.067*j,.095,.835,.021,.009,j%3?steel:iron);
        });
      }
      for(const x of [-.92,.92])box(x,.283,.251,.094,.563,.42,steel);
      for(let j=0;j<4;j++)box(0,.507,.053+j*.115,2.389,.069,.099,yellow);
      obstacle(0,.228,2.395,.487,.544);sit(0,.545,.226,2.363,0);
      local(2.384,0,pi/2,()=>{
        post(0,2.695,0,.057,.68,steel);
        box(0,3.003,0,1.538,.384,.107,iron);
        for(const a of [0,pi])local(0,0,a,()=>flag(3.003,.059,1.489,.344));
      });
      contact(0,.048,-.415,5.456,1.535);
    });
  }
  shelter(105.23,5.698,0,(y,z,w,h)=>face(0,y,z,w,h,art.bus));
  orient(peach);
  for(const station of [9.7,12.9,16.1,25.74,29.21,39.08])bollard(station,-3.035);
  for(const station of [9.82,13.5,39.39])bollard(station,3.077);
  lamp(22.76,3.212,1,6.321);bin(35.541,-3.246);
  orient(grove);
  for(const station of [16.7,63.74])lamp(station,4.963);
  // The Crown Street stop on the north side faces back towards the city.
  lamp(12.26,-4.881,-1);lamp(55.38,-5.74,-1);
  hillFurniture(T,m,mats);
  crownTurn(T,m,mats);
  finish('Peach Street · lamps, bollards and Brownlow Hill bus shelters',221);

  orient(world);
  function patch(r,mat,h,color){
    const shape=new T.Shape(r.map(([x,z])=>new T.Vector2(x,-z)));
    solid(new T.ShapeGeometry(shape).rotateX(-pi/2),0,h,0,1,1,1,color,mat);
  }
  // Extend into the covered aisle, stopping short of the lowered pub court.
  patch([[115.18,47.826],[163.74,43.02],[164.41,60.71],[131.6,61.01],[130.83,54.33],[115.77,55.4]],tile,.0231,0xf1edec);
  // Cut back the two paving sheets either side of the retaining walls.
  const at=chatham.xy;
  patch([[168,43],[244,32],at(8.5,4.35),at(72,4.35),[236,112],[221,110],[170,92],[163,87]],tile,.0236,0xdfe1e5);
  patch([[244,33],[348,28],[346,116],[301,121],[244,110],at(72,-7.7),at(8.5,-7.7)],tile,.0236,0xdfe1e5);
  function lawn(r){
    patch(r,grass,.046,0xe7f0d5);
    r.forEach((a,i)=>{
      const f=line(a,r[(i+1)%r.length]);
      local(...a,f.angle,()=>box(f.len/2,.061,0,f.len+.039,.088,.141,0xb8b7b2));
    });
  }
  function hedge(a,b,h=.827){
    const f=line(a,b);
    local(...a,f.angle,()=>{
      box(f.len/2,.123,0,f.len,.168,.922,0x64564c);
      for(let j=0;j<f.len;j+=.62){
        const H=h+.04*Math.sin(j*8);
        box(j+.31,H/2+.138,0,.681,H,.787+.061*Math.sin(j*4),j%2>.96?0x88a05a:0x789153,shrub);
      }
      obstacle(f.len/2,0,f.len,.855,h+.1);
      contact(f.len/2,.06,.327,f.len,.489);
    });
  }
  // IT Services has a small triangular mowing strip. The paving carries
  // on behind the directory and around the fenced planting strip.
  patch([[238.2,7.64],[245.21,5.54],[248.7,6.19],[252.97,7.68],[259.93,19.63],
    [261.94,24.86],[240.58,27.12],[239.31,20.56]],tile,.025,0xd1cbc1);
  lawn([[240.44,8.23],[247.98,7.11],[250.36,10.75],[254.24,17.92],[240.98,19.19]]);
  // The pedestrian route opposite Crown Street runs between two
  // irregular foundation beds. Follow the returns into the recess.
  lawn([[290.35,56.36],[291.61,54.78],[292.78,44.52],[290.97,42.77],[287.15,40.03],
    [251.51,41.49],[250.8,42.92],[255.03,42.88],[255.26,42.24],[286.33,44.69],[286.27,45.74],[288.95,45.98]]);
  lawn([[321.44,39.92],[305.71,41.66],[302.24,41.13],[301.64,43.88],
    [313.52,44.4],[313.61,42.64],[322.69,40.34]]);
  hedge([252.73,41.92],[255.25,41.93],.76);
  hedge([255.3,41.93],[272.82,42.99]);hedge([276.363,43.21],[286.38,43.97]);
  hedge([287.14,40.85],[291.86,44.73],.695);
  hedge([291.86,44.73],[291.29,53.94],.695);
  hedge([302.58,41.58],[302.33,43.23],.715);
  hedge([305.31,43.36],[313.11,43.78]);hedge([313.94,42.04],[322.58,39.82],.646);
  lawn([[254.3,37.18],[264.817,36.06],[264.738,39.52],[255.37,39.92]]);
  lawn([[269.59,36.04],[286.88,35.34],[287.01,39.02],[269.72,39.38]]);
  // Paved unloading route against the kerb. The narrow planted bed
  // belongs against the grille, behind the pedestrian route.
  patch([[299.1,34.65],[325.41,33.19],[341.86,32.83],[343.93,37.85],
    [323.5,38.75],[300.56,39.36]],tile,.026,0xd8d6d2);
  lawn([[320.69,38.49],[325.56,37.49],[340.65,36.87],[341.98,37.85],[322.78,39.16]]);
  const wall=line([324.13,37.82],[341.16,37.126]);
  local(...wall.xy(0,0),wall.angle,()=>{
    box(wall.len/2,.193,0,wall.len,.325,.23,0xaaa9a2);
    box(wall.len/2,.368,0,wall.len+.08,.062,.29,0xc4c4ba);
    obstacle(wall.len/2,0,wall.len,.29,.402);
    for(const x of [1.37,3.45,5.53,7.61,9.69,11.77,13.85,15.93]){
      box(x,.348,-.529,.173,.621,.171,0x736451);
      box(x,.624,-.529,.18,.058,.18,0x99886c);
      obstacle(x,-.529,.18,.18,.662);
    }
  });
  for(const [x,z] of hillTrees.slice(0,2)){
    box(x,.035,z,1.703,.024,1.563,0x645647);
    for(const s of [-1,1])for(let j=0;j<4;j++)box(x+s*(.34+.138*j),.053,z,.083,.022,1.441,iron);
  }
  finish('Crown Place · Brownlow Hill verges and clipped hedges');
  return root;
}
