import {guildShop} from './guild-shop.js';
import {reception,shopDepth,ramp,pub,bridgeHeight,entrance,signWall,mainSteps,gardenGrade} from './mount-pleasant.js';
import {campusArt} from './campus-art.js';
import {rng} from '../geom.js';

const steel=0xb3b9b9,silver=0xd1d3d1,white=0xf6f4ed,ink=0x222931;
const stone=0xc2b6a1,cream=0xe1d7c6,joint=0x95887a,brick=0x58423c;
const floor=-shopDepth,pi=Math.PI;

// Local x runs towards 502. Positive z points out towards Mount Pleasant.
export function guildFrontage(T,m,materials,rail){
  const {art,timber}=materials;
  const {local,box,glass,face,rod,overhang,obstacle,slab,finish}=m;
  approach(T,m,materials,rail);
  // Iridescent rainscreen over a silver portal. Only the central pair opens. Each opening has a second set of doors behind the first.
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
  for(const z of [entrance.outer,entrance.inner]){
    const outer=z===entrance.outer,mid=outer?8.7:9.2;
    // The lobby narrows on the café side. Take the difference out of
    // the closed sidelights so both open pairs have the same clear span.
    const half=1.25,span=outer?3.75:3.195;
    const jambs=[mid-span,mid-half,mid+half,mid+span];
    for(let i=-1;i<=1;i++){
      const pitch=jambs[i+2]-jambs[i+1],x=jambs[i+1]+pitch/2,w=pitch-.13;
      box(x,2.75,z,w,.54,.06,0x465358);
      glass(x,2.305,z+.049,w,1.15);
      for(const y of [1.768,2.917])box(x,y,z+.035,w,.103,.147,white);
      for(const s of [-1,1]){
        const u=x+s*(w/2-.027);
        box(u,1.205,z,.061,3.433,.139,silver);
        if(i){
          const a=x+s*w/4;
          glass(a,.598,z,w/2-.058,2.17,0xb2c4cb);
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
      if(outer){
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
    box(.51,4.059,.29,.082,2.66,.143,white);
    for(const [j,s] of ['Liverpool','Guild of','Students'].entries()){
      const width=[1.66,1.42,1.54][j],x=.55+width/2,y=5.19-j*.433;
      box(x,y,.298,width,.4,.163,white);
      face(x,y,.389,width-.117,.353,art.text(s),ink);
      overhang(x,y-.195,.237,width,.158);
    }
    box(.354,3.43,.396,.39,.078,.392,ink);
    box(.354,3.383,.463,.319,.022,.244,white);
  });
  // Shop, service panels and pub share a continuous aluminium head.
  const end=reception.len;
  box((15.55+end)/2,3.192,-.18,end-15.55,1.019,.74,0xa9aaaf);
  box((15.55+end)/2,3.711,.156,end-15.55,.078,.32,silver);
  for(let x=15.58;x<end;x+=2.986)box(x,3.19,.2,.014,1.01,.016,0x777a7b);
  for(let x=17;x<end;x+=5.22){
    box(x,2.83,.226,.185,.131,.159,ink);
    box(x,2.837,.311,.134,.09,.018,white);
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
  face(41.15,1.124,.049,6.414,3.079,art.shopEnd);
  for(const [i,x] of [23.76,36.28].entries()){
    face(x,1.125,.066,1.964,3.082,art.shopSigns[i]);
    for(const side of [-1,1]){
      for(let j=0;j<5;j++)face(x+side*1.326,-.114+j*.617,.063,.64,.624,art.goods);
      box(x+side,1.109,.091,.047,3.219,.102,frame);
    }
  }
  // Flush cashpoint in the last section, with an inset screen and shelf.
  box(39.67,.552,.071,1.19,2.105,.103,silver);
  face(39.67,.566,.138,1.053,1.974,art.machine);
  box(39.67,.388,.185,.61,.061,.192,black);
  box(39.67,1.478,.206,1.063,.048,.207,black);
  for(const side of [-1,1])box(39.67+side*.51,.927,.171,.036,1.06,.158,black);
  for(const [a,b] of [[15.55,19.62],[22.08,39.04],[40.31,44.38]])
    glass((a+b)/2,1.11,.085,b-a,3.13,0xdbeaf5);
  guildShop(m,materials);
  overhang(29.98,2.682,.143,28.77,.6);
  finish('Guild · Mount Pleasant entrance and Guild Shop');
  sphinx(T,m,materials);
}

function approach(T,m,materials,rail){
  const {box,rod,solid,profile,obstacle,contact}=m;
  const end=reception.len;
  const stoneRail=(x,z,u,v,y,h)=>rail(x,z,u,v,y,h,.945,steel,1.22,.031);
  function flight(a,b,z,down=false,run=.38){
    for(let i=0;i<3;i++){
      const y=down?-.17*(i+1):floor+.17*(i+1);
      box((a+b)/2,y-.315,z+run*(i+.5),b-a,.63,run+.001,stone);
      box((a+b)/2,y-.011,z+(down?run-.035:.035)+i*run,b-a,.028,.065,cream);
    }
  }
  function tactile(a,b,z,y){
    for(let k=0;k<7;k++)box((a+b)/2,y+.009,z+k*.058,b-a,.016,.028,0xa59d8d);
  }
  const {head,foot,inner,outer}=ramp;
  const {left:lo,right:hi,start:bottom,end:landing,run}=mainSteps;
  // The open leaves project towards the steps. Keep a level cross-route beyond
  // them, all the way around the sign to the lower shop walk.
  function paving(a,b,z,Z,y){
    box((a+b)/2,y-.13,(z+Z)/2,b-a,.26,Z-z,stone);
  }
  paving(lo,hi,-.42,bottom,floor);
  paving(hi,pub.start,-.42,inner,floor);
  paving(foot,pub.start,inner,outer,floor);
  box(lo,-.262,landing/2,.094,.57,landing,joint);
  for(let x=lo+.61;x<pub.start;x+=.61){
    const depth=x<hi?bottom:inner;
    box(x,floor+.003,depth/2,.011,.005,depth,joint);
  }
  for(let z=.32;z<inner;z+=.61){
    const a=z<bottom?lo:hi;
    box((a+pub.start)/2,floor+.004,z,pub.start-a,.004,.013,joint);
  }
  flight(lo,hi,bottom,false,run);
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
  // The parallel path continues past the Sphinx. Leave the full width
  // of each flight clear of planters, rails and the pavement tables.
  flight(foot,28.12,6);
  paving(28.12,pub.start,6,7.14,0);
  box(36.26,-.282,6.02,16.28,.574,.159,brick,materials.brick);
  for(const y of [.12,.834])box(39.05,y,6.036,10.61,.07,.089,ink);
  for(let j=0;j<74;j++)box(33.76+j*.145,.423,6.036,.032,.827,.034,ink);
  obstacle(39.05,6.036,10.61,.112,.866,floor);
  const edge=pub.turn;
  paving(pub.start,edge,3.57,gardenGrade.foot,floor);
  // A turning space beyond the southern ramp and a continuous fall from
  // the garden path, so neither end of the bridge is a dead end.
  box((pub.end+edge)/2,floor-.19,2.515,edge-pub.end,.38,2.11,stone);
  m.local(pub.start,0,-pi/2,()=>{
    slope(gardenGrade.foot,gardenGrade.head,floor,0,pub.start-pub.right,pub.right-pub.left);
  });
  // The terrace is level behind the two lengths of retaining wall. Only
  // the gap directly opposite the Sphinx doors falls to the lower walk.
  const {foot:toe,head:top}=gardenGrade;
  for(const [a,b,side] of [[pub.start,pub.left,-1],[pub.right,edge,1]]){
    const mid=(a+b)/2,span=b-a,jamb=side<0?b:a;
    paving(a,b,toe,top,0);
    box(mid,-.174,toe,span,.736,.224,brick,materials.brick);
    box(mid,.213,toe,span,.056,.243,0x887366);
    box(jamb+side*.104,-.174,(toe+top)/2,.208,.736,top-toe,brick,materials.brick);
    box(jamb+side*.104,.213,(toe+top)/2,.23,.056,top-toe,0x887366);
    stoneRail(a,toe,b,toe,.242,.242);
    stoneRail(jamb,toe,jamb,top,floor,0);
    // Continuous rounded handrail returns, visible from the garden.
    for(let j=0;j<8;j++){
      const p=j*pi/8,q=(j+1)*pi/8;
      rod(jamb,.709+.236*Math.cos(p),top+.236*Math.sin(p),
        jamb,.709+.236*Math.cos(q),top+.236*Math.sin(q),.031,steel);
    }
    obstacle(jamb+side*.104,(toe+top)/2,.225,top-toe,.242,floor);
    for(let x=a+.41;x<b;x+=.41)box(x,.003,(toe+top)/2,.009,.007,top-toe,joint);
  }
  box(edge,-.269,(gardenGrade.foot+1.46)/2,.104,.573,gardenGrade.foot-1.46,brick,materials.brick);
  stoneRail(edge,1.46,edge,gardenGrade.foot,0,0);
  stoneRail(pub.end,1.46,edge,1.46,floor,floor);
  box((pub.end+edge)/2,-.33,1.46,edge-pub.end,.684,.109,brick,materials.brick);
  for(let i=0;i<55;i++)box(foot+.32+i*.664,floor+.003,4.31,.012,.007,1.385,joint);
  for(const z of [3.91,4.571])box((foot+edge)/2,floor+.004,z,edge-foot,.007,.012,joint);
  const shrub=campusArt(T).shrub,tuft=new T.IcosahedronGeometry(1,1),rand=rng(1914);
  for(const [x,z,w,d] of [[13.39,5.89,.92,3.04],[30.95,6.79,5.66,1.53]]){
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
  // Basement glazing behind the pub ramps, with a bridge at the centre.
  const {start,left,right,door}=pub;
  box((start+end)/2,-1.47,.52,end-start,.18,1.9,0x726e66);
  for(const [a,b] of [[start,left],[right,pub.end]]){
    const h=bridgeHeight(a),k=bridgeHeight(b);
    slope(a,b,h,k,1.46,2.11);
    for(const z of [1.5,3.54])stoneRail(a,z,b,z,h,k);
    box((a+b)/2,-.916,1.49,b-a,.985,.089,brick,materials.brick);
    box((a+b)/2,-.935,-.226,b-a,1.378,.366,ink);
    for(let i=0;i<4;i++)m.face(a+(i+.5)*(b-a)/4,-.739,-.021,(b-a)/4-.05,1.191,materials.art.glass);
  }
  for(const x of [start,end])box(x,-.68,.621,.077,1.411,1.71,brick,materials.brick);
  stoneRail(start,.06,start,1.51,floor,floor);
  box(door,-.747,1.581,right-left,1.494,3.986,stone);
  for(const x of [door-.76,door,door+.76])box(x,.004,1.85,.01,.007,3.37,joint);
  for(const z of [1.59,2.335,3.081])box(door,.004,z,3.08,.007,.01,joint);
  flight(left,right,3.57,true);
  tactile(left,right,3.109,0);tactile(left,right,4.43,floor);
  for(const x of [left,right]){
    stoneRail(x,3.22,x,3.57,0,0);
    // The last riser meets the pavement at the start of tread three.
    // Keep the horizontal return beyond it and clear of the passing lane.
    stoneRail(x,3.57,x,4.33,0,floor);
    stoneRail(x,4.33,x,4.6,floor,floor);
  }
}

// The pub is on the high side of the approach. Both sets of glazed doors
// are open, with the seating and bar visible through the fixed panes.
function sphinx(T,m,materials){
  const {art,timber,lights}=materials;
  const {box,local,face,glass,rod,post,piece,obstacle,contact,finish,sit}=m;
  const {door,start,end}=pub;
  const frameColour=0xd7d8d4,wood=0xd19865,leather=0x292b30;
  box(52.49,.009,-5.09,16.19,.035,10.22,0x958879);
  for(let i=0;i<16;i++)box(52.47,.028,-.5-i*.6,15.68,.005,.011,0x797267);
  for(let i=0;i<16;i++)box(45+i,.028,-4.98,.014,.006,9.65,0x736c64);
  box(52.49,3.168,-5.29,16.19,.263,9.75,0x594133);
  box(52.49,1.52,-9.96,16.21,3.071,.24,0x4e3b33);
  box(reception.len-.02,1.47,-5.05,.142,3.37,10.2,brick,materials.brick);
  function panelling(x){
    box(x,1.58,-4.92,.339,3.39,9.97,0xb1a99e);
    box(x,1.148,-4.96,.401,1.12,9.44,0x195644);
    box(x,1.72,-4.96,.459,.083,9.48,0x9a734c);
    for(let j=0;j<6;j++)box(x,2.27,-1-j*1.527,.37,.911,1.431,0x64615c);
  }
  panelling(60.46);
  // Internal door from the Courtyard beside the front booths.
  for(const [a,b] of [[0,3.5],[5.5,9.96]]){
    box(44.58,1.52,-(a+b)/2,.34,3.2,b-a,0xb1a99e);
    box(44.58,1.12,-(a+b)/2,.39,1.15,b-a,0x195644);
    obstacle(44.58,-(a+b)/2,.4,b-a,3,-.51);
  }
  for(const d of [3.5,5.5])box(44.58,1.16,-d,.44,2.32,.09,ink);
  box(44.58,2.75,-4.5,.34,.88,2,0xb1a99e);
  // Four large groups of fixed lights. The two halves of the projecting
  // glass lobby have their own door frames, clear of the facade posts.
  for(const side of [-1,1]){
    for(let bay=0;bay<2;bay++){
      const x=door+side*(3.04+bay*3.23);
      box(x,.127,.037,3.25,.235,.15,white);
      glass(x,1.459,.021,3.21,2.419,0xdbeae7);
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
  for(const z of [.52,-1.76]){
    for(const s of [-1,1]){
      const gap=z>0?.6:.555;
      const edge=door+s*gap;
      box(edge+s*.036,1.113,z,.072,2.24,.131,silver);
      obstacle(door+s*(gap+1.39)/2,z,1.39-gap,.147,2.43);
      glass(door+s*(gap+1.39)/2,1.13,z,1.39-gap,2.16);
      box(door+s*.979,.828,z+.058,.793,.048,.096,white);
      face(door+s*.862,1.456,z+.061,.156,.213,art.sticker);
    }
    box(door,2.23,z,2.8,.163,.167,silver);
    glass(door,2.486,z,2.792,.371,0xe0e3e6);
  }
  for(const s of [-1,1])local(door+s*1.402,-.62,s*pi/2,()=>{
    glass(0,1.326,0,2.28,2.645,0xd2dede);
    box(0,2.673,0,2.281,.1,.125,silver);
    box(0,.913,0,2.281,.052,.083,white);
    obstacle(0,0,2.29,.11,2.7);
  });
  box(door,.046,-.62,2.73,.026,2.36,0x47423d);
  box(door,2.723,.361,2.934,.112,1.16,0xb8cbcb);
  // The little projecting light box reads from both approaches.
  box(door,3.192,.553,.84,.586,.713,white);
  face(door,3.19,.916,.71,.273,art.pubName,0x51473a);
  for(const s of [-1,1]){
    local(door+s*.425,.553,s*pi/2,()=>face(0,3.19,0,.619,.24,art.pubName,0x51473a));
    box(door+s*1.405,1.342,.528,.042,2.69,.062,0x658b8c);
    box(door+s*.946,2.248,.597,.108,.08,.092,ink);
    for(let j=0;j<5;j++)box(door+s*(.73+.138*j),1.377,.614,.064,.057,.014,white);
  }
  box(door,2.701,.919,2.942,.043,.063,0x538383);
  box(door,2.296,.66,.64,.075,.19,white);
  for(let i=0;i<52;i++){
    box(52.48,3.012,-.123-i*.19,15.75,.11,.186,
      [0xe0bc98,0xb7875f,0xf6d4b6,0xc58555,0x885d46][i%5],timber);
  }
  const lens=new T.CylinderGeometry(.12,.12,.028,16);
  const solidLight=(x,z)=>m.solid(lens,x,2.95,z,1,1,1,0xffe7b5,lights);
  for(const x of [45.42,49.92,54.86,59.38])for(const z of [-2.21,-6.12,-8.4]){
    solidLight(x,z);
    if(z===-6.12){
      box(x,1.51,z,.223,3,.232,0xaaa9a4);
      obstacle(x,z,.223,.232,3);
    }
  }
  // Reclaimed timber divides the leather booths. Low backs face the aisle.
  for(const x of [47.39,57.41])for(const z of [-2.03,-6.96]){
    box(x,.403,z,2.06,.738,.583,leather);
    box(x,.787,z,2.11,.085,.898,0xf2c795,timber);
    contact(x,.036,z-.411,2.036,.915);
    obstacle(x,z,2.073,.86,.837);
    for(const s of [-1,1]){
      const u=z+s*.958;
      box(x,.273,u,2.23,.489,.625,leather);
      box(x,.686,u+s*.253,2.24,.582,.155,leather);
      box(x,.626,u+s*.416,2.32,1.201,.135,wood,timber);
      box(x,1.244,u+s*.416,2.36,.053,.139,0xb38257);
      obstacle(x,u+s*.094,2.32,.768,1.26);
      sit(x,.512,u,2.27,s>0?0:pi);
      for(let j=-2;j<=2;j++)box(x+j*.419,.73,u+s*.162,.023,.018,.02,0x525256);
    }
  }
  // A narrower pair of lounge seats by the street window.
  for(const x of [50.06,54.79]){
    box(x,.274,-.922,.846,.398,.74,0x874633);
    box(x,.695,-.628,.872,.89,.151,0x7b412f);
    for(const sign of [-1,1])box(x+sign*.37,.541,-.94,.132,.303,.686,0x804332);
    for(let i=-2;i<=2;i++)box(x+.155*i,.755,-.709,.027,.726,.011,0xbb926e);
    for(let i=-2;i<=2;i++)box(x,.814+.14*i,-.711,.864,.021,.014,0xac7751);
    sit(x,.486,-.991,0,0,'chair');
    obstacle(x,-.92,.87,.73,1.12);
  }
  // Service counter at the back of the pub.
  box(52.37,1.358,-9.774,14.92,1.651,.166,0x1b594a);
  for(let i=0;i<44;i++)for(const s of [-1,1])
    piece(45.24+i*.33+s*.083,1.302,-9.682,.014,1.59,.016,0x387262,.13*s);
  box(52.37,2.737,-9.661,7.42,.364,.14,wood,timber);
  box(52.37,2.541,-9.58,7.42,.045,.055,0xffdd75);
  face(52.37,2.754,-9.581,1.69,.231,art.text('THE SPHINX'),cream);
  box(52.37,.566,-8.244,7.19,1.092,.789,wood,timber);
  box(52.37,1.096,-8.244,7.39,.101,.934,ink);
  obstacle(52.37,-8.244,7.33,.916,1.11);
  for(const y of [1.15,1.677,2.204]){
    box(52.37,y,-9.511,7.414,.06,.425,0x9f6941);
    box(52.37,y-.041,-9.331,7.3,.024,.075,0xffdf95);
    for(let j=0;j<24;j++){
      const x=49.04+.289*j;
      post(x,y+.16,-9.43,.07,.256,[0x5f301f,0x335840,0xbd7843][j%3]);
      post(x,y+.319,-9.43,.03,.087,0xbda26f);
    }
  }
  for(let i=0;i<6;i++){
    const x=50.47+.676*i;
    rod(x,1.11,-8.08,x,1.57,-8.08,.031,steel);
    box(x,1.5,-8.01,.119,.139,.06,i%2?0xd2ac56:0x3c695d);
  }
  finish('The Sphinx · street entrance, booths and bar',145);
}
