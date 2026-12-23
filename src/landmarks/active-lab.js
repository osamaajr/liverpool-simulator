import {tower,linkStart,walkerStart,labPlan,cases,boards,boardHeight} from './brownlow-plan.js';

const steel=0xb2b5af,aluminium=0x989e9f,shadow=0x272d30,soot=0x645251;
const pi=Math.PI;

export function mechanical(T,m,mat){
  const {box,face,slab,solid,local,post,overhang,obstacle}=m;
  const {brick,ceramic,glazing,art}=mat;
  // The long west block, shallow neck, and short glazed section beside Walker.
  slab(labPlan,9.78,9.81,0x494346);
  box(33.92,10.35,-11.88,61.84,1.18,23.8,0xaba69e);
  box(33.92,10.98,-11.88,61.91,.12,23.91,0x494949);
  box(88.8,10.18,-7.68,47.7,.8,7.33,0x777570);
  for(const d of [-6.4,-9.1])box(85.8,10.62,d,41.5,.09,1.8,aluminium);
  // Stair head and plant enclosures behind the parapet.
  box(15.26,11.84,-11.56,12.26,1.87,10.61,0x8f8a83);
  for(const d of [-15,-9.2]){
    box(15.26,12.82,d,10.5,.22,1.91,0xa1a9a9);
    for(let j=0;j<10;j++)box(10.54+j*1.05,12.955,d,.045,.074,2,steel);
  }
  box(33.95,2.26,.03,61.9,4.52,.14,soot,brick);
  box((64.9+linkStart)/2,4.92,.036,linkStart-64.9,9.84,.145,soot,brick);
  box(86.18,9.84,.015,42.65,.1,.257,shadow);
  box(33.96,8.51,.07,61.92,4.99,.37,0xfffcfa,ceramic);
  box(33.96,11.035,.073,62,.092,.44,shadow);
  // Recessed slender lights in the tiled panel above the posters.
  for(let i=0;i<8;i++){
    const x=45.92+i*.837;
    box(x,8.54,.259,.336,3.09,.024,0x6f6b63);
    box(x,8.54,.274,.227,3.01,.016,0xadc0bb,glazing);
    box(x,7.028,.302,.315,.037,.12,steel);
    overhang(x,10.04,.286,.246,.34);
  }
  // Wrap the ceramic cladding, blinds and drain round the exposed west end.
  local(3,-23.8,-pi/2,()=>{
    box(11.9,2.25,.018,23.8,4.5,.1,soot,brick);
    box(11.9,8.49,.096,23.8,4.99,.318,0xfffcfa,ceramic);
    ribbon(.04,23.8,5.24,1.52);
    box(11.71,2.12,.11,6.3,4.24,.11,0x546372);
    for(let i=0;i<38;i++)box(11.71,i*.105+.11,.18,6.3,.033,.055,0x829399);
  });
  // The wall and iron rail around the lower service yard finish short of the junction.
  box(-4.88,1.05,-.14,15.76,2.1,.34,soot,brick);
  box(-4.88,2.139,-.14,15.76,.093,.42,0x8c7e77);
  obstacle(-4.88,-.14,15.76,.34,2.2);
  for(let j=0;j<59;j++)post(2.96-j*.16,2.75,-.14,.02,1.2,shadow);
  for(const h of [2.34,3.18])box(-1.69,h,-.14,9.32,.04,.047,shadow);
  post(7.95,1.88,.19,.064,3.72,shadow);
  box(7.95,3.71,.136,.16,.16,.26,shadow);
  function ribbon(a,b,y,h){
    const width=b-a,n=Math.round(width/1.26),w=width/n;
    box((a+b)/2,y,.129,width,h,.066,shadow);
    for(let j=0;j<n;j++){
      const x=a+w*(j+.5),blind=(j*7+Math.floor(a))%11;
      box(x,y,.161,w-.055,h-.12,.025,
        [0x85969b,0x45565a,0x617477,0xc5d1cc,0x35454a,0x425862,0x7a8986][j%7],glazing);
      if(blind===1||blind===3)for(let k=0;k<13;k++)
        box(x+(k-6)*w/14,y,.182,w/22,h-.15,.014,0x9ea5a0);
      if(j%6===3)box(x-w*.28,y,.187,.038,h-.09,.064,aluminium);
      box(x-w/2,y,.189,.046,h,.079,aluminium);
      if(j%9===2){
        // Occasional top-hung opening light, hinged along the upper rail.
        const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.136);
        const leaf=new T.BoxGeometry();
        solid(leaf,x,y,.279,w-.043,h-.074,.058,aluminium,mat.paint,null,q);
        solid(leaf,x,y,.313,w-.131,h-.178,.04,0x35414a,glazing,null,q);
      }
    }
    for(const s of [-1,1])box((a+b)/2,y+s*(h/2-.035),.179,width,.068,.159,aluminium);
    box((a+b)/2,y-h/2-.038,.177,width,.051,.155,shadow);
  }
  ribbon(3,101.68,5.23,1.5);
  for(const [a,b] of [[66.55,76.15],[79.11,88.71],[91.98,101.68]])ribbon(a,b,8.22,1.31);
  // The workshop returns follow the offset service yard, not the street.
  for(const i of [2,4]){
    const [x,z]=labPlan[i+1],[a,b]=labPlan[i],w=Math.hypot(x-a,z-b);
    local(x,z,Math.atan2(z-b,a-x),()=>{
      box(w/2,4.88,.01,w,9.78,.057,soot,brick);
      box(w/2,9.8,.025,w,.124,.24,steel);
      const n=Math.round(w/10),pitch=w/n;
      for(let j=0;j<n;j++){
        const left=pitch*j;
        ribbon(left+.53,left+pitch-.62,7.42,1.84);
        post(left+.17,4.87,.105,.061,9.74,shadow);
        if(j%3!==1)ribbon(left+.53,left+pitch-.62,3.15,1.23);
        else{
          box(left+pitch/2,2.066,.081,4.62,4.13,.126,0x373e41);
          for(let k=0;k<25;k++)box(left+pitch/2,.19+k*.157,.157,4.58,.132,.036,0x717b7f);
        }
      }
    });
  }
  overhang(52.34,4.435,.135,98.55,.309);
  // Ventilated bay between the last two wall displays.
  box(84.46,1,.122,6.23,2,.087,0xafa897);
  ribbon(81.35,87.56,2.39,1.44);
  box(84.46,3.764,.138,6.19,1.37,.083,shadow);
  for(let i=0;i<27;i++)box(84.46,3.115+i*.05,.207,6.2,.019,.061,aluminium);
  for(let i=-2;i<=2;i++)box(84.46+i*1.24,3.766,.23,.047,1.39,.091,steel);
  for(let j=0;j<5;j++){
    const x=cases[j],w=[3.91,4.1,4.18,4.15,0][j];
    if(w){
      // Deep, stacked panels with staggered joints in the original infills.
      box(x+.62+w*.5,2.23,.131,w,4.46,.067,0x938675);
      for(let k=0;k<8;k++)for(let l=0;l<6;l++){
        const y0=Math.max(0,l-.5*(k%2)),y1=Math.min(5,l+1-.5*(k%2));
        if(y1>y0)box(x+.62+(k+.5)*w/8,(y0+y1)*.443,.167,w/8-.014,(y1-y0)*.886-.014,.042,
          [0xb8ab92,0xbdb09c,0xb6ad99,0xbeb29a][(j+5*k+3*l)%4]);
      }
    }
    box(x,2.19,.143,1.28,4.38,.09,0x947e6b);
    box(x,2.47,.208,1.18,3.66,.161,0x333636);
    box(x,2.47,.29,1.122,3.58,.086,aluminium);
    face(x,2.47,.339,.976,3.399,art.cases[j]);
    overhang(x, .656,.19,1.19,.34);
    const [a,b]=boards[j],y=2.31;
    box((a+b)/2,y,.158,b-a,boardHeight,.096,0x16181c);
    face((a+b)/2,y,.211,b-a-.086,boardHeight-.089,art.boards[j]);
    overhang((a+b)/2,y-boardHeight/2,.121,b-a,.25);
    for(const s of [-1,1])box((a+b)/2+s*((b-a)/2-.018),y,.211,.036,boardHeight,.033,shadow);
  }
  // Fire main and small safety plates next to the blue board.
  box(44.79,.816,.15,.74,.53,.114,0xb03839);
  for(const x of [31.8,45.05,68.34,88.02]){
    box(x,2.065,.142,.23,.316,.049,0x254275);
    m.profile([[x-.09,2.05],[x+.09,2.05],[x,2.2]],.17,.008,0xffd635);
  }
  const w=(walkerStart-linkStart)/4;
  box(linkStart+2*w,4.9,.05,4*w,9.8,.145,shadow);
  for(let j=0;j<4;j++){
    const x=linkStart+(j+.5)*w;
    for(const [y,h,c] of [[.861,1.018,0x6a777c],[2.08,1.34,0x364749],[4.24,2.9,0x28414b],
      [6.22,.93,0x9ab3b3],[7.2,.96,0x3c464c],[8.45,1.46,0x43565d],[9.47,.49,0xa2b7b4]])
      box(x,y,.143,w-.025,h,.066,c,glazing);
    for(let i=0;i<17;i++)box(x,.411+.056*i,.181,w,.016,.031,aluminium);
    face(x,1.864,.186,w-.095,.434,art.labLabel);
    if(j%2)box(x,5.169,.189,.69,.028,.009,0xe3e1c2);
  }
  for(let i=0;i<=4;i++)box(linkStart+i*w,4.995,.184,.045,9.51,.113,aluminium);
  for(const y of [.32,1.383,2.769,4.59,5.718,6.7,7.73,9.215,9.77])
    box(linkStart+2*w,y,.193,w*4,.054,.123,steel);
  for(const [h,n] of [[4.59,3],[5.75,5],[9.26,6]]){
    for(let j=0;j<=4;j++)box(linkStart+j*w,h,.673,.063,.103,.984,steel);
    for(let j=0;j<n;j++)box(linkStart+2*w,h+.041,.39+j*.143,4*w,.048,.095,aluminium);
  }
  local(107,-12.5,0,()=>{
    for(let i=0;i<11;i++)post(.74*i,10.32,0,.024,1.08,steel);
    for(const h of [10.2,10.83])box(3.69,h,0,7.48,.038,.043,steel);
  });
}

export function activeLab(m,mat){
  const {local,box,obstacle}=m;
  const {west,east,front,back,bottom,top}=tower;
  const width=east-west,depth=front-back,height=top-bottom;
  // Dark air intake below the overhang, with exposed steel outriggers.
  box((west+east)/2,(bottom+11)/2,-11.88,width-1.37,bottom-11,22.92,shadow);
  for(let j=0;j<29;j++)box((west+east)/2,11.061+j*.057,-.398,width-1.37,.021,.1,0x535659);
  box((west+east)/2,(top+bottom)/2,(front+back)/2,width-.58,height-.47,depth-.58,0x748486);
  obstacle((west+east)/2,(front+back)/2,width,depth,top,bottom);
  function skin(span,n){
    const pitch=span/n,step=height/7;
    for(let j=0;j<n;j++){
      const x=(j+.5)*pitch;
      box(x,bottom+.036,-1.22,.098,.172,2.58,aluminium);
      box(x,(bottom+top)/2,-.228,.38,height-.047,.119,0xb2c4c7,mat.glazing);
      for(let k=0;k<7;k++){
        const y=bottom+(k+.5)*step;
        // The pale frit is broken at each end by a pair of clear returns.
        const c=[0xadbaba,0xacbcbb,0xb9c6c3,0xb5c1c0,0xa6b9ba][(j*7+k*11+j*k)%5];
        box(x,y,-.185,pitch-.016,step-.047,.038,0xbed0d6,mat.glazing);
        box(x,y,-.124,pitch*.704,step-.049,.067,c,mat.glazing);
        for(const s of [-1,1]){
          const u=x+s*pitch*.351;
          box(u,y,-.092,.031,step-.037,.056,0xe0e7e5);
          box(u,y+step*.5-.034,-.047,.093,.103,.202,0x303737);
          box(u,y+step*.5+.021,.016,.058,.032,.065,steel);
        }
      }
    }
    for(let k=0;k<=7;k++)box(span/2,bottom+k*step,-.21,span,.048,.14,0x566063);
    box(span/2,top-.051,-.138,span,.108,.31,0xd4dad5);
  }
  local(west,front,0,()=>skin(width,18));
  local(east,front,pi/2,()=>skin(depth,15));
  local(west,back,-pi/2,()=>skin(depth,15));
  local(east,back,pi,()=>skin(width,18));
  // Roof edge and the inset rooftop plant visible in flight.
  box(39.4,top-.257,-11.2,width-.61,.129,depth-.6,0x686e6e);
  box(42.9,top+.49,-7.23,7.01,1.04,2.37,0x99a2a0);
  for(let j=0;j<14;j++)box(39.75+j*.484,top+1.02,-7.23,.078,.059,2.31,steel);
}
