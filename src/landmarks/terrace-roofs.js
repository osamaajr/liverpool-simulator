import {school,arts} from './terrace-plan.js';

export function terraceRoofs(T,m,{slate,brick}){
  const {orient,solid,post,box,rod,finish,local}=m;
  const lead=0x666970,edge=0xa7aaac,terra=0xa66e50;
  // Dimensions use the local surface and terrain tiles. The west end is
  // hipped. The long ridge sits about 17.5 m above the pavement.
  function roof(a,b,base,rise,depth,hipL=0,hipR=0){
    const l=a+hipL,r=b-hipR,h=base+rise,d=depth/2;
    const A=[a,base,-.06],B=[b,base,-.06],C=[b,base,-depth],D=[a,base,-depth];
    const E=[l,h,-d],F=[r,h,-d];
    function slope(p,side=false){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap(([x,y,z])=>[(side?z:x)/4.64,(y-base)*Math.hypot(d,rise)/rise/3.61]),2));
      geo.setIndex(p.length===3?[0,1,2]:[0,1,2,0,2,3]);geo.computeVertexNormals();
      solid(geo,0,0,0,1,1,1,0xffffff,slate);
    }
    slope([A,B,F,E]);slope([C,D,E,F]);
    for(const [hip,p,q,t,x] of [[hipL,D,A,E,a],[hipR,B,C,F,b]]){
      if(hip){slope([p,q,t],true);rod(...p,...t,.08,edge);rod(...q,...t,.08,edge)}
      else local(x,0,Math.PI/2,()=>m.profile([[0,base],[depth,base],[d,h]],-.069,.138,lead));
    }
    rod(...E,...F,.104,edge);
    box((a+b)/2,base-.125,-d,b-a,.251,depth,lead);
    box((a+b)/2,base-.791,-depth+.065,b-a,1.58,.133,0x715140);
    box((a+b)/2,base,-depth,b-a,.156,.187,lead);
  }
  function chimney(x,d,h,n){
    const len=n*.476+.323;
    solid(new T.BoxGeometry(),x,h-1.636,-d,.847,3.272,len,0xfbf5e8,brick,[0,0,.223,.652]);
    box(x,h-.22,-d,.941,.129,len+.113,0x925543);
    box(x,h-.072,-d,.998,.138,len+.187,0xbc947c);
    for(let j=0;j<n;j++){
      const z=-d+(j-(n-1)/2)*.476,y=h+.291+(j%2?.052:0);
      post(x,h+.165,z,.19,.316,terra);
      post(x,y,z,.142,.523,0x875137);
      post(x,y+.218,z,.169,.106,0x704337);
      post(x,y+.275,z,.124,.015,0x282826);
    }
  }
  function light(x,y,z,w,d){
    box(x,y-.548,z,w,1.17,d,lead);
    box(x,y+.056,z,w+.133,.104,d+.129,edge);
    box(x,y+.116,z,w,.04,d,0x52606b);
    for(let j=-1;j<=1;j++)box(x+j*w*.283,y+.152,z,.062,.047,d+.034,edge);
  }
  orient(school);
  roof(0,school.len,14.18,3.32,14.15,7.49);
  box(0,14.235,-7.4,.25,.444,14.9,lead);
  for(let i=0;i<13;i++)box(-.122,14.646,-i*.649,.046,.601,.029,0x535b61);
  box(-.091,14.633,-4.115,.19,.651,8.44,0x747d86);
  for(const [x,n,h] of [[10.43,4,18.02],[18.42,1,17.83],[27.27,4,18.12],[36.41,4,18.11]])chimney(x,4.86,h,n);
  for(const x of [14.12,21.66,33.84])light(x,16.55,-3.76,1.7,2.026);
  light(26.4,17.56,-7.3,2.46,1.878);
  light(32.91,16.33,-10.61,1.55,1.595);
  orient(arts);
  roof(0,16.45,14.72,3.044,13.766);
  roof(16.45,33.84,14.148,3.014,11.19);
  roof(33.84,52.48,14.79,2.895,11.82);
  roof(52.48,arts.len,14.38,2.84,10.38,0,5.25);
  for(const [x,n,h] of [[16.63,4,18.11],[25.167,4,17.96],[33.54,5,18.156],[43.21,3,18.28],[51.96,4,18.11]])chimney(x,5.572,h,n);
  light(4.56,17.893,-6.928,3.34,2.57);
  for(const x of [7.62,12.37,40.17,45.04,49.18])light(x,16.843,-3.462,2.28,2.071);
  finish('Abercromby Square · slate ridges, rooflights and chimney stacks',214);
}
