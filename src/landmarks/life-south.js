// Crown Street and Brownlow Hill elevations, including the setback under
// the two storeys of laboratories. Coordinates run left to right outside.
const post=0xdad4bd,rail=0x959b98,ink=0x283036,brick=0x734f47;
export function southLabs(m,w,roof,front){
  const {box,face,rod,mat}=m,n=front?16:7,pitch=w/n;
  box(w/2,(roof+3.82)/2,-.14,w+.031,roof-3.82,.292,post);
  // Double rails separating the narrow opening lights from fixed panes.
  for(const y of [4.8,9.73]){
    box(w/2,y+.601,.041,w,1.212,.071,0x413c3c,mat.brick);
    box(w/2,y+1.222,.099,w,.097,.182,rail);
    for(let j=0;j<n;j++){
      const x=(j+.5)*pitch;
      face(x,y+2.696,.052,pitch-.093,2.877,mat.art.light[8+(j*3+Math.floor(y))%4],0xb2bbbe);
      for(const d of [2.01,2.53])box(x,y+d,.085,pitch,.049,.057,0xe0e3df);
      box(x,y+2.696,.091,.048,2.87,.068,0xe2e0db);
      if((j*5+Math.floor(y))%4===1)box(x+pitch*.24,y+2.46,.178,pitch*.445,.055,.241,rail);
    }
    box(w/2,y+4.194,.071,w,.213,.136,0x838784);
  }
  for(let i=0;i<=n;i++){
    const x=i*pitch;
    box(x,9.47,.129,.158,roof-3.78,.274,post);
    rod(x,roof,-.28,x,roof+.96,-.28,.027,rail);
  }
  for(const y of [4.29,14.66])box(w/2,y,.041,w,.031,.05,0x746e65);
  for(const y of [.44,.965])rod(0,roof+y,-.282,w,roof+y,-.282,.032,ink);
  box(w/2,roof,.022,w+.29,.146,.322,rail);
  box(w/2,3.786,-.93,w,.126,2.14,0x655f54);
  for(const x of [.82,w-.81]){
    rod(x,roof+.12,-.726,x,roof+1.54,.39,.04,ink);
    rod(x,roof+1.54,.39,x,roof+1.54,1.15,.04,ink);
    box(x,roof+1.47,1.15,.132,.214,.229,rail);
  }
}

export function serviceGate(m,w){
  const {box,mat,face,rod}=m;
  const gate=18.28,half=2.71;
  // A single closed grille at the passage to the lightwell.
  for(const [a,b] of [[0,gate-half],[gate+half,w]])
    box((a+b)/2,1.87,-.156,b-a,4,.32,brick,mat.brick);
  box(gate,1.86,-.79,5.51,4.03,.071,0x12191b);
  for(const s of [-1,1]){
    box(gate+s*half,1.91,-.35,.132,3.98,.845,0x554c43);
    box(gate+s*1.35,1.46,-.043,2.66,1.23,.077,ink);
    box(gate+s*.076,1.86,.035,.119,3.74,.139,ink);
    const u=gate+s*(half+.624);
    box(u,1.81,.028,.571,.812,.043,0xf2eee5);
    box(u,1.566,.061,.531,.241,.031,0xb13126);
    m.ellipse(u,1.955,.071,.201,.201,0xb92e27);
    m.piece(u,1.955,.073,.411,.034,.022,-.8,0xb92e27);
  }
  for(const y of [.207,1.015,2.327,3.457])box(gate,y,.006,5.41,.116,.113,ink);
  for(let j=-20;j<=20;j++)box(gate+j*.127,1.867,-.013,.037,3.72,.048,0x3b4140);
  m.obstacle(gate,0,5.48,.129,3.82);
  for(let j=0;j<4;j++){
    const x=1.58+j*3.29;
    face(x,2.139,.044,1.817,1.195,mat.art.light[13]);
    for(let i=0;i<4;i++)box(x,1.53+i*.403,.086,1.89,.059,.085,rail);
    for(const dx of [-.93,.93])box(x+dx,2.134,.083,.063,1.26,.089,rail);
  }
  box(23.27,1.791,.073,1.091,.509,.111,0x192f62);
  m.label('Deliveries',23.27,1.8,.157,.934,.168,0xffffff,false);
  box(35,.667,.711,6.09,1.34,1.349,brick,mat.brick);
  box(35,1.416,.727,6.243,.179,1.49,0xaeaaa1);
  m.obstacle(35,.72,6.18,1.483,1.52);
  for(const x of [34,36])box(x,.906,1.429,.752,.759,.169,0x995352);
  box(35,1.138,1.423,.386,.391,.066,0xffd652);
  m.label('H',35,1.14,1.487,.235,.304,ink,false);
  rod(29,.09,.121,29,2.84,.121,.052,rail);
  rod(29,2.84,.121,39,2.84,.121,.052,rail);
  box(38.09,3.18,.317,1.283,.824,.593,rail);
  face(38.09,3.18,.623,1.17,.72,mat.art.grille);
  m.overhang(w/2,3.78,.225,w,2.441);
  m.contact(w/2,.046,0,w,2.36);
}
