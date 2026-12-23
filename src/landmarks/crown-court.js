import {line} from './exterior.js';
import {surface} from '../garden.js';
import {drape,registerPaving} from './crown-road.js';
import {kerb,gates,edge,parkingEntry} from './crown-plan.js';
import {rng} from '../geom.js';
import {lab,lifeDoor,bioDoor,approachHeight,court,courtBays,lawn,service,itDrive,delivery,entranceLane,loadingLane,itLane,parkingLane,westPath} from './life-plan.js';

const pi=Math.PI,black=0x303238,iron=0x535a61,pale=0xccc7ba,paint=0xf1eddb,
  yellow=0xf1ce55,blue=0x1b3155;
const rect=(x,X,z,Z)=>[[x,z],[X,z],[X,Z],[x,Z]];

export function crownCourt(T,buildings,m){
  const {matrix,box,post,face,local,solid,mat,rod}=m;
  const base=buildings.heightAt,patches=[],origin=new T.Vector3();
  const height=(x,z)=>{
    origin.set(x,0,z).applyMatrix4(matrix);
    return base(origin.x,origin.z);
  };
  function obstacle(x,z,w,d,h){
    const y=height(x,z);
    m.obstacle(x,z,w,d,y+h,y);
  }
  // Keep paint, posts and furniture on the same grade as the paving.
  function finish(name){
    const start=m.root.children.length;
    m.finish(name);
    for(const mesh of m.root.children.slice(start)){
      const p=mesh.geometry.attributes.position;
      for(let j=0;j<p.count;j++)p.setY(j,p.getY(j)+base(p.getX(j),p.getZ(j)));
    }
  }
  const {art}=mat,r=rng(180215),flat=new T.PlaneGeometry().rotateX(-pi/2);
  const g=mat.canvas(512,512);
  g.fillStyle='#877d73';g.fillRect(0,0,512,512);
  for(let i=0;i<24;i++)for(let j=-1;j<12;j++){
    const x=(j+i%2/2)*512/12,y=i*512/24,k=171+r()*24;
    g.fillStyle='rgb('+[k,k-4,k-9]+')';g.fillRect(x+.7,y+.7,41.7,20.37);
    g.fillStyle='#ffffff45';g.fillRect(x+.7,y+.8,41,.96);
  }
  const pixels=g.getImageData(0,0,512,512);
  for(let j=0;j<pixels.data.length;j+=4){
    const k=36*r()-18;
    for(let i=0;i<3;i++)pixels.data[j+i]+=k;
  }
  g.putImageData(pixels,0,0);
  const paving=new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true});
  paving.userData.uv=true;
  const grass=surface(true);
  grass.userData.uv=true;grass.vertexColors=true;
  function patch(points,lift,tint,repeat=.38){
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    const g=new T.ShapeGeometry(shape).rotateX(-pi/2);
    const {position:p,uv}=g.attributes;
    for(let j=0;j<p.count;j++)uv.setXY(j,p.getX(j)*(repeat||1),-p.getZ(j)*(repeat||1));
    // Bake local x,z into the geometry so the terrain grid has one origin.
    const frame=matrix.clone();
    g.applyMatrix4(frame);
    const inverse=typeof lift==='function'?frame.clone().invert():null;
    const geom=drape(T,g,(x,z)=>typeof lift==='function'?lift(origin.set(x,0,z).applyMatrix4(inverse).z):lift);
    matrix.identity();
    solid(geom,0,0,0,1,1,1,tint,repeat?paving:grass);
    matrix.copy(frame);
    const q=geom.attributes.position;
    for(let j=0;j<q.count;j++)q.setY(j,q.getY(j)+base(q.getX(j),q.getZ(j)));
    patches.push(geom);
  }
  function segment(a,b,draw){
    const f=line(a,b);
    local(...f.xy(f.len/2,0),f.angle,()=>draw(f.len));
  }
  function mark(a,b,w=.085,col=yellow,y=.068){
    segment(a,b,len=>box(0,y,0,len,.009,w,col));
  }
  function curb(p,y=.098,col=pale){
    p.forEach((a,i)=>mark(a,p[(i+1)%p.length],.123,col,y));
  }
  function accessible(x,z,w,d){
    for(const s of [-1,1])mark([x+s*w/2,z],[x+s*w/2,z+d],.084);
    mark([x-w/2,z],[x+w/2,z]);
    solid(flat,x,.072,z+d*.55,1.34,1,1.42,0xffffff,mat.decals,art.access);
    box(x,.121,z+.28,1.65,.128,.136,black);
    for(const dx of [-.6,-.2,.2,.6])box(x+dx,.191,z+.28,.155,.019,.142,yellow);
  }
  function hatching(x,z,w,d){
    curb(rect(x,x+w,z,z+d),.071,yellow);
    for(let j=.62;j<w+d;j+=.73){
      const a=Math.max(0,j-d),b=Math.min(w,j);
      mark([x+a,z+j-a],[x+b,z+j-b],.075,yellow,.077);
    }
  }
  function bollard(x,z){
    box(x,.512,z,.117,1.003,.117,black);
    box(x,.932,z,.125,.057,.125,silver);
    obstacle(x,z,.127,.127,1.03);
  }
  const silver=0xacb2b3;
  function lamp(x,z){
    post(x,2.64,z,.059,5.31,iron);
    post(x,.551,z,.095,1.094,black);
    post(x,5.38,z,.273,.135,0xf8f1d8);
    post(x,5.494,z,.377,.114,iron);
    obstacle(x,z,.192,.192,5.55);
  }
  function gate(a,b){
    local(...a,line(a,b).angle,()=>{
      for(const s of [-1,1]){
        box(0,.599,s*2.91,.51,1.184,.411,blue);
        box(0,1.174,s*2.91,.529,.087,.422,0x26385d);
        box(-.161,.97,s*2.91,.277,.072,.436,paint);
        box(-.79,.618,s*3.26,.135,1.18,.138,iron);
        box(-.812,1.057,s*3.26,.178,.339,.211,black);
        for(const h of [.93,1.1])box(-.906,h,s*3.26,.016,.084,.108,silver);
        box(0,1.03,s*1.563,.113,.124,2.68,paint);
        for(let j=0;j<5;j++)box(0,1.03,s*(.425+j*.546),.122,.132,.236,blue);
        obstacle(0,s*1.565,.46,2.999,1.21);
        obstacle(-.79,s*3.26,.21,.22,1.26);
      }
      box(0,.62,0,.512,1.19,.432,blue);
      obstacle(0,0,.512,.432,1.23);
    });
  }
  matrix.identity();
  // A continuous apron replaces the two dead ends on the generic road
  // surface. Keep the northern edge tied to the gently sloping plaza.
  patch(court,.031,0xe4e2dd,.19);
  patch(service,.031,0xdfdbd4,.19);
  patch(itDrive,.031,0xd5cfc8,.19);
  patch(delivery,.035,0xaaa59e,.31);
  patch(loadingLane,.039,0xb4aaa1,.35);
  patch(itLane,.039,0xb4aaa1,.35);
  patch(westPath,.027,0xe4e2dd,.19);
  // A narrow stone border separates the parking surface and the
  // footway. Stop it just short of the flared entrance on either side.
  for(const [a,b] of [[19,parkingEntry.a-1.4],[parkingEntry.b+.4,76]]){
    const run=edge(a,b,-1,2.79);
    patch([...run,...edge(b,a,-1,4.68)],.015,0x999798,.25);
    for(let i=1;i<run.length;i++)mark(run[i-1],run[i],.133,pale,.041);
  }
  patch(parkingLane,.039,0x70737b,.27);
  // Channel grating at the asphalt joint.
  segment([215,-47.6],[214.5,-52.03],len=>{
    box(0,.048,0,len,.015,.186,black);
    for(let u=.04;u<len;u+=.1)box(u-len/2,.06,0,.025,.01,.168,iron);
  });

  // A pair of short spaces outside IT Services with an open pavement
  // connection between the building and the Crown Street junction.
  local(242.98,-.12,.56,()=>{
    patch(rect(-2.56,2.58,-1.44,4.1),.044,0x9a8c86,.31);
    for(const z of [-1.33,1.33,3.99])box(0,.052,z,4.86,.009,.067,paint);
    box(-2.43,.052,1.33,.065,.009,5.34,paint);
  });
  // A narrow, dark bed against the two lecture theatre walls.
  patch([[232.46,-67.87],[235.09,-72.15],[249.9,-70.49],[249.88,-67.56],
    [237.34,-67.77],[234.78,-63.46],[236.39,-56.82],[233.9,-57.26]],.048,0xc4d1aa,0);
  local(235.04,-71.39,-.111,()=>{
    box(7.2,.404,0,14.33,.74,1.19,0x65804a,mat.campus.shrub);
    for(let i=0;i<14;i++)box(.42+i*1.01,.77,0,1.037,.09+r()*.11,1.152,0x8aab61,mat.campus.shrub);
    obstacle(7.2,0,14.35,1.19,.86);
  });
  patch(entranceLane,.039,0xd8bdb1);
  for(const {at,to} of gates)gate(at,to);
  local(216.39,-89.85,-1.84,()=>{
    box(0,1.276,0,1.08,2.57,.147,blue);
    face(0,1.39,.081,1.055,2.315,art.sign);
    obstacle(0,0,1.08,.154,2.6);
  });
  for(const [x,z] of [[229,-89.73],[234.19,-72.61],[256.93,-81.65],[268.51,-96.3],[287.4,-79.91],
    [308.35,-57.35],[259.51,-10.28],[271,3.28],[338.16,-14.4]])lamp(x,z);
  // Place street columns along the verge, away from the dropped crossings.
  for(const [s,side] of [[-6,1],[21,-1],[30,1],[53,-1],[66,1],[84,-1],[94,1],[115,-1]]){
    const [x,z]=kerb(s,side,.42),[X,Z]=kerb(s,side,-.45);
    post(x,3.41,z,.073,6.83,iron);
    post(x,.58,z,.106,1.16,black);
    rod(x,6.77,z,X,6.91,Z,.047,iron);
    local(X,Z,line([x,z],[X,Z]).angle,()=>{
      box(0,6.91,0,.72,.13,.313,black);
      box(0,6.836,0,.61,.033,.27,0xfff4cd);
    });
    obstacle(x,z,.215,.215,6.98);
  }
  for(let i=0;i<8;i++)bollard(233.86+i*2.27,-73.16+i*.245);
  for(const [x,z] of [[234.38,-60.71],[235.12,-58.56],[234.72,-55.82]])bollard(x,z);
  // Narrower row under Ronald Ross. The trees line the opposite edge.
  local(241.11,-97.14,-.1145,()=>{
    patch(rect(-1,21,0,5.09),.042,0x93877f);
    for(let i=0;i<8;i++)box(i*2.68,.055,2.42,.06,.008,4.81,paint);
  });
  // The cycle shelter in front of the Ross parking row has separate
  // hoops under a barrel roof. Leave both ends of the footway open.
  local(250.84,-86.64,-.115,()=>{
    const len=17.85;
    for(let j=0;j<=6;j++){
      const x=len*(j/6-.5);
      for(const z of [-1.23,1.23])box(x,.99,z,.072,1.98,.065,iron);
      for(let i=0;i<8;i++){
        const a=(i-4)*pi/8,b=a+pi/8;
        rod(x,1.97+.62*Math.cos(a),1.23*Math.sin(a),x,1.97+.62*Math.cos(b),1.23*Math.sin(b),.031,black);
      }
    }
    for(const z of [-1.23,1.23])box(0,1.95,z,len,.09,.063,iron);
    const cover=new T.CylinderGeometry(1,1,1,12,1,true,0,pi).rotateZ(pi/2);
    solid(cover,0,1.97,0,len,.61,1.23,0x7a949e,mat.panes);
    for(let j=-8;j<=8;j++){
      const x=j*.99;
      for(const z of [-.36,.36])box(x,.463,z,.05,.87,.051,iron);
      box(x,.913,0,.053,.053,.766,iron);
    }
    obstacle(0,0,len,2.5,2.51);
    m.contact(0,.053,-1.24,len,3.3);
  });
  patch(lawn,.055,0xdbe5ca,0);
  curb(lawn,.064);
  for(const x of [275.83,280.55,285.28]){
    local(x,-90.61+(x-276)*.172,1.399,()=>{
      for(const s of [-1,1]){
        for(const d of [-.087,.087])box(0,.503,s*.746+d,1.97,.073,.16,0x95643e);
        for(const u of [-.69,.69]){
          rod(u,.07,s*.76,u,.752,s*.218,.05,iron);
          box(u,.442,s*.496,.102,.089,.83,iron);
        }
        m.sit(0,.54+height(0,s*.744),s*.744,1.96,s>0?0:pi);
      }
      for(let j=-2;j<=2;j++)box(0,.821,j*.152,1.99,.094,.143,0xb07f55);
      obstacle(0,0,2,1.85,.86);
    });
  }
  finish('Crown Street · gates, paved approaches and picnic lawn');
  m.orient(lab);
  const lastBay=courtBays.at(-1)+1.28;
  patch(rect(3.09,lastBay+.18,-11.79,-6.42),.046,0x8e7970);
  patch(rect(2.49,50.19,-6.42,-3.48),.049,0xbccf9f,0);
  patch(rect(2.49,50.19,-3.48,.07),.045,0xd2d0cb,.17);
  for(const z of [-6.355,-3.52])box(26.38,.077,z,47.77,.074,.141,pale);
  for(const x of [...courtBays,courtBays.at(-1)+2.56])box(x-1.28,.058,-9.17,.064,.009,4.95,paint);
  for(const z of [-11.9,-12.14])box((lastBay+5)/2,.059,z,lastBay-5,.011,.086,yellow);
  // Flat landings at both sets of doors. The approach to Life Sciences
  // slopes up off the block paving and shares its height with the player.
  m.orient(lifeDoor);
  for(const [a,b] of [[0,2.25],[2.25,5.65]])
    patch(rect(-4.5,3.73,a,b),approachHeight,0xffeed3,.119);
  for(const x of [-4.5,3.73]){
    box(x,.092,1.13,.078,.144,2.26,pale);
    rod(x,.141,2.25,x,.024,5.65,.041,pale);
  }
  box(-.385,.053,5.73,8.32,.019,.143,iron);
  patch(rect(-5.1,4,5.89,10.14),.048,0x868588);
  accessible(-3.01,6.31,2.55,3.65);accessible(.74,6.31,2.55,3.65);
  hatching(-1.735,6.31,1.2,3.65);
  m.orient(bioDoor);
  patch(rect(-12.51,11.48,.04,8.9),.044,0xb78479);
  for(const s of [-1,1]){
    // Stagger the rows to clear the projecting sign and the angled return.
    const start=s<0?3.22:2.24,z=s<0?2.11:3.27;
    for(const x of [2.65,6.45])accessible(s*(start+x),z,2.3,4);
    for(const x of [.75,4.55,8.35])hatching(s*(start+x)-.75,z,1.5,4);
    hatching(s*(start+4.55)-4.55,z+4,9.1,1.5);
  }
  registerPaving(buildings,patches);
  finish('Car Park 18 · accessible bays and tree walk');
}
