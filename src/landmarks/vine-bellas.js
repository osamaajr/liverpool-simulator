// Chatham Street, with +x towards Myrtle Street and +z towards the pavement.
const dark=0x31353b,ink=0x181c20,silver=0x999d9d,red=0xbd735a,pi=Math.PI;
export const bertieDoor=11.3,cafeEnd=22.4,cafeHeight=5.84;
export const cafeName='Bertie & Bella’s';
const depth=14.933,recess=.813,side=12.46,returnEnd=7;

// Move the two northern corners back to the ground-floor glass. The open
// strip under the overhanging upper floors belongs to the courtyard.
export function cafeCorner(front){
  return [[recess,0],[recess,-side],[returnEnd,-side],[returnEnd,-depth]].map(p=>front.xy(...p));
}

export function bertieAndBella(T,m,mats){
  const {box,rod,face,obstacle,local,solid,finish,overhang}=m;
  const {art,brick}=mats;
  const sheet=new T.PlaneGeometry();
  const h=cafeHeight;
  // One continuous reflection across each bank of windows. The mullions
  // sit in front of the printed film where it crosses a glazing joint.
  function windows(a,b,n,bird=0){
    const w=b-a,x=(a+b)/2;
    face(x,h/2,0,w,h,art.storefront);
    if(bird){
      const [u,v,s,t]=art.bird;
      face(x+(n%2?0:w/(2*n)),1.42,.021,2.09,2.251,bird<0?[u+s,v,-s,t]:art.bird);
    }
    for(let j=0;j<=n;j++)box(a+j*w/n,h/2,.033,.072,h,.133,dark);
    for(const [y,t] of [[.086,.146],[2.665,.084],[3.052,.71],[5.759,.161]])
      box(x,y,.036,w,t,.146,dark);
    overhang(x,5.688,.026,w,.54);
    for(let i=0;i<n*6;i++)solid(sheet,a+(i+.5)*w/(n*6),1.365,.028,.083,.028,1,0xb4ac95);
  }
  function nameplate(x,y,z,w){
    const t=w*.171;
    box(x,y,z,w+.048,t+.049,.071,ink);
    face(x,y,z+.04,w,t,art.bellas);
  }
  // The projecting entrance and the glazing around the corner face two
  // different approaches from the chapel and from the halls.
  windows(recess,2.96,2);
  windows(2.96,9.15,4,-1);
  windows(13.45,17.66,3,1);
  local(recess,-side,-pi/2,()=>windows(0,side,8,1));
  local(returnEnd,-side,pi,()=>{
    windows(0,returnEnd-recess,4);
    nameplate(3.09,3.051,.135,3.22);
  });
  for(const z of [-.428,-7.189,-14.301]){
    box(.279,h/2,z,.458,h,.458,0xc3bdb1);
    obstacle(.279,z,.458,.458,h);
  }
  box(.279,5.592,-7.4,.531,.512,14.757,0xb8b6ab);
  box(returnEnd,h/2,-(depth+side)/2,.194,h,depth-side,dark);
  local(cafeEnd,-depth,pi,()=>{
    const w=cafeEnd-returnEnd;
    box(w/2,h/2,-.123,w,h,.235,red,brick);
    windows(w-10.7,w,9);
  });
  // The south end has a narrow inset opening and a pale concrete column.
  box((17.66+cafeEnd)/2,h/2,-.124,cafeEnd-17.66,h,.237,red,brick);
  windows(19.77,21.84,2);
  box(20.8,1.26,.138,.058,2.49,.074,ink);
  for(const s of [-1,1])box(20.8+s*.13,1.18,.174,.032,.54,.06,silver);
  for(const x of [2.96,9.15,13.45,17.66,19.77]){
    const w=x===17.66?.43:.593;
    box(x,h*.5,.049,w,h,.64,x===17.66?0xc9c5bb:red,x===17.66?mats.paint:brick);
    obstacle(x,.077,w,.59,h);
  }
  // Actual outside automatic opening is 1.24 m across. The paired leaves
  // meet on the outer face of the projecting, glazed entrance enclosure.
  local(bertieDoor,0,0,()=>{
    const half=1.855,out=.945,leaf=.62;
    box(0,3.035,.405,half*2,.833,1.162,dark);
    box(0,2.606,.409,half*2,.114,1.16,ink);
    box(0,3.47,.405,half*2+.064,.062,1.196,0x515459);
    nameplate(0,3.037,1.004,3.175);
    face(0,4.628,0,3.793,2.458,art.storefront);
    for(const x of [-.64,.64])box(x,4.63,.044,.073,2.479,.129,dark);
    box(0,5.763,.058,3.84,.153,.146,ink);
    box(0,.022,.487,3.78,.044,1.12,silver);
    face(0,1.301,out-.098,3.736,2.54,art.door);
    const globe=new T.SphereGeometry(.148,12,8);
    for(const s of [-1,1]){
      local(s*half,out/2,s*pi/2,()=>{
        face(0,1.32,0,out,2.56,art.door);
        box(0,.101,.014,out,.129,.071,dark);
        box(0,1.144,.026,out,.023,.028,0xb0a185);
      });
      for(const u of [half,leaf])box(s*u,1.312,out,.087,2.583,.113,dark);
      box(s*leaf/2,1.298,out-.025,leaf,2.502,.082,ink);
      const [u,v,w,t]=art.door;
      face(s*leaf/2,1.327,out+.024,leaf-.065,2.341,[u+(s===1?.5:.29)*w,v,.21*w,t]);
      box(s*.023,1.298,out+.032,.041,2.51,.053,dark);
      box(s*half/2,1.134,out+.063,half-.02,.023,.015,0xb3a28c);
      face(s*.31,1.414,out+.066,.196,.17,art.automatic);
      // Half-round wall lamps on the two flanking brick piers.
      solid(globe,2.15*s,3.225,.397,1,1,.94,0xe7e4d9);
      rod(2.15*s,3.215,.391,2.15*s,3.269,.391,.158,0x6e7577);
    }
    box(0,.111,out,3.765,.114,.104,dark);
    box(0,2.53,out+.065,.282,.067,.086,ink);
    obstacle(0,.501,3.79,1.01,3.5);
  });
  box(cafeEnd/2,5.933,-depth/2,cafeEnd,.213,depth+.12,0x565352);
  finish(cafeName+' · Chatham Street entrance and courtyard glazing');
}
