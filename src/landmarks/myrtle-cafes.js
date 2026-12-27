// Units 3 and 2 face north. The occupied space behind the glass gives the
// lights, counter and tables parallax even at the KFC corner.
export function paradeCafes(T,m,art,wall,brick){
  const {box,post,rod,face,glass,overhang,contact}=m,{signs,displays}=art;
  const iron=0x222329,black=0x17181c,silver=0xb5b7bc,gold=0xe4a43c,white=0xfcf8ed;
  const globe=new T.SphereGeometry(1,8,6);
  const rattan=0x31323a;
  function chair(x,z,yaw){
    m.local(x,z,yaw,()=>{
      box(0,.276,0,.49,.44,.51,rattan);
      box(0,.493,0,.44,.036,.45,0x474750);
      for(const s of [-1,1])box(.229*s,.53,.04,.047,.36,.419,rattan);
      for(let i=-2;i<=2;i++){
        const a=i*.51;
        m.local(.248*Math.sin(a),.244*Math.cos(a),a,()=>{
          box(0,.433,0,.15,.75,.055,rattan);
          for(const h of [.11,.68,.797])box(0,h,0,.148,.019,.066,0x494950);
        });
      }
      m.sit(0,.512,0,0,0);
    });
  }
  function table(x,z,turn){
    m.local(x,z,turn,()=>{
      box(0,.788,0,.684,.045,.656,iron);
      box(0,.818,0,.651,.02,.623,0xa38565);
      for(const s of [-1,1])for(const t of [-1,1])
        rod(.28*s,.773,.26*t,.338*s,.05,.316*t,.019,black);
      chair(-.675,0,-Math.PI/2);chair(.675,0,Math.PI/2);
      m.obstacle(0,0,1.91,.655,.825);
      contact(0,.066,-.385,1.98,.85);
    });
  }
  function window(x,X,base,door=null){
    const w=X-x,c=(X+x)*.5,h=2.76-base,z=door?-.09:.024;
    if(base>.08)box(c,base/2,-.086,w,base,.182,wall,brick);
    for(const u of [x,X])box(u,1.396,z-.057,.061,2.74,.144,iron);
    for(const y of [base,2.76])box(c,y,z-.052,w,.06,.139,iron);
    glass(c,base+h/2,z,w-.052,h-.05,0xbfcbd5);
    if(door){
      box(c,2.212,z,w,.078,.12,iron);
      face(c,1.427,z+.016,.64,door===signs.door?.53:.21,door);
      box(x+.103,1.131,z+.099,.037,.493,.043,black);
      for(const y of [.92,1.34])box(x+.103,y,z+.044,.033,.03,.099,silver);
      box(c,.073,-.064,w,.048,.28,iron);
    }
  }
  function grille(x,w){
    box(x,3.359,-.04,w,1.19,.15,iron);
    for(let k=0;k<22;k++)box(x,2.83+.05*k,.034,w-.055,.025,.055,0x404047);
  }
  // Short return to the party wall carries the litter bin and notices.
  box(.278,1.979,-.035,.536,3.96,.126,wall,brick);
  face(.279,1.87,.045,.46,.29,signs.seating);
  face(.279,1.543,.045,.46,.28,signs.cup);
  box(.293,.432,.317,.53,.678,.49,iron);
  for(const s of [-1,1])box(.29+s*.263,.439,.326,.027,.737,.513,silver);
  box(.293,.776,.534,.55,.032,.081,silver);
  for(const z of [.153,.493])for(const x of [.1,.493])post(x,.092,z,.044,.093,black);
  m.obstacle(.293,.326,.55,.51,.8);
  // Survey photo shows a narrow single door on the left of a masonry pier.
  window(.56,2.005,.346);window(2.005,3.527,.346);window(3.527,4.52,.069,signs.door);
  box(4.824,1.4,-.092,.602,2.78,.19,wall,brick);
  box(4.823,1.398,.04,.261,.31,.084,iron);
  for(let j=0;j<4;j++)box(4.819,1.467-.046*j,.083,.041,.022,.01,silver);
  window(5.123,7.244,.346);window(7.244,9.746,.346);
  for(const [i,x] of [1.389,6.198,8.677,9.302].entries())
    face(x,i===3?2.102:1.74,.046,i===3?.442:.663,i===3?.691:.876,signs['promo'+i]);
  grille(1.33,1.58);grille(8.985,1.56);
  box(5.156,3.363,.076,6.099,1.197,.206,0x1f2226);
  for(const [dx,y,z,col] of [[.023,3.326,.196,0x151417],[0,3.363,.245,white]])
    face(5.156+dx,y,z,3.93,1.027,signs.chai,col);
  overhang(5.156,2.763,.079,9.201,.37);
  box(10,3.368,.217,.13,.183,.474,iron);
  const blade=new T.CylinderGeometry(.376,.376,.13,32).rotateZ(Math.PI/2);
  m.solid(blade,10,3.365,.595,1,1,1,iron);
  for(const s of [-1,1])m.local(10+s*.073,.595,s*Math.PI/2,()=>face(0,3.366,0,.72,.72,signs.kettle));
  face(10,2.261,.022,.393,.646,signs.offers);
  // Timber-lined returns, hanging foliage and rings of pendant lights.
  for(const x of [.555,9.741])box(x,1.405,-.622,.08,2.783,1.31,0x895d3e);
  for(const y of [.06,2.765])box(5.15,y,-.651,9.223,.065,1.309,y>1?black:0xac9f8e);
  for(const [x,w,i] of [[2.536,4,3],[7.148,5.215,7]])face(x,1.415,-1.259,w,2.687,displays[i]);
  // Illuminated menu boards sit behind the vinyl on the door glass.
  for(const [i,u] of [1.248,2.532,3.816].entries()){
    box(u,1.984,-1.208,1.206,.65,.057,iron);
    face(u,1.984,-1.166,.49,.56,signs['promo'+(i+1)]);
    for(const side of [-1,1])for(let row=0;row<6;row++){
      box(u+side*.417,2.2-row*.083,-1.169,row%3===2?.184:.241,.019,.016,row%3?0xc3b9aa:gold);
    }
  }
  box(2.482,.529,-.923,3.81,.919,.415,0x80503d);
  for(let x=.646;x<4.38;x+=.095)box(x,.52,-.708,.022,.892,.042,black);
  face(2.419,.568,-.677,.485,.485,signs.kettle);
  box(2.482,1.025,-.927,3.877,.085,.48,iron);
  for(const x of [6.08,7.684,9.137]){
    box(x,.831,-.614,.925,.055,.723,0xbe9169);
    post(x,.469,-.626,.061,.731,black);
    box(x+.235,.686,-.172,.43,.492,.13,0x393437);
  }
  const hoop=new T.TorusGeometry(.307,.014,5,24).rotateX(Math.PI/2);
  for(let j=0;j<51;j++){
    const x=.786+j*.174,h=.12+.09*Math.sin(j*2.61);
    m.solid(globe,x,2.68,-.885,.184,h,.293,j%2?0x557340:0x33462a);
    if(j%3)continue;
    const y=2.492-.16*(j%5)/4,z=-.27-.23*(j%2);
    rod(x,2.74,z,x,y,z,.006,black);
    post(x,y,z,.027,.059,0xca8745);
    m.solid(globe,x,y-.058,z,.052,.061,.052,0xffe6a3);
    if(j%9===0)m.solid(hoop,x+.163,2.172,-.764,1,1,1,0xffeed1);
  }
  table(2.209,.629,-.034);table(6.337,.647,.063);table(8.675,.644,-.079);
  // The neighbouring bakery occupies two separate openings with scalloped
  // orange awnings and a central brick pier between the two sets of windows.
  for(const [j,x] of [12.504,17.503].entries()){
    const l=x-2.244,r=x+2.244;
    box(x,1.38,-.719,4.495,2.76,.135,iron);
    face(x,1.408,-.639,4.472,2.639,displays[2]);
    for(const u of [l,r])box(u,1.396,-.354,.06,2.771,.72,iron);
    box(x,2.761,-.332,4.493,.07,.729,black);
    const caseWidth=j?3.054:4.473;
    box(l+caseWidth/2,.599,-.329,caseWidth,.55,.598,0xd0bc9f);
    for(const y of [.92,1.195]){
      box(l+caseWidth/2,y,-.341,caseWidth,.023,.599,0xd9d5cc);
      for(let i=0;i<(j?10:15);i++){
        const u=l+.22+i*.288;
        post(u,y+.073,-.32,.117,.125,[0xefdbc1,0xafc17e,0xad7357][(i+j)%3]);
        post(u,y+.141,-.32,.118,.02,white);
        post(u,y+.166,-.32,.033,.035,redBerry);
      }
    }
    window(l,x-.721,.273);window(x-.721,x+.811,.273);window(x+.811,r,j?.071:.273,j?signs.valance:null);
    box(x,3.364,.021,4.5,1.204,.103,0xf9f6f1);
    face(x,3.364,.095,4.42,1.108,signs[j?'sweet':'tea']);
    box(x,2.763,.339,4.54,.094,.736,gold);
    box(x,2.659,.681,4.546,.164,.06,0xea9126);
    for(let k=0;k<29;k++)m.solid(globe,x-2.194+k*.157,2.59,.684,.079,.057,.027,0xe79124);
    for(const u of [-1,1])face(x+u*1.055,2.665,.72,1.74,.146,signs.valance);
    overhang(x,2.704,.037,4.54,.78);
  }
  box(15.004,1.96,-.091,.514,3.96,.22,wall,brick);
}
const redBerry=0xc84b45;
