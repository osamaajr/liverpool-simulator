import {chatham} from './myrtle-gate-plan.js';
import {avenue} from './myrtle-avenue.js';

const white=0xebe6d8,kerb=0xadaba4,dark=0x393b3e,pi=Math.PI;

// Resolve the two different carriageway widths and set back the kerbs
// from the side entrance to Myrtle Parade. The street frame runs south.
export function gateStreet(T,m,mat,api){
  const {patch,edge,run,strip,lamp,tiles}=api;
  const {box,solid,local,post,face,obstacle,finish}=m;
  const tarmac=(p,y,c=0xd7d7d7)=>patch(p,y,mat.asphalt,c);
  const flags=(p,y,c=0xded9d1)=>patch(p,y,mat.flags,c);
  const road=(x,v)=>[180.1+x-.09*v,627.4+v+.072*x];
  // The north arm carries two lanes up to the reader island.
  for(const s of [-1,1]){
    const side=[[6.16,3.42],[5.14,3.81],[4.48,4.46],[4.06,5.31],[3.94,6.37],[3.94,14.82]]
      .map(([x,v])=>road(s*x,-v));
    const returnWalk=[...side,road(6.22*s,-14.82),road(6.22*s,-3.42)];
    if(s<0)tarmac(returnWalk,.044,0xf6f6f1);
    else flags(returnWalk,.044);
    tarmac([...side,road(0,-14.82),road(0,-3.42)],.048);
    // Leave the tactile pads clear of the two raised returns.
    const drop=m.walks.landings([road(5.69*s,-5.06),road(5.69*s,5.48)],2);
    m.walks.add(side,s,{width:2.04,road:.048,base:.037,drop});
    for(let i=1;i<side.length;i++)run(side[i-1],side[i],L=>{
      for(const v of [.25,.43])box(0,.057,-s*v,L+.17,.005,.078,0xeabe46);
    });
    for(const v of [-4.3,-3.87,4.29]){
      for(let i=0;i<4;i++)edge(road(s*(.16+i*.99),v),road(s*(.78+i*.99),v),.137,white,.054);
    }
    const mouth=[[6.18,3.79],[4.85,4.36],[4.14,5.41],[3.81,6.74],[3.81,8.12]]
      .map(([x,v])=>road(s*x,v));
    flags([...mouth,road(6.23*s,8.12),road(6.23*s,3.79)],.041);
    tarmac([...mouth,road(0,8.12),road(0,3.79)],.047);
    m.walks.add(mouth,-s,{width:2.04,road:.047,base:.034,drop});
    for(const v of [-5.06,5.48])local(...road(5.69*s,v),-.072,()=>{
      solid(new T.PlaneGeometry().rotateX(-pi/2),0,.067,0,1.48,1,.96,0xf1d18b,mat.decals,mat.art.tactile);
    });
  }
  // Setts, basement footway and the tree-lined boundary beyond 92 Degrees.
  const p=(u,v)=>chatham.xy(u,-v);
  const stripUV=(a,b,v,w)=>[p(a,v),p(b,v),p(b,w),p(a,w)];
  flags(stripUV(-32.9,68,-.21,20.21),.031,0xeee7dc);
  flags(stripUV(-32.92,68,6.54,14.51),.045,0xb5afa1);
  tarmac([road(-3.86,6.2),road(3.86,6.2),p(-27.2,14.51),p(-27.2,6.54)],.049);
  for(const [a,b,v] of [[-32.1,68,14.52],[-23.19,68,6.53]]){
    m.walks.add([p(a,v),p(b,v)],v<10?1:-1,{width:2.19,road:.049,base:.029});
    edge(p(a,v+(v<10?.245:-.245)),p(b,v+(v<10?.245:-.245)),.311,0x6c6c66,.044);
  }
  // A flagged corner under the apartment return, then the low boundary
  // wall behind the terrace and the service lane at the back of the shops.
  flags([[164.6,668.1],[169,646.2],[166.46,640.9],[171.74,641],[171.6,668.8]],.037);
  flags([[181.4,634],[186.4,636.8],[185.97,642.3],[184,669],[180,672.4]],.038);
  flags(strip([55,682.2],[135,688.8],10.8),.028);
  tarmac(strip([54.5,682.2],[134.5,688.7],6.53),.037);
  for(const s of [-1,1]){
    const curb=(x)=>[x,682.2+(x-54.5)*6.5/80+3.26*s];
    for(const [a,b] of s<0?[[57.5,123.3],[128,131.9]]:[[57.5,133.7]])
      m.walks.add([curb(a),curb(b)],s,{width:2.01,road:.037,base:.026});
  }
  flags(strip([133.7,688.6],[135.5,666.8],2.43),.032);
  flags(strip([126,687],[128,654],5.27),.025);
  tarmac(strip([125.4,688.2],[128,654],3.08),.034);
  flags([[127,656],[164.7,658.6],[164.7,668.3],[127,665.17]],.03);
  tarmac(strip([182.02,672.64],[244.5,678.2],4.74),.033);
  // Stop the rear boundary at the back of the Bedford Street footway.
  for(const [a,b] of [[[129,665.3],[133.48,665.66]],[[137.1,666.12],[152.6,667.1]],[[152.6,667.1],[147.1,731.9]],
    [p(7,18.4),p(28.6,18.4)],[[61.91,678.51],[63.7,678.67]],[[65.2,678.8],[100.57,681.57]],[[102.1,681.7],[122.56,683.44]]]){
    run(a,b,l=>{
      box(0,.59,0,l,1.18,.3,0x975b46,mat.brick);box(0,1.21,0,l,.099,.364,kerb);
      for(let j=.17;j<l;j+=4.52)box(j,.674,0,.424,1.342,.41,0x985a45,mat.brick);
      obstacle(0,0,l,.33,1.27);
    });
  }
  for(const u of [3.8,20.65,38.4,56.6])lamp(...p(u,15.35));
  for(const [x,z] of [[65.4,685.81],[89.73,688.69],[117.61,691.23],[131.85,667.27],[184.67,675.82]])lamp(x,z);
  for(const [x,z,a] of [[185.64,633.04,pi-.08],[186.07,623.38,-.08]]){
    local(x,z,a,()=>{
      post(0,1.38,0,.043,2.74,dark);
      box(0,2.596,.039,1.52,.292,.064,dark);face(0,2.596,.079,1.46,.254,tiles.street);
      obstacle(0,0,.136,.14,2.76);
    });
  }
  finish('Chatham Street · setts, side roads and terrace walks',269);
  avenue(T,m,mat,api);
}
