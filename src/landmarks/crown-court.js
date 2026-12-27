import {line} from './exterior.js';
import {surface} from '../garden.js';
import {drape,registerPaving} from './crown-road.js';
import {crownVerges} from './crown-verges.js';
import {kerb,edge,parkingEntry} from './crown-plan.js';
import {rng} from '../geom.js';
import {lab,lifeDoor,bioDoor,rossDoor,duncanDoor,formA,rossBays,approachHeight,court,courtBays,lawn,service,itDrive,delivery,entranceLane,gateSetts,innerDrive,loadingLane,itLane,parkingLane,westPath} from './life-plan.js';

const pi=Math.PI,coal=0x353d47,black=0x303238,iron=0x535a61,pale=0xccc7ba,paint=0xf1eddb,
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
    const geom=drape(T,g,(x,z)=>typeof lift==='function'?lift(origin.set(x,0,z).applyMatrix4(inverse).z,origin.x):lift);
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
  // Paved arcades behind the cantilevered bays and the recessed
  // theatre plinths continue through to the adjoining stone aprons.
  patch([...edge(-93,-3,1,2.7),[213.35,-95.55],[170.39,-155.59],[162,-168]],.029,0xe2ddd3,.182);
  patch([...edge(32,72,1,2.7),[257,-29],[257,-47],[248,-59],[234,-66]],.032,0xc7c2ba,.195);
  // A narrow, dark bed against the two lecture theatre walls.
  const bed=[[232.56,-66.69],[235.09,-72.15],[249.9,-70.49],[249.88,-67.56],
    [237.34,-67.77],[234.78,-63.46],[236.39,-56.82],[234.59,-57.51],[232.48,-64.36]];
  patch(bed,.048,0x9bad86,0);
  for(const i of [0,1,6,7,8])mark(bed[i],bed[(i+1)%bed.length],.111,0xbfb6a5,.081);
  local(235.04,-71.39,-.111,()=>{
    box(7.2,.404,0,14.33,.74,1.19,0x65804a,mat.campus.shrub);
    for(let i=0;i<14;i++)box(.42+i*1.01,.77,0,1.037,.09+r()*.11,1.152,0x8aab61,mat.campus.shrub);
    obstacle(7.2,0,14.35,1.19,.86);
  });
  // Pale granite setts by the card readers, warm blocks further inside.
  patch(gateSetts,.045,0xd3d3d1,.435);
  patch(innerDrive,.039,0xcac5bd);
  mark(innerDrive.at(-1),innerDrive[0],.137,0xb6b1a7,.052);
  crownVerges(T,m,{obstacle,patch,segment,mark,height});
  // Raised terrace and short flight to the south service door. Both the
  // steel balustrade and the treads follow the datum of the service wing.
  const terrace=line([213.2,-94.4],[222.1,-107.5]);
  local(...terrace.xy(0,0),terrace.angle,()=>{
    const w=terrace.len,h=1.147;
    patch(rect(-.16,w,.04,3.31),h,0xd6d3c8,.182);
    box(w/2,h*.46,1.635,w,h*.92,3.32,0x666768);
    function rail(len){
      box(len/2,.586,0,len,1.116,.182,0x606364);
      for(let i=0;i<4;i++)for(let j=0;j<Math.ceil(len/.591);j++){
        const pitch=len/Math.ceil(len/.591);
        box((j+.5)*pitch,.165+.263*i,.097,pitch-.013,.249,.032,[0x787c7b,0x777877,0x818280][(i*5+j)%3]);
      }
      box(len/2,1.126,0,len+.046,.091,.251,0xaca99e);
      const n=Math.ceil(len/1.61);
      for(let j=0;j<=n;j++)post(j*len/n,1.683,0,.033,1.14,silver);
      for(let j=0;j<n;j++)m.glass((j+.5)*len/n,1.68,0,len/n-.052,.862,0xabb8b7);
      for(const y of [1.232,2.219])rod(0,y,0,len,y,0,.038,silver);
      obstacle(len/2,0,len,.18,2.221);
    }
    for(const [x,X] of [[0,6.54],[9.56,w]])local(x,3.31,0,()=>rail(X-x));
    for(const x of [0,w])local(x,.03,-pi/2,()=>rail(3.28));
    for(let i=0;i<6;i++){
      const y=h-(i+1)*.159,z=3.32+i*.342;
      box(8.05,y/2,z+.171,3.02,y,.343,0x787b7b);
      box(8.05,y,z+.321,3.02,.021,.051,0xd4d0c4);
      patch(rect(6.55,9.55,z,z+.343),y+.007,0xd3d2cc,.16);
    }
    for(const x of [6.57,9.53]){
      rod(x,2.152,3.2,x,1.018,5.54,.039,silver);
      for(let j=0;j<3;j++)post(x,1.495-j*.408,3.485+j*.896,.029,1.065,silver);
    }
    local(14.22,4.94,.275,()=>{
      for(const x of [-1,1])box(x,.087,0,.156,.092,.603,black);
      for(let i=-8;i<=8;i++)post(i*.127,.581,0,.016,.842,0xe4522e);
      for(const y of [.193,.998])box(0,y,0,2.106,.049,.047,0xe4522e);
      obstacle(0,0,2.091,.112,1);
    });
  });
  // The temporary pale screens in the September street imagery stop
  // short of the pedestrian passage to the two research entrances.
  for(const [a,b,n] of [[[235.78,-100.89],[240.42,-89.51],5],[[240.42,-89.51],[243.46,-87.96],2]]){
    segment(a,b,len=>{
      for(let j=0;j<n;j++){
        const x=len*((j+.5)/n-.5);
        box(x,1.38,0,len/n-.046,2.73,.16,0xddddda);
        for(let k=0;k<20;k++)box(x,.117+k*.131,.085,len/n-.067,.015,.017,0xa9afae);
        box(x-len/n/2,1.39,.095,.091,2.764,.213,0xb1b4b4);
        if(j===2||j===3)m.graphic('notice',x,1.713,.129,.491,.386);
      }
      obstacle(0,0,len,.213,2.74);
    });
  }
  for(const [x,z] of [[229,-89.73],[226.71,-66.54],[256.93,-81.65],[268.51,-96.3],[287.4,-79.91],
    [308.35,-57.35],[259.51,-10.28],[271,3.28],[338.16,-14.4]])lamp(x,z);
  // Place street columns along the verge, away from the dropped crossings.
  for(const [s,side] of [[-86,-1],[-53,1],[-15.89,-1],[30,1],[54,-1],[78,1],[95,-1],[115,1]]){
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
  // Continue the silver-grey flags through to West Derby Street.
  function drain(points){
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i];
      mark(a,b,.322,0xb6b4ae,.049);
      mark(a,b,.084,iron,.057);
      segment(a,b,w=>{
        for(let x=.36;x<w;x+=1.47)box(x-w/2,.066,0,.034,.009,.287,silver);
      });
    }
  }
  drain([[214.31,-95.17],[223.36,-108.04],[231.74,-113.7],[219.49,-134.12],[217.91,-159.64]]);
  drain([[235.65,-100.45],[234.71,-103.1],[236.35,-122.4],[236,-130.7],[235.08,-139.8],[236.12,-150.2]]);
  // Pointed steel columns with a low, off-centre oval luminaire.
  for(const [x,z] of [[224.2,-107.62],[226.12,-125.35],[220.91,-138],[235.75,-118.15],[234.69,-142.45]]){
    post(x,2.75,z,.064,5.54,coal);
    post(x,.394,z,.091,.772,black);
    solid(new T.CylinderGeometry(.005,.061,.57,8),x,5.78,z,1,1,1,iron);
    rod(x,5.02,z,x+.37,5.02,z,.05,iron);
    post(x+.4,5.008,z,.251,.109,0xf8f3dc);
    post(x+.4,5.112,z,.296,.101,iron);
    obstacle(x,z,.184,.184,5.93);
  }
  // Form A. Two leaning blades, each made of eight 20 mm steel plates.
  // Short alternating returns catch light from opposite sides of the plaza.
  local(...formA,-.39,()=>{
    for(const s of [-1,1])local(.804*s,.26*s,-s*.15,()=>{
      const corner=(k,i)=>{
        const t=k/8,w=.076+.228*t;
        return [-s*1.53*t+i*w, .04+9.96*t+(k&&k<8?i*s*.113:0)];
      };
      for(let j=0;j<8;j++){
        const p=[corner(j,-1),corner(j,1),corner(j+1,1),corner(j+1,-1)];
        if(j===7)p[2+(s===1?1:0)][1]-=.86;
        m.profile(p,(j%2)*.02,.02,(s>0?[0x858b93,0x9da6b0]:[0xd6dbdb,0xc5cdd3])[j%2]);
      }
      box(0,.064,0,.318,.066,.214,silver);
      obstacle(-.16*s,0,.528,.174,2.3);
    });
  });
  // Freestanding signs beside the two revolving doors.
  for(const [door,x,name] of [[rossDoor,-4.66,'Ronald Ross'],[duncanDoor,-5.16,'William Henry']])
    local(...door.xy(x,1.52),door.angle,()=>{
      box(0,1.284,0,1.09,2.501,.138,blue);
      box(0,2.028,.071,1.067,.983,.032,0xf1f1ee);
      m.label('University of Liverpool',0,2.32,.117,.94,.121,blue);
      m.label(name,0,1.978,.121,.942,.174,blue,false);
      m.label(door===rossDoor?'Building':'Duncan Building',0,1.767,.121,door===rossDoor?.603:.959,.155,blue,false);
      m.label('Main entrance',0,1.282,.104,.752,.146,paint,false);
      box(0,1.049,.086,.465,.039,.019,paint);
      for(const d of [-1,1])m.piece(.186,1.049+d*.053,.096,.165,.037,.021,paint,-d*.71);
      obstacle(0,0,1.093,.147,2.52);
    });
  // Ross parking row behind the secure cycle store.
  for(const [row,n,width,side] of [[rossBays,7,2.68,1]]){
    local(...row.xy(0,0),row.angle,()=>{
      patch(rect(-.18,n*width+.18,0,side*5.13),.044,0xb1a59a,.32);
      for(let i=0;i<=n;i++)box(i*width,.055,side*2.54,.065,.009,5.03,paint);
      box(width*n/2,.056,0,n*width,.009,.076,paint);
    });
  }
  // The cycle shelter in front of the Ross parking row has separate
  // hoops under a barrel roof. Leave both ends of the footway open.
  local(250.84,-86.64,-.115,()=>{
    const len=17.85;
    for(const z of [-1.23,1.23]){
      for(const y of [.11,1.05,1.81])box(0,y,z,len,.047,.061,coal);
      for(let i=-68;i<=68;i++)box(i*.13,1.029,z,.014,1.922,.014,iron);
      m.glass(0,1.006,z,len,1.9,0xa8b2b7);
    }
    for(const s of [-1,1])local(s*len/2,0,s*pi/2,()=>{
      m.glass(0,1,0,2.44,1.96,0x90999a);
      for(let j=-10;j<=10;j++)box(j*.116,1,0,.018,1.937,.023,coal);
      for(const y of [.116,1.138,1.976])box(0,y,0,2.48,.059,.055,coal);
      m.graphic('cycles',.342,1.426,.049,.673,.877);
    });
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
    const wheel=new T.TorusGeometry(.314,.026,5,20);
    for(const [j,colour] of [[-7,coal],[-5,0x8a392a],[-4,iron],[-1,0x307269],[2,blue],[5,0x945634],[6,coal]]){
      local(.99*j+.14,0,pi/2+(j%2)*.074,()=>{
        for(const x of [-.54,.54]){
          solid(wheel,x,.389,0,1,1,1,black);
          for(let k=0;k<5;k++){
            const a=k*pi/5,u=.302*Math.cos(a),v=.302*Math.sin(a);
            rod(x-u,.389-v,0,x+u,.389+v,0,.0055,silver);
          }
        }
        for(const [x,y,X,Y] of [[-.54,.39,-.16,.87],[-.54,.39,0,.333],[0,.333,-.18,.94],
          [-.153,.84,.414,.842],[0,.333,.414,.842],[.54,.39,.36,1.05]])
          rod(x,y,0,X,Y,0,.024,colour);
        box(-.185,.965,0,.242,.067,.145,black);
        box(.36,1.038,0,.046,.043,.497,iron);
        for(const d of [-1,1])box(.334,1.036,d*.22,.115,.045,.054,black);
      });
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
