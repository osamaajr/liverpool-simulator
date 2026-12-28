import {exterior,line} from './exterior.js';
import {fixture} from '../fixtures.js';
import {lennon,deck,ground,world} from './lennon-plan.js';
import {lennonArt} from './lennon-art.js';
import {terraces} from './lennon-terraces.js';
import {linearPark} from './lennon-park.js';
import {oxfordJunction} from './lennon-junction.js';

const pi=Math.PI,white=0xffffff,steel=0xbec4c4,ink=0x1c252c,black=0x14191e;
const soffit=5.52,H=18.64,band=11.34;
const quarter=(x,z,r,s)=>Array.from({length:25},(_,i)=>{
  const a=i*pi/48;
  return s<0?[x+r*Math.sin(a),z-r*Math.cos(a)]:[x+r*Math.cos(a),z+r*Math.sin(a)];
});
const front=quarter(22,5.1,5.1,-1),back=quarter(26.75,59.1,3.88,1);
const plinth=quarter(20.16,5.62,3.77,-1);
const footprint=[[.2,1.85],...plinth,[23.93,19.33],[30.63,19.33],...back,[8.78,62.98],
  [8.78,57.83],[.79,57.83],[.34,25.31],[1.52,25.31],[1.52,18.76],[.2,18.76]];

export function lennonCentre(T,buildings){
  const mat=lennonArt(T),m=exterior(T,buildings,mat);
  m.orient(lennon);
  const record=buildings.records.find(b=>b.id==='w917391339');
  if(record){record.rings=[world(footprint)];record.top=H}
  // Geometry, lights, paving edges and handrails share the same local grid.
  const run=(a,b,fn)=>{
    if(Math.hypot(b[0]-a[0],b[1]-a[1])<.001)return;
    const f=line(a,b);m.local(...a,f.angle,()=>fn(f.len));
  };
  function patch(points,y,material,tint=white){
    const g=new T.ShapeGeometry(new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-pi/2);
    if(typeof y==='function'){
      const p=g.attributes.position;
      for(let i=0;i<p.count;i++)p.setY(i,y(p.getX(i),p.getZ(i)));
      g.computeVertexNormals();y=0;
    }
    m.solid(g,0,y,0,1,1,1,tint,material);
  }
  function edge(points,h=.136,w=.116,col=0xc5bbaa,y=h/2){
    for(let i=1;i<points.length;i++)run(points[i-1],points[i],len=>m.box(len/2,y,0,len+.016,h,w,col));
  }
  const sheet=new T.PlaneGeometry().rotateX(-pi/2);
  function print(x,y,z,w,d,tile,tint=white,set=mat){
    m.solid(sheet,x,y,z,w,1,d,tint,set.decals,tile);
  }
  const kit={run,patch,edge,print};
  elevations(T,m,mat);
  m.finish('Yoko Ono Lennon Centre');
  relief(T,m);
  m.finish('Lennon Centre · projecting headers',148);
  const planting=linearPark(T,m,mat,kit);
  m.finish('Grove Street · linear park and lower court',210);
  terraces(T,m,mat,{...kit,...planting});
  m.finish('Tung Auditorium · elevated walk and plaza');
  oxfordJunction(T,m,mat,kit);
  m.finish('Oxford Street · Grove Street signals and approaches',242);
  return m.root;
}

function elevations(T,m,{faceBrick,flutes,art,paint,decals}){
  const {box,arc,local,slab,post,glass,face,label,obstacle,overhang,rod}=m;
  // Keep the illuminated lettering separate from the posters and road signs
  // on this atlas. The wash follows the recessed, fluted plinth around the bend.
  const lettering=decals.clone(),sign=new T.PlaneGeometry();
  lettering.userData.night='tungLetters';
  flutes.userData.night='tungPlinth';
  for(let x=1.7;x<20.16;x+=3.35)fixture(m.root,m.matrix,x,soffit-.1,1.18,'wash');
  for(const [x,z] of quarter(20.16,5.62,4.44,-1).filter((_,i)=>i===6||i===18))
    fixture(m.root,m.matrix,x,soffit-.1,z,'wash');
  for(let z=7.29;z<19.33;z+=3.35)fixture(m.root,m.matrix,24.6,soffit-.1,z,'wash');
  for(let z=3.52;z<18.5;z+=3.35)fixture(m.root,m.matrix,-.47,soffit-.1,z,'wash');
  for(const [x,z] of [[26.2,18.55],[.22,22.04]])fixture(m.root,m.matrix,x,4.65,z,'pool');
  // Facades run from left to right when viewed from the street.
  function wall(x,z,yaw,len,b,t,material=faceBrick,col=white,d=.27){
    local(x,z,yaw,()=>box(len/2,(b+t)/2,-d/2,len,t-b,d,col,material));
  }
  function bend(x,z,r,yaw,b,t,material,col=white){
    local(x,z,yaw,()=>arc(0,0,r,pi/4,b,t,.269,col,material,null,24));
  }
  function north(b,t,mat,col){
    wall(22,0,pi,21.98,b,t,mat,col);
    bend(22,5.1,5.1,3*pi/4,b,t,mat,col);
    wall(27.1,19.33,pi/2,14.23,b,t,mat,col);
  }
  north(soffit,H,faceBrick,white);
  north(H,H+.086,paint,0x383637);
  for(const y of [band-.29,band-.12,band+.06]){
    wall(22,-.023,pi,21.99,y,y+.057,faceBrick,0xe7c4ac);
    bend(22,5.1,5.123,3*pi/4,y,y+.057,faceBrick,0xe7c4ac);
    wall(27.123,19.33,pi/2,14.23,y,y+.057,faceBrick,0xe7c4ac);
  }
  const upper=[[.02,0],...front,[27.1,19.33],[1.55,19.33],[1.55,18.68],[.02,18.68]];
  const underside=new T.ShapeGeometry(new T.Shape(upper.map(([x,z])=>new T.Vector2(x,z))));
  m.solid(underside.rotateX(pi/2),0,soffit+.003,0,1,1,1,0xfffaf4);
  obstacle(12.3,1.1,24.6,2.2,H,soffit);
  obstacle(25.45,12.17,3.27,14.27,H,soffit);
  wall(20.16,1.85,pi,19.99,deck,soffit,flutes);
  bend(20.16,5.62,3.77,3*pi/4,deck,soffit,flutes);
  wall(23.93,19.33,pi/2,13.71,deck,soffit,flutes);
  for(const [x,z,a,w] of [[20.16,1.85,pi,19.99],[23.93,19.33,pi/2,13.71]])local(x,z,a,()=>{
    box(w/2,deck+.078,.009,w,.155,.088,steel);
    box(w/2,soffit-.051,.018,w,.091,.065,0x595451);
    overhang(w/2,soffit,.038,w,1.05);
  });
  // Pier carrying the white coat of arms, the expansion slot and the
  // uninterrupted pale base of the south auditorium.
  wall(30.63,29.71,pi/2,10.38,0,H+.13);
  wall(30.63,19.33,pi,.47,0,H+.13);
  wall(30.63,59.1,pi/2,27.92,3.19,H);
  wall(30.63,59.1,pi/2,27.92,0,3.19,paint,0xe3ded3);
  for(let z=31.18;z<59;z+=1.43)box(30.64,1.595,z,.021,3.19,.021,0x918b80);
  for(const [b,t,mat,col] of [[0,3.19,paint,0xe3ded3],[3.19,H,faceBrick,white],[H,H+.084,paint,ink]]){
    bend(26.75,59.1,3.88,pi/4,b,t,mat,col);
    wall(8.78,62.98,0,17.97,b,t,mat,col);
    wall(8.78,57.83,-pi/2,5.15,b,t,mat,col);
  }
  wall(30.63,59.1,pi/2,39.77,H,H+.084,paint,ink);
  wall(.79,57.83,0,7.99,0,H);
  local(7.27,57.83,0,()=>{
    box(0,1.39,.016,2.32,2.78,.122,ink);
    for(const x of [-.56,.56])box(x,1.36,.089,1.08,2.64,.04,0x545252);
    box(0,2.96,.41,2.86,.135,.84,ink);
    label('STAGE DOOR',0,1.88,.115,1.14,.164,white,false);
  });
  local(30.63,25,pi/2,()=>{
    for(const h of [15.38,16.22])box(0,h,.052,5.16,.038,.084,0x49352d);
    face(.036,15.93,.097,5.28,1.373,art.brand,0x412c28);
    face(0,15.985,.142,5.28,1.373,art.brand);
  });
  // Two lines of individual letters on stand-offs, also visible from Brett.
  for(const [x,z,a,y,w] of [[27.1,13.47,pi/2,7.58,9.78],[.03,6.23,-pi/2,7.62,9.52]])local(x,z,a,()=>{
    for(const d of [-.49,-.25,0,.24,.49])box(0,y+d,.085,w,.036,.12,0x443431);
    m.solid(sign,0,y,.184,w,w*.144,1,white,lettering,art.legend);
  });
  function glazing(w,b,t,cols,rows){
    const h=(t-b)/rows,p=w/cols;
    for(let j=0;j<rows;j++){
      const y=b+h*(j+.5);
      box(0,y,-.153,w,h,.12,j%3===0?0x344450:0x293c47);
      for(let i=0;i<cols;i++)glass(-w/2+(i+.5)*p,y,.009,p-.042,h-.042,0xcbe1ea);
      box(0,y-h/2,.016,w,.056,.094,black);
    }
    for(let i=0;i<=cols;i++)box(-w/2+i*p,(t+b)/2,.006,.058,t-b,.098,black);
  }
  function doors(w,n,y,height,opening){
    const p=w/n,leaf=opening/2;
    glazing(w,y+2.427,y+height,n,height>4?3:1);
    for(let i=0;i<n;i++){
      const x=(i+.5)*p-w/2;
      box(x,y+1.21,-.127,p,2.42,.18,0x263139);
      for(const s of [-1,1]){
        const X=x+s*leaf*.5;
        glass(X,y+1.19,.004,leaf-.036,2.27,0x96bdca);
        for(const h of [.045,2.34,2.409])box(X,y+h,.049,leaf+.014,.078,.105,ink);
        box(x+s*.018,y+1.19,.049,.036,2.38,.104,ink);
        box(x+s*(p*.5+leaf)/2,y+1.19,.049,p*.5-leaf,2.38,.104,ink);
        rod(x+s*.134,y+.74,.172,x+s*.134,y+1.45,.172,.019,steel);
        for(const h of [.74,1.45])rod(x+s*.134,y+h,.073,x+s*.134,y+h,.172,.019,steel);
        face(X,y+1.31,.079,.326,.137,art.auto);
        for(let j=-2;j<=2;j++)post(X+j*.124,y+.97,.036,.026,.045,steel);
      }
      box(x,y+2.404,.122,.27,.081,.081,black);
    }
    box(0,y+.009,.127,w,.021,.25,steel);
  }
  local(28.63,19.33,pi,()=>{
    glazing(3.06,soffit,H,2,7);
    for(const h of [9.14,13.14]){
      box(0,h,-.061,3,.098,.069,steel);
      for(let j=-9;j<=9;j++)box(j*.149,h+.44,-.06,.019,.787,.036,steel);
      box(0,h+.852,-.064,3,.058,.048,steel);
    }
    const light=new T.CircleGeometry(1,16);
    for(const y of [8.82,12.84,16.83])m.solid(light,.68,y,-.057,.283,.081,1,0xfffce8);
  });
  local(30.43,30.445,pi/2,()=>glazing(1.48,0,H,1,9));
  for(const z of [31.51,42.7,54.83])box(30.642,10.914,z,.024,15.45,.024,0xb19283);
  for(const z of [29.71,31.18])box(30.47,H/2,z,.32,H,.087,ink);
  local(25.52,19.33,pi,()=>doors(3.18,2,deck,soffit-deck,1.44));
  local(27.916,19.33,pi,()=>glazing(1.612,deck,soffit,1,2));
  local(29.59,19.33,pi,()=>{
    doors(1.74,1,ground,2.55,1.53);
    glazing(1.74,ground+2.55,soffit,1,2);
  });
  for(const z of [6.26,10.59,15.12,18.07])post(25.7,soffit-.019,z,.242,.04,0xfff9e1);

  // Recessed, four-bay entrance on the plaza.
  wall(.03,0,-pi/2,18.76,soffit,H);
  wall(.2,1.85,-pi/2,16.65,deck,soffit,flutes);
  wall(.03,0,-pi/2,1.85,deck,soffit);
  wall(.03,18.76,-pi/2,6.55,8.06,H);
  wall(.03,18.76,0,1.5,deck,8.06);wall(1.53,25.31,pi,1.5,deck,8.06);
  for(const [z,side] of [[18.76,1],[25.31,-1]]){
    local(.52,z,side===1?0:pi,()=>{
      m.solid(new T.CylinderGeometry(.073,.161,.201,12),0,4.76,.079,1,1,1,steel);
      post(0,4.664,.078,.146,.027,0xfff3cc);
    });
  }
  box(.77,8.07,22.035,1.5,.047,6.55,0x935745,faceBrick);
  local(1.52,22.035,-pi/2,()=>doors(6.55,4,deck,6.33,1.45));
  local(.334,25.31,-pi/2-.014,()=>{
    box(16.261,H/2,-.142,32.522,H,.284,white,faceBrick);
    for(const [x,w,b,h,n] of [[5.5,9.82,2.1,2.97,6],[5.5,9.82,5.62,2.44,6],[18.48,4.51,3.6,4.46,3]]){
      local(x,.173,0,()=>glazing(w,b,b+h,n,2));
    }
    for(let i=0;i<32;i++)box(27.4,2.36+i*.084,.036,6.67,.051,.109,ink);
  });
  wall(.34,25.31,pi,.31,0,H);
  // Membrane, metal perimeter, longitudinal rooflight and screened plant.
  slab([[.03,0],...front,[27.1,19.33],[30.63,19.33],...back,[8.78,62.98],
    [8.78,57.83],[.79,57.83],[.34,25.31],[.03,25.31]],H,.149,0x55565a);
  for(const [x,z,w,d] of [[.104,12.66,.172,25.32],[.55,41.57,.52,32.55],[4.736,57.77,7.97,.15],
    [15.65,19.44,29.48,.164],[15.67,31.24,29.46,.164],[30.49,24.56,.27,10.5]])
    box(x,H+.093,z,w,.189,d,0x494844);
  box(14.72,H+.192,25.16,3.01,.384,10.98,steel);
  for(let i=0;i<9;i++)box(14.72,H+.385,20.34+1.2*i,2.846,.074,1.13,0x667e88);
  box(4.26,H+.4,37.69,6.38,.8,34.91,0x686966);
  for(const [x,z,w,d,h] of [[3,28.8,2.34,10.2,1.54],[5.8,33.29,2.16,16.25,1.71],
    [3.31,42.12,1.86,9.2,1.22],[5.12,49.22,3.22,4.9,1.53]]){
    box(x,H+h/2+.62,z,w,h,d,0x979a99);
    for(let i=1;i<d;i+=1.8)box(x,H+h+.64,z-d/2+i,w*.71,.074,1.17,0x444848);
  }
  for(const x of [1,7.56])for(let i=0;i<10;i++)box(x,H+.87+i*.133,37.69,.15,.101,35,0x868582);
}

// The header pairs alternate by half a module every fourth course.
// Open backs keep the high relief cheap. Carry the bond through the two
// tangents rather than stacking a vertical seam at the start of each curve.
function relief(T,{solid,local}){
  const g=new T.BoxGeometry(),shade=new T.PlaneGeometry();
  g.setIndex(Array.from(g.index.array).slice(0,30));
  const start=band+.348;
  function panel(length,point){
    for(let row=0;row<21;row++){
      for(let x=.129+.236*(row%2);x<length-.074;x+=.472){
        const [u,z,yaw]=point(x);
        const y=start+row*.32;
        local(u,z,yaw,()=>{
          // The headers shadow their bed joint even on the shaded elevations.
          solid(shade,.032,y-.041,.006,.153,.19,1,0x673728);
          solid(g,0,y,.021,.112,.151,.12,row%3?0xbe7650:0xb36743);
        });
      }
    }
  }
  const a=5.1*pi/2;
  panel(22+a+14.23,d=>{
    if(d<22)return [d,0,pi];
    const t=(d-22)/5.1;
    if(t<pi/2)return [22+5.1*Math.sin(t),5.1-5.1*Math.cos(t),pi-t];
    return [27.1,5.1+d-22-a,pi/2];
  });
  panel(27.92+3.88*pi/2+17.97,d=>{
    if(d<27.92)return [30.63,31.18+d,pi/2];
    const t=(d-27.92)/3.88;
    if(t<pi/2)return [26.75+3.88*Math.cos(t),59.1+3.88*Math.sin(t),pi/2-t];
    return [26.75-(d-27.92-3.88*pi/2),62.98,0];
  });
  panel(25.31,z=>[.03,z,-pi/2]);
}
