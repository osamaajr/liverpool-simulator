// The western stair, seat backs, avenue and name wall are concentric in plan.
// Bearings run clockwise from north. The Reilly terrace closes the west end.
import {walkableSurface,rng} from '../geom.js';
import {surface} from '../garden.js';
import {exterior} from './exterior.js';
import {umbrellaWalk} from './umbrella-walk.js';
import {polar,wall,treeRadius,endPost,lightColumn} from './square-bay.js';

const first=-.119,last=.646;
const gardenRadius=a=>32.77-1.34*Math.pow(Math.max(0,a)/last,2);
const arcPoints=(a,b,r,n=48)=>Array.from({length:n+1},(_,i)=>{
  const t=a+(b-a)*i/n;return polar(t,r(t));
});
export const squareGreen=[...arcPoints(first,last,gardenRadius),...arcPoints(last,first,()=>30.07)].flat();
export const avenueTrees=[.155,.267,.381,.489].map((a,i)=>[...polar(a,treeRadius),[.92,1.01,.98,.94][i]]);

function paving(T,root){
  const {band,heightAt}=walkableSurface();
  const stone=[],turf=[],colors=[],uv=[],base=.024;
  const at=(a,r,h)=>{const [x,z]=polar(a,r);return [x,h,z]};
  function strip(p,q,r,s,col,along=false){
    band(stone,p,q,r,s);
    const c=new T.Color(col);
    for(const v of [p,q,r,p,r,s]){
      colors.push(c.r,c.g,c.b);
      const [x,y,z]=v;
      if(along)uv.push(Math.atan2(x-91,92-z)*31,Math.hypot(x-91,z-92)+y);
      else uv.push(.9965*x-.083*z,-.083*x-.9965*z);
    }
  }
  // The upper walk falls gently to both kerbs. The risers disappear into
  // level paving before the diagonal route from the crossing to the lawn.
  function section(a){
    const s=Math.sin(a),c=Math.cos(a);
    const outside=Math.min(41,32.13/Math.max(.01,-s-.084*c),39.8/Math.max(.01,c-.084*s));
    const h=.405*T.MathUtils.smoothstep(a,-1.363,-1.162)*(1-T.MathUtils.smoothstep(a,-.788,-.333));
    const p=(r,f=0)=>at(a,r,h*f);
    const points=[p(28.52),p(28.67),p(29.95),p(30.08)];
    for(let j=1;j<=3;j++){
      const r=30.08+.41*(j-1);
      points.push(p(r,j/3),p(r+.055,j/3),p(r+.41,j/3));
    }
    points.push(p(31.51,1),p(32.59,1),p(32.72,1),p(outside));
    return points;
  }
  const tones=[0xc5d0dd,0xe4eaf3,0xbbc4cd];
  for(let j=0;j<3;j++)tones.push(0x92827b,0xfffcf5,0xece8e4);
  tones.push(0xc1c5cd,0x7d8188,0xc6c6c6,0xfff8ee);
  let prev=section(-1.363);
  for(let i=1;i<=112;i++){
    const next=section(-1.363+1.103*i/112);
    for(let j=0;j<tones.length;j++)strip(prev[j],next[j],next[j+1],prev[j+1],tones[j],j!==tones.length-1);
    prev=next;
  }
  // Continue the grey border round the paving and seat backs. Leave an
  // angled cut across it for the way in from the pedestrian crossing.
  for(let i=0;i<72;i++){
    const a=first+(last-first)*i/72,b=first+(last-first)*(i+1)/72;
    const A=gardenRadius(a),B=gardenRadius(b);
    strip(at(a,28.49,0),at(b,28.49,0),at(b,29.93,0),at(a,29.93,0),0xcfd2d6,true);
    strip(at(a,30.07,0),at(b,30.07,0),at(b,30.21,.093),at(a,30.21,.093),0xc3b9ab,true);
    band(turf,at(a,30.21,.093),at(b,30.21,.093),at(b,B-.135,.093),at(a,A-.135,.093));
    strip(at(a,A-.135,.093),at(b,B-.135,.093),at(b,B,.093),at(a,A,.093),0xe0d9cc,true);
    strip(at(a,A,.093),at(b,B,.093),at(b,B,0),at(a,A,0),0x938d8a,true);
  }
  for(const [a,b] of [[first,first+.004],[last,last-.004]]){
    const end=gardenRadius(a);
    strip(at(a,30.1,.094),at(a,end,.094),at(b,end,.094),at(b,30.1,.094),0xe0d9cc);
    strip(at(a,30.1,0),at(a,end,0),at(a,end,.094),at(a,30.1,.094),0x938d8a);
  }
  // The grey paving band continues past the wall towards the crossing.
  for(const [start,end,r,w] of [[.019,.528,treeRadius,.33],[-.19,wall.crossing,wall.radius-.24,.46]]){
    for(let i=0;i<54;i++){
      const a=start+(end-start)*i/54,b=start+(end-start)*(i+1)/54;
      strip(at(a,r-w/2,0),at(b,r-w/2,0),at(b,r+w/2,0),at(a,r+w/2,0),0xc4cbd0,true);
    }
  }
  for(let i=0;i<9;i++){
    const a=-.26+.141*i/9,b=-.26+.141*(i+1)/9;
    strip(at(a,28.52,0),at(b,28.52,0),at(b,31.48,0),at(a,31.48,0),0xdae2e6,true);
  }
  for(const [positions,mat] of [[stone,surface(false,'granite')],[turf,surface(true)]]){
    const g=new T.BufferGeometry();
    const tex=positions===stone?uv:[];
    if(positions===stone){
      mat.vertexColors=true;
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    }else for(let i=0;i<positions.length;i+=3)tex.push(positions[i],-positions[i+2]);
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
    g.computeVertexNormals();
    const mesh=new T.Mesh(g.translate(0,base,0),mat);
    mesh.name=positions===stone?'University Square · curved steps and upper walk':'Brownlow Hill · crescent lawn';
    root.add(mesh);
  }
  return (x,z)=>x<55||x>111||z<51||z>87?0:heightAt(x,z);
}

// Fixed joints keep the same wall and collision geometry on every platform.
const joints=[0,.173,.379,.654,.839,1];
function squareInscription(T,{canvas,texture}){
  const w=2048,h=224,g=canvas(w,h),grain=rng(1953);
  const wash=g.createLinearGradient(0,0,0,h);
  wash.addColorStop(0,'#b0ada7');wash.addColorStop(.83,'#a7a6a2');wash.addColorStop(1,'#85837e');
  g.fillStyle=wash;g.fillRect(0,0,w,h);
  // A lit lower lip and a shadow along the upper cut suggest incised lettering.
  g.font='148px "Times New Roman",serif';
  // UNIVERSITY SQUARE as read from Brownlow Hill, one run per block.
  ['UN','IVER','SITY S','QUA','RE'].forEach((run,i)=>{
    const start=w*joints[i]+(i===0?112:10),end=w*joints[i+1]-(i===4?112:10);
    const widths=[...run].map(c=>g.measureText(c).width);
    const length=widths.reduce((a,b)=>a+b)+19*(run.length-1);
    g.save();g.translate(start,0);g.scale((end-start)/length,1);
    for(const [j,c] of [...run].entries()){
      for(const [dy,ink] of [[3,'#dedbd2'],[-2,'#454642'],[0,'#656661']]){
        g.fillStyle=ink;g.fillText(c==='Q'?'O':c,0,152+dy);
        if(c==='Q'){
          // The cut tail of the Q sweeps under the following U.
          g.beginPath();g.moveTo(43,151+dy);
          g.bezierCurveTo(74,189+dy,122,186+dy,151,177+dy);
          g.bezierCurveTo(112,180+dy,84,177+dy,62,151+dy);g.fill();
        }
      }
      g.translate(widths[j]+19,0);
    }
    g.restore();
  });
  const stone=g.getImageData(0,0,w,h),pixels=stone.data;
  for(let k=0;k<pixels.length;k+=4){
    const fleck=(grain()-.5)*36;
    pixels[k]+=fleck;pixels[k+1]+=fleck;pixels[k+2]+=fleck;
  }
  g.putImageData(stone,0,0);
  return new T.MeshLambertMaterial({map:texture(g),vertexColors:true,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
}

export function universitySquare(T,buildings,materials){
  const {sit,root,local,finish,arc,box,post,rod,solid,obstacle,contact}=exterior(T,buildings,materials);
  const floor=buildings.squareFloor=paving(T,root);
  const rand=rng(1928),iron=0x313840,trim=0x989e9e,cream=0xe8e3d6;
  const radial=(a,r,draw)=>local(...polar(a,r),-a,draw);
  // Concrete seat backs flare towards the lawn. Build each cast section
  // separately so the returns and expansion joints are visible in profile.
  function seatWall(start,end,r,count){
    const step=(end-start)/count,h=.926;
    for(let j=0;j<count;j++){
      const a=start+(j+.5)*step;
      local(91,92,Math.PI-a,()=>{
        const sweep=step/2-.00039;
        const band=(d,b,t,w,col)=>arc(0,0,r+d,sweep,b,t,w,col,materials.paint,null,8);
        band(.123,.019,.121,.336,0x88837b);
        band(.16,.118,h-.284,.39,j%2?0xb2ac9f:0xc2bdb1);
        for(let k=0;k<5;k++){
          const flare=.005*k*k;
          band(.16+flare,h-.285+k*.05,h-.234+k*.05,.39+flare,j%2?0xb9b3a7:0xc5beb3);
        }
        band(.252,h-.039,h,.493,0xd5d2c8);
        band(-.163,.121,.432,.435,0xb0a89c);
        band(-.16,.43,.48,.494,0xd7d1c5);
        for(let k=0;k<5;k++)band(-.176-.09*k,.48,.512,.081,0xa57246);
      });
      for(const t of [-.33,0,.33])radial(a+t*step,r,()=>{
        const w=r*step/3+.016;
        obstacle(0,-.013,w,.475,h);
        sit(0,.512,.41,w);
        obstacle(0,.42,w,.446,.512);
        contact(0,.035,.43,w+.32,.57);
      });
    }
  }
  seatWall(-.115,.11,30.07,3);
  seatWall(.156,.439,30.07,4);
  seatWall(.474,.642,30.07,2);

  // The taller marker behind the scooters has five upright blocks and no seat.
  const engraving=squareInscription(T,materials),{radius,depth,alsop,crossing}=wall,top=.99;
  const span=alsop-crossing,mid=radius-depth/2;
  for(let i=0;i<joints.length-1;i++){
    const u=joints[i],width=joints[i+1]-u,angle=alsop-span*(u+width/2);
    const sweep=span*width/2-.008/radius;
    local(91,92,Math.PI-angle,()=>{
      arc(0,0,radius,sweep,0,top-.016,depth,0xaaa8a2,materials.paint,null,8);
      arc(0,0,radius-.012,sweep,top-.016,top,depth-.024,0xbcbab4,materials.paint,null,8);
      arc(0,0,radius,sweep,0,top-.016,.01,0xffffff,engraving,[u,0,width,1],8);
    });
    const step=span*width/3;
    for(const offset of [-step,0,step])local(...polar(angle+offset,mid),Math.PI-angle-offset,()=>{
      obstacle(0,0,mid*step+.012,depth,top);
      contact(0,.032,depth/2-.01,mid*step+.02,.29);
    });
  }
  for(const [x,z] of avenueTrees){
    local(x,z,.084,()=>{
      box(0,.028,0,1.08,.037,1.08,0x6b6454);
      for(const sign of [-1,1]){
        box(sign*.538,.046,0,.04,.022,1.11,trim);
        box(0,.046,sign*.538,1.11,.022,.04,trim);
        for(let j=0;j<6;j++)box(sign*(.218+.056*j),.049,0,.032,.018,1.055,0x3d4141);
      }
      contact(0,.054,-.54,1.18,1.084);
    });
  }
  const bloom=new T.IcosahedronGeometry(1,0);
  for(let i=0;i<228;i++){
    const a=[-.016,.152,.368,.557][i%4]+(rand()-.5)*.112;
    const r=30.49+(gardenRadius(a)-30.81)*(.24+.52*rand());
    const [x,z]=polar(a,r),y=.167+.096*rand();
    solid(bloom,x,y,z,.115,.103,.132,i%2?0x446a29:0x71913b);
    solid(bloom,x,y+.11,z,.062,.048,.063,[0xe95650,0xfff1c6,0xfc8194][i%3]);
  }
  // Amber reflectors and steel bands appear on the outside of the arc.
  for(let i=0;i<12;i++){
    const a=-1.094+i*.074,[x,z]=polar(a,33.04),y=floor(x,z);
    post(x,y+.477,z,.079,.936,iron);
    post(x,y+.807,z,.081,.039,trim);
    post(x,y+.949,z,.084,.038,0x404851);
    obstacle(x,z,.154,.154,y+.97);
  }
  // A single short bollard stands off the Alsop return. The full-height
  // light columns begin beyond the trees on the crossing side.
  local(...endPost,-alsop,()=>{
    post(0,.445,0,.112,.89,iron);
    post(0,.887,0,.116,.024,0x454d54);
    post(0,.046,0,.126,.064,0x262d32);
    obstacle(0,0,.224,.224,.90);
  });
  // The darker setts start at the first timber upright under the umbrellas.
  local(110.55,55.78,-.053,()=>{
    box(0,.021,0,2.4,.009,2.88,0x726d66);
    const setts=[0x88827a,0x928b80,0x8b857e,0x968f85];
    for(let i=0;i<10;i++)for(let j=0;j<12;j++)
      box((i-4.5)*.24,.026,(j-5.5)*.24,.231,.006,.231,setts[(i*3+j*j+i*j)%4]);
  });
  // Keep the inspection covers flush with the flags and line up the pairs
  // of yellow kerb marks with the Brownlow Hill tangent in streets.js.
  local(50.8,50.9,Math.atan2(5.2,62.1),()=>{
    for(const s of [43.1,47.88,52.18,56.55]){
      for(const dx of [-.09,.09])box(s+dx,.074,4.18,.083,.005,.2,0xd6bd5e);
    }
    box(50.13,.021,4.83,1.86,.008,.89,0x655f57);
    for(let i=-1;i<=1;i++){
      box(50.13+i*.61,.025,4.83,.594,.006,.838,0xb5aa98);
      for(const dz of [-.343,.343])box(50.13+i*.61,.03,4.83+dz,.082,.006,.026,0x514d48);
    }
    box(56.46,.021,6.9,.61,.011,1.28,0x585859);
    for(let i=0;i<2;i++)box(56.46,.026,6.59+i*.62,.567,.008,.598,0x888784);
    box(56.46,.022,6.03,.32,.01,.31,iron);
    for(let i=-2;i<=2;i++)box(56.46+.059*i,.029,6.03,.019,.007,.295,0x757779);
  });
  for(const [x,z] of [[59.76,74.2],[64.58,64.71],[72.35,58.74],[81.42,56.04],[86.06,54.92],lightColumn]){
    const y=floor(x,z);
    post(x,y+2.006,z,.116,4.002,iron);
    post(x,y+5.149,z,.115,2.303,0xf5f5ec);
    for(let j=0;j<4;j++)post(x,y+3.798+.053*j,z,.12,.022,trim);
    post(x,y+6.332,z,.13,.08,iron);
    obstacle(x,z,.225,.225,6.4);
  }
  for(const [x,z] of [[86.59,62.37],polar(.132,30),polar(.457,30),[108.4,68.42]]){
    post(x,.539,z,.28,1.021,0x545b63);
    post(x,1.041,z,.333,.152,0x414851);
    post(x,1.138,z,.313,.065,0x697079);
    box(x,.92,z,.37,.139,.502,0x17222d);
    obstacle(x,z,.55,.55,1.16);
  }
  local(85.65,61.82,-.46,()=>{
    box(0,.053,0,.467,.067,.59,0x172a58);
    rod(0,.056,.186,0,.954,-.027,.067,0x153374);
    const tilt=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.31);
    solid(new T.BoxGeometry(),0,1,0,.717,.049,.462,0x304883,materials.paint,null,tilt);
    solid(new T.BoxGeometry(),0,1.025,-.01,.676,.011,.414,cream,materials.paint,null,tilt);
    obstacle(0,0,.42,.376,1.09);
  });
  finish('University Square · seating, lighting and planting',172);
  root.add(umbrellaWalk(T,buildings,materials));
  return root;
}
