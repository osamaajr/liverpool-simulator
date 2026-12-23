// The ground-floor rooms and full-height timber atrium are visible through
// the glass. Like the Sydney Jones foyer, these sit inside the solid footprint.
export function lawAtrium(m,art,door,buildings){
  const {box,local,glass,face,post,obstacle}=m;
  const pi=Math.PI,bronze=0x71533f,oak=0xdbad7d,iron=0x312f31,wall=0xbeb6a9,
    warm=0xfff1cc,tile=0xa39a8f,plum=0x743e61,soft=0x6d7976;
  box(20,.024,-7,39.8,.082,13.91,tile);
  box(20,3.823,-7,39.9,.19,13.91,wall);
  box(23,.024,.51,33.4,.082,1.13,tile);
  box(23,3.823,.51,33.4,.19,1.13,wall);
  box(6.8,.024,-20.62,13.5,.072,13.15,tile);
  box(6.8,3.823,-20.61,13.58,.17,13.17,wall);
  box(28.45,.024,-27.93,14.25,.082,27.13,tile);
  box(28.45,3.823,-27.93,14.35,.18,27.29,wall);
  for(const x of [6.37,14.97,22.19,27.42]){
    box(x,1.96,-6.56,.17,3.87,14.5,wall);
    for(const z of [-1.2,-3.44,-5.68,-7.92,-10.16,-12.4])box(x+1.85,3.69,z,1.93,.04,.107,warm);
  }
  for(const [x,w] of [[10.66,8.57],[24.92,5.36],[32.2,9.94]]){
    box(x,1.92,-6.18,w,3.81,.13,wall);
    box(x,1.97,-6.1,w*.49,1.62,.041,iron);
    for(const s of [-1,1]){
      box(x+s*2.03,.826,-2.49,1.99,.08,.89,oak);
      box(x+s*2.03,.444,-2.49,.125,.817,.16,iron);
      box(x+s*2.03,.579,-1.87,.52,.866,.091,plum);
    }
  }
  // Flight visible beside the front doors, with the noticeboard below.
  for(let i=0;i<19;i++)box(22.48+.218*i,.184+i*.194,-3.14,.224,.19,1.42,wall);
  for(const y of [.38,1.25])m.rod(22.41,y,-2.406,26.53,y+3.66,-2.406,.04,iron);
  for(let i=0;i<6;i++)box(22.53+i*.724,.754+i*.645,-2.407,.045,1.02,.053,iron);
  box(24.86,1.331,-.45,3.26,1.49,.081,iron);
  for(let i=0;i<4;i++)face(23.726+i*.754,1.315,-.394,.681,1.239,art.adverts[i%3]);
  // Reception and the low link between the old offices and new wing.
  box(18.57,.58,-13.96,4.43,1.06,1.1,0x494846);
  box(18.57,1.12,-13.96,4.5,.062,1.163,oak);
  box(18.67,1.42,-13.99,.72,.433,.087,iron);
  for(const s of [-1,1])box(door+s*1.95,1.912,-1.38,.077,3.75,2.81,iron);
  // Glulam frames and private offices open on to a timber-clad bridge.
  box(17.445,.019,-23.84,7.69,.093,19.55,tile);
  box(17.445,20.88,-24.01,7.69,.375,19.66,wall);
  box(17.445,12.28,-14.34,7.69,16.88,.19,bronze);
  for(const x of [13.64,21.27]){
    const s=x<17?1:-1,back=x<17?-27.2:-33.76;
    box(x,10.45,(-14.17+back)/2,.21,20.9,-14.17-back,wall);
    for(let i=0;i<6;i++){
      const z=-15.91-i*3.26;
      if(z<back)continue;
      box(x+s*.317,10.34,z,.419,20.68,.25,oak);
      for(let j=0;j<5;j++){
        const y=3.88+j*3.33;
        box(x+s*.158,y,z,.17,.34,3.26,oak);
        box(x+s*.127,y+1.43,z-.921,.06,1.95,1.16,0x51463f);
      }
    }
  }
  for(const z of [-16,-19.25,-22.5,-25.75,-29,-32.25])box(17.44,20.47,z,7.67,.423,.23,oak);
  for(const y of [4.15,10.83]){
    box(17.445,y,-20.41,7.69,.311,2.31,bronze);
    for(const s of [-1,1]){
      box(17.445,y+.63,-20.41+s*1.107,7.69,1.198,.143,bronze);
      box(17.445,y+1.235,-20.41+s*1.107,7.69,.049,.164,oak);
    }
  }
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)
    box(15.41+2.034*j,5.73+i*3.22,-14.513,1.08,1.74,.16,0x383532);
  for(const [x,z] of [[15.24,-30.6],[19.94,-26.2],[15.42,-23.82]]){
    post(x,.57,z,.085,1.07,iron);
    post(x,1.12,z,.68,.072,bronze);
    for(let j=0;j<3;j++){
      const u=x+.969*Math.sin(j*2.09),v=z+.969*Math.cos(j*2.09);
      box(u,.427,v,.088,.746,.088,iron);
      post(u,.812,v,.258,.097,j===1?plum:soft);
    }
  }
  // The glazed corner wraps the atrium between two projecting wings.
  const frame=0x50443b;
  function screen(w,n,entry=false){
    glass(w/2,10.55,0,w,21.03);
    const step=w/n;
    for(let i=0;i<=n;i++){
      box(i*step,10.64,.071,.064,21.26,.23,frame);
      if(!entry&&i<n)face((i+.5)*step,1.249,.038,step-.08,.255,art.band);
    }
    for(let i=0;i<=5;i++){
      const y=3.921+i*3.381;
      box(w/2,y,.057,w,.093,.19,frame);
      box(w/2,y-.172,.021,w,.047,.161,frame);
      box(w/2,y-.186,-.47,w,.374,.24,oak);
    }
    for(const y of [.098,2.486,21.284])box(w/2,y,.095,w,.105,.199,iron);
    for(const x of [.33,w-.33])box(x,10.51,-.49,.27,21.01,.34,oak);
  }
  local(13.6,-33.76,-pi/2,()=>screen(6.56,6));
  local(21.29,-33.76,pi,()=>{
    screen(7.69,7,true);
    const x=4.66;
    face(x,3.046,.112,3.3,.634,art.welcome);
    for(const u of [5.91,6.97])box(u,1.246,.207,.078,2.48,.115,iron);
    box(7.1,1.01,.267,.109,.147,.112,frame);
    for(let i=0;i<12;i++)local(x,.08,i*pi/6,()=>{
      glass(0,1.189,1.133,.617,2.283);
      if(i%2)box(0,1.214,1.143,.052,2.427,.047,iron);
    });
    for(const y of [.105,2.345])post(x,y,.08,1.199,.179,frame);
    post(x,1.175,.08,.09,2.333,frame);
    if(buildings)obstacle(x,.638,2.27,1.29,2.49);
  });
}
