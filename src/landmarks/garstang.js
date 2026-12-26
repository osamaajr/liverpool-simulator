import {terraceWings,links} from './rendall-plan.js';

const stone=0xb5aa95,white=0xe1ddd0,iron=0x24262a,slate=0x555960,pi=Math.PI;
export function garstang(T,m,mat,{sign,bench,bed}){
  const {box,local,post,rod,obstacle,solid,contact,overhang}=m;
  const {brick}=mat;
  // Slate roofs with dwarf ridge lights and a separate valley behind the
  // row of chimney pots visible from the square.
  function roof(x,z,w,d,y,rise,hip=true){
    const a=x-w/2-.11,b=x+w/2+.11,c=z-d/2-.08,e=z+d/2+.08;
    const A=[a,y,c],B=[b,y,c],C=[b,y,e],D=[a,y,e];
    const offset=hip?Math.min(d*.41,w*.39):0;
    const l=[a+offset,y+rise,z],r=[b-offset,y+rise,z];
    const pts=[A,l,B,l,r,B,D,C,l,C,r,l];
    if(hip)pts.push(A,D,l,B,r,C);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));
    g.computeVertexNormals();
    solid(g,0,0,0,1,1,1,slate);
    box(x,y+rise,z,w+.26-offset*2,.088,.153,0x838181);
    box(x,y-.02,e,w+.3,.132,.137,iron);
  }
  for(const [a,b] of [[-2.8,18.09],[18.09,46.78],[46.78,101.31]]){
    const x=(a+b)/2,d=b-a;
    roof(x,-17.27,d,8.47,11.91,1.53);
    for(let i=0;i<Math.floor(d/6.13);i++){
      const u=a+4.19+i*6.13;
      box(u,13.41,-17.95,1.28,.44,1.16,0x8b8c8b);
      box(u,13.658,-17.95,1.17,.05,1.05,0x495966);
      box(u,13.687,-17.95,.048,.06,1.05,stone);
    }
  }
  function sash(u,y,w,h,k){
    box(u,y,.036,w+.137,h+.141,.115,0x493835);
    box(u,y,.095,w+.086,h+.087,.054,white);
    sign('sash'+k,u,y,.126,w-.048,h-.036);
    box(u,y-h*.5-.087,.125,w+.27,.116,.303,stone);
    box(u,y+h*.5+.147,.09,w+.283,.227,.147,0x70544a);
  }
  function pipe(x,h){
    post(x,h/2,.144,.055,h,iron);
    for(let y=.55;y<h;y+=2.11)post(x,y,.144,.071,.059,iron);
    rod(x,h,.144,x+.382,h+.26,.131,.055,iron);
  }
  function wall(len,h,k){
    box(len/2,.297,.044,len,.589,.089,0x604841,brick);
    box(len/2,h-.113,.035,len,.192,.14,stone);
    contact(len/2,.061,.012,len,.49);
    pipe(.244,h-.48);
    if(len<2)return;
    const n=Math.max(1,Math.round(len/2.68));
    for(let j=0;j<n;j++)for(let f=0;f<3;f++){
      const y=[2.03,5.69,8.97][f];
      if(y+1>h||(!f&&k===8&&j===0))continue;
      sash((j+.5)*len/n+.11,y,j===1&&k===8?1.75:1.095,f===2?1.58:1.96,(j+f+k)%4);
    }
  }
  terraceWings.forEach(([a,b,z,h],k)=>{
    const w=b-a,d=z+13.08,x=(a+b)/2,t=(z-13.08)/2;
    box(x,h/2,t,w,h,d,k===10?0x786568:[0x925949,0x9f6755,0xa66750,0x845850][k%4],brick);
    obstacle(x,t,w,d,h);
    if(k===11){
      box(x,h+.05,t,w+.12,.139,d+.12,slate);return;
    }
    if(k===10){
      box(x,h+.441,t,w-.47,.86,d-.34,0x45505a);
      for(let j=0;j<6;j++)box(a+.25+1.15*j,h+.45,z-.142+.025,.061,.86,.08,white);
      box(x,h+.925,t,w-.16,.153,d-.12,iron);
      box(x,h-.113,z,w,.135,.15,stone);
      return;
    }
    local(a,z,0,()=>wall(w,h,k));
    if(d>1.55){
      local(b,z,pi/2,()=>wall(d,h,k));
      local(a,-13.08,-pi/2,()=>wall(d,h,k));
    }
    if(d>2.12)roof(x,t,w,d,h+.012,Math.min(1.53,d*.25));
    else box(x,h+.07,t,w,.159,d,slate);
  });
  // The dark brick addition at Chatham has a lower gabled bay,
  // with a second strip of glazing above the blank end wall.
  local(95.68,-3.98,0,()=>{
    box(2.88,2.36,.133,5.73,4.66,.283,0x865341,brick);
    box(2.88,4.84,.24,5.92,.39,.55,stone);pipe(.224,4.82);
    for(const u of [.56,5.18])box(u,2.47,.18,.32,4.76,.314,0x794337,brick);
    box(2.87,2.68,.288,3.47,.75,.063,0x574338);
    box(2.87,2.68,.328,3.34,.636,.039,0xad8c78,brick);
  });
  // Slate hipped caps along the projecting Chatham Street end.
  roof(98.57,-8.26,5.79,8.69,5.11,1.55);
  box(97.55,11.414,-8.79,7.04,.137,8.11,0x626463);
  for(let j=0;j<6;j++)box(94.86+j*1.08,10.911,-4.6,.99,.722,.043,0x9ca6a8);
  local(101.46,-4.94,pi/2,()=>{
    box(1.99,1.533,0,1.844,3.11,.183,0x473f34);
    box(1.99,1.425,.093,1.59,2.85,.066,0xe2dbc5);
    box(1.99,3.072,.236,2.11,.18,.672,stone);
  });
  for(const [j,x] of links.entries()){
    if(j===4)continue;
    const v=[-10.4,-4.95,-12.93,-11.64][j];
    box(x,1.406,v+.101,1.514,2.823,.175,0x412e26);
    box(x,1.313,v+.2,1.166,2.636,.094,j===0?0x2e4242:0x28343c);
    for(const s of [-1,1])for(const y of [.647,1.886])
      box(x+s*.272,y,v+.25,.443,.98,.027,0x3d4645);
    box(x,2.771,v+.266,1.822,.151,.513,stone);
    pipe(x+.86,10.81);
  }
  // A shallow glazed entrance tucked into the corner at No. 14.
  box(78.14,1.451,-12.79,2.937,2.896,.55,iron);
  sign('museum',78.14,1.356,-12.483,1.166,2.548);
  for(const s of [-1,1]){
    box(78.14+s*.996,1.358,-12.5,.735,2.651,.11,0x7a5e43,mat.timber);
    for(let j=0;j<6;j++)box(78.14+s*(.73+j*.101),1.42,-12.399,.021,2.61,.097,0x392c27);
  }
  box(78.14,2.944,-12.008,3.269,.517,2.28,0xb2b1b4);
  sign('canopy',78.14,2.944,-10.861,3.213,.497);
  overhang(78.14,2.672,-12.391,2.99,.91);
  obstacle(78.14,-12.78,2.937,.55,2.86);
  box(74.35,1.351,-12.74,1.298,2.721,.424,0x283336);
  sign('gar',75.84,1.653,-12.51,.61,.82);
  bench(76.19,-11.77,0,1.62);bench(79.46,-8.33,-pi/2,1.96);
  // Heritage lanterns with twin cross bars and teal hanging banners.
  for(const [x,z] of [[84.62,-4.56],[94.52,-3.81],[67.14,-4.31],[38.3,-4.34],[2.51,-4.21]]){
    post(x,2.224,z,.067,4.453,iron);post(x,.551,z,.116,1.066,iron);
    for(const y of [.23,1.08,3.81,4.07,4.37])post(x,y,z,.099,.084,iron);
    solid(new T.CylinderGeometry(.306,.114,.61,4),x,4.653,z,1,1,1,0xe1dfc8);
    for(let j=0;j<4;j++)local(x,z,j*pi/2,()=>rod(0,4.326,.11,0,4.979,.301,.022,iron));
    solid(new T.CylinderGeometry(.333,.358,.11,4),x,5,z,1,1,1,iron);
    post(x,5.13,z,.05,.19,iron);
    obstacle(x,z,.163,.163,5.09);
    if(x<65)continue;
    local(x,z,-1.31,()=>{
      for(const y of [1.72,3.931])box(-.564,y,0,1.136,.041,.042,iron);
      sign('museum',-.602,2.825,0,.981,2.175);
      local(-.602,-.014,pi,()=>sign('museum',0,2.825,0,.981,2.175));
    });
  }
  for(const [a,b,z] of [[-2.4,14.71,-8.3],[18.5,21.77,-9],[54.97,60.94,-8.45],[63.37,76.71,-7.82],[87.61,93.6,-8.3]]){
    box((a+b)/2,.642,z,b-a,1.251,.33,0x8e5743,brick);
    box((a+b)/2,1.309,z,b-a,.114,.428,stone);obstacle((a+b)/2,z,b-a,.39,1.364);
    bed((a+b)/2,z+.434,b-a,.75,1.33);
  }
  bed(82.95,-8.45,5.46,.72,1.15);
  // Small weeping tree just outside the museum entrance.
  const leaf=new T.IcosahedronGeometry(1,0);
  for(let j=0;j<35;j++){
    const a=j*2.4,h=2.69+.46*Math.sin(j*4),u=81.61+Math.cos(a)*1.37,v=-7.13+Math.sin(a)*1.14;
    rod(81.61,1.121,-7.13,u,h,v,.036,0x594737);
    solid(leaf,u,h-.37,v,.511,.52+.36*(j%3),.526,j%2?0x9eb26f:0x77974b,mat.shrub);
    solid(leaf,u+.34*Math.cos(a),h-.87,v+.34*Math.sin(a),.16,.46+.36*(j%4),.161,0x9ca95c,mat.shrub);
  }
  post(81.61,1.156,-7.13,.105,2.34,0x524031);obstacle(81.61,-7.13,.235,.235,2.65);
  m.finish('Garstang Museum · south terrace wings, lanterns and garden paths',232);
}
