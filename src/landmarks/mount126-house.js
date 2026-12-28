import {line} from './exterior.js';
import {toPts} from '../geom.js';

const stone=0xd4c1a6,cap=0xe5d4b8,base=0xada492,clay=0xc16950,red=0x895047;
const iron=0x302e2d,ivory=0xeeeae0,slate=0x52565c,pi=Math.PI;

// The west portico belongs to the former City Analyst’s Laboratories. Its two spreads of four
// arches turn separately towards the north entrance and Oxford Street.
// Coordinates follow the numbered OSM building parts at the bend.
export function mountPleasantHouse(T,m,mat,parts){
  const {matrix,box,profile,piece,orient,local,post,solid,glass,face,overhang,obstacle,slab}=m;
  const half=new T.CircleGeometry(1,18,0,pi);
  const letter=(slot,x,y,z,w,h,c=ivory)=>{
    const uv=[slot%2*.5,.75-Math.floor(slot/2)*.25,.5,.25];
    if(slot===6){uv[0]+=.206;uv[2]=.088}
    face(x+.014,y-.019,z-.01,w,h,uv,0x42392f);
    face(x,y,z,w,h,uv,c);
  };
  const panes=[0x47505a,0x6f7473,0x383e42,0x4f5a61,0x4b5055];
  function casement(x,y,w,h,z=.14,c=ivory,n=0,sash=true){
    const y0=y-h/2;
    box(x,y,z-.061,w+.2,h+.22,.23,0x4b3a32);
    box(x,y,z+.059,w,h,.04,panes[n%5]);
    if(n%3===1)box(x,y+h*.241,z+.083,w,.51*h,.01,0xa7a594);
    glass(x,y,z+.09,w,h,0xaabac3);
    for(const s of [-1,1]){
      box(x+s*w/2,y,z+.092,.065,h+.066,.103,c);
      box(x,y+s*h/2,z+.092,w,.069,.103,c);
    }
    if(sash)box(x,y,z+.103,.057,h,.074,c);
    box(x,y+h*.088,z+.113,w,.078,.08,c);
    box(x,y0-.105,z+.098,w+.35,.139,.356,stone);
  }
  function arch(x,w,door=false,film=false){
    const spring=3.22,r=w/2;
    solid(half,x,spring,.318,r,r,1,film?0xf2f2ef:0x424850);
    if(film){
      face(x,spring+.562,.329,.741,.392,[.206,0,.088,.25],iron);
      face(x,spring+.206,.329,1.423,.197,[.5,0,.5,.25],iron);
    }
    for(let k=0;k<13;k++){
      const a=pi*(k+.5)/13,s=Math.sin(a),c=Math.cos(a),d=r+.164;
      piece(x+c*d,spring+s*d,.286,k===6?.52:.36,.247*d,.258,k===6?cap:stone,a);
      piece(x+c*r,spring+s*r,.334,.059,.248*r,.049,ivory,a);
      if(!film&&k%3===0&&k>0&&k<12)piece(x+c*r/2,spring+s*r/2,.335,r,.034,.04,ivory,a);
    }
    for(const s of [-1,1]){
      box(x+s*(r+.16),2.025,.283,.315,2.445,.256,stone);
      box(x+s*(r+.16),spring,.32,.459,.162,.321,cap);
    }
    if(door){
      box(x,1.6,.241,w,3.2,.166,0x35322c);
      for(const s of [-1,1]){
        const u=x+s*w/4;
        glass(u,1.61,.336,w*.455,3.18);
        box(u,1.24,.357,w*.45,.076,.059,ivory);
        box(u,.208,.36,w*.45,.25,.06,ivory);
        box(x+s*.163,1.16,.466,.039,.69,.047,0xabb1b1);
      }
      for(const u of [-r,0,r])box(x+u,1.62,.36,.085,3.2,.113,ivory);
      box(x,2.67,.369,w,.129,.099,ivory);
      box(x,.066,.53,w+.41,.096,.65,base);
    }else casement(x,2.09,w,2.25,.227,ivory,Math.floor(x));
    box(x,spring,.354,w,.105,.089,ivory);
  }
  function shaft(x,low,high,r,depth,round){
    function block(a,b,s,c){
      if(round)post(x,(a+b)/2,depth,r*s,b-a,c);
      else box(x,(a+b)/2,depth,r*2*s,b-a,.31*s,c);
    }
    block(low,low+.36,1.29,base);block(low+.36,low+.47,1.42,cap);
    block(low+.47,low+.61,1.18,stone);block(low+.61,high-.45,1,stone);
    block(high-.45,high-.365,1.139,cap);block(high-.365,high-.181,1.24,stone);
    block(high-.181,high,1.45,cap);
  }
  function portal(x){
    box(x,2.43,.273,2.42,3.9,.141,0x3f2b22);
    for(const s of [-1,1]){
      const u=x+s*.466;
      for(const y of [1.41,2.4]){
        box(u,y,.373,.821,.89,.07,0x674536);
        box(u,y,.423,.699,.741,.041,0x51392b);
      }
      box(x+s*.133,1.953,.476,.057,.358,.094,0xba9954);
    }
    glass(x,3.444,.368,1.91,.928);
    for(let i=-2;i<=2;i++)box(x+.333*i,3.45,.384,.031,.919,.064,iron);
    for(const y of [2.956,3.933])box(x,y,.39,2,.082,.129,iron);
    for(let i=0;i<6;i++){
      const d=2.15-i*.266;
      box(x,.113+.15*i,d/2,2.5,.15,d,base);
      box(x,.163+.15*i,d,2.51,.047,.051,0xc6c1b3);
    }
    obstacle(x,1.075,2.5,2.15,.938);
    for(const s of [-1,1]){
      for(const u of [1.55,4.43,5.29]){
        shaft(x+s*u,.05,4.86,.282,.59,true);
        obstacle(x+s*u,.59,.699,.739,4.86);
      }
      shaft(x+s*2,8.987,16.359,.431,.47,true);
      shaft(x+s*5.123,8.987,16.359,.464,.218,false);
    }
    box(x,4.94,.441,11.72,.348,.947,cap);
    box(x,8.943,.394,11.68,.289,1.081,stone);
    box(x,16.734,.382,11.689,.812,1.067,stone);
    // Fine inset border on the stone frieze above the columns.
    for(const y of [16.48,16.975])box(x,y,.922,10.72,.049,.044,base);
    for(const side of [-1,1])box(x+side*5.34,16.727,.922,.049,.493,.044,base);
    box(x,17.171,.34,11.953,.19,1.39,cap);
  }
  function laboratories(w,i){
    const front=i===7,side=i===3||i===8,x=w/2;
    const n=front?3:w<4?1:4,d=w/n;
    box(x,2.411,.118,w+.023,4.822,.245,stone);
    for(let k=0;k<10;k++)box(x,.333+k*.448,.24,w,.018,.012,0x958773);
    for(const [y,h,c] of [[.38,.665,base],[.82,.128,cap],[4.734,.383,stone],
      [5.011,.108,cap],[8.768,.337,stone],[8.987,.117,cap],[16.426,.323,stone],[17.07,.358,cap]]){
      box(x,y,.163,w+.143,h,.527,c);
      if(h>.2)overhang(x,y-h/2,.263,w,.255);
    }
    for(let j=0;j<n;j++){
      const u=(j+.5)*d;
      if(!(front&&j===1))arch(u,1.93,i===9&&j===2,i===9&&j>=2);
      for(const [k,y] of [6.88,10.898,14.481].entries()){
        casement(u,y,front?1.978:1.791,k===2?1.945:2.241,.114,ivory,j+k);
        box(u,y+(k===2?1.12:1.261),.119,2.23,.204,.233,k===1?stone:0x9d503f);
      }
    }
    if(front)portal(x);
    else{
      for(const u of [.298,w-.298])shaft(u,8.969,16.356,.279,.139,false);
      if(side){
        for(const u of [d,w-d])shaft(u,8.969,16.356,.337,.171,false);
        const a=d+.741;
        profile([[x-a,17.161],[x+a,17.161],[x,19.079]],-.154,.61,stone);
        profile([[x-a+.888,17.36],[x+a-.888,17.36],[x,18.707]],.46,.043,clay);
        for(const s of [-1,1])piece(x+s*a/2,18.107,.217,Math.hypot(a,1.92)+.34,.207,.736,cap,-s*Math.atan2(1.92,a));
      }
      if(i===8){
        letter(6,x,5.627,.277,.653,.322);
        letter(7,x,5.289,.285,3.242,.371);
      }
    }
  }
  function shop(x,w,y,h,n){
    const d=w/n;
    box(x,y,.121,w,h,.186,iron);
    for(let k=0;k<n;k++){
      const u=x-w/2+d*(k+.5);
      box(u,y,.221,d-.078,h-.157,.034,0xb9b4a7);
      for(let j=-4;j<=4;j++)box(u+d*j/10,y,.249,.016,h-.168,.017,0x807a70);
      glass(u,y,.272,d-.08,h-.092);
      box(u+d/2,y,.269,.082,h,.114,0x523d35);
    }
    box(x,y+h*.288,.286,w,.088,.094,0x563c31);
    box(x,y-h/2,.223,w+.087,.077,.269,iron);
  }
  function lobby(w){
    const x=w/2;
    box(x,1.58,.087,w-.105,3.16,.144,0x252627);
    glass(x,1.49,.169,w-.231,2.85,0x465156);
    for(let j=-9;j<=9;j++)box(x+j*.125,1.431,.222,.033,2.861,.063,0x1a1e22);
    for(const y of [.154,1.162,2.829])box(x,y,.221,w-.216,.089,.083,iron);
    box(x,3.214,.212,w-.076,.739,.31,iron);
    letter(1,x,3.207,.395,2.59,.288);
    box(x,3.672,.327,w+.051,.153,.716,0x565856);
    for(const y of [5.326,8.425,11.689,14.931])casement(x,y,1.326,1.608,.11,iron,1,false);
  }
  function oriels(w){
    const d=w/2;
    for(const x of [.277,d,w-.277])box(x,3.183,.271,.531,6.352,.639,red,mat.brick);
    for(const x of [d/2,1.5*d]){
      for(const y of [1.663,4.611])casement(x,y,d-.771,2.221,.129,iron,0,false);
      const bay=[[-d/2,0],[-d*.328,.701],[d*.328,.701],[d/2,0]];
      local(x,0,0,()=>{
        for(const y of [6.398,9.641,12.887,16.113])slab(bay,y,.356,slate);
        for(let i=0;i<3;i++){
          const f=line(bay[i],bay[i+1]);
          local(...bay[i],f.angle,()=>{
            for(const y of [7.894,11.141,14.383]){
              box(f.len/2,y,0,f.len,2.959,.131,0x493837);
              casement(f.len/2,y+.167,f.len-.171,2.121,.113,iron,i+1,i===1);
            }
          });
        }
      });
    }
  }
  function wing(w,i){
    const n=Math.max(1,Math.round(w/2.861)),d=w/n;
    if(w<1.79)return;
    for(let k=0;k<n;k++){
      const x=d*(k+.5);
      for(let j=0;j<5;j++){
        if(i===12&&j<2)continue;
        const y=1.6+3.246*j;
        casement(x,y,1.116,1.822,.097,iron,k+j,false);
        if(i===12&&k===2&&j%2===1)casement(x+.987,y,.341,1.822,.102,iron,3,false);
      }
    }
    if(i===12){
      for(const t of [.25,.75])for(const y of [1.59,4.714])shop(w*t,w*.429,y,2.487,4);
      box(w/2,3.201,.21,w,.232,.429,iron);
    }
    for(const x of [.155,w-.155])box(x,7.958,.149,.093,15.913,.099,iron);
    box(w/2,16.152,.091,w+.109,.266,.324,iron);
  }

  // The part outline is shared by No. 126 and the later, higher
  // density wing. Separate roof planes leave the lightwell open to sky.
  const outer=toPts(parts[42731751]),well=[[-69.43,301.16],[-59.54,302.01],[-59.96,307.43],
    [-57.69,307.62],[-58.58,317.95],[-61.76,317.67],[-62.1,321.33],[-70.91,320.57],
    [-70.31,312.74],[-73.97,312.42],[-73.42,306.18]];
  const path=r=>r.map(([x,z])=>new T.Vector2(x,-z));
  const roof=new T.Shape(path(outer));
  roof.holes.push(new T.Path(path(well)));
  matrix.identity();
  slab(outer,4.756,4.85,0x737272);
  solid(new T.ExtrudeGeometry(roof,{depth:.163,bevelEnabled:false}).rotateX(-pi/2),0,16.731,0,1,1,1,0x9ea9ac);
  function walls(r,court=false){
    r.forEach((a,i)=>{
      const b=r[(i+1)%r.length],f=court?line(a,b):line(b,a),w=f.len;
      orient(f);
      const old=!court&&i>=2&&i<=10;
      box(w/2,8.557,0,w+.027,17.264,.146,old?clay:red,mat.brick);
      box(w/2,17.219,0,w+.118,.135,.308,old?cap:0x8e8c88);
      if(court){
        const n=Math.floor(w/2.24);
        for(let k=0;k<n;k++)for(let j=0;j<3;j++)
          casement((k+.5)*w/n,6.784+3.648*j,1.163,1.838,.098,iron,k+j);
      }else if([3,4,6,7,8,9].includes(i))laboratories(w,i);
      else if(i===5){
        for(const y of [10.956,14.554])for(const x of [w*.25,w*.75])casement(x,y,1.776,1.932);
        box(w/2,16.64,.164,w,.644,.355,stone);
      }else if(i===10)lobby(w);
      else if(i===23)oriels(w);
      else if(i!==14)wing(w,i);
    });
  }
  walls(outer);walls(well,true);

  // Slate mansard along the east range. Dormers break through each slope.
  orient(line(outer[23],outer[0]));
  const pitch=[[0,16.272],[1.263,18.916],[3.164,19.477],[5.227,18.916],[6.49,16.272]];
  profile(pitch,0,48.99,slate);
  for(let k=0;k<2;k++)local(k*6.49,k*48.99,k*pi,()=>{
    for(let j=k?3:0;j<13;j++){
      const z=2.067+j*3.741;
      local(.333,z,-pi/2,()=>{
        box(0,17.43,-.438,1.365,1.633,1.089,slate);
        box(0,18.288,-.437,1.561,.134,1.287,iron);
        casement(0,17.452,1.004,1.306,.096,iron,j,false);
      });
    }
  });
  // Front roof slope over the wider return at 128.
  orient(line(outer[13],outer[14]));
  profile([[0,16.815],[1.315,18.929],[5.7,19.39],[10.3,18.929],[11.508,16.815]],0,11.32,slate);
  for(let i=0;i<4;i++)local(.25,1.36+i*2.86,-pi/2,()=>{
    box(0,17.601,-.459,1.368,1.656,1.254,slate);
    box(0,18.481,-.451,1.577,.156,1.432,iron);
    casement(0,17.623,1.027,1.319,.212,iron,i,false);
  });
  // Low plant and hatches on the flat membrane. Locations are estimated.
  matrix.identity();
  local(-76.658,311.033,-.085,()=>{
    for(let i=-2;i<=2;i++){
      box(0,17.214,i*1.783,1.567,.647,1.214,0xc5c6c2);
      post(0,17.553,i*1.783,.441,.036,0x45494c);
      post(0,17.579,i*1.783,.143,.039,0xa7adb0);
    }
    box(1.46,17.109,0,.588,.426,8.976,0xacb0ad);
    for(const [x,z,w,d] of [[10.053,13.71,4.45,2.61],[10.41,-13.12,3.43,2.23],[1.6,9.147,2.03,1.994]]){
      box(x,17.061,z,w,.341,d,0xd7d4cb);box(x,17.25,z,w-.209,.077,d-.207,0x657480);
      for(let j=-2;j<=2;j++)box(x+w*j/6,17.307,z,.074,.047,d-.209,0xf1ebdd);
    }
  });

  // Only two storeys of the circular bay project past the main corner.
  // Use a continuous drum, with the three windows tangent to its curve.
  matrix.identity();
  const bay=toPts(parts[1509755891]);
  slab(bay,8.591,8.637,stone);slab(bay,8.657,.086,0x979b9a);
  const xc=-77.549,zc=322.232,r=3.929;
  local(xc,zc,-1.014,()=>{
    for(const [y,h,dr] of [[.346,.692,.109],[4.596,.376,.112],[5.047,.116,.059],[8.15,.49,.108],[8.497,.18,.223]])
      m.arc(0,0,r+dr,1.251,y-h/2,y+h/2,.343,cap);
    for(const a of [-.782,0,.782])local(0,0,a,()=>local(0,r-.204,0,()=>{
      arch(0,1.614);casement(0,6.552,1.587,2.047,.235,ivory,1);
    }));
    for(let k=2;k<10;k++){
      const y=.333+k*.448;
      m.arc(0,0,r+.012,1.251,y,y+.018,.091,0x988a78);
    }
    m.arc(0,0,r+.177,.348,4.23,5.014,.295,0xf2efe4);
    m.arc(0,0,r+.189,.338,4.27,4.97,.018,0xffffff,mat.decals,mat.art.brand);
  });

  const annex=toPts(parts[1509755889]);
  matrix.identity();slab(annex,3.661,3.711,red);slab(annex,3.692,.051,0x74757a);
  annex.forEach((a,i)=>{
    if(i===2)return;
    const f=line(annex[(i+1)%annex.length],a),w=f.len;
    orient(f);
    box(w/2,1.926,0,w+.014,3.851,.158,red,mat.brick);
    box(w/2,3.863,0,w+.075,.112,.369,0x646364);
    const bays=Math.round(w/2.824);
    for(let k=0;k<bays;k++)shop((k+.5)*w/bays,w/bays-.472,1.439,2.235,2);
    for(let k=0;k<=bays;k++)box(k*w/bays,1.338,.239,.417,2.676,.484,red,mat.brick);
    if(i===3){
      letter(1,w/2,3.114,.137,5.434,.527);
      for(const x of [1.578,w-1.578]){
        box(x,3.189,.224,.216,.164,.314,iron);
        box(x,3.135,.388,.179,.048,.028,0xfdf0ce);
      }
    }
  });
}
