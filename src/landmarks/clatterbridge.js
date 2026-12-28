import {line} from './exterior.js';
import {reflectPanes} from './glazing.js';
import {road} from './pembroke-plan.js';

export const clatterbridgeId='w780654934';
const silver=0xb2bdbf,pi=Math.PI,frame=0x334752,pale=0xc7d8d8;
// The bounding planes cut the inclined terraces across the mapped outline.
// They follow the successive ~21, 26, 30 and 35 m ledges in the EA DSM.
export function upperFloor(ring,left){
  const out=[];
  const distance=([x,z])=>x-left-.128*(z+252);
  for(let j=0;j<ring.length;j++){
    const a=ring[j],b=ring[(j+1)%ring.length],da=distance(a),db=distance(b);
    if(da>=0)out.push(a);
    if((da>=0)!==(db>=0)){
      const t=da/(da-db);
      out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
    }
  }
  return out;
}

function curtain(T,mat){
  const g=mat.canvas(768,512);
  for(let j=0;j<6;j++){
    const x=j*128;
    const gradient=g.createLinearGradient(0,0,0,512);
    const c=j<3?['#ebf8f7','#bddcdf','#478398','#265569','#4b8190','#c6edef','#ebffff']:
      j===3?['#b9d4d6','#bfdbde','#cce2df','#bcdbdd','#afd0d6','#aecfd1','#abd1d6']:
      j===4?['#369aac','#26b2bf','#28a4bb','#2a9baf','#2294aa','#22a8b3','#238da9']:
        ['#465863','#33484e','#223740','#314345','#162b32','#264245','#1b323a'];
    c.forEach((v,i)=>gradient.addColorStop([0,.19,.23,.52,.74,.79,1][i],v));
    g.fillStyle=gradient;g.fillRect(x,0,128,512);
    if(j===1||j===2){
      g.fillStyle='#b4c8c734';g.fillRect(x,115,123,j*96);
      for(let k=0;k<j*12;k++)g.fillRect(x,115+k*8,128,1.82);
    }
    if(j<3||j===5){
      g.fillStyle='#eeffde88';g.fillRect(x+13,145,68,3);
    }
    g.fillStyle='#1b303e';g.fillRect(x,0,3,512);g.fillRect(x,0,128,5);
    g.fillStyle='#d0eceb94';g.fillRect(x+3,0,2,512);
    if(j!==5)for(const y of [102,396]){
      g.fillStyle='#2d424f';g.fillRect(x,y,128,3);
    }
  }
  return reflectPanes(new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true}),[],.148,1.87);
}

export function clatterbridge(T,m,mat,buildings,heightAt){
  const {box,obstacle,orient,rod,slab,solid,finish,matrix,label}=m;
  const rec=buildings.records.find(b=>b.id===clatterbridgeId),r=rec.rings[0];
  // Recess the lobby under the glazed nose. Keep the upper footprint for
  // the cantilever and use its piers as individual ground-level obstacles.
  const base=heightAt(83,-240),deck=5.41,lobby=[[87,-246.24],[85.23,-252.86],[89,-262.5],
    ...r.slice(6,-1),[154.6,-219.9],[121.47,-232.73]];
  const glass=curtain(T,mat),plane=new T.PlaneGeometry();
  const top=42.83;
  rec.base=base+deck-.38;rec.top=base+top;
  const X=lobby.map(a=>a[0]),Z=lobby.map(a=>a[1]);
  buildings.grid.add({rings:[lobby],base:base-2,top:base+deck},Math.min(...X),Math.min(...Z),Math.max(...X),Math.max(...Z));
  function frameAt(f){
    orient(f);matrix.elements[13]=base;
  }
  function skin(ring,lo,hi,level){
    matrix.identity();
    slab(ring,base+hi,hi-lo,level<0?0x324850:0x9baeb0);
    slab(ring,base+hi+.018,.07,0x626f72);
    for(let i=0;i<ring.length;i++){
      const a=ring[(i+1)%ring.length],b=ring[i],f=line(a,b),w=f.len;
      frameAt(f);
      const n=Math.max(1,Math.round(w/1.505)),step=w/n;
      for(let j=0;j<n;j++){
        const x=(j+.5)*step,[X,Z]=f.xy(x,0),core=Z> -239&&X>=107.1+.128*(Z+252)&&X<119.4+.128*(Z+252);
        const k=level<0?5:core?4:level>=7||((level>=3||X>87)&&j%3===2)?3:(j+level+i)%3;
        if(Z>-252&&X<155)box(j*step,(lo+hi)/2,.066,.054,hi-lo,.086,frame);
        solid(plane,x,(lo+hi)/2,.029,step+.011,hi-lo,1,0xffffff,glass,[(k*128+.3)/768,.001,127.2/768,.998]);
      }
      box(w/2,hi,.039,w+.053,.058,.105,frame);
    }
  }
  skin(lobby,-1.23,deck,-1);
  // Interpolate the surveyed curve to avoid corners between glass panels.
  const bow=[];
  for(let i=0;i<5;i++){
    const b=r[i],c=r[i+1],a=r[i-1]??r.at(-1),d=r[i+2];
    const mid=b.map((x,j)=>(9*(x+c[j])-a[j]-d[j])/16);
    bow.push(b,i===0||i===4?[(b[0]+c[0])/2,(b[1]+c[1])/2]:mid);
  }
  const ring=[...bow,...r.slice(5)];
  const levels=[deck,10.15,14.89,19.63,24.07,28.51,32.95,37.39,41.83];
  const terraces=[0,0,0,85.78,91.82,97.89,107.2,107.2];
  for(const [k,left] of terraces.entries()){
    const upper=left?upperFloor(ring,left):ring;
    skin(upper,levels[k],levels[k+1],k);
    if(k<2)continue;
    const h=levels[k+1];
    for(let i=0;i<upper.length;i++){
      const f=line(upper[(i+1)%upper.length],upper[i]),[x,z]=f.xy(f.len/2,0);
      if(x>110+.13*(z+252)||f.len>52||k>=6)continue;
      frameAt(f);
      const w=f.len,guard=k===2&&x<82.1?3.97:1.34;
      box(w/2,h+.093,0,w,.171,.234,pale);
      m.glass(w/2,h+guard/2,0,w,guard,0xbbdfe6);
      box(w/2,h+guard,0,w+.022,.061,.083,frame);
      const n=Math.ceil(w/1.6);
      for(let j=0;j<n;j++)box(j*w/n,h+guard/2,0,.055,guard,.065,pale);
    }
  }
  matrix.identity();
  box(141,base+42.25,-253,28.7,1.16,12.5,0x8f9898);
  // Recessed front doors, strong vertical supports and the splayed struts.
  const f=line(r[0],r.at(-1)),entrance=line(lobby.at(0),lobby.at(-1));
  frameAt(f);
  // The outer glass windbreak has one continuous sloping cap across the
  // stepped roof gardens. Clip each sheet to the ledge it stands on.
  const clip=x=>{const [X,Z]=f.xy(x,0);return X-.128*(Z+252)};
  const start=clip(0),slope=clip(1)-start;
  const cap=x=>23.6+.563*x;
  for(let k=2;k<6;k++){
    const a=k===2?0:(terraces[k]-start)/slope,b=(terraces[k+1]-start)/slope;
    const n=Math.ceil((b-a)/1.53),h=levels[k+1];
    for(let j=0;j<n;j++){
      const x=a+j*(b-a)/n,u=a+(j+1)*(b-a)/n;
      const panel=plane.clone(),pos=panel.attributes.position;
      pos.setY(0,cap(x)-h);pos.setY(1,cap(u)-h);
      pos.setY(2,0);pos.setY(3,0);
      solid(panel,(x+u)/2,h,.051,u-x,1,1,0xb1ced4,mat.panes,[0,0,1,1]);
      box(x,(h+cap(x))/2,.061,.079,cap(x)-h,.078,pale);
    }
    rod(a,cap(a),.061,b,cap(b),.061,.091,pale);
    box((a+b)/2,h+.091,.073,b-a,.18,.181,pale);
  }
  const crown=upperFloor(ring,terraces.at(-1)),tower=line(crown[0],crown.at(-1));
  frameAt(tower);
  const cx=tower.len-3.12;
  for(const [r,a] of [[1.29,.11],[.808,-.19]])
    solid(new T.TorusGeometry(r,.109,6,31,1.61*pi).rotateZ(a*pi),cx,39.27,.139,1,1,1,frame);
  frameAt(f);
  for(const x of [1.65,7.93,16,24.38,32.79,39.13,48.8,56.25,65.21,73.21]){
    const lo=heightAt(...f.xy(x,-1.62))-base;
    const spread=x<16?1.151:x===24.38?-1.19:x===32.79?1.19:0;
    rod(x,lo-.15,-1.62,x-spread,deck,-1.62,.303,0xd5d7cf);
    obstacle(x,-1.62,.589,.589,base+deck,base+lo-.25);
  }
  // The dark brick panel is on the recessed wall under the glass,
  // clear of both the windbreak above and the columns at the kerb.
  const panel=line(lobby.at(-1),lobby.at(-2));
  frameAt(panel);
  const bottom=heightAt(...panel.xy(7,.27))-base;
  box(7,(bottom+deck)/2,.137,10.78,deck-bottom+.05,.22,0x494846,mat.brick);
  box(7,bottom+.219,.255,10.79,.439,.061,0x323537);
  for(const [r,a] of [[.781,.11],[.526,-.19]])
    solid(new T.TorusGeometry(r,.062,5,30,1.61*pi).rotateZ(a*pi),4.018,bottom+2.73,.295,1,1,1,0xdddcd4);
  for(const [j,name] of ['The Clatterbridge','Cancer Centre'].entries())
    label(name,7.82-j*.49,bottom+3.041-j*.607,.315,5.19-j*.98,.477,0xf4f2e9,false);
  obstacle(7,.17,10.781,.26,base+deck,base+bottom-.14);
  frameAt(entrance);
  for(const x of [6.11,8.84,11.57,14.3]){
    const lo=heightAt(...entrance.xy(x,0))-base;
    box(x,lo+1.619,.095,2.7,3.25,.181,0x1e383e);
    for(const j of [-1,0,1])box(x+j*1.31,lo+1.6,.204,.081,3.27,.069,silver);
    box(x,lo+1.185,.212,2.647,.092,.063,pale);
    box(x,lo+3.24,.213,2.697,.113,.09,pale);
  }
  // Pale band at eye level on the revolving door screens, and a dark
  // recessed soffit with a row of lights visible from the crossing.
  box(10.19,3.59,.42,11.46,.39,.927,frame);
  for(let j=0;j<8;j++){
    box(5.43+j*1.36,1.55,.256,1.17,.036,.026,pale);
    box(5.43+j*1.36,3.379,.59,.579,.059,.108,0xfff5ce);
  }
  frameAt(f);
  for(let j=0;j<18;j++){
    box(2.71+3.86*j,deck-.025,-3.067,3.78,.073,5.93,0x3b4648);
    for(const v of [-1,-4.45])box(2.58+3.86*j,deck-.07,v,.649,.043,.257,0xffffef);
  }
  // The eastern end of the colonnade is screened by dark brickwork.
  // Return it into the recessed lobby, leaving the entrance walk clear.
  const end=f.xy(f.len-.19,-.57),startWall=f.xy(52.85,-.57);
  for(const side of [line(startWall,end),line(end,lobby.at(-2))]){
    frameAt(side);
    const w=side.len,lo=Math.min(...[0,w].map(u=>heightAt(...side.xy(u,0))))-base-.12;
    box(w/2,(lo+4.12)/2,0,w+.12,4.12-lo,.34,0x47474b,mat.brick);
    box(w/2,4.16,0,w+.18,.104,.41,0x939897);
    obstacle(w/2,0,w+.12,.34,base+4.22,base+lo);
  }
  // The stair return beside the link has vertical metal panels and a
  // narrow stack of lights. It is not part of the main curtain wall.
  const core=line(r.at(-3),r.at(-4));
  frameAt(core);
  const w=core.len;
  box(w/2,13.32,.15,w+.12,20.5,.36,0xaaaeb2);
  for(let j=1;j<8;j++)box(j*w/8,13.32,.341,.021,20.49,.016,0x747c81);
  for(const y of [4.43,9.13,13.83,18.53,23.23])box(w/2,y,.348,w+.1,.046,.023,0x797f82);
  box(1.27,13.67,.379,1.37,18.21,.098,frame);
  for(let j=0;j<11;j++){
    box(1.27,5.41+j*1.646,.444,1.18,1.564,.048,j%3?0x738e93:0x4a636b);
    box(1.27,6.22+j*1.646,.469,1.245,.048,.056,silver);
  }
  obstacle(w/2,.17,w+.12,.43,base+23.57,base+3.07);
  const [x,z]=road(69.53,-10.61);
  matrix.makeRotationY(.24).setPosition(x,heightAt(x,z),z);
  box(0,1.926,0,2.331,3.92,.352,0x515c62);
  solid(new T.TorusGeometry(.552,.055,6,32,1.69*pi).rotateZ(.171*pi),0,2.633,.19,1,1,1,pale);
  for(const [j,name] of ['The Clatterbridge','Cancer Centre','Liverpool'].entries())
    label(name,0,1.623-j*.296,.203,[1.935,1.637,.99][j],.175,0xffffff,false);
  obstacle(0,0,2.33,.372,heightAt(x,z)+3.97,heightAt(x,z)-.32);
  finish('Clatterbridge Cancer Centre · glazed terraces and colonnade');
}
