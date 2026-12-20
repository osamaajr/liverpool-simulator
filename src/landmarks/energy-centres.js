// Levitt Bernstein's sawtooth plant at Dover Street and the former
// infirmary boiler house further north. Both stand west of Ashton Street.
import {exterior,line} from './exterior.js';
import {surfaces} from './surfaces.js';

export const ids=['w78388402','w42737358'];
const steel=0xb8bfc0,iron=0x24262c,lead=0x48505b,terra=0xb45336,soot=0x714437;

export default function power(T,data,buildings,heightAt){
  const mat=surfaces(T),m=exterior(T,buildings,mat);
  const {root,box,orient,local,profile,piece,glass,rod,post,solid,finish,matrix}=m;
  const [plant,old]=ids.map(id=>buildings.records.find(b=>b.id===id));
  const brick=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,mat.brick);
  const pi=Math.PI;
  function frame(edge,base){
    orient(edge);matrix.elements[13]=base;
  }
  const r=plant.rings[0],east=line(r[1],r[0]),south=line(r[2],r[1]);
  const L=east.len,D=south.len,pitch=L/5,base=heightAt(36,-95);
  plant.top=base+11.1;
  frame(east,base);
  box(L/2,.77,-D/2,L,4.86,D,0x343034);
  box(L/2,5.97,-D/2,L-1.6,5.56,D-.3,0x202432);
  const roof=[[0,3.1],[L,3.1],[L,8.32]];
  for(let i=4;i>=0;i--)roof.push([(i+.5)*pitch,10.94],[i*pitch,8.32]);
  profile(roof,-D+.19,D-.38,iron);
  for(let i=0;i<5;i++)for(const s of [-1,1]){
    piece((i+.5+s*.25)*pitch,9.64,-D/2,Math.hypot(pitch/2,2.62)+.073,.119,D+.32,0x929ea1,-s*.655);
  }
  // Fold the aluminium scales along their exposed central ridges. Open
  // undersides and the glazed strips under each valley break up the screen.
  const scales=new T.BufferGeometry(),P=[];
  const a=pitch/8,b=.655;
  for(let i=0;i<=40;i++){
    const j=i%8;
    for(let k=i%2;k<12-Math.abs(j-4);k+=2){
      const x=a*i,y=3.08+b*k;
      if(j===0){
        if(k)box(x,y,.024,i===0||i===40?a:2*a,b*1.96,.109,0x253743);
        continue;
      }
      const top=[x,y+b,.129],mid=[x,y-b*.88,.567];
      const left=[x-a+.012,y,.13],right=[x+a-.012,y,.13];
      P.push(...left,...mid,...top,...mid,...right,...top);
      if(k===0)P.push(...left,...right,...mid);
    }
  }
  scales.setAttribute('position',new T.Float32BufferAttribute(P,3));
  scales.setAttribute('uv',new T.Float32BufferAttribute(P.length*2/3,2));
  scales.computeVertexNormals();
  for(const edge of [east,line(r[3],r[2])]){
    frame(edge,base);
    solid(scales,0,0,0,1,1,1,0x6d6663);
    box(L/2,3.063,.23,L+.16,.155,.59,lead);
    for(let i=0;i<20;i++){
      const x=(i+.5)*L/20;
      box(x,.982,.032,L/20-.031,3.95,.07,i%7===2?0x45494a:0x2c292a);
      if(i%5<2){
        for(let j=0;j<21;j++)box(x,.28+j*.12,.078,L/20-.08,.024,.041,0x555658);
        box(x,2.81,.09,.31,.12,.09,0xe4e2cc);
      }
    }
  }
  // The two end windows look into the mechanical floor, behind deep
  // metal reveals. The headers float above a panelled black plinth.
  for(const edge of [south,line(r[0],r[3])]){
    frame(edge,base);
    box(D/2,5.78,.026,D,5.64,.068,0x1c2836);
    for(let i=0;i<6;i++){
      const x=(i+.5)*D/6;
      box(x,4.81,.094,1.57,2.17,.154,0x697782);
      rod(x-.4,5.95,.181,x-.4,7.55,.181,.079,steel);
      rod(x-.4,7.55,.181,x+.88,7.55,.181,.079,steel);
      box(x,5.21,.18,1.54,.085,.08,steel);
    }
    for(let i=0;i<=12;i++){
      const x=i*D/12;
      if(i<12)glass(x+D/24,5.85,.248,D/12-.026,5.02,0x9cc8df);
      box(x,5.85,.269,.055,5.31,.072,steel);
    }
    for(const y of [3.27,5.77,8.41])box(D/2,y,.292,D,.082,.083,lead);
    for(const y of [3.13,8.56])box(D/2,y,.315,D+.23,.19,.68,iron);
    for(const x of [0,D])box(x,5.84,.27,.127,5.56,.74,iron);
    for(let j=0;j<10;j++)box((j+.5)*D/10,.829,.066,D/10-.021,4.27,.14,0x393133);
  }
  frame(east,base);
  // Twin flues are on the service side of the plant.
  for(const x of [L/2-.68,L/2+.68]){
    post(x,14.12,-D+1.1,.491,29.15,steel);
    post(x,28.69,-D+1.1,.45,.031,iron);
    for(let i=0;i<8;i++)post(x,11.15+i*2.42,-D+1.1,.513,.069,lead);
  }
  for(let i=0;i<6;i++)box(L/2,11.1+i*3,-D+1.12,1.42,.12,.26,lead);
  finish('Ashton Street · Energy Centre');

  // The Victorian group steps down from the two-storey gabled engine
  // room into a much lower link and a broad transverse chapel by Cedar.
  const p=old.rings[0],facade=line(p[3],p[2]),datum=heightAt(40,-146);
  frame(facade,datum);old.top=datum+15.7;
  function arch(x,y,w,h){
    const r=w/2;
    box(x,y+h/2,.088,w,h,.166,0x25242b);
    for(const s of [-1,1])brick(x+s*(r+.106),y+h/2,.108,.233,h,.23,terra);
    solid(new T.CircleGeometry(1,14,0,pi),x,y+h,.19,r,r,1,iron);
    solid(new T.RingGeometry(r,r+.235,14,1,0,pi),x,y+h,.198,1,1,1,terra);
    box(x,y,.135,w+.58,.144,.35,terra);
    box(x,y+h,.193,w,.055,.056,lead);
    if(h>1.6)for(const k of [-.245,.245])box(x+k*w,y+h*.5,.195,.051,h,.055,lead);
  }
  function hall(w,d,h,rise,bays){
    brick(w/2,(h-2)/2,-d/2,w,h+2,d,soot);
    for(const [x,z,a] of [[0,0,0],[w,-d,pi]])local(x,z,a,()=>{
      for(const y of [.18,h-.53,h-.11])brick(w/2,y,0,w+.19,.219,.33,terra);
      if(h>8)brick(w/2,4.72,0,w+.18,.242,.39,terra);
      for(let j=0;j<bays;j++){
        if(h>8 && a===0 && j===0)continue; // brick chimney
        const u=(j+.5)*w/bays;
        arch(u,.61,1.09,h>8?2.96:1.79);
        if(h>8)arch(u,5.05,1.04,2.89);
      }
    });
    for(const [x,z,a] of [[0,-d,-pi/2],[w,0,pi/2]])local(x,z,a,()=>{
      profile([[0,h-.029],[d,h-.029],[d/2,h+rise]],-w/2,.5*w+.03,soot);
      for(const s of [-1,1]){
        const length=Math.hypot(d/2,rise),angle=-s*Math.atan2(rise,d/2),q=d*(.5+.25*s);
        piece(q,h+rise/2,-w*.25,length+.31,.19,w*.5+.025,lead,angle);
        piece(q,h+rise/2,.068,length+.49,.22,.28,terra,angle);
        const u=d/2+s*1.12;
        arch(u,.64,1.33,h>8?2.93:1.95);
        if(h>8)arch(u,4.87,1.45,3.7);
      }
      brick(d/2,h-.11,.02,d+.29,.204,.35,terra);
      if(h>8)brick(d/2,4.67,.03,d+.25,.158,.21,terra);
    });
    box(w/2,h+rise+.07,-d/2,w+.34,.24,.218,terra);
  }
  hall(14.68,11.72,9.92,5.21,6);
  local(14.61,-5.14,0,()=>hall(13.8,6.53,4.72,2.14,5));
  local(28.32,-.17,0,()=>hall(12.61,11.69,4.75,2.64,4));
  local(8.4,.15,0,()=>{
    brick(2.99,5.02,-.34,5.98,10.34,.96,soot);
    profile([[0,10.12],[5.98,10.12],[2.99,13.65]],-5.79,5.93,soot);
    arch(2.99,10.39,1.02,1.41);
    for(const s of [-1,1]){
      piece(2.99+s*1.49,11.88,-2.85,4.81,.18,6,lead,-s*.868);
      piece(2.99+s*1.49,11.88,.208,4.92,.24,.23,terra,-s*.868);
    }
    for(const x of [1.11,3,4.88]){arch(x,.53,1.08,2.82);arch(x,5.12,.88,2.85)}
  });
  // Tapered brick stack, terracotta neck and short louvred roof vent.
  const oct=(x,y,z,r,h,c)=>solid(new T.CylinderGeometry(1,1,1,8),x,y,z,r,h,r,c,mat.brick);
  solid(new T.CylinderGeometry(.77,1,1,8),1.26,11.52,-1.13,1.58,24.77,1.58,soot,mat.brick,[0,0,1.92,9.68]);
  for(const y of [4.71,9.95,10.43,20.74,21.71,23.76])oct(1.26,y,-1.13,y>20?1.39:1.602,.255,terra);
  oct(1.26,22.98,-1.13,1.27,1.71,terra);
  oct(1.26,24,-1.13,1.38,.29,lead);
  oct(1.26,24.17,-1.13,1.08,.11,iron);
  oct(5.08,15.35,-5.81,.75,2.23,terra);
  for(let i=0;i<4;i++)oct(5.08,15.53+i*.19,-5.81,.789,.091,iron);
  solid(new T.CylinderGeometry(.39,.83,1.43,8),5.08,17.13,-5.81,1,1,1,terra);
  for(let i=0;i<4;i++)post(23.94+i*.72,9.08,-8.03,.26,18.88,steel);
  // Recessed fenced yard in the break between gables.
  for(let i=0;i<=46;i++){
    const x=14.87+i*.286;
    box(x,.594,.048,.059,2.811,.079,iron);
  }
  for(const y of [.19,1.77])box(21.47,y,.083,13.48,.093,.093,iron);
  for(const x of [15,21.49,27.96]){
    brick(x,.54,.046,.456,3.17,.49,soot);
    box(x,2.16,.037,.526,.153,.55,terra);
  }
  finish('Ashton Street · Victorian boiler house');
  return root;
}
