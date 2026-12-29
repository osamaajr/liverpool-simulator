import {exterior,line} from './exterior.js';
import {crossingArt} from './crossing-art.js';
import {rng} from '../geom.js';

import {padelAxis as pitch,padelCourts,courtRise,courtSurface} from './padel-plan.js';
const pi=Math.PI,garden=line([132.32,232.74],[142.32,233.55]);
export const gardenWalk=line([91.78,219.24],[146.06,223.51]);
const stones=[[125.4,226],[128.6,226.3],[130.1,229.4]];
const side=[[146.06,223.51],[144.31,246.07],[143.73,253.44],[151.89,254.05]];
export const gardenSide=line(side[0],side[2]);
const approach=[[131.99,236.51],[131.35,244.02]];
const edge=[[98.6,242.85],[143.31,246.01]];
const hex=radius=>Array.from({length:6},(_,i)=>[Math.cos(i*pi/3)*radius,Math.sin(i*pi/3)*radius]);
const slate=0x414952,cap=0x303944,ox=0x54201b,red=0x712520,grey=0xb4b1ab,rail=0x4c5153;
export {courtRise};
export const gardenPaths=[{k:'path',w:2,p:side.flat()},{k:'path',w:2.3,p:edge.flat()},{k:'path',w:1.17,p:approach.flat()}];
export const gardenBeds=[hex(4.75).map(v=>garden.xy(...v)).flat(),[98.7,242.8,143.8,246,143,255,98.7,252.1],[102.9,215.5,144,218.6,143.6,223.5,102.5,220.1]].map(r=>({k:'paving',rings:[r]}));
export function inGarden(x,z){return x>101&&x<148&&z>217&&z<249}
const c=Math.cos(pitch.angle),s=Math.sin(pitch.angle);
export function gardenFloor(x,z){
  if(x<98||x>149||z<198||z>240)return 0;
  const u=(x-104.3)*c-(z-202.1)*s,v=(x-104.3)*s+(z-202.1)*c;
  if(u>=-.1&&u<=41.1&&v>=.04&&v<=13.22){
    if(Math.abs(v-6.72)<=5&&padelCourts.some(({mid})=>Math.abs(u-mid)<=10))return courtSurface;
    return courtRise;
  }
  if(v>13.22&&v<15.6){
    if(Math.abs(u-28)<1.26)return .14*Math.max(0,5-Math.floor((v-13.22)/.4));
    if(u>=-.1&&u<=12)return Math.min(.7,Math.max(0,u*.07));
  }
  const a=Math.abs((x-132.32)*c-(z-232.74)*s),b=Math.abs((x-132.32)*s+(z-232.74)*c);
  return Math.max(b,.866*a+.5*b)<1.86?.15:0;
}

function lettering(T){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
  const g=canvas.getContext('2d'),font='"Songti SC","Noto Serif CJK SC",serif';
  g.textAlign='center';g.fillStyle='#efcf80';
  function words(str,x,y,size){g.font=size+'px '+font;g.fillText(str,x,y)}
  words('亭 浦 西',512,146,151);words('X J T L U   P a v i l i o n',512,226,46);
  words('合   融',510,397,143);words('S y n e r g i s a t i o n',512,479,41);
  g.fillStyle='#64543b';words('融合',256,804,94);
  for(let j=0;j<4;j++){
    g.save();g.translate(256,768);g.rotate(j*pi/2);
    words(['东西','古今','文理','知行'][j],0,-151,43);g.restore();
  }
  g.fillStyle='#1b2729';words('XJTLU PAVILION',764,590,44);words('西 浦 亭',764,667,55);
  for(const [i,str] of ['博学明道放眼全球','笃行任事闯荡世界'].entries())
    [...str].forEach((ch,k)=>words(ch,596+105*i,721+k*40,36));
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return new T.MeshLambertMaterial({map,vertexColors:true,transparent:true,depthWrite:false});
}

function pavilion(T,m){
  const {sit,local,solid,box,post,rod,obstacle,face,slab}=m;
  const stone=0xcac6bd,ivory=0xf2efe6;
  slab(hex(2.17),.15,.139,stone);
  const disc=new T.CircleGeometry(1,48).rotateX(-pi/2);
  solid(disc,0,.156,0,1.11,1,1.11,0xaaa8a3);
  solid(disc,0,.16,0,1.06,1,1.06,0xd6d0c0);
  solid(disc,0,.165,0,1.03,1,1.03,0xffffff,m.decals,[0,0,.5,.5]);
  for(let i=0;i<6;i++)local(0,0,i*pi/3,()=>{
    const d=1.51;
    post(-.872,1.67,d,.102,3.02,ox);
    post(-.872,.265,d,.148,.23,grey);
    obstacle(-.872,d,.23,.24,3.52);
    box(0,3.01,d,2.03,.215,.21,ox);
    box(0,3.16,d,2.25,.09,.255,red);
    box(0,3.34,d,2.45,.146,.26,ox);
    box(-.872,2.95,d,.29,.45,.28,red);
    for(let j=0;j<3;j++)box(-.872,3.1+j*.131,d,.45+j*.22,.115,.43+j*.21,j===1?red:ox);
    // Interlocking fret panels below the beams.
    for(let j=0;j<5;j++){
      const x=(j-2)*.305;
      for(const [y,w,dx] of [[2.61,.306,0],[2.72,.197,-.054],[2.82,.21,.048]])
        box(x+dx,y,d,w,.024,.041,red);
      box(x-.151,2.76,d,.024,.3,.04,red);
      box(x+.04,2.77,d,.024,.126,.04,red);
    }
    if(i%2===0){
      box(0,3.047,d+.15,1.19,.437,.072,0x201e1c);
      face(0,3.048,d+.19,1.15,.414,[0,i?.5:.75,1,.25]);
      for(const sign of [-1,1]){
        box(.872*sign,1.88,d+.103,.164,1.32,.05,0xbc8c58);
        face(.872*sign,1.88,d+.13,.143,1.25,[sign===1?.635:.531,0,.103,.333]);
      }
    }
    // Three full stone seats alternate with openings and short return seats.
    function seat(x,w){
      box(x,.357,1.61,w,.469,.52,ivory);
      box(x,.604,1.61,w+.036,.062,.59,grey);
      obstacle(x,1.62,w,.52,1.17);
      sit(x,.635,1.55,w,0);
      for(const [y,z] of [[.68,1.8],[1.041,1.949],[1.19,1.949]])box(x,y,z,w,.066,.088,ox);
      for(let k=0;k<=Math.round(w/.18);k++){
        const p=x+w*(k/Math.round(w/.18)-.5);
        rod(p,.65,1.79,p,.84,1.84,.026,ox);
        rod(p,.84,1.84,p,1.04,1.95,.026,red);
      }
      for(const t of [-1,1]){
        const p=x+t*w/2;
        rod(p,.63,1.38,p,1.17,1.26,.046,ox);box(p,1.19,1.605,.078,.07,.76,ox);
        box(p,1.1,1.95,.074,.19,.078,ox);
      }
    }
    if(i%2)seat(0,2.02);else for(const t of [-1,1])seat(t*.76,.52);
  });

  // Six dished tile fields. Each eave sweeps up independently at both hips.
  const top=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
  const p=(t,r)=>[1.58*t*r,3.41+1.92*(1-r)**3+.66*t**4*r**2+.027*Math.cos(16*pi*t)*r,2.736*r];
  const coords=[],indices=[],uv=[];
  for(let i=0;i<=18;i++)for(let j=0;j<=96;j++){
    coords.push(...p(j/48-1,.031+.969*i/18));uv.push(j/96,i/18);
    const n=coords.length/3-1;
    if(i&&j)indices.push(n-98,n-1,n,n-98,n,n-97);
  }
  const tiles=new T.BufferGeometry();
  tiles.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  tiles.setAttribute('uv',new T.Float32BufferAttribute(uv,2));tiles.setIndex(indices);tiles.computeVertexNormals();
  for(let i=0;i<6;i++)local(0,0,i*pi/3,()=>{
    solid(tiles,0,0,0,1,1,1,slate,top);
    for(let j=0;j<16;j++){
      const a=p(j/8-1,1),b=p((j+1)/8-1,1);
      rod(...a,...b,.057,cap);
      rod(a[0],a[1]-.11,a[2]-.04,b[0],b[1]-.11,b[2]-.04,.084,ox);
      rod(a[0],a[1],a[2],a[0],a[1],a[2]+.064,.052,slate);
    }
    // Rounded tile ends and splayed ridge caps.
    for(let j=0;j<16;j++){
      const [x,y,z]=p(j/8-1,1);
      rod(x,y,z+.06,x,y,z+.076,.033,0x747678);
    }
    for(let k=0;k<16;k++){
      const a=p(1,k/16),b=p(1,(k+1)/16);
      rod(...a,...b,.087,cap);
      if(k%2===0){
        const [x,y,z]=p(k/8-1,1);
        rod(x*.54,3.1,z*.54,x,y-.15,z-.06,.059,ox);
      }
    }
    rod(...p(1,1),1.77,4.46,3.065,.063,cap);
    rod(1.77,4.46,3.065,1.85,4.51,3.18,.035,cap);
  });
  post(0,5.27,0,.205,.28,cap);post(0,5.52,0,.15,.37,slate);
  post(0,3.43,0,1.62,.112,ox);
  // Small wayfinding panel beside the south opening.
  local(1.47,2.28,-.21,()=>{
    box(0,.39,0,.419,.79,.086,shadow);
    box(0,.92,0,.781,.46,.092,ivory);
    face(0,.92,.051,.731,.346,[.5,.34,.5,.16]);
    for(const t of [-1,1]){
      rod(0,.903,.055,t*.155,.826,.055,.008,rail);
      rod(t*.095,.835,.055,t*.095,.743,.055,.006,rail);
    }
    box(0,.745,.057,.27,.014,.012,rail);
    obstacle(0,0,.48,.18,1.14);
  });
}
const shadow=0x2f3638;

export function xjtlu(T,buildings){
  const paint=new T.MeshLambertMaterial({vertexColors:true}),decals=lettering(T);
  const {asphalt,shrub,soft,timber}=crossingArt(T);
  const m=exterior(T,buildings,{paint,decals,soft,timber}),rnd=rng(1125);
  const {sit,root,box,rod,post,orient,local,obstacle,slab,solid,finish}=m;
  const rock=new T.IcosahedronGeometry(1,1),leaf=new T.IcosahedronGeometry();
  // Keep shared vertices together while breaking up the stone silhouettes.
  const vertices=rock.attributes.position;
  for(let j=0;j<vertices.count;j++){
    const x=vertices.getX(j),y=vertices.getY(j),z=vertices.getZ(j);
    const k=.94+.135*Math.sin(16*x+11*y+7*z);
    vertices.setXYZ(j,x*k+.15*y,y*k,z*k);
  }
  rock.computeVertexNormals();
  orient(garden);
  slab(hex(4.79),.041,.061,0x54545a);
  for(let j=0;j<1450;j++){
    const x=rnd()*9.5-4.75,z=rnd()*8.2-4.1;
    if(.866*Math.abs(x)+.5*Math.abs(z)>4.09||Math.hypot(x,z)<2.12)continue;
    solid(leaf,x,.056,z,.037+rnd()*.083,.019+rnd()*.026,.068,[0x3e4149,0x66676b,0x77767a][j%3]);
  }
  for(const [x,z,r,h] of [[-1.61,2.23,.43,.69],[1.86,1.82,.48,.71],[-2.97,2.32,.54,1.02],[2.45,.85,.48,.46],[2.69,-.24,.44,.69],[-3.55,-.4,.38,.45],[-2.64,-1.38,.39,.53],[.28,-2.68,.34,.41],[3.49,1.76,.32,.24]]){
    solid(rock,x,.064,z,r,h,r*.91,rnd()<.5?0x989080:0xa7a6a1);
    solid(rock,x+r*.74,.091,z-.24,r*.42,h*.41,r*.54,0x999893);
    obstacle(x,z,1.53*r,1.56*r,h);
  }
  for(const [x,z,a] of [[0,2.27,0],[-.09,3.11,-.07],[0,3.84,.03],[1.85,-1.22,1],[2.62,-1.42,1.4],[3.31,-.97,.98],[4.02,-.42,1.16],[-1.89,-1.17,-1.12],[-2.29,-1.94,-.36],[-2.65,-2.77,-.36]]){
    local(x,z,a,()=>box(0,.085,0,.92,.082,.664,0x9a9996));
  }
  // Contact shade below the eaves.
  const floorShade=new T.MeshBasicMaterial({color:0x141019,transparent:true,opacity:.15,depthWrite:false});
  solid(new T.CircleGeometry(1,6).rotateX(-pi/2),0,.169,0,2.14,1,2.14,0x141019,floorShade);
  pavilion(T,{...m,decals});
  finish('XJTLU Pavilion · Suzhou timberwork and slate garden',154);

  // Keep both asphalt runs level. Break the edging at the court steps,
  // the bench pads, the three stone paths and the return to the street.
  const north=gardenWalk,east=gardenSide;
  const panel=new T.PlaneGeometry(1,1).rotateX(-pi/2);
  function tarmac(frame,start,end,half){
    orient(frame);
    solid(panel,(start+end)/2,.044,0,end-start,1,2*half,0xffffff,asphalt,[start,-half,end-start,2*half]);
  }
  function edging(z,...runs){
    for(const [start,end] of runs){
      const n=Math.ceil((end-start)/.92),step=(end-start)/n;
      for(let i=0;i<n;i++)box(start+(i+.5)*step,.033,z,step-.007,.044,.09,i%3?0xaaa69c:0xb5b1a9);
    }
  }
  tarmac(north,0,north.len,1.205);
  edging(-1.205,[0,7.62],[10.12,32.47],[34.93,38.15],[40.3,47.16],[49.62,north.len]);
  edging(1.205,[0,32.29],[33.29,north.len-1]);
  tarmac(line(north.xy(39.225,-2.555),north.xy(39.225,0)),0,1.35,1.075);
  edging(-1.075,[0,1.35]);edging(1.075,[0,1.35]);
  tarmac(east,1.205,east.len+1,1);
  edging(-1,[1.205,east.len-1]);
  edging(1,[1.205,5.09],[7.55,10.53],[11.53,17.73],[20.19,21.49],[23.79,east.len+1]);
  local(east.len+1,0,pi/2,()=>edging(0,[-1,1]));

  // Cut the flags to a common mitre at each bend. The paths meet the
  // slate apron at the three openings rather than crossing the pavilion.
  function flags(points,width,rows=2,startJoint,endJoint){
    m.matrix.identity();
    const frames=points.slice(1).map((p,i)=>line(points[i],p));
    const joints=points.map(([x,z],i)=>{
      const a=(frames[i-1]??frames[i]).angle,b=(frames[i]??frames[i-1]).angle;
      const mid=(a+b)/2,k=1/Math.cos((a-b)/2);
      return t=>[x+t*k*Math.sin(mid),z+t*k*Math.cos(mid)];
    });
    if(startJoint)joints[0]=startJoint;
    if(endJoint)joints[joints.length-1]=endJoint;
    for(const [i,frame] of frames.entries()){
      const n=Math.round(frame.len/(rows===2?.4:.57));
      const point=(u,v)=>{
        const [x,z]=joints[i](v),[X,Z]=joints[i+1](v);
        return [x+(X-x)*u,z+(Z-z)*u];
      };
      const quad=(a,b,c,d)=>[point(a,c),point(b,c),point(b,d),point(a,d)];
      slab(quad(0,1,-width/2,width/2),.042,.035,0x88847c);
      for(let k=0;k<n;k++)for(let j=0;j<rows;j++){
        const a=width*(j/rows-.5);
        slab(quad((k+.013)/n,(k+.987)/n,a+.005,a+width/rows-.005),.054,.012,
          [0xbab7b1,0xc2bfb9,0xb9b6af,0xc6c2b7][(k*3+j)%4]);
      }
    }
  }
  flags(edge,2.3,4,null,t=>east.xy(22.64+t,1));
  flags([north.xy(32.79,1.205),...stones],1,2,t=>north.xy(32.79-t,1.205));
  flags([[136.38,232.46],[142.6,234.3],east.xy(11.03,1)],1,2,null,t=>east.xy(11.03+t,1));
  const south=line(...edge);
  flags(approach,1.18,2,null,t=>south.xy(32.75-t,-1.15));
  // Backed slatted benches at the mapped seats. Local +z faces the lawn.
  for(const [frame,u,v] of [[north,33.7,-1.85],[north,48.39,-2.71],[east,6.32,1.394],[east,18.96,1.77]]){
    orient(line(frame.xy(u,v),frame.xy(u+1,v)));
    const from=frame===north?-.71:1-v,to=frame===north?-1.205-v:.71;
    const rows=Math.ceil((to-from)/.77),depth=(to-from)/rows;
    box(0,.028,(to+from)/2,2.46,.043,to-from,0x8e8a81);
    for(let j=0;j<4;j++)for(let k=0;k<rows;k++)
      box((j-1.5)*.615,.052,from+(k+.5)*depth,.605,.012,depth-.01,j%2?0xbcb7ab:0xb0aca3);
    local(0,-.28,0,()=>m.contact(0,.06,0,1.64,.67));
    for(const d of [-1,1]){
      const p=d*.69;
      box(p,.247,0,.071,.42,.54,rail);
      rod(p,.23,-.17,p,.94,-.338,.031,shadow);
      rod(p,.43,.2,p,.69,.2,.026,shadow);
      rod(p,.69,.2,p,.69,-.26,.026,shadow);
    }
    box(0,.86,-.318,1.64,.048,.06,rail);
    for(let j=0;j<19;j++){
      const p=(j-9)*.088,col=j%3?0xb27a4a:0xc88d57;
      box(p,.486,0,.078,.071,.498,j%3?0xf8d6ad:0xfff1cd,timber);
      local(p,-.218,pi/2,()=>m.piece(.058,.728,0,.072,.494,.078,col,-.239));
    }
    obstacle(0,0,1.69,.64,1);
    sit(0,.522,.02,1.6);
  }
  // Five stone treads on the south side of the raised courts. A sloping
  // strip runs up to the other gate from the west end of the walkway.
  orient(pitch);
  box(20.5,.34,6.63,41.16,.7,13.18,0x737776);
  for(let j=0;j<5;j++){
    const y=(5-j)*.14,z=13.42+.4*j;
    box(28,y/2,z,2.54,y,.402,0xb6b2a8);
    box(28,y,z+.158,2.54,.018,.075,0xf2ebcd);
  }
  for(const x of [26.82,29.18]){
    for(let j=0;j<3;j++)post(x,1.15-.316*j,13.11+j*1.08,.036,1.012,rail);
    rod(x,1.66,13.11,x,.96,15.47,.047,rail);
    for(const [z,y,d] of [[13.11,1.66,-1],[15.47,.96,1]])rod(x,y,z,x,y,z+.39*d,.043,rail);
    obstacle(x,14.34,.081,2.42,1.69);
  }
  for(let j=0;j<28;j++)for(const [z,y] of [[12.88,.757],[15.56,.061]])
    box(26.93+j*.079,y,z,.048,.023,.559,0xdfc790);
  m.profile([[0,.01],[10,.01],[10,.7]],13.22,2.28,0xa29f96);
  box(11,.35,14.36,2,.7,2.28,0xa29f96);
  rod(0,.95,15.46,10,1.65,15.46,.038,rail);
  for(let j=0;j<=6;j++)post(j*10/6,.475+j*.7/6,15.46,.033,.95,rail);
  obstacle(5,15.46,10,.067,1.65);
  for(const z of [13.33,15.45])post(11.95,1.16,z,.043,.99,rail);
  rod(10,1.65,15.46,11.95,1.65,15.46,.038,rail);
  rod(11.95,1.65,15.46,11.95,1.65,13.33,.038,rail);
  obstacle(11.95,14.38,.08,2.15,1.65);
  obstacle(11,15.46,1.95,.075,1.65);
  // Keep the five-step landing separate from the seats on either side.
  for(const [a,b] of [[12,26.77],[29.23,41.02]]){
    box((a+b)/2,.381,13.32,b-a,.822,.23,0x94918c);
    box((a+b)/2,.806,13.32,b-a,.073,.32,grey);
    obstacle((a+b)/2,13.32,b-a,.25,.87);
  }
  // The front retaining edge turns back at both ends of the raised pitch.
  for(const x of [-.092,41.09]){
    box(x,.42,6.6,.13,.87,13.26,0x999697);obstacle(x,6.6,.14,13.26,.87);
  }
  box(20.5,.42,.04,41.1,.87,.13,grey);obstacle(20.5,.04,41.1,.13,.87);
  finish('Garden paths, benches and court approaches',172);
  // Low drifts around the young staked pines. Keep the sight line
  // across the open western lawn, and the gaps at the stone paths.
  m.matrix.identity();
  const crown=new T.SphereGeometry(1,7,5);
  const greens=[0xb3bf86,0x8ea581,0xd4d280,0x96b075,0xccac67,0xa9c88c];
  function border(x,z,w,d,angle){
    local(x,z,angle,()=>{
      box(0,.028,0,w,.052,d,0x493c2c);
      const nx=Math.ceil(w/.55),nz=Math.ceil(d/.55);
      for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
        const a=((i+.32+rnd()*.36)/nx-.5)*w,b=((j+.32+rnd()*.36)/nz-.5)*d;
        const group=(Math.floor(i/3)+Math.floor(j/3)*2)%greens.length;
        const r=.34+rnd()*.132,h=.149+rnd()*.149+(group%2)*.09;
        solid(crown,a,.072+h*.61,b,r,h,r*.87,greens[group],shrub);
        if(group===2||group===4){
          for(let n=0;n<3;n++)solid(leaf,a+rnd()*.36-.18,.084+h*1.45+rnd()*.08,b+rnd()*.34-.17,
            .069,.08,.061,group===2?0xdacaab:0xae6048);
        }
      }
    });
  }
  for(const b of [[136.43,225.75,10.7,1.8,-.08],[140.35,229.56,2.12,5.13,-.08],[140,240.18,1.92,8.3,-.08],[135.65,243.24,6.9,1.64,-.08],[119.8,241.7,17.3,1.47,-.073],[112.85,222.95,17.43,1.35,-.081],[95.42,232.28,3.8,15.82,-.081]])border(...b);
  for(const [x,z,h] of [[138,226,3.5],[133.6,225.4,2.64],[140,237.52,3.21],[120.52,223.56,2.46],[105.32,222.4,2.94]]){
    post(x,h/2,z,.062,h,0x785c40);obstacle(x,z,.31,.31,h);
    for(const s of [-1,1])post(x+.33*s,.68,z,.036,1.36,0xaa865f);
    box(x,1.19,z,.84,.073,.08,0xb79563);
    for(let k=0;k<17;k++){
      const a=k*2.4,r=(1-k*.052)*(.83+rnd()*.24),y=h*(.36+k*.039);
      const u=x+r*Math.cos(a),v=z+r*Math.sin(a);
      rod(x,y,z,u,y+.19,v,.024,0x544632);
      solid(crown,u,y+.27,v,.49,.225,.45,k%2?0x789473:0x6c886a,shrub);
      solid(crown,u-.16*Math.sin(a),y+.417,v+.16*Math.cos(a),.31,.193,.28,0x8ca77b,shrub);
    }
  }
  finish('Garden pine and shrub borders',119);
  return root;
}
