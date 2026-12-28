import {fixture} from '../fixtures.js';
import {shopFront} from './guild-shop.js';
import {reception,retail,shopDepth,ramp,pub,terrace,entrance,signWall,mainSteps} from './mount-pleasant.js';
import {sphinxApproach} from './sphinx-approach.js';
import {campusArt} from './campus-art.js';
import {rng} from '../geom.js';

const steel=0xb3b9b9,silver=0xd1d3d1,white=0xf6f4ed,ink=0x222931;
const stone=0xc2b6a1,cream=0xe1d7c6,joint=0x95887a,brick=0x58423c;
const floor=-shopDepth,pi=Math.PI;

// Fixed reflective panels keep the exterior frames and handles visible.
export function closedPair({box,face,rod,obstacle},art,x,z,y,w,h){
  box(x,y+h/2,z-.058,w,h,.1,ink);
  for(const s of [-1,1]){
    const u=x+s*w/4;
    face(u,y+h/2,z,w/2-.04,h-.09,art.glass);
    for(const t of [-1,1])box(u+t*(w/4-.022),y+h/2,z+.022,.044,h,.068,silver);
    for(const b of [.067,h-.056])box(u,y+b,z+.023,w/2,.11,.07,silver);
    for(let i=1;i<8;i++)box(x+s*w*i/16,y+1.14,z+.019,.035,.03,.01,white);
    rod(x+s*.117,y+.8,z+.099,x+s*.117,y+1.27,z+.099,.021,silver);
    for(const b of [.82,1.25])box(x+s*.117,y+b,z+.049,.036,.037,.105,silver);
  }
  obstacle(x,z,w,.145,h+y,y);
}

// Local x runs towards 502. Positive z points out towards Mount Pleasant.
export function guildFrontage(T,m,materials,rail){
  const {art,timber}=materials;
  const {local,box,glass,face,rod,overhang,obstacle,slab,finish}=m;
  approach(T,m,materials,rail);
  // Recessed glass frontage below the iridescent rainscreen.
  box(7.77,4.85,-.78,15.56,3.79,2.76,0x34474d);
  face(7.77,4.86,.608,15.55,3.78,art.iridescent,0x94acac);
  for(let i=0;i<=16;i++)box(i*.97,4.86,.62,.014,3.78,.028,0x2e474d);
  for(let i=0;i<16;i++)box(.485+i*.97,4.35+(i%3)*.43,.618,.96,.016,.026,0x42565a);
  box(7.77,6.757,.34,15.63,.088,.69,steel);
  box(2.45,1.69,-1.99,4.92,3.9,.12,ink);
  box(2.45,1.49,-.76,4.91,3.76,.17,0x4a4a42);
  for(let i=0;i<3;i++){
    const x=.825+i*1.65;
    glass(x,1.238,.02,1.63,3.42,0xd1d4ce);
    box(x-.8,1.235,.043,.068,3.46,.124,silver);
    box(x,1.5,.058,1.65,.059,.076,silver);
  }
  box(2.46,3.46,.161,4.96,1.06,.87,0x41636a);
  box(8.71,3.36,.234,7.91,.82,.98,steel);
  box(8.71,3.4,.737,7.91,.8,.052,silver);
  for(let i=0;i<7;i++)box(4.78+i*1.31,3.4,.77,.013,.81,.012,steel);
  box(8.7,1.21,entrance.outer-.18,7.54,3.45,.19,ink);
  for(const s of [-1,1])box(8.7+s*3.75,1.21,-.18,.12,3.45,.62,steel);
  closedPair(m,art,8.7,entrance.outer,floor,2.45,2.24);
  for(const x of [3.3,8.7,11.85])fixture(m.root,m.matrix,x,2.79,entrance.outer+.4,'pool');
  {
    const z=entrance.outer,mid=8.7,half=1.25,span=3.75;
    const jambs=[mid-span,mid-half,mid+half,mid+span];
    for(let i=-1;i<=1;i++){
      const pitch=jambs[i+2]-jambs[i+1],x=jambs[i+1]+pitch/2,w=pitch-.13;
      box(x,2.75,z,w,.54,.06,0x465358);
      face(x,2.305,z+.049,w,1.15,art.glass);
      for(const y of [1.768,2.917])box(x,y,z+.035,w,.103,.147,white);
      for(const s of [-1,1]){
        const u=x+s*(w/2-.027);
        box(u,1.205,z,.061,3.433,.139,silver);
        if(i){
          const a=x+s*w/4;
          face(a,.598,z,w/2-.058,2.17,art.glass);
          box(a,floor+.068,z+.02,w/2,.135,.085,steel);
          box(a,1.703,z+.06,w/2,.093,.108,white);
          box(x+s*.034,.603,z,.051,2.186,.101,white);
          for(let k=0;k<8;k++)for(const y of [.55,.628])
            box(a+(k-3.5)*.113,y,z+.019,.039,.028,.012,white);
          face(x+s*.29,.976,z+.03,.135,.186,art.sticker);
          rod(x+s*.092,.327,z+.11,x+s*.092,1.053,z+.11,.021,silver);
        }
      }
      if(i)obstacle(x,z,pitch,.147,3,floor);
    }
    for(const x of jambs){
      box(x,1.205,z,.157,3.45,.291,silver);
      {
        box(x,2.559,z+.186,.139,.168,.119,ink);
        box(x,2.576,z+.248,.097,.102,.018,white);
        box(x,floor+.87,z+.169,.105,.136,.059,steel);
      }
    }
  }
  box(8.75,floor+.009,entrance.outer+.84,7.14,.019,1.47,0x53524b);
  box(8.7,2.976,.086,7.59,.101,1.14,silver);
  overhang(8.71,2.921,.592,7.73,1.03);

  // Cedar sign projects as a wedge in plan, with a recessed display slot.
  const [a,b]=signWall,w=Math.hypot(b[0]-a[0],b[1]-a[1]);
  slab([[12.45,-.52],a,b,[15.55,-.52]],6.36,6.86,0x7e6249);
  box(15.566,3,.451,.088,6.7,1.945,0xffeddf,timber);
  local(...a,-Math.atan2(b[1]-a[1],b[0]-a[0]),()=>{
    box(w/2,-.41,.118,w,.19,.24,brick,materials.brick);
    for(const [x,y,width,h] of [[w/2,3.935,w,4.85],[w/2,.017,w,.679],[.59,.94,1.18,1.165],[2.46,.94,1.49,1.165]]){
      box(x,y,.11,width,h,.23,0xfff5e8,timber);
    }
    box(1.45,.94,.018,.536,1.164,.067,ink);
    face(1.45,.926,.062,.441,.98,art.glass);
    box(w/2,6.38,.063,w+.079,.093,.445,0x68594c);
    box(.51,4.059,.29,.082,2.66,.143,white,materials.lights);
    for(const [j,s] of ['Liverpool','Guild of','Students'].entries()){
      const width=[1.66,1.42,1.54][j],x=.55+width/2,y=5.19-j*.433;
      box(x,y,.298,width,.4,.163,white,materials.lights);
      face(x,y,.389,width-.117,.353,art.text(s),ink);
      overhang(x,y-.195,.237,width,.158);
    }
    box(.354,3.43,.396,.39,.078,.392,ink);
    box(.354,3.383,.463,.319,.022,.244,white);
    fixture(m.root,m.matrix,.354,3.38,.463,'porch');
  });
  // Shop, service panels and pub share a continuous aluminium head.
  const end=reception.len;
  const head=x=>2.683+(x>=pub.start?terrace.landing:0);
  for(const [a,b] of [[15.55,pub.start],[pub.start,end]]){
    box((a+b)/2,(head(a)+3.702)/2,-.18,b-a,3.702-head(a),.74,0xa9aaaf);
    for(let x=a+.03;x<b;x+=2.986)box(x,(head(a)+3.7)/2,.2,.014,3.7-head(a),.016,0x777a7b);
  }
  box((15.55+end)/2,3.711,.156,end-15.55,.078,.32,silver);
  for(let x=17;x<end;x+=5.22){
    box(x,head(x)+.147,.226,.185,.131,.159,ink);
    box(x,head(x)+.154,.311,.134,.09,.018,white);
    fixture(m.root,m.matrix,x,head(x)+.154,.332,'porch');
  }
  // The October 2025 frontage has continuous vinyl across the fixed
  // panes, interrupted twice by framed charcoal displays.
  const green=0x43b95d,frame=0xbfc4c4,black=0x33383d;
  for(const [a,b] of [[15.55,19.65],[22.05,pub.start]]){
    const x=(a+b)/2;
    box(x,1.113,-.106,b-a,3.23,.238,green);
    box(x,.944,-.242,b-a,2.95,.044,0xe4e1d7);
    box(x,-.457,.044,b-a,.1,.16,steel);
    obstacle(x,-.105,b-a,.241,2.99,floor);
  }
  for(const [j,s] of ['Liverpool','Guild of','Students'].entries()){
    const width=[1.66,1.42,1.54][j],y=1.88-j*.394;
    box(15.97+width/2,y,.03,width,.369,.014,white);
    face(15.97+width/2,y,.048,width-.084,.317,art.text(s),0x288146);
  }
  for(const x of [17.64,19.61,22.09,25.44,34.63,37.94,44.36])
    box(x,1.11,.072,.079,3.22,.129,frame);
  face(30.035,1.124,.049,9.18,3.079,art.shop);
  face(41.15,1.375,.049,6.414,2.577,art.shopEnd);
  for(const [i,x] of [23.76,36.28].entries()){
    face(x,i?1.346:1.125,.066,1.964,i?2.64:3.082,art.shopSigns[i]);
    for(const side of [-1,1]){
      for(let j=0;j<5;j++)face(x+side*1.326,-.114+j*.617,.063,.64,.624,art.goods);
      box(x+side,1.109,.091,.047,3.219,.102,frame);
    }
  }
  // Flush cashpoint in the last section, with an inset screen and shelf.
  local(0,0,0,()=>{
    m.matrix.elements[13]+=terrace.base-floor;
    box(39.67,.552,.071,1.19,2.105,.103,silver);
    face(39.67,.566,.138,1.053,1.974,art.machine);
    box(39.67,.388,.185,.61,.061,.192,black);
    box(39.67,1.478,.206,1.063,.048,.207,black);
    for(const side of [-1,1])box(39.67+side*.51,.927,.171,.036,1.06,.158,black);
  });
  for(const [a,b] of [[15.55,19.62],[22.08,39.04],[40.31,44.38]])
    glass((a+b)/2,1.11,.085,b-a,3.13,0xdbeaf5);
  shopFront(m,materials);
  closedPair(m,art,retail.front,.04,floor,1.56,2.4);
  overhang(29.98,2.682,.143,28.77,.6);
  finish('Guild · Mount Pleasant entrance and Guild Shop');
  local(0,0,0,()=>{
    m.matrix.elements[13]+=terrace.landing;
    sphinx(T,m,materials);
  });
}

function approach(T,m,materials,rail){
  const {box,rod,solid,profile,obstacle,contact}=m;
  const stoneRail=(x,z,u,v,y,h)=>rail(x,z,u,v,y,h,.945,steel,1.22,.031);
  function flight(a,b,z,run=.38){
    for(let i=0;i<3;i++){
      const y=floor+.17*(i+1);
      box((a+b)/2,y-.315,z+run*(i+.5),b-a,.63,run+.001,stone);
      box((a+b)/2,y-.011,z+.035+i*run,b-a,.028,.065,cream);
    }
  }
  function tactile(a,b,z,y){
    for(let k=0;k<7;k++)box((a+b)/2,y+.009,z+k*.058,b-a,.016,.028,0xa59d8d);
  }
  const {head,foot,inner,outer}=ramp;
  const {left:lo,right:hi,start:bottom,end:landing,run}=mainSteps;
  // Keep a level cross-route around the sign to the lower shop walk.
  function paving(a,b,z,Z,y){
    box((a+b)/2,y-.13,(z+Z)/2,b-a,.26,Z-z,stone);
  }
  paving(lo,hi,-.56,bottom,floor);
  paving(hi,terrace.gradeStart,-.42,inner,floor);
  paving(foot,terrace.gradeStart,inner,outer,floor);
  box(lo,-.262,landing/2,.094,.57,landing,joint);
  for(let x=lo+.61;x<terrace.gradeStart;x+=.61){
    const depth=x<hi?bottom:inner;
    box(x,floor+.003,depth/2,.011,.005,depth,joint);
  }
  for(let z=.32;z<inner;z+=.61){
    const a=z<bottom?lo:hi;
    box((a+terrace.gradeStart)/2,floor+.004,z,terrace.gradeStart-a,.004,.013,joint);
  }
  flight(lo,hi,bottom,run);
  tactile(lo+.07,hi-.05,landing+.07,.023);
  tactile(lo+.07,hi-.05,bottom-.42,floor);
  for(const x of [lo+.04,7.45,9.95,hi-.02])
    stoneRail(x,bottom,x,landing,floor,0);
  stoneRail(lo+.04,.34,lo+.04,bottom,0,0);
  // One continuous accessible descent southwards, beside a planting bed.
  function slope(a,b,ya,yb,z,w){
    profile([[a,-.88],[b,-.88],[b,yb],[a,ya]],z,w,stone);
    const fall=yb-ya,run=b-a,n=Math.round(run/.615);
    for(let i=1;i<n;i++)box(a+run*i/n,ya+fall*i/n+.001,z+w/2,.012,.006,w,joint);
    for(let i=1;i<w/.64;i++)
      m.piece((a+b)/2,(ya+yb)/2+.002,z+.615*i,Math.hypot(run,fall),.006,.012,joint,Math.atan2(fall,run));
  }
  slope(head,foot,0,floor,inner,outer-inner);
  paving(hi,head,inner,7.14,0);
  paving(head,foot,outer,7.14,0);
  box((head+hi)/2,-.33,inner+.04,head-hi,.66,.08,stone);
  for(const z of [inner,outer]){
    stoneRail(head,z,foot,z,0,floor);
    if(z===inner)stoneRail(foot,z,foot+.55,z,floor,floor);
    rod(head,.45,z,foot,.45+floor,z,.025,steel);
  }
  profile([[head,-.72],[foot,-.72],[foot,floor+.025],[head,.025]],inner-.051,.102,joint);
  box((head+foot)/2,-.274,outer,foot-head,.577,.14,brick,materials.brick);
  stoneRail(hi,inner,head,inner,0,0);
  flight(foot,terrace.gradeStart,outer);
  sphinxApproach(T,m,materials,rail);
  const shrub=campusArt(T).shrub,tuft=new T.IcosahedronGeometry(1,1),rand=rng(1914);
  for(const [x,z,w,d] of [[13.39,5.89,.92,3.04],[32.94,6.79,9.64,1.53]]){
    box(x,.02,z,w,.713,d,brick,materials.brick);
    box(x,.383,z,w+.05,.086,d+.057,0x6e5d50);
    box(x,.42,z,w-.28,.065,d-.28,0x51443c);
    for(let i=0;i<w*d*8;i++){
      const px=x+(rand()-.5)*(w-.47),pz=z+(rand()-.5)*(d-.45);
      solid(tuft,px,.486,pz,.244+rand()*.13,.129+rand()*.152,.238,rand()>.55?0xb2c983:0xdfe59d,shrub);
      if(i%2===0)solid(tuft,px,.64,pz,.045,.052,.049,i%4?0xd793af:0xffedc5);
    }
    obstacle(x,z,w,d,.76,floor);
  }
  contact(8.7,floor+.014,bottom-.185,7.46,.185);
}

// Retain the projecting Sphinx vestibule and the fixed window bays.
function sphinx(T,m,materials){
  const {art}=materials;
  const {box,local,face,obstacle,finish}=m;
  const {door}=pub;
  const frameColour=0xd7d8d4;
  box(52.49,1.34,-.165,16.19,2.79,.26,ink);
  box(52.49,3.168,-5.29,16.19,.263,9.75,0x594133);
  box(52.49,1.52,-9.96,16.21,3.071,.24,0x4e3b33);
  box(reception.len-.02,1.47,-5.05,.142,3.37,10.2,brick,materials.brick);
  // Four large groups of fixed lights. The two halves of the projecting
  // glass lobby have their own door frames, clear of the facade posts.
  for(const side of [-1,1]){
    for(let bay=0;bay<2;bay++){
      const x=door+side*(3.04+bay*3.23);
      box(x,.127,.037,3.25,.235,.15,white);
      face(x,1.459,.021,3.21,2.419,art.glass);
      obstacle(x,.012,3.234,.113,2.76,-.65);
      for(const s of [-1,1]){
        box(x+s*1.598,1.336,.016,.193,2.69,.158,white);
        box(x+s*.853,1.449,.057,.055,2.464,.111,frameColour);
      }
      for(const y of [1.03,1.625])for(let k=-8;k<=8;k++)
        box(x+k*.166,y,.097,.042,.028,.011,white);
      face(x,1.38,.105,1.21,.456,art.pubName,0xe4d9bd);
      box(x,2.651,.092,3.22,.055,.105,steel);
    }
  }
  closedPair(m,art,door,.52,0,1.2,2.15);
  {
    const z=.52;
    for(const s of [-1,1]){
      const gap=.6;
      const edge=door+s*gap;
      box(edge+s*.036,1.113,z,.072,2.24,.131,silver);
      obstacle(door+s*(gap+1.39)/2,z,1.39-gap,.147,2.43);
      face(door+s*(gap+1.39)/2,1.13,z,1.39-gap,2.16,art.glass);
      box(door+s*.979,.828,z+.058,.793,.048,.096,white);
      face(door+s*.862,1.456,z+.061,.156,.213,art.sticker);
    }
    box(door,2.23,z,2.8,.163,.167,silver);
    face(door,2.486,z,2.792,.371,art.glass);
  }
  for(const s of [-1,1])local(door+s*1.402,-.62,s*pi/2,()=>{
    face(0,1.326,0,2.28,2.645,art.glass);
    box(0,2.673,0,2.281,.1,.125,silver);
    box(0,.913,0,2.281,.052,.083,white);
    obstacle(0,0,2.29,.11,2.7);
  });
  box(door,.046,-.62,2.73,.026,2.36,0x47423d);
  box(door,2.723,.361,2.934,.112,1.16,0xb8cbcb);
  // The little projecting light box reads from both approaches.
  box(door,2.974,.553,.84,.443,.713,white,materials.lights);
  fixture(m.root,m.matrix,door,2.68,.87,'pool');
  face(door,2.97,.916,.71,.273,art.pubName,0x51473a);
  for(const s of [-1,1]){
    local(door+s*.425,.553,s*pi/2,()=>face(0,2.97,0,.619,.24,art.pubName,0x51473a));
    box(door+s*1.405,1.342,.528,.042,2.69,.062,0x658b8c);
    box(door+s*.946,2.248,.597,.108,.08,.092,ink);
    for(let j=0;j<5;j++)box(door+s*(.73+.138*j),1.377,.614,.064,.057,.014,white);
  }
  box(door,2.701,.919,2.942,.043,.063,0x538383);
  box(door,2.296,.66,.64,.075,.19,white);
  finish('The Sphinx · street entrance',145);
}
