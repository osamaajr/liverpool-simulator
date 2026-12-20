// Local coordinates on University Place, looking at the Guild from Maths.
// The high run hugs the brick wall. The lower one returns towards the steps.
export function guildRamp({box,profile,slab,landing,rail,rod,post,obstacle,addFloor,timber},rise){
  const steel=0xbfc6c9,stone=0xc3b9aa,mid=rise/2;
  // Move the lower entry away from the stair rail, sharing the lost
  // length between both runs by moving the turn half as far.
  const upperStart=1.6,lowerStart=2.7,end=12.95,centre=2.32,r=2;
  const inner=centre-r,outer=centre+r;
  box(upperStart/2,rise/2,centre-r/2,upperStart,rise,r,stone);
  landing(upperStart/2,centre-r/2,upperStart+.01,r+.01,rise);
  for(const upper of [true,false]){
    const start=upper?upperStart:lowerStart,run=end-start;
    const from=upper?rise:0,z=upper?inner:centre,edge=upper?inner+.06:outer-.06;
    profile([[start,-.03],[end,-.03],[end,mid],[start,from]],z,r,stone);
    landing((start+end)/2,z+r/2,run+.004,r,(from+mid)/2,(mid-from)/run);
    rail(start,edge,end,edge,from,mid,.98,steel,1.36);
    rail(start,centre+(upper?-.09:.09),end,centre+(upper?-.09:.09),from,mid,.98,steel,1.36);
    // Return each rail down into the last post.
    rod(start,from+.98,edge,start-.26,from+.98,edge,.032,steel);
    rod(start-.26,from+.98,edge,start-.26,from+.55,edge,.032,steel);
  }
  rail(0,inner+.06,upperStart,inner+.06,rise,rise,.98,steel,1.7);
  rail(0,centre,upperStart,centre,rise,rise,.98,steel,1.7);
  // Timber facing below the upper handrail between the two flights.
  for(let i=0;i<8;i++){
    const y=.08+i*.16,len=Math.min(end,(rise-y)*(end-upperStart)/mid+upperStart);
    box(len/2,y,centre,len,.154,.122,0xceaf80,timber);
  }
  obstacle(end/2,centre,end,.13,rise);
  // Level turning landing with a segmented rail around the outside.
  const turn=[];
  for(let i=0;i<=24;i++){
    const t=Math.PI*i/24,s=Math.sin(t),c=Math.cos(t);
    const x=end+(r-.06)*s,z=centre-(r-.06)*c;
    turn.push([end+r*s,centre-r*c]);
    if(i%4===0)post(x,mid+.49,z,.034,.98,steel);
    if(!i)continue;
    const [u,v]=turn[i-1],X=end+(u-end)*.97,Z=centre+(v-centre)*.97;
    for(const h of [.49,.98])rod(X,mid+h,Z,x,mid+h,z,.032,steel);
    obstacle((x+X)/2,(z+Z)/2,Math.abs(x-X)+.06,Math.abs(z-Z)+.06,mid+.98);
  }
  slab(turn,mid,mid,stone);
  addFloor((x,z)=>x>=end&&Math.hypot(x-end,z-centre)<=r?mid:0);
  for(const [z,h] of [[centre-.09,mid+.98],[centre+.09,mid+.98]])
    rod(end,h,z,end+.08,h,centre,.033,steel);
}

// The deck narrows beside each long pavement table. A stair splits the
// glass balustrade and a second stair descends along the southern end.
export function guildTerrace(T,{sit,box,solid,local,rod,glass,rail,stairs,obstacle,slab,addFloor,timber},rise){
  const steel=0xc8cfd0,wood=0x945f3f,leaf=new T.IcosahedronGeometry(1,0);
  const stair=-22.4,top=.21,half=1.19;
  const bank=[[-36.4,2.39],[-35,1.46],[-33.6,1.14],[-32.1,1.25],[-30.6,1.86],
    [-29,2.67],[-27.5,3.1],[-26,3.19],[-24.8,3.06],[stair-half,2.77],
    [stair+half,2.77],[-20,3.02],[-18.7,3.01],[-17.35,2.77],[-16,2.25],
    [-14.6,1.89],[-13.3,1.88],[-12.1,2.19],[-11.04,2.78],[-10,3.44]];
  for(let j=1;j<bank.length;j++){
    const [a,z]=bank[j-1],[b,w]=bank[j],gap=a===stair-half;
    const p=gap?top:z,q=gap?top:w;
    slab([[a,-2.06],[b,-2.06],[b,q],[a,p]],rise,rise,0xbca78b);
    addFloor((x,d)=>x>=a&&x<=b&&d>=-2.06&&d<=p+(q-p)*(x-a)/(b-a)?rise:0);
    if(gap)continue;
    const len=Math.hypot(b-a,w-z);
    local(a,z,Math.atan2(z-w,b-a),()=>{
      box(len/2,.61,0,len,1.22,.12,0xb4825e,timber);
      box(len/2,rise-.035,.015,len,.07,.21,0xe0d6c3);
      rod(0,rise,0,0,rise+1.06,0,.039,steel);
      rod(0,rise+1.06,0,len,rise+1.06,0,.036,steel);
      glass(len/2,rise+.53,0,len-.072,.91,0xa3bec8);
      obstacle(len/2,0,len,.105,rise+1.06);
      for(let k=0;k<3;k++){
        const x=len*(k+.5)/3;
        box(x,.66,.11,len/3-.02,.81,.12,0x342f22);
        for(let l=0;l<5;l++){
          const t=j*17+k*11+l;
          const u=x+.105*Math.sin(t*7),y=.28+.167*l+.077*Math.cos(t*11);
          solid(leaf,u,y,.2,.197,.14,.18,t%2?0x286738:0x559341);
          for(let n=0;n<3;n++)
            solid(leaf,u+.163*Math.cos(t+n*2),y+.108*Math.sin(t+n*2),.31,.109,.074,.08,
              [0x48984c,0x89bc44,0x387234][(t+n)%3]);
          if(t%4===0)for(let n=0;n<4;n++)
            solid(leaf,u+.064*Math.cos(n*1.6),y+.053*Math.sin(n*1.6),.4,.039,.035,.036,t%3?0xe84470:0xfff3d7);
        }
      }
    });
  }
  stairs(stair,top,half*2,rise,8,.32);
  for(const s of [-1,1]){
    const x=stair+s*half;
    rail(x,top,x,2.77,rise,.035,.96,steel,1.4);
    rod(x,rise,2.77,x,rise+1.06,2.77,.036,steel);
  }
  local(-36.4,1.14,-Math.PI/2,()=>{
    stairs(0,0,2.5,rise,8,.32);
    for(const x of [-1.22,1.22])rail(x,0,x,2.56,rise,.04,.98,steel,1.4);
  });
  rail(-36.4,-.12,-36.4,-1.86,rise,rise,1.04,steel,1.8);
  // Aisle along the wall, compact picnic sets facing the glass.
  function table(x,z,y,len,angle,legs,top){
    local(x,z,angle,()=>{
      for(const s of [-1,1]){
        const u=s*(len/2-.19);
        for(const side of [-1,1]){
          box(u,y+.055,side*.51,.076,.059,.77,legs);
          box(u,y+.24,side*.855,.075,.422,.079,legs);
          rod(u,y+.07,side*.36,u,y+.75,side*.282,.048,legs);
        }
        box(u,y+.71,0,.078,.071,.78,legs);
      }
      for(let i=-2;i<=2;i++)box(0,y+.773,i*.158,len,.065,.149,top);
      for(const side of [-1,1])for(const d of [-.09,.09])
        box(0,y+.468,side*.78+d,len,.063,.174,top);
      obstacle(0,0,len,1.89,y+.81,y);
      for(const s of [-1,1])sit(0,y+.5,s*.78,len,s>0?0:Math.PI,'table');
    });
  }
  for(const [x,z,a] of [[-12.7,.61,0],[-14.99,.61,.05],[-17.32,1.12,.18],[-19.67,1.59,0],
    [-25.05,1.62,-.1],[-27.45,1.7,0],[-29.9,.94,-.29],[-34.7,.05,0]])
    table(x,z,rise,1.62,Math.PI/2+a,0x373834,wood);
  for(const x of [-14,-33.5])table(x,3.68,.03,3.68,0,0xf1bf19,0xc39f79);
}
