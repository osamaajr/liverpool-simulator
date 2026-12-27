import {portal,rear,landing} from './dif-plan.js';

// Both entrances open into the same central glazed bay. The service
// elevation uses punched windows rather than a second street façade.
export function digitalFacility(T,{main,sides,edge,basis,box,wall,light,pane,sign,shaft,blocker,finish,width,pad}){
  const id='w1037383969',brick=0x875b4b,copper=0xad7056,ink=0x292b30,silver=0xbac0c2;
  const H=15.5,gap=4.46,cap=H+.19;
  const ring=main(id,H,brick,true,{i:5,x:portal,w:gap,k:H-.05});
  const rearX=Math.hypot(rear.xy(0,0)[0]-ring[4][0],rear.xy(0,0)[1]-ring[4][1]);
  const base=landing-pad();
  function bays(a,b,n,depth){
    const pitch=(b-a)/n;
    for(let j=0;j<n;j++){
      const x=a+(j+.5)*pitch,w=pitch-.91;
      light(x,1.91,.06,w,3.68,8,0x919495);
      if(depth<1||j%3===2){
        const h=j%3===1?1.67:2.86;
        box(x,3.69-h/2,.076,w-.084,h,.016,0xaaa48f);
        pane(x,3.69-h/2,.093,w-.084,h);
        box(x,3.69-h,.101,w-.072,.04,.051,silver);
      }
      // Tall two-light units with a narrow opaque spandrel at the slab edge.
      for(const [y,h] of [[6.38,4.84],[12.57,5.55]]){
        light(x,y,depth-.48,w,h,8,0xc1d2d9);
        box(x,y,depth-.37,.095,h,.236,copper);
      }
      box(x,9.29,depth-.507,w,.962,.12,0x51535a);
      for(const y of [7.37,8.81,9.78,13.89])box(x,y,depth-.396,w,.084,.123,ink);
      box(x,9.29,depth-.37,.098,1.05,.244,copper);
      box(x,1.9,.117,.094,3.72,.151,copper);
      box(x,3.75,depth/2,w+.15,.194,depth,0x633e30);
      for(const s of [-1,1])box(x+s*(w/2-.049),9.58,depth-.33,.085,11.42,.217,ink);
    }
    for(let j=0;j<=n;j++){
      const x=a+j*pitch;
      wall(x,H/2-.025,depth/2-.031,.981,H+.05,depth+.08,brick);
      box(x,H+.058,depth/2,.993,.132,depth+.13,copper);
    }
    for(const y of [3.82,H+.045])box((a+b)/2,y,depth,b-a+.99,.196,.174,copper);
  }
  function backWall(a,b,count,low){
    for(let i=0;i<count;i++){
      const w=(b-a)/count,x=a+w*(i+.5);
      for(let j=0;j<3;j++){
        const y=2.45+j*4.57;
        if(!j&&low&&i>=count-3)continue;
        light(x,y,.041,w-.91,2.93,8,0xa4b5ba);
        box(x,y+.48,.124,w-.9,.078,.137,ink);
        box(x,y,.12,.086,2.99,.13,ink);
        box(x,y-1.51,.101,w-.83,.113,.24,copper);
      }
      if(low&&i>=count-2)wall(x,1.99,.051,w,3.96,.138,brick);
      else if(low&&i===count-3){
        box(x,1.98,.061,w-.94,3.91,.142,0x544845);
        for(let j=0;j<16;j++)box(x,.24+j*.227,.159,w-.95,.118,.143,0x75635a);
      }
    }
  }
  sides(i=>{
    const W=width();
    if(i===5){
      bays(.39,portal-gap/2-.49,7,.86);
      bays(portal+gap/2+.49,W-.42,6,1.2);
    }else if(i===3){
      backWall(0,rearX-2.62,6,true);
      backWall(rearX+2.62,W,4,false);
      for(let j=-2;j<=2;j++){
        light(rearX+j*1.036,9.35,.072,1.022,10.83,8,0xb5c0c5);
        box(rearX+(j-.5)*1.036,9.4,.148,.084,11.08,.146,copper);
      }
      for(const y of [4.19,8.88,13.62])box(rearX,y,.125,5.22,.134,.143,copper);
    }else if(i===1)backWall(0,W,3,false);
    else if(i===2)wall(W/2,7,.026,W,14,.075,brick);
    else {
      // Tight projecting fins on both end walls. The western corner
      // returns into a run of taller ground-level robotics windows.
      const n=i===4?8:6,step=W/n;
      for(let j=0;j<n;j++){
        const x=(j+.5)*step;
        wall(x,9.64,.188,step-.081,11.53,.47,brick);
        box(x-step/2,9.64,.043,.082,11.59,.139,ink);
        wall(x-step/2+.072,9.64,.334,.105,11.59,.545,brick);
        if(i===4&&j>=4||i===0&&j<3){
          light(x,1.955,.071,step-.152,3.73,8,0x929fa3);
          box(x-step/2,1.941,.12,.142,3.82,.35,copper);
        }else wall(x,1.913,.131,step-.018,3.83,.383,brick);
      }
      box(W/2,3.82,.4,W+.33,.22,.136,copper);
      box(W/2,H,.236,W+.31,.239,.75,copper);
    }
    if(i!==5)box(W/2,cap,-.11,W+.17,.45,.29,0x865644);
  });
  edge(5);
  // The podium and the ground-level returns are slightly deeper to the west.
  box(width()-.391,3.822,.01,1.23,.21,2.44,copper);
  box(.395,3.82,-.024,1.14,.204,1.91,copper);
  // Bridge balustrades are visible through the mouth of the atrium.
  box(portal,7.79,-3.22,gap,15.52,.163,0x30333b);
  for(const y of [4.28,9.25]){
    box(portal,y,-2.28,gap,.42,1.84,0xccc8b9);
    for(let i=-13;i<=13;i++)box(portal+i*.154,y+.75,-1.43,.052,1.1,.089,0x9a7455);
    box(portal,y+1.31,-1.43,gap,.072,.116,0xb08c68);
  }
  for(let j=-2;j<=2;j++){
    pane(portal+j*.89,9.54,-.031,.88,11.52);
    box(portal+j*1.11,9.56,.022,.076,11.62,.187,copper);
  }
  for(const y of [3.81,8.89,13.63,15.37])box(portal,y,.049,gap,.12,.235,copper);
  // Faceted glass drum, three radial wings, dark head and two rows of
  // decals. Geometry stays closed, matching the other campus exteriors.
  function drum(x,y,z,front){
    const r=1.247,axis=basis.clone(),pi=Math.PI;
    const rotate=a=>basis.copy(axis).multiply(new T.Matrix4().makeRotationY(a).setPosition(x,0,z));
    rotate(0);
    if(front){
      box(0,y-.008,-1.49,gap,.099,4.02,0xafa99f);
      for(const s of [-1,1])box(s*2.171,y+1.9,-1.31,.127,3.8,3.45,0x71534a);
      box(0,y+1.7,-3,4.28,3.4,.061,0xccc7b8);
      box(0,y+1.36,-2.97,3.74,2.67,.073,0x687679);
      box(0,y+.66,-2.924,3.71,1.28,.04,0xb6afa0);
      for(let j=-2;j<=2;j++)box(.899*j,y+1.35,-2.862,.055,2.73,.067,ink);
      box(0,y+1.34,-2.815,3.73,.15,.031,0xdfdcd1);
      for(const s of [-1,1])box(s*1.43,y+3.47,-1.93,.163,.035,1.61,0xffedcd);
    }else {
      box(0,y+1.844,-.124,4.94,3.69,.074,0x8a918b);
      box(0,y+.58,-.077,4.41,1.11,.084,0x91918b);
      for(const s of [-1,1])box(s*.61,y+1.2,-.026,.063,2.4,.041,ink);
    }
    shaft(0,y+.037,0,r,.053,ink,32);
    shaft(0,y+2.575,0,r+.027,.43,ink,32);
    shaft(0,y+2.812,0,r+.035,.056,0x525456,32);
    shaft(0,y+1.2,0,.049,2.36,ink);
    for(const s of [-1,1]){
      pane(s*1.723,y+1.84,.007,.934,3.67);
      box(s*1.242,y+1.83,.017,.062,3.64,.127,ink);
      box(s*2.178,y+1.86,.033,.106,3.73,.149,copper);
    }
    pane(0,y+3.245,0,2.42,.9);
    box(0,y+2.83,0,2.53,.071,.113,ink);
    box(0,y+2.63,r+.05,.161,.084,.077,0x111516);
    for(let j=0;j<3;j++){
      rotate(.357+2*pi*j/3);
      pane(.617,y+1.216,0,1.183,2.26);
      box(1.197,y+1.21,0,.046,2.29,.067,ink);
      for(const h of [.092,2.333])box(.616,y+h,0,1.167,.058,.067,ink);
    }
    for(let j=-8;j<=8;j++){
      rotate(j*pi/16);
      pane(0,y+1.22,r-.006,.248,2.303);
      if(!(j%4))box(0,y+1.201,r-.009,.043,2.31,.054,ink);
      box(0,y+1.324,r+.018,.25,.159,.016,0xccd0cb);
      for(const a of [-.056,.056])box(a,y+1.328,r+.034,.036,.041,.011,0x667477);
    }
    rotate(0);
    for(const s of [-1,1]){
      blocker(.682*s,.585,.997,.89);
      blocker(.28*s,1.092,.58,.33);
    }
    const l=-2.704,depth=front?.942:.106;
    box(l,y+1.651,depth-.04,1.03,1.157,.084,0x1f3969);
    sign('University of Liverpool',l,y+2.083,depth+.011,1.016,.266,'#162e54','#f1f0ed');
    sign('Digital Innovation',l,y+1.79,depth+.014,.869,.134);
    sign('Facility',l-.28,y+1.63,depth+.014,.302,.115);
    for(let i=0;i<3;i++)box(l-.13,y+1.425-i*.071,depth+.015,.612-i*.071,.018,.02,0xc8c9c8);
    box(l,y+2.61,depth+.072,.148,.384,.156,0xece5d6);
    box(l,y+2.812,depth+.078,.176,.036,.19,silver);
    box(-2.141,y+(front?1.2:1.17),.128,.109,.231,.102,ink);
    box(-2.141,y+1.231,.184,.069,.021,.017,0x95b6a4);
    if(!front)box(-2.114,y+1.3,.129,.115,.077,.109,silver);
    basis.copy(axis);
  }
  drum(portal,.066,.014,true);
  edge(3);drum(rearX,base,.203,false);
  edge(5);
  // The two screened roof courts are divided by the pale terrace above
  // the door. Keep the short eastern roof behind its own brick parapet.
  box(5.39,H+.047,-4.1,9.89,.082,7.46,0xb19778);
  box(portal,H+.049,-5.91,5.46,.088,11.15,0xc3b8a5);
  box(35.71,H+.24,-5.2,8.19,.426,9.87,0x605e5f);
  box(35.4,H+.53,-4.15,3.54,.247,3.86,0x414044);
  box(35.58,H+.77,-4.56,3.18,.245,3.38,0x898788);
  for(const [a,w] of [[10.82,14.98],[39.82,13.09]]){
    const mid=a+w/2;
    box(mid,H+.045,-5.66,w,.079,9.56,0x4d4b49);
    for(const z of [-.9,-10.39]){
      box(mid,H+.857,z,w,1.63,.089,0x875843);
      for(let i=0;i<=12;i++)box(a+i*w/12,H+.87,z+.087,.074,1.73,.168,copper);
      box(mid,H+1.685,z,w+.18,.071,.22,copper);
    }
    for(const u of [a,a+w])box(u,H+.856,-5.66,.103,1.63,9.57,copper);
    for(let j=0;j<5;j++)box(a+j*w*.25,H+1.706,-5.67,.077,.079,9.55,silver);
    for(const side of [-1,1]){
      const z=-5.64+side*2.44;
      box(mid,H+.668,z,w-2.69,1.12,1.67,silver);
      for(let j=1;j<8;j++)box(a+1.33+j*(w-2.66)/8,H+.673,z,.042,1.19,1.76,0x787e80);
      box(a+1.87,H+.654,z-side*1.293,1.06,.9,2.39,0xa8a8a1);
    }
    for(let j=0;j<3;j++){
      const u=mid+(j-1)*2.49;
      box(u,H+.754,-5.53,2.33,1.364,2.45,0x7c8180);
      shaft(u,H+1.46,-5.53,.873,.062,ink,16);
    }
  }
  finish(id);
}
