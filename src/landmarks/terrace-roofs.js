import {school,arts} from './terrace-plan.js';
import {axis} from './chatham-plan.js';
import {artsReturns} from './lodge-plan.js';

export function terraceRoofs(T,m,{slate,brick}){
  const {orient,solid,post,box,rod,finish,local}=m;
  const lead=0x666970,edge=0xa7aaac,terra=0xa66e50;
  // Dimensions use the local surface and terrain tiles. The west end is
  // hipped. The long ridge sits about 17.5 m above the pavement.
  function roof(a,b,base,rise,depth,hipL=0,hipR=0,deck=12){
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
    // Close the attic down to the actual deck, including the stepped
    // party wall at each change in ridge height.
    if(base>deck)solid(new T.BoxGeometry(),(a+b)/2,(base+deck)/2-.08,-d-.04,
      b-a-.04,base-deck-.16,depth-.17,0xd8c3af,brick,[0,0,(b-a)/5.31,(base-deck-.16)/4.9]);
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
  roof(0,school.len,14.18,3.32,14.15,7.49,0,13.72);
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
  // Return to the service lane grid for the shorter cross ridges.
  orient(axis);
  function crossRoof(x,z,length,width,y,rise,hip){
    local(x,z,Math.PI/2,()=>roof(0,length,y,rise,width,0,hip,y));
  }
  const {ring:[[west,north],[east],,[,south]],h}=artsReturns[1];
  crossRoof(east+.09,south,south-north+.11,east-west+.18,h+.15,1.85,3.06);
  local(-74.91,175.95,0,()=>roof(0,7.47,14.06,1.28,3.06,1.71,1.71,14.06));
  crossRoof(-24.03,178.63,8.29,7.1,12.31,1.59,2.26);
  crossRoof(-31.35,178.64,4.38,5.38,12.31,1.23,1.9);
  // Glazed lanterns sit on lead kerbs above the shallow roofs.
  for(const [x,z,y,r] of [[-54.32,175.28,12.13,.66],[-42.03,177.1,12.13,.8],
    [-35.52,176.2,13.29,.65],[-19.91,176.46,12.13,1.19]]){
    box(x,y+.15,z,r*2.13,.34,r*2.13,lead);
    post(x,y+.39,z,r,.18,edge);
    solid(new T.CylinderGeometry(.21,1,1,8),x,y+.76,z,r,.62,r,0x4a6275);
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4;
      rod(x+r*Math.cos(a),y+.46,z+r*Math.sin(a),x,y+1.16,z,.035,edge);
    }
    post(x,y+1.11,z,r*.25,.12,lead);
  }
  light(-48.28,10.25,170.63,2.53,1.44);
  light(-38.41,12.5,169.09,1.91,1.34);
  light(-56.54,12.59,175.23,2.7,1.12);
  light(-12.44,10.07,166.29,.95,2.86);
  for(const u of [-79.78,-83.4])light(u,14.38,167.54,1.79,1.25);
  orient(arts);
  finish('Abercromby Square · slate ridges, rooflights and chimney stacks',214);
}
