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
  const slope=Math.atan2(2.62,pitch/2),span=Math.hypot(pitch/2,2.62);
  for(let i=0;i<5;i++){
    const mid=(i+.5)*pitch;
    box(mid,10.99,-D/2,.168,.144,D+.42,steel);
    for(const s of [-1,1]){
      const x=mid+s*.25*pitch;
      piece(x,9.64,-D/2,span+.073,.119,D+.32,0x899597,-s*slope);
      for(let j=0;j<6;j++){
        const u=(j+.5)/6;
        box(mid+s*pitch*u/2,11.024-2.62*u,-D/2,.042,.066,D+.37,0xbac2bf);
      }
      for(const z of [.169,-D-.169])piece(x,9.62,z,span+.116,.193,.096,lead,-s*slope);
    }
  }
  // Fold the aluminium scales along their exposed central ridges. Dark
  // undersides and the glazed strips under each valley break up the screen.
  const bright=[],shade=[],underside=[];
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
      bright.push(...left,...mid,...top);
      shade.push(...mid,...right,...top);
      underside.push(...left,...right,...mid);
    }
  }
  // Two folds reflect the sky and the opposite brickwork differently.
  const panels=[bright,shade,underside].map(points=>{
    const mesh=new T.BufferGeometry();
    mesh.setAttribute('position',new T.Float32BufferAttribute(points,3));
    mesh.computeVertexNormals();
    return mesh;
  });
  for(const edge of [east,line(r[3],r[2])]){
    frame(edge,base);
    for(const [i,mesh] of panels.entries())solid(mesh,0,0,0,1,1,1,[0x9d9386,0x625b54,0x211f21][i]);
    // Deep reveals break the plinth around the glazed entrance.
    if(edge===east){
      const mid=L/2;
      box(mid,1.393,.172,6.68,3.17,.362,iron);
      for(let k=-2;k<=2;k++){
        const x=mid+k*1.304;
        glass(x,1.376,.361,1.252,2.949,0x7e9caa);
        for(const s of [-1,1])box(x+s*.634,1.383,.39,.043,3.011,.081,lead);
        box(x,2.83,.418,.264,.121,.067,0xf7efdc);
        for(const y of [1.06,1.49])for(let i=-2;i<=2;i++)
          box(x+i*.226,y,.418,.046,.046,.022,0xd4e3e9);
      }
      for(const s of [-1,1])box(mid+s*.56,1.33,.473,.051,.859,.089,steel);
      box(mid,2.941,.362,6.81,.106,.534,iron);
    }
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
    for(let j=0;j<10;j++){
      const x=(j+.5)*D/10;
      box(x,.829,.066,D/10-.021,4.27,.14,0x393133);
      if(j===0||j===9)continue;
      box(x,1.18,.153,D/10-.055,2.21,.074,iron);
      for(let k=0;k<16;k++)box(x,.161+.135*k,.198,D/10-.092,.047,.082,0x484548);
    }
  }
  frame(east,base);
  // Raised ventilation screens between the folds, set back from Ashton.
  for(const i of [1,2,3]){
    const x=(i+.5)*pitch;
    box(x,10.69,-9.03,3.58,2.14,5.08,lead);
    box(x,11.79,-9.03,3.71,.106,5.21,steel);
    for(const s of [-1,1])for(let k=0;k<10;k++)
      box(x+1.79*s,10.186+.148*k,-9.03,.12,.061,5.02,0x8d9491);
  }
  // Levitt Bernstein specifies 46 m to the top of the steel chimney.
  for(const x of [L/2-.68,L/2+.68]){
    post(x,22.75,-D+1.1,.491,46.5,steel);
    post(x,46.006,-D+1.1,.45,.021,iron);
    for(let i=0;i<15;i++)post(x,11.15+i*2.42,-D+1.1,.513,.069,lead);
  }
  for(let i=0;i<12;i++)box(L/2,11.1+i*3,-D+1.12,1.42,.12,.26,lead);
  finish('Ashton Street · Energy Centre');

  // The Victorian group steps down from the two-storey gabled engine
  // room into a much lower link and a broad transverse chapel by Cedar.
  const p=old.rings[0],facade=line(p[3],p[2]),datum=heightAt(40,-146);
  frame(facade,datum);old.top=datum+15.7;
  function arch(x,y,w,h,infill=false){
    const r=w/2;
    box(x,y+h/2,.088,w,h,.166,infill?0x5e6162:0x25242b);
    for(const s of [-1,1])brick(x+s*(r+.106),y+h/2,.108,.233,h,.23,terra);
    solid(new T.CircleGeometry(1,14,0,pi),x,y+h,.19,r,r,1,infill?0x555556:iron);
    solid(new T.RingGeometry(r,r+.235,14,1,0,pi),x,y+h,.198,1,1,1,terra);
    box(x,y,.135,w+.47,.144,.35,infill?terra:0xbca494);
    if(infill){
      for(let k=1;k<=6;k++)box(x,y+h*k/7,.186,w,.026,.039,lead);
    }else if(h>1.6){
      glass(x,y+h*.5,.18,w-.07,h-.08,0x677785);
      for(const s of [-1,1])box(x+s*(r-.023),y+h*.5,.195,.044,h,.055,0xd5cec1);
      for(const k of [.47,1])box(x,y+h*k,.193,w,.073,.061,0xddd5c7);
      box(x,y+h+r*.5,.201,.052,r,.058,0xb0a99f);
    }
  }
  function sash(x,y,w,h){
    brick(x,y+h/2,.066,w+.4,h+.39,.175,terra);
    box(x,y+h/2,.158,w+.067,h+.06,.062,iron);
    glass(x,y+h/2,.197,w,h,0x69808a);
    for(const s of [-1,1])box(x+s*(w-.04)/2,y+h/2,.211,.051,h,.057,0xe3dccf);
    for(const k of [0,.46,1])box(x,y+h*k,.207,w,.063,.066,0xe3dccf);
    box(x,y-.067,.182,w+.31,.119,.294,0xbeb6a9);
  }
  function hall(w,d,h,rise,bays){
    brick(w/2,(h-2)/2,-d/2,w,h+2,d,soot);
    for(const [x,z,a] of [[0,0,0],[w,-d,pi]])local(x,z,a,()=>{
      for(const y of [.18,h-.53,h-.11])brick(w/2,y,0,w+.19,.219,.33,terra);
      if(h>8)brick(w/2,4.72,0,w+.18,.242,.39,terra);
      for(let j=0;j<bays;j++){
        if(h>8&&a===0&&(j===0||j>=3))continue; // chimney and projecting gable
        const u=(j+.5)*w/bays;
        arch(u,.61,1.09,h>8?2.96:1.79);
        if(h>8)sash(u,5.31,1.04,2.89);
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
  // Two short, unequal gable ends with three and two narrow infilled
  // lancets rise above a shared stone plinth opposite Sherrington.
  for(const [x,w,h,n] of [[28.32,4.69,4.1,3],[33.01,4.02,3.89,2]])local(x,-.17,0,()=>{
    const rise=2.36,span=Math.hypot(w/2,rise);
    brick(w/2,(h-2)/2,-5.85,w,h+2,11.7,soot);
    brick(w/2,-.755,-5.85,w+.054,2.67,11.81,0x897363);
    brick(w/2,.621,.04,w,.161,.245,terra);
    profile([[0,h-.05],[w,h-.05],[w/2,h+rise]],-11.7,11.75,soot);
    for(const s of [-1,1]){
      const u=w/2+s*w/4,angle=-s*Math.atan2(rise,w/2);
      piece(u,h+rise/2,-5.85,span+.097,.15,11.92,lead,angle);
      piece(u,h+rise/2,.115,span+.19,.214,.275,terra,angle);
      for(let j=1;j<11;j++)box(w/2+s*w*j/22,h+rise*(1-j/11)+.11,-5.84,.062,.052,11.77,0x676865);
    }
    for(let i=0;i<n;i++)arch((i+1)*w/(n+1),.77,.55,n===3&&i===1?3.72:3.02,true);
    post(.046,1.376,.228,.063,5.49,iron);
    for(const y of [.61,2.64,3.96])post(.046,y,.228,.085,.085,lead);
  });
  // Only the low return immediately behind the Medicine welcome panel.
  // The small metal hip, patchy plinth and white casements face Cedar.
  local(40.93,-.17,pi/2,()=>{
    const w=11.69,hip=4.63,h=3.26;
    brick(w/2,.68,-1.946,w,5.12,3.92,0x875443);
    brick(w/2,-.48,-1.962,w+.11,2.33,4.054,0x7b6b58);
    box(w/2,.679,.07,w+.1,.112,.21,0x736558);
    box(w/2,h,.025,w+.19,.134,.258,iron);
    for(const x of [.12,hip+.05,w-.11]){
      post(x,1.03,.177,.064,4.554,iron);
      for(const y of [.52,2.74])post(x,y,.177,.082,.071,lead);
    }
    for(const x of [hip/2,hip+1.32,hip+3.48,hip+5.67]){
      brick(x,1.764,.04,1.292,1.92,.109,terra);
      box(x,1.764,.109,.916,1.518,.036,0xa79785);
      box(x,1.764,.144,.803,1.39,.046,0x354047);
      for(const y of [1.52,1.91])box(x,y,.186,.838,.052,.045,0xc4bdb0);
      box(x,.983,.153,1.121,.106,.278,0xb19e87);
      box(x,2.696,.132,1.382,.114,.157,terra);
      glass(x,1.764,.175,.802,1.391);
    }
    // Standing seams fan out to the lower edge of each sloping face.
    const peak=[hip/2,h+1.71,-2.28];
    const eaves=[[-.116,h+.05,.162],[hip+.116,h+.05,.162],[hip+.116,h+.05,-4.12],[-.116,h+.05,-4.12]];
    for(let j=0;j<4;j++){
      const a=eaves[j],b=eaves[(j+1)%4];
      const panel=new T.BufferGeometry();
      panel.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...peak],3));
      panel.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.5,1],2));
      panel.computeVertexNormals();solid(panel,0,0,0,1,1,1,0x889299);
      for(let k=0;k<9;k++)rod(...peak,...a.map((v,i)=>v+(b[i]-v)*k/9),.022,steel);
    }
    const width=w-hip;
    local(hip+width/2,-1.97,0,()=>{
      const cover=new T.BoxGeometry(width+.19,.173,4.734).rotateX(.445);
      solid(cover,0,h+1.01,0,1,1,1,lead);
      for(let k=0;k<18;k++)box(0,h+.17+k*.116, .17+1.97-k*.243,width+.18,.032,.059,0x6e7271);
    });
    local(0,-3.918,-pi/2,()=>{
      brick(1.96,1.583,.014,3.93,3.21,.081,soot);
      arch(1.96,.16,1.014,1.86);
      box(1.96,h,.01,4.069,.14,.266,iron);
    });
  });
  local(8.4,.15,0,()=>{
    brick(2.99,5.02,-.34,5.98,10.34,.96,soot);
    profile([[0,10.12],[5.98,10.12],[2.99,13.65]],-5.79,5.93,soot);
    arch(2.99,10.39,1.02,1.41);
    for(const s of [-1,1]){
      piece(2.99+s*1.49,11.88,-2.85,4.81,.18,6,lead,-s*.868);
      piece(2.99+s*1.49,11.88,.208,4.92,.24,.23,terra,-s*.868);
    }
    for(const x of [1.11,3,4.88])arch(x,5.12,1.109,2.85);
    sash(1.11,.79,.91,1.19);sash(1.11,2.86,.91,1.28);
    sash(4.88,.79,1.047,3.33);
    for(const y of [.31,4.72])brick(2.99,y,.181,6.12,.185,.29,terra);
    for(const x of [.077,5.903]){
      brick(x,5.01,.123,.28,10.45,.261,terra);
      for(const y of [9.8,10.16,10.43])box(x,y,.168,.427,.133,.42,0xa95338);
    }
    post(2.99,13.66,.003,.164,.879,terra);
    post(2.99,14.04,.003,.23,.138,terra);
  });
  // Tapered brick stack and terracotta neck. The steel flues sit on
  // the recessed wing, separate from the ridge ventilator.
  const oct=(x,y,z,r,h,c)=>solid(new T.CylinderGeometry(1,1,1,8),x,y,z,r,h,r,c,mat.brick);
  solid(new T.CylinderGeometry(.77,1,1,8),1.26,11.52,-1.13,1.58,24.77,1.58,soot,mat.brick,[0,0,1.92,9.68]);
  for(const y of [4.71,9.95,10.43,20.74,21.71,23.76])oct(1.26,y,-1.13,y>20?1.39:1.602,.255,terra);
  oct(1.26,22.98,-1.13,1.27,1.71,terra);
  oct(1.26,24,-1.13,1.38,.29,lead);
  oct(1.26,24.17,-1.13,1.08,.11,iron);
  box(5.32,15.071,-5.86,6.14,2.39,2.12,0x323438);
  box(5.32,16.32,-5.86,6.42,.161,2.4,lead);
  for(let j=0;j<8;j++)box(5.32,15.02+j*.146,-4.76,5.96,.068,.108,0x525457);
  for(let i=0;i<4;i++){
    const x=23.94+i*.72,h=29.65+(i%2)*.46;
    post(x,h/2-.52,-8.03,.244,h+1.04,i%2?0xa6afb5:0xc8cdcf);
    post(x,h,-8.03,.216,.022,iron);
    for(let y=8;y<h;y+=2.61)post(x,y,-8.03,.263,.079,lead);
  }
  for(let y=8;y<29;y+=5.22)box(25.02,y,-8.03,2.68,.159,.16,lead);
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
