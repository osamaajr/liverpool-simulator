import {rect,crossingPoints} from './lennon-plan.js';

const pi=Math.PI,white=0xf0efeb,gold=0xeac258,black=0x212629,metal=0x888f90;

// Local axes align with Oxford Street (east) and Grove Street (south).
export function oxfordJunction(T,m,mat,{patch,run,print,edge}){
  const {rod,box,post,local,solid,obstacle}=m;
  const {flags,asphalt,art,shared}=mat;
  const W=49.61,E=59.62,N=-24.9,S=-16.36,west=-44.47;
  const disc=new T.CircleGeometry(1,16);
  const paint=(points,width=.108,col=white)=>edge(points,.008,width,col,.079);
  const curb=(points,h=.148)=>edge(points,h,.159,0xb4aca0);
  function rail(points,h=1.07){
    for(let j=1;j<points.length;j++)run(points[j-1],points[j],len=>{
      const k=Math.ceil(len/1.91);
      for(let i=0;i<=k;i++)box(len*i/k,h*.5,0,.044,h,.043,metal);
      for(const y of [.176,h-.038])box(len*.5,y,0,len,.038,.043,metal);
      const n=Math.ceil(len/.151);
      for(let i=1;i<n;i++)box(len*i/n,h*.5+.065,0,.016,h-.216,.021,metal);
      obstacle(len/2,0,len,.048,h);
    });
  }
  // A single asphalt outline removes all internal yellow lines from the
  // crossroads. Each return doubles as the datum for paint and railings.
  function turn(x,z,s,t,r){
    return Array.from({length:10},(_,i)=>{
      const a=i*pi/18;
      return [x+s*r*(1-Math.sin(a)),z+t*r*(1-Math.cos(a))];
    });
  }
  const nw=turn(W,N,-1,-1,3.07),ne=turn(E,N,1,-1,2.73),
    se=turn(E,S,1,1,3.31),sw=turn(W,S,-1,1,6.36);
  const back=p=>p.slice().reverse();
  patch(rect(west,-28.79,82,-12.45),.048,flags,0xfff9ee);
  patch(rect(-10.82,-12.45,-3.2,1.96),.048,flags,0xfff9ee);
  patch(rect(-34,-12.45,2.05,-5.156),.047,flags,0xfff9ee);
  patch(rect(2.05,-12.45,5.04,-10.55),.047,flags,0xfff9ee);
  patch(rect(45.65,-12.45,63.12,2.43),.049,flags,0xfff9ee);
  patch(rect(45.27,-45,62.9,-28.79),.049,flags);
  patch([[west,N],...nw,[W,-45],[E,-45],...back(ne),[82,N],[82,S],...se,
    [E,2.13],[W,2.13],...back(sw),[west,S]],.067,asphalt,0xebe9e6);

  function straight(a,b,offset){
    for(const d of [.213,.393])run(a,b,w=>paint([[0,d*offset],[w,d*offset]],.078,gold));
  }
  function bend(curve,s,t){
    curb(curve);
    for(const d of [.213,.393])paint(curve.map(([x,z],i)=>
      [x-s*d*Math.sin(pi*i/18),z-t*d*Math.cos(pi*i/18)]),.078,gold);
  }
  for(const [curve,s,t] of [[sw,-1,1],[nw,-1,-1],[ne,1,-1],[se,1,1]])bend(curve,s,t);
  for(const [z,k] of [[S,1],[N,-1]]){
    const left=z===S?sw:nw,right=z===S?se:ne;
    for(const [a,b] of [[west,39.56],[43.04,left[0][0]],[right[0][0],63.05],[66.55,82]]){
      if(k<0&&a===west){
        for(const pair of [[[west,z],[-17.81,z]],[[-6.89,z],[b,z]]]){curb(pair);straight(...pair,-k)}
      }else{curb([[a,z],[b,z]]);straight([a,z],[b,z],-k)}
    }
    for(const [a,b] of [[39.56,43.04],[63.05,66.55]])curb([[a,z],[b,z]],.078);
    for(const x of [41.3,64.8]){
      print(x,.063,z+.796*k,3.42,1.54,art.studs);
      print(x-1.126*k,.063,z+2.006*k,1.18,.898,art.studs);
    }
  }
  for(const [x,k] of [[W,-1],[E,1]]){
    const top=k>0?ne:nw,bottom=k>0?se:sw;
    for(const [a,b] of [[-45,-33.26],[-29.76,top[9][1]],[bottom[9][1],-8.38],[-4.88,1.61]]){
      curb([[x,a],[x,b]]);
      if(k<0||b< -12)straight([x,a],[x,b],k);
    }
    for(const z of [-31.51,-6.63]){
      curb([[x,z-1.75],[x,z+1.75]],.078);
      local(x+k*.793,z,pi/2,()=>print(0,.063,0,3.42,1.54,art.studs));
      print(x+k*2.007,.063,z+k*1.105,.919,1.18,art.studs);
    }
  }
  for(const [i,[x,z]] of crossingPoints.entries()){
    for(const side of [-1,1])for(let j=0;j<(i%2?21:18);j++){
      const a=i%2?W+.239+j*.477:x+side*1.55,b=i%2?z+side*1.55:N+.217+j*.476;
      box(a,.078,b,.097,.009,.097,0xd3d2ca);
    }
  }
  for(let x=-38;x<31;x+=6)box(x,.078,-20.6,2.23,.008,.109,white);
  for(const x of [71.78,77.78])box(x,.078,-20.6,2.23,.008,.109,white);
  for(let z=-44;z< -33;z+=4.91)box(54.19,.078,z,.111,.008,2.76,white);
  // Oxford's advance stop box is on the eastbound (left) half.
  for(const x of [33.14,37.9])box(x,.078,-22.727,.217,.009,4.16,white);
  box(35.54,.078,-20.64,4.86,.009,.111,white);
  local(35.44,-22.61,-pi/2,()=>print(0,.091,0,1.496,1.998,art.cycle));
  box(69.016,.078,-18.503,.246,.009,4.114,white);
  box(56.934,.078,-2.15,5.159,.009,.237,white);
  box(51.924,.078,-34.48,4.51,.009,.236,white);
  for(const [x,z,a] of [[W+.283,-3.91,0],[W+.283,-3.17,0],[E-.287,-27.65,0],
    [33.81,S-.276,pi/2],[27.09,N+.263,pi/2],[70.46,S-.265,pi/2]]){
    local(x,z,a,()=>print(0,.087,0,.346,.553,shared.art.drain,white,shared));
  }

  // Galvanised pedestrian guardrail returns. Leave all eight kerb cuts clear.
  for(const [curve,s,t,a,b] of [[sw,-1,1,43.04,-8.65],[nw,-1,-1,43.13,-29.46],
    [ne,1,-1,62.68,-29.56],[se,1,1,62.68,-8.74]]){
    const z=t>0?S:N,x=s>0?E:W;
    rail([[a,z+t*.486],...curve.map(([u,v],i)=>
      [u+s*.486*Math.sin(i*pi/18),v+t*.486*Math.cos(i*pi/18)]),[x+s*.486,b]]);
  }
  rail([[W-.486,-4.53],[W-.486,2.82]]);
  rail([[E+.486,-4.52],[E+.486,.84]]);
  rail([[W-.486,-33.48],[W-.486,-41.84]]);
  rail([[E+.486,-33.48],[E+.486,-38.06]]);
  rail([[66.79,N-.483],[78.51,N-.483]]);
  rail([[66.79,S+.483],[73.51,S+.483]]);
  rail([[32.91,N-.483],[39.23,N-.483]]);

  function signal(x,z,yaw,green,across){
    local(x,z,yaw,()=>{
      post(0,1.942,0,.073,3.806,0x575f64);
      post(0,.743,0,.091,1.433,0x494e50);
      box(0,3.337,.191,.5,1.321,.127,0xd1cdc1);
      box(0,3.337,.233,.434,1.231,.179,black);
      for(let i=0;i<3;i++){
        const y=3.714-i*.376;
        solid(disc,0,y,.33,.138,.138,1,i===(green?2:0)?(green?0x3bf590:0xff392d):0x333635);
        box(0,y+.146,.429,.3,.019,.235,black);
        for(const s of [-1,1])box(s*.144,y+.062,.421,.024,.178,.21,black);
      }
      local(0,0,across-yaw,()=>{
        box(0,1.208,.114,.206,.373,.146,0xf2b337);
        box(0,1.208,.191,.169,.339,.018,black);
        solid(disc,0,1.114,.204,.048,.048,1,steel);
        box(0,1.293,.205,.114,.033,.013,0xfbb044);
        box(0,2.245,.137,.306,.568,.194,black);
        const red=0xff483e;
        solid(disc,0,2.437,.239,.031,.031,1,red);
        box(0,2.359,.24,.065,.087,.01,red);
        for(const s of [-1,1]){
          box(.021*s,2.288,.24,.027,.083,.01,red);
          box(.053*s,2.359,.24,.018,.082,.01,red);
        }
      });
      obstacle(0,0,.189,.189,4.04);
    });
  }
  const steel=0xb5bbbe;
  for(const [z,across] of [[N-.49,0],[S+.49,pi]]){
    signal(39.34,z,across===0?-pi/2:pi/2,true,across);
    signal(66.73,z,across===0?-pi/2:pi/2,true,across);
  }
  for(const [x,k] of [[W-.51,-1],[E+.51,1]]){
    signal(x,-33.43,k<0?pi:0,false,-k*pi/2);signal(x,-4.711,k<0?pi:0,false,-k*pi/2);
  }
  for(const [x,z,a] of [[44.63,-13.217,-.1],[61.58,-10.61,0]]){
    local(x,z,a,()=>{
      box(0,.774,0,1.04,1.452,.49,0x737d83);
      box(0,1.501,0,1.093,.076,.529,metal);
      for(const u of [-.25,.25])box(u,.79,.246,.477,1.299,.016,0x828889);
      obstacle(0,0,1.061,.524,1.56);
    });
  }
  for(const [x,z,yaw] of [[43.34,-14.34,pi],[12.56,-15.85,pi],[-22.46,-15.85,pi],
    [27.68,-25.44,0],[60.2,-35.84,-pi/2],[48.96,-37.96,pi/2],[69.73,-15.9,pi]]){
    local(x,z,yaw,()=>{
      post(0,4.538,0,.072,8.998,metal);post(0,.967,0,.119,1.84,metal);
      rod(0,8.98,0,0,9.28,1.51,.054,metal);
      box(0,9.267,1.682,.319,.112,.79,black);
      box(0,9.194,1.729,.268,.039,.634,0xfff8d5);
      obstacle(0,0,.195,.195,9.1);
    });
  }
  // Boundary of the labs and the return to Melville Grove's iron fence.
  for(const [a,b] of [[[0,-29.41],[44.56,-29.41]],[[44.56,-29.41],[44.56,-45]],
    [[63.24,-45],[63.24,-30.26]],[[63.24,-30.26],[80,-30.26]],[[63.23,2.79],[63.23,-12.04]],
    [[63.23,-12.04],[81,-12.04]]]){
    run(a,b,len=>{
      const n=Math.ceil(len/3.67);
      box(len/2,.321,0,len,.643,.31,0x9c5540,mat.brick);
      for(let j=0;j<=n;j++){
        box(len*j/n,.98,0,.446,1.96,.446,0x944e3e,mat.brick);
        box(len*j/n,1.966,0,.48,.106,.48,0x968476);
      }
      for(let j=0;j<n*23;j++)box((j+.5)*len/(n*23),1.225,0,.033,1.272,.033,black);
      for(const y of [.689,1.709])box(len/2,y,0,len,.054,.056,black);
      obstacle(len/2,0,len,.363,1.91);
    });
  }
}
