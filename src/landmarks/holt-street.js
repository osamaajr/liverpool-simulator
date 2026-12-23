// The physics wing faces both Ashton Street and the narrow delivery lane.
// Share the Quadrangle materials and window reflections across the corner.
export function holtStreet(T,{align,add,box,band,lights,glazed,blocker,gable,roof}){
  const brick=0xa6513c,dark=0x7f473b,clay=0xb15840,deep=0x723e34,
    grit=0x93806d,sand=0xd5bc9c,iron=0x312f30,lead=0x505157,steel=0x9e9e95;
  const pi=Math.PI;
  function sash(x,y,w,h,z,n=2,blind=3){
    const frame=0xae967d;
    box(x,y,z,w+.255,h+.24,.165,deep);
    lights(x,y,w,h,z+.104,blind,0xe4e3de);
    for(const s of [-1,1]){
      box(x+s*w/2,y,z+.15,.088,h+.12,.112,frame);
      box(x+s*(w/2+.104),y,z+.09,.112,h+.23,.211,clay);
      box(x,y+s*h/2,z+.154,w,.078,.11,frame);
    }
    for(let i=1;i<n;i++)box(x+w*(i/n-.5),y,z+.158,.089,h,.142,frame);
    box(x,y+h*.126,z+.159,w,.084,.141,frame);
    box(x,y-h/2-.105,z+.12,w+.36,.146,.362,grit);
    box(x,y+h/2+.119,z+.071,w+.43,.186,.294,clay);
  }
  function arch(x,z,w){
    const r=w/2,h=3.19;
    sash(x,2.396,w,1.588,z,w>2?4:3);
    add(new T.RingGeometry(r,r+.455,30,1,0,pi).translate(x,h,z+.197),deep);
    for(let i=0;i<13;i++){
      const t=i*pi/13;
      add(new T.RingGeometry(r+.058,r+.408,3,1,t+.003,pi/13-.006).translate(x,h,z+.211),i%3===0?sand:clay);
    }
    glazed(new T.CircleGeometry(r,24,0,pi).translate(x,h,z+.115));
    for(let i=-1;i<=1;i++){
      const dx=i*w/4,k=Math.sqrt(r*r-dx*dx);
      box(x+dx,h+k/2,z+.147,.072,k,.093,grit);
    }
    for(const R of [r,r+.444])add(new T.TorusGeometry(R,.054,5,22,pi).translate(x,h,z+.221),grit);
    for(const s of [-1,1]){
      box(x+s*(r+.24),2.369,z+.083,.327,1.634,.259,clay,0,0,true);
      for(const y of [1.74,2.21,2.68,3.15])box(x+s*(r+.24),y,z+.221,.362,.11,.034,dark);
    }
  }
  function pipe(x,z,h){
    box(x,h/2,z,.111,h,.117,iron);
    for(let i=.51;i<h;i+=2.46)box(x,i,z,.168,.073,.189,0x514d47);
    box(x,h-.24,z,.29,.406,.255,iron);
    box(x,h-.06,z,.354,.092,.29,lead);
  }
  function courses(){
    band(.61,1.22,.079,brick);
    for(const y of [1.37,5.98,11.21,16.13]){
      band(y,.239,.188,dark);
      band(y+.131,.082,.237,grit);
      band(y-.16,.094,.116,clay);
    }
    for(const y of [5.36,10.67,15.69])band(y,.41,.082,clay);
    band(16.334,.131,.276,lead);
  }
  function finial(x,w){
    gable(x,16.29,w,3.53,dark,6.53,.375);
    const y=17.566;
    add(new T.CircleGeometry(.449,18).translate(x,y,.406),iron);
    for(const s of [-1,1]){
      box(x+s*.632,y,.404,.41,.342,.148,clay);
      box(x,y+s*.626,.41,.305,.396,.148,clay);
      box(x+s*(w/2-.127),16.56,.298,.318,1.06,.429,dark,0,0,true);
      box(x+s*(w/2-.127),17.123,.295,.406,.141,.517,grit);
    }
    add(new T.TorusGeometry(.459,.086,6,20).translate(x,y,.47),grit);
    for(const tilt of [0,pi/2])box(x,y,.489,.833,.044,.06,grit,0,tilt);
    for(const s of [-1,1]){
      const a=Math.atan2(3.53,w/2);
      box(x+s*w*.25,17.85,.465,Math.hypot(w/2,3.53),.225,.236,clay,0,-s*a);
    }
  }
  // Twelve lights in groups on the east face. The striped arches at
  // ground level are windows. The entrance is in the Quadrangle.
  align([52,-33.45],[49.8,-61.9]);
  roof(4.02,13.4);
  courses();
  for(let i=0;i<3;i++){
    const x=4.77+i*9.51;
    finial(x,5.78);
    for(const s of [-1,1]){
      const u=x+s*2.804;
      box(u,8.635,.112,.369,15.24,.356,brick,0,0,true);
      box(u,1.27,.208,.459,.21,.41,grit);
      for(const y of [3.24,8.29,13.4])box(u,y,.301,.372,.48,.045,0x995344);
    }
    for(let j=0;j<4;j++){
      const mid=j===1||j===2;
      const u=x+(j-1.5)*(mid?2.34:2.37);
      const w=mid?1.46:1.25;
      for(const [k,y] of [8.34,13.489].entries())sash(u,y,w,3.241,.107,2,3+(j+i+k)%3);
      if(i===0||!mid)sash(u,3.456,w,3.385,.11,2,3+(i+j)%3);
      box(u,.482,.114,w*.829,.81,.177,iron);
      lights(u,.478,w*.734,.61,.217,4,0x8b9199);
      for(let n=-2;n<=2;n++)box(u+n*.165,.496,.243,.026,.657,.027,lead);
    }
    if(i!==0)arch(x,.101,3.39);
    if(i<2)pipe(x+4.746,.257,16.32);
  }
  // Stepped rear return. Three transverse pitches meet the long slate
  // spine. Behind the eaves sit two flat plant wells and folded ducts.
  align([36.5,-63.1],[15.6,-61.1]);
  courses();
  for(let j=0;j<3;j++){
    const x=3.502+j*7;
    finial(x,6.84);
    for(const s of [-1,1]){
      box(x+s*3.277,8.107,.093,.32,16.22,.303,brick,0,0,true);
      const u=x+s*1.51;
      arch(u,.087,1.975);
      for(const [k,y] of [8.348,13.49].entries())sash(u,y,1.89,3.34,.078,3,3+(j+k)%3);
      lights(u,.642,1.41,1.07,.113,4);
    }
    pipe(x-3.011,.252,16.32);
  }
  box(10.507,16.47,-12.31,21.02,.33,12.78,lead);
  for(const s of [-1,1]){
    box(10.483+s*2.04,18.357,-12.285,5.83,.197,13.014,lead,0,-s*.748);
    for(const y of [1.931,2.193])box(10.506,y,.647,20.58,.099,.106,steel);
    box(10.506+s*10.29,1.091,.647,.098,2.185,.106,steel);
  }
  box(10.486,20.391,-12.274,.183,.157,13.021,grit);
  for(const [x,d] of [[4.162,1],[16.572,-1]]){
    box(x,17.25,-12.28,3.29,1.451,6.87,0x757575);
    for(let k=0;k<3;k++){
      box(x,18.014,-10.15-2.16*k,3.15,.113,2.057,0xa6a399);
      for(const s of [-1,1]){
        const z=-10.13-k*2.16;
        add(new T.CylinderGeometry(.671,.671,.107,16).translate(x+s*.73,18.107,z),0x414346);
        for(let i=-2;i<=2;i++)box(x+s*.73+i*.19,18.172,z,.041,.049,1.07,lead);
      }
    }
    for(const z of [-8.42,-16.13]){
      box(x-d*.11,17.757,z,3.41,.782,.821,steel);
      box(x-d*1.48,17.653,z,.998,1.14,.9,0x838685);
      for(let j=-1;j<=1;j++)box(x+j*.93,17.769,z,.054,.849,.872,lead);
    }
  }
  function well(w){
    box(w/2,.099,.92,w,.17,1.754,0x3a3432);
    for(const y of [.242,.996])box(w/2,y,1.78,w,.053,.066,iron);
    for(let j=0;j<=w/.151;j++)box(j*.151,.624,1.78,j%9?.027:.057,j%9?.929:1.14,.041,iron);
    for(const x of [.05,w-.05])box(x,.573,.89,.052,.962,1.78,iron);
    for(let j=0;j<4;j++){
      const x=1.453+j*(w-2.94)/3;
      box(x,.706,.412,1.134,1.139,.609,0xc5c2b4);
      for(let i=0;i<9;i++)box(x,.31+i*.102,.727,.961,.062,.034,lead);
      box(x+.73,1.14,.588,.091,2.113,.11,steel);
    }
    blocker(w/2,.905,w,1.84,1.135);
  }
  well(20.922);
  align([49.8,-61.9],[36.6,-60.7]);
  courses();
  for(let j=0;j<4;j++){
    const x=1.737+j*3.269;
    arch(x,.111,2.14);
    for(const [k,y] of [8.35,13.49].entries())sash(x,y,1.989,3.35,.097,3,3+(j+k)%3);
    lights(x,.628,1.59,1.102,.11,4);
  }
  for(const x of [.151,6.613,13.04])pipe(x,.242,16.28);
  // Johnston has a flat roof behind the gabled quadrangle range.
  align([9.4,-63.5],[-4.6,-61.9]);
  box(7.04,14.91,-10.35,14.08,.188,20.717,0x737576);
  for(const x of [.096,13.982])box(x,15.086,-10.37,.22,.439,20.74,grit);
  box(7.04,15.108,0,14.14,.481,.267,grit);
  for(let j=1;j<14;j++)box(j,15.015,-10.08,.033,.024,19.635,0x959596);

  // Connect the lower roof at Thompson Yates to the laboratory return.
  align([-28,-62.7],[-30.4,-62.9]);
  box(-4.02,12.222,-11.57,14.28,.148,23.31,0x777776);
  for(const x of [-10.82,2.72])box(x,12.392,-11.59,.21,.31,23.35,grit);
  for(let j=0;j<3;j++)box(-4.03,12.328,-5.34-j*5.22,13.18,.068,.167,steel);
  align([-5.7,-68.7],[-16.8,-69.4]);
  gable(8.44,12.188,5.644,2.256,0x706660,7.426,-.31);
  box(8.44,14.474,-4.022,.176,.174,7.485,grit);
}
