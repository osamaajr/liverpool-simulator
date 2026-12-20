import {plaza,deck,lower,linkLevel} from './library-walk.js';
import {atlas} from './surfaces.js';
import {rng} from '../geom.js';

// One reflection probe at the projecting corner. The view THROUGH the
// windows is rendered normally, including furniture and trees.
let windows;
export function libraryGlass(T){
  if(windows)return windows;
  const target=new T.WebGLCubeRenderTarget(256,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const pane=opacity=>{
    const material=new T.MeshBasicMaterial({envMap:target.texture,vertexColors:true,
      transparent:true,opacity,side:T.DoubleSide,depthWrite:false});
    // Compute the viewing angle per fragment. The full west curtain runs
    // for 69 m, so using the angle at each corner would over-tint its centre.
    material.onBeforeCompile=shader=>{
      const varyings='varying vec3 paneRay; varying vec3 paneNormal;\n';
      shader.vertexShader=varyings+shader.vertexShader.replace('#include <envmap_vertex>',`
        #include <envmap_vertex>
        paneRay = mvPosition.xyz;
        paneNormal = transformedNormal;
      `);
      shader.fragmentShader=varyings+shader.fragmentShader.replace('#include <envmap_fragment>',`
        #include <envmap_fragment>
        float facing = abs(dot(normalize(paneRay), normalize(paneNormal)));
        diffuseColor.a += 0.48 * (1.0 - diffuseColor.a) * pow(max(0.0, 1.0 - facing), 4.0);
      `);
    };
    material.forceSinglePass=true;
    return material;
  };
  return windows={target,clear:pane(.145),reflective:pane(.54)};
}

export function captureLibrary(T,renderer,scene,sky){
  const {target,clear,reflective}=libraryGlass(T),hidden=[];
  const camera=new T.CubeCamera(.18,9000,target);
  camera.position.set(197,4.6,445);
  scene.traverse(o=>{
    if(o.visible&&(o.material===clear||o.material===reflective)){
      hidden.push(o);o.visible=false;
    }
  });
  sky.update(camera.position);
  camera.update(renderer,scene);
  for(const mesh of hidden)mesh.visible=true;
}

export function libraryInterior(T,m,materials){
  const {box,post,rod,solid,local,orient,obstacle,arc,finish,sit}=m;
  const {timber}=materials,{clear}=libraryGlass(T),r=rng(1948);
  const pi=Math.PI,plane=new T.PlaneGeometry(),horizontal=new T.PlaneGeometry().rotateX(-pi/2);
  const cube=new T.BoxGeometry(),disc=new T.CylinderGeometry(1,1,1,14);
  const {decals,art,tile,rect,word}=atlas(T);
  const glow=new T.MeshBasicMaterial({vertexColors:true});
  const white=0xeeeae2,stone=0xb9ae9c,alloy=0xcad1d2,black=0x25282a,slate=0x424c56,
    teal=0x297476,blue=0x193d65,oak=0xe4b17c,espresso=0x634434,leather=0x995733;
  const menu=tile(5,5,936,444,()=>{
    rect(0,0,936,444,'#1b3931');
    for(const [j,rows] of [['COFFEE','Espresso','Flat white','Latte','Cappuccino','Mocha'],
      ['TEA','Breakfast tea','Earl Grey','Green tea','Chai latte','Hot chocolate'],
      ['CHILLED','Iced latte','Cold brew','Peach tea','Lemonade','Smoothies']].entries()){
      word(rows[0],j*312+27,62,46,265,'#f3ca98');
      rect(j*312+29,103,248,2,'#f3ca98');
      for(let i=1;i<rows.length;i++)word(rows[i],j*312+27,100+i*56,29,265);
    }
  });
  function sign(text,x,y,z,w,h,col=white){
    solid(plane,x,y,z,w,h,1,col,decals,art.text(text));
  }
  function barrier(x,z,w,d,h){
    obstacle(x,z,w,d,m.matrix.elements[13]+h);
  }
  function opaque(x,z,w,d,h,col,mat){
    box(x,h/2,z,w,h,d,col,mat);
    barrier(x,z,w,d,h);
  }
  function window(x,y,z,w,h){
    solid(plane,x,y,z,w,h,1,0xd4eaf2,clear);
  }
  // Feathered contact under furniture sits on top of the baked floor.
  const shadow=materials.canvas(128,128);
  const falloff=shadow.createRadialGradient(64,64,2,64,64,64);
  falloff.addColorStop(0,'#241911a3');falloff.addColorStop(.58,'#24191170');falloff.addColorStop(1,'#24191100');
  shadow.fillStyle=falloff;shadow.fillRect(0,0,128,128);
  const soft=new T.MeshBasicMaterial({map:materials.texture(shadow),transparent:true,depthWrite:false});
  soft.userData.uv=true;
  function shadeFloor(x,z,w,d){
    solid(horizontal,x,.029,z,w*1.58,1,d*1.58,0xffffff,soft);
  }
  // Keep all dimensions relative to the finished floor, even the seats.
  orient(plaza);
  m.matrix.elements[13]=deck;
  const west=1.92,south=-1.55;
  function curtain(length,count){
    const pitch=length/count;
    window(length/2,2.063,0,length,4.126);
    barrier(length/2,0,length,.22,4.16);
    for(const y of [.095,1.014,2.979,4.041])box(length/2,y,0,length,y<.2?.19:.069,.153,alloy);
    for(let i=0;i<=count;i++){
      box(i*pitch,2.05,0,.079,4.1,.187,alloy);
      if(i%4===1){
        box(i*pitch,1.99,.033,.373,4.13,.41,stone);
        box(i*pitch,.132,.044,.394,.264,.43,slate);
        barrier(i*pitch,.033,.38,.41,4.1);
      }
      if(i%4===1){
        solid(disc,i*pitch,4.045,.82,.163,.041,.163,0xfff1d7,glow);
      }
      if(i%4===3)box((i-.5)*pitch,2.53,0,pitch,.045,.102,alloy);
    }
  }
  local(west,-70.5,-pi/2,()=>curtain(70.5+south,48));
  local(west,south,0,()=>curtain(11.52-west,7));
  local(14.26,south,0,()=>curtain(25.43-14.26,8));
  // Returns under the upper storey and the cantilever's ribbed soffit.
  box(12.73,4.215,-35.23,25.46,.215,71.44,white);
  for(let j=0;j<234;j++)box(.69,4.09,-.3*j,2.53,.05,.043,stone);
  opaque(25.22,-14.035,.39,8.877,4.13,white);
  opaque(25.22,-1.966,.39,2.816,4.13,white);
  // Leave the north and east study windows open above the sill.
  box(13.41,.735,-70.28,23.38,1.47,.48,white);
  box(24.63,.735,-44.25,.27,1.47,52.33,white);
  barrier(13.41,-70.28,23.38,.48,4.13);
  barrier(24.63,-44.25,.27,52.33,4.13);
  opaque(24.92,-18.23,.61,.24,4.1,white);
  // Open sliding leaves sit against the sidelights. Clear width 2.74 m.
  window(12.89,3.5,south,2.74,1.22);
  for(const s of [-1,1]){
    const x=12.89+2.05*s;
    window(x,1.415,south+.16,1.35,2.83);
    for(const t of [-1,1])box(x+t*.655,1.415,south+.16,.057,2.83,.062,alloy);
    for(const y of [.07,1.027,1.42])box(x,y,south+.16,1.37,.061,.083,white);
    box(x-.59*s,1.19,south+.226,.036,.68,.049,black);
  }
  for(const x of [11.452,14.328]){
    box(x,1.451,south+.253,.118,2.904,.262,alloy);
    box(x,1.128,south+.401,.077,.116,.034,slate);
  }
  box(12.89,2.874,south+.08,5.53,.208,.36,alloy);
  box(12.89,2.788,south+.29,.246,.068,.108,black);
  box(12.89,4.535,.854,6.26,.624,.252,blue);
  sign('Sydney Jones Library',12.89,4.612,.998,4.59,.332);
  sign('Entrance',12.89,4.359,.999,1.31,.145);
  window(6.66,2.214,south+.114,2.27,.886);
  sign('The Library',6.66,2.39,south+.147,1.633,.269,white);
  sign('Café',6.66,2.065,south+.147,.739,.286,white);
  // Pink vinyl on the terrace balustrade, separate from the glass.
  const vinyl=tile(971,8,500,230,()=>{
    word('THE LIBRARY',250,45,65,470,'#fba2b9','bold @px Arial','center');
    word('CAFÉ',250,154,117,420,'#fba2b9','bold @px Arial','center');
  });
  solid(plane,5.71,.778,10.252,1.613,.73,1,0xffffff,decals,vinyl);
  finish('Sydney Jones · glazed colonnade and open entrance');

  const felt=materials.canvas(256,256);
  felt.fillStyle='#f3f1ee';felt.fillRect(0,0,256,256);
  for(let i=0;i<22000;i++){
    felt.fillStyle=i%2?'#837f7751':'#ffffff76';
    felt.fillRect(r()*256,r()*256,.8+r()*2,1+r()*2);
  }
  const textile=new T.MeshLambertMaterial({map:materials.texture(felt),vertexColors:true});
  textile.userData.uv=true;
  // Standard masonry UVs use vertical height. Lay the floor grain in XZ
  // instead so the thin slabs do not stretch the texture into streaks.
  const tiles=new Map();
  function carpet(x,y,z,w,h,d,col){
    const key=w+'/'+d;
    if(!tiles.has(key)){
      const tile=new T.BoxGeometry(),uv=tile.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/1.48,uv.getY(i)*d/1.48);
      tiles.set(key,tile);
    }
    solid(tiles.get(key),x,y,z,w,h,d,col,textile);
  }
  carpet(13.52,-.758,-35.92,23.31,1.515,68.75,0x415364);
  carpet(13.52,.002,-7.47,23.27,.012,11.84,0xc5bfb3);
  box(12.89,.019,-2.76,3.87,.018,2.39,slate);
  for(let i=0;i<14;i++)for(let j=0;j<17;j++)
    carpet(2.24+i*.63,.011,-1.91-j*.63,.624,.018,.622,[0xbab6af,0xcec8bf,0xc7c1b5,0xc6c3b6][Math.floor(r()*4)]);
  // A tiled ceiling, surface strips and warm recessed café downlights.
  const tileUV=tile(6,459,512,512,()=>{
    rect(0,0,512,512,'#adaea9');
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      rect(1+i*64,1+j*64,62,62,(i+j)%7?'#dcdbd5':'#d6d5d1');
    }
  });
  const ceiling=new T.PlaneGeometry().rotateX(pi/2);
  for(let i=0;i<5;i++)for(let j=0;j<15;j++)
    solid(ceiling,4.24+i*4.63,4.047,-3.85-j*4.58,4.635,1,4.582,0xffffff,decals,tileUV);
  for(let i=0;i<4;i++)for(let j=0;j<5;j++){
    const x=3.16+2.1*i,z=-2.52-j*2.19;
    post(x,4.015,z,.196,.059,alloy);
    solid(disc,x,3.984,z,.148,.023,.148,0xfff3cd,glow);
  }
  for(let i=0;i<7;i++)for(let j=0;j<20;j++){
    const x=3.5+3.19*i,z=-3.77-j*3.37;
    if(x<11&&z>-12.8)continue;
    box(x,3.89,z,.318,.236,2.98,alloy);
    solid(cube,x,3.76,z,.273,.04,2.9,0xfff9e7,glow);
  }
  for(const x of [9.93,17.68,23.2])for(let j=0;j<9;j++){
    const z=-4.23-j*7.74;
    opaque(x,z,.47,.47,4.1,white);
    box(x,.123,z,.49,.243,.49,slate);
  }
  finish('Sydney Jones · ceilings, paving and carpet',144);

  function chair(x,z,a,high=false){
    local(x,z,a,()=>{
      const y=high?.714:.455;
      for(const s of [-1,1])for(const t of [-1,1])
        box(s*.201,y/2,t*.19,.032,y,.032,black);
      box(0,y-.025,0,.473,.069,.455,black);
      box(0,y+.02,0,.453,.055,.422,0xd0a67d);
      if(high)box(0,.248,.19,.401,.035,.046,alloy);
      for(const s of [-1,1])box(s*.203,y+.19,-.19,.036,.44,.035,black);
      for(let i=0;i<4;i++)box(0,y+.244+i*.057,-.19,.423,.046,.041,black);
      barrier(0,0,.47,.46,y+.43);
      shadeFloor(0,0,.73,.644);
      sit(0,y+.048,.026,.46,pi,high?'stool':'chair');
    });
  }
  function pedestal(x,z,round){
    post(x,.051,z,.271,.047,black);
    post(x,.394,z,.039,.65,black);
    if(round)post(x,.739,z,.392,.056,espresso);
    else box(x,.739,z,.82,.057,.811,espresso,timber);
    barrier(x,z,.761,.761,.77);
    shadeFloor(x,z,1.39,1.46);
  }
  // A few scattered cups, books and saucers give the window tables scale.
  function cup(x,y,z){
    post(x,y+.012,z,.106,.019,white);
    post(x,y+.071,z,.052,.098,white);
    post(x,y+.121,z,.046,.008,espresso);
    m.ellipse(x+.053,y+.07,z,.029,.035,white);
  }
  // Window counter, dining tables and the lower lounge seats on the west.
  box(6.28,1.034,-1.992,6.21,.068,.572,oak,timber);
  barrier(6.28,-1.992,6.21,.572,1.071);
  for(const x of [3.38,6.28,9.18])box(x,.513,-1.99,.056,1,.495,black);
  for(let i=0;i<6;i++)chair(3.85+.972*i,-2.584,(r()-.5)*.26,true);
  cup(4.721,1.068,-2.03);
  cup(5.63,.772,-4.24);
  cup(8.73,.772,-7.6);
  cup(3.12,.776,-7.27);
  for(const [x,z] of [[5.894,-4.51],[8.516,-7.28],[3.353,-4.42]]){
    local(x,z,.28,()=>{
      box(0,.782,0,.212,.033,.278,teal);
      box(0,.804,0,.201,.023,.269,white);
      box(.072,.821,0,.012,.013,.194,black);
    });
  }
  const cushion=new T.SphereGeometry(1,12,8);
  function armchair(x,z,a){
    local(x,z,a,()=>{
      for(const s of [-1,1]){
        for(const t of [-1,1])rod(s*.32,.027,t*.314,s*.214,.388,t*.217,.019,alloy);
        box(s*.326,.527,0,.104,.302,.704,leather);
      }
      box(0,.38,0,.674,.154,.656,leather);
      box(0,.661,-.304,.697,.587,.11,leather);
      for(let j=0;j<3;j++)for(let k=-1;k<=1;k++)
        solid(cushion,k*.206,.527+j*.157,-.248,.136,.111,.049,0xa56240);
      barrier(0,0,.76,.74,.962);
      shadeFloor(0,0,.993,.839);
      sit(0,.46,0,.62);
    });
  }
  for(const z of [-4.38,-7.39]){
    pedestal(3.241,z,true);
    armchair(2.89,z+.796,2.59);armchair(2.89,z-.796,.48);
    for(const x of [5.82,8.49]){
      pedestal(x,z,false);
      for(const s of [-1,1])chair(x+s*.695,z+(r()-.5)*.163,-s*pi/2+r()*.19);
      chair(x,z-.68,.049);
    }
  }
  opaque(6.17,-12.33,8.49,.234,4.12,teal);
  shadeFloor(6.04,-9.965,6.867,1.65);
  opaque(6.04,-9.965,6.34,.77,1.031,oak,timber);
  for(let j=0;j<53;j++)box(2.96+j*.118,.527,-9.567,.025,.953,.03,0x81563e);
  box(6.04,1.064,-9.96,6.43,.078,.858,slate);
  box(6.04,.984,-11.81,6.38,.107,.74,white);
  solid(plane,6.41,2.47,-12.184,3.48,1.57,1,0xffffff,decals,menu);
  sign('Chapters',3.445,2.645,-12.18,2.02,.482);
  sign('COFFEE',3.445,2.169,-12.18,1.23,.205,0xffd5a4);
  // Espresso machine, stacked cups, refrigerated display and till.
  box(4.068,1.342,-9.96,1.264,.47,.626,alloy);
  box(4.068,1.416,-9.64,1.276,.22,.032,black);
  for(let j=0;j<6;j++){
    post(3.585+j*.184,1.66,-9.96,.066,.169,white);
    post(3.585+j*.184,1.743,-9.96,.071,.016,black);
  }
  box(7.73,1.42,-10.22,2.35,.62,.081,slate);
  window(7.73,1.424,-9.64,2.36,.628);
  for(let j=0;j<3;j++){
    box(7.73,1.126+j*.291,-9.927,2.37,.035,.63,alloy);
    if(j<2)for(let k=0;k<9;k++)solid(cushion,6.72+.251*k,1.223+j*.29,-9.85,.108,.079,.132,j?0xd8a262:0x985633);
  }
  for(const s of [-1,1])box(7.73+s*1.174,1.43,-9.65,.036,.597,.042,black);
  box(5.62,1.324,-9.93,.404,.34,.077,black);
  for(const x of [3.54,5.94,8.34]){
    post(x,3.419,-9.83,.013,1.229,black);
    solid(new T.CylinderGeometry(.094,.231,.266,16),x,2.84,-9.83,.99,1,.99,black);
    solid(disc,x,2.699,-9.83,.199,.019,.199,0xffdea8,glow);
  }
  finish('Chapters · lounge, counter and café seating',87);

  function pc(x,z,y){
    box(x,y+.03,z,.285,.049,.194,slate);
    box(x,y+.176,z,.074,.303,.051,black);
    box(x,y+.313,z,.563,.346,.044,black);
    solid(plane,x,y+.313,z+.024,.53,.312,1,0x215288,glow);
    solid(plane,x,y+.352,z+.026,.17,.073,1,0xbce1e9,glow);
    box(x,y+.021,z+.257,.422,.028,.16,black);
  }
  // Welcome desk and readers. Leave the central aisle open from the
  // automatic doors through the gates to the back of the study area.
  opaque(20.4,-11.24,8.74,.19,4.12,0xc65b2e);
  sign('Library Help',20.5,2.51,-11.12,4.26,.637);
  for(const x of [17.27,23.522]){
    box(x,1.751,-11.076,1.451,2.494,.171,white);
    for(let j=0;j<3;j++){
      const y=.969+j*.779;
      box(x,y,-10.96,1.32,.71,.108,0x974228);
      for(let i=-1;i<=1;i++){
        box(x+i*.347,y-.146,-10.849,.216,.342,.044,[blue,teal,oak][i+1]);
        box(x+i*.347,y-.11,-10.82,.148,.058,.015,white);
      }
      box(x,y-.331,-10.87,1.368,.052,.334,white);
    }
  }
  shadeFloor(20.48,-7.85,7.26,2.264);
  arc(20.48,-12.36,5.02,.81,.027,1.137,.692,oak,timber);
  arc(20.48,-12.36,5.086,.81,1.137,1.206,.839,white);
  for(let i=-5;i<=5;i++)local(20.48,-12.36,i*.147,()=>{
    barrier(0,4.73,.745,.694,1.21);
    box(0,.594,5.022,.022,1.072,.016,espresso);
    if(i%3===0)pc(0,4.645,1.208);
  });
  for(const x of [10.86,12.176,13.604,15.01]){
    opaque(x,-9.66,.227,1.43,.978,alloy);
    box(x,1.006,-9.66,.236,.058,1.434,black);
    solid(cube,x,1.04,-9.136,.149,.016,.136,0x71eea4,glow);
    box(x,1.262,-9.97,.077,.501,.053,teal);
  }
  for(const [x,z,str] of [[12.9,-9.66,'Library entrance'],[12.9,-16.52,'Study space  ↑'],[12.9,-41.2,'Computers  ↑']]){
    box(x,2.94,z,3.4,.509,.119,blue);
    for(const s of [-1,1])box(x+s*1.449,3.622,z,.018,.853,.018,slate);
    sign(str,x,2.94,z+.067,2.68,.29);
  }
  // A stair behind the readers disappears into the upper floor.
  for(let i=0;i<24;i++){
    const y=(i+1)*.174;
    box(17.59,y/2,-14.06-i*.291,2.66,y,.292,oak,timber);
    box(17.59,y,-13.937-i*.291,2.66,.023,.053,slate);
  }
  barrier(17.59,-17.46,2.66,7.01,4.13);
  for(const x of [16.24,18.94]){
    for(let i=0;i<18;i+=3)box(x,1.03+i*.174,-14.06-i*.291,.055,1.94,.055,alloy);
    rod(x,1.037,-13.91,x,4.128,-19.06,.047,alloy);
  }
  opaque(22.32,-17.2,4.86,4.91,4.07,stone);
  for(let k=0;k<2;k++)box(21.87+.869*k,1.287,-14.721,.844,2.57,.073,alloy);
  sign('Lifts',22.31,2.961,-14.716,1.05,.319,blue);

  finish('Sydney Jones · lobby and library help',102);

  // Window study spaces and rows of computers face into a central aisle.
  function study(x,z,n,computers,a=0){
    local(x,z,a,()=>{
      const width=n*1.22;
      box(0,.737,0,width,.063,.883,0xe1c59a,timber);
      for(const s of [-1,1])box(s*(width/2-.106),.367,0,.065,.733,.782,alloy);
      barrier(0,0,width,.888,.77);
      for(let j=0;j<n;j++){
        const u=(j-(n-1)/2)*1.22;
        if(computers)pc(u,-.1,.772);
        else{
          box(u,.783,.14,.326,.023,.247,j%2?blue:teal);
          box(u,.798,.14,.304,.011,.228,white);
          box(u+.162,.81,.14,.013,.014,.206,slate);
        }
        box(u,.446,.767,.464,.086,.437,slate);
        box(u,.731,.99,.471,.498,.065,j%3?teal:blue);
        post(u,.244,.75,.044,.424,black);
        box(u,.059,.75,.54,.055,.407,black);
        barrier(u,.773,.464,.5,.989);
        sit(u,.488,.774,.464,0,'chair');
      }
      shadeFloor(0,.235,width,1.84);
    });
  }
  const bookColors=[0xa34d39,0x355975,0xdabe8c,0x889490,0x374d58,0x635947,0xe6dfc4,teal];
  function stack(x,z,length){
    opaque(x,z,length,.492,1.81,0x4c433e);
    for(const s of [-1,1])box(x+s*length*.5,.905,z,.061,1.81,.71,oak,timber);
    for(let i=0;i<=4;i++){
      const y=.087+i*.42;
      box(x,y,z,length,.043,.701,oak,timber);
      if(i===4)break;
      for(let u=-length/2+.07;u<length/2-.049;u+=.125){
        const h=.238+r()*.136;
        box(x+u,y+.022+h/2,z,.117,h,.546+r()*.113,bookColors[Math.floor(r()*bookColors.length)]);
      }
    }
  }
  for(const [z,n] of [[-15.2,2],[-19.3,2],[-24.17,3],[-29.41,3],[-34.95,3],
      [-40.13,3],[-45.81,3],[-51.56,3],[-56.67,3],[-62.2,3],[-67.14,3]])
    study(2.74,z,n,z<-44,pi/2);
  for(const z of [-15.81,-20.73,-26.54,-31.48,-37.14,-42.56]){
    study(7.585,z,3,false);
    study(7.585,z-.934,3,false,pi);
  }
  for(const z of [-47.82,-51.41,-55.34,-59.15,-62.91,-66.35])study(8.72,z,4,true);
  for(const z of [-24.5,-28.33,-32.16,-35.99,-39.82,-43.65,-47.48,-51.31]){
    stack(19.875,z,6.22);
  }
  for(const z of [-55.79,-59.5,-63.21,-66.89])study(19.567,z,5,true);
  for(let j=0;j<5;j++){
    const z=-22.5-j*4.9,col=[0x439498,0xe78044,0xc74554,0xd4ad34,0x5d8aa5][j];
    local(15.325,z,-pi/2,()=>{
      opaque(0,-.55,2.78,.137,1.95,blue);
      box(0,1.921,0,2.784,.103,1.231,blue);
      box(0,1.168,-.468,2.519,1.382,.035,col);
      for(const side of [-1,1]){
        window(side*.91,.951,.583,.805,1.814);
        box(side*.528,.958,.588,.046,1.828,.059,blue);
      }
      solid(cube,0,1.853,0,1.681,.025,.116,0xfff7d4,glow);
      for(const s of [-1,1]){
        opaque(s*1.33,0,.137,1.225,1.943,blue);
        box(s*.908,.358,0,.667,.279,1.114,col);
        box(s*1.176,.811,0,.112,.65,1.107,col);
        barrier(s*.908,0,.658,1.114,.492);
      }
      post(0,.36,0,.052,.72,alloy);
      box(0,.741,0,.779,.058,.85,white);barrier(0,0,.779,.85,.771);
    });
  }
  finish('Sydney Jones · Abercromby Wing study areas',89);

  // The link runs along the east edge of the plaza. Its floor is the
  // same inclined plane used by the walker, with level landings at each end.
  orient(plaza);
  box(28.72,deck/2,-9.96,6.72,deck,16.92,stone);
  box(25.26,deck-.037,-6.48,.46,.093,6.36,alloy);
  local(25.39,15.5,pi/2,()=>m.profile([[0,0],[17,0],[17,deck],[0,lower]],0,6.91,stone));
  box(28.76,4.66,-1.32,6.83,.214,34.22,white);
  for(const x of [25.62,32.024]){
    rod(x,deck+.973,-1.5,x,lower+.973,15.5,.037,alloy);
    for(let i=0;i<9;i++){
      const z=-1.5+i*2.125;
      post(x,linkLevel(z)+.486,z,.028,.972,alloy);
    }
  }
  for(let i=0;i<9;i++){
    const z=-15.5+i*3.54;
    solid(cube,28.8,4.488,z,3.86,.167,.234,0xfff9e7,glow);
  }
  opaque(28.652,-13.97,6.486,8.237,4.53,teal);
  local(28.652,-9.806,0,()=>sign('Grove Wing  →',0,3.253,0,3.935,.518));
  local(28.79,1.11,pi,()=>{
    box(0,4.003,0,3.428,.55,.129,blue);
    sign('Grove Wing  ↑',0,4.003,.073,2.61,.345);
  });
  finish('Sydney Jones · glazed link',135);

  // The Grove Wing has two large stack areas flanking a full-height
  // reading room, with lower ceilings over the perimeter aisles.
  m.matrix.elements[13]=lower;
  carpet(46.93,-.245,38.99,51.51,.495,46.91,0xaea89b);
  for(const z of [24.801,53.306]){
    box(46.92,3.021,z,51.4,.196,18.512,white);
    obstacle(46.92,z,51.4,18.51,5.72,lower+2.93);
    for(let i=0;i<6;i++)for(let j=0;j<11;j++)
      solid(cube,23.806+j*4.571,2.863,z-7.637+i*3.059,3.53,.12,.216,0xfff8dc,glow);
  }
  for(const x of [26.57,67.565]){
    box(x,3.021,39.053,10.684,.196,10.144,white);
    obstacle(x,39.053,10.684,10.144,5.72,lower+2.93);
  }
  // Shelf faces share an atlas of coloured spines, labels and dividers.
  const shelves=[0,1].map(j=>tile(537,465+j*431,1494,420,(width,height)=>{
    rect(0,0,width,height,'#3c3530');
    const colors=['#617281','#746345','#795048','#8e4c3f','#bda97d','#254054','#5b796d','#aa825c','#435256'];
    for(let k=0;k<5;k++){
      const y=(k+1)*84-7;
      for(let u=4;u<width-8;){
        const w=6+r()*7,h=51+r()*24;
        rect(u,y-h,w-1,h,colors[Math.floor(r()*colors.length)]);
        rect(u+1,y-13,w-3,7,'#e3e0cc');
        if(r()>.48)rect(u+1,y-h+6,w-3,3,'#e8c291');
        u+=w;
      }
      rect(0,y,width,7,'#d1b89b');
    }
    for(let k=0;k<=6;k++)rect(k*width/6-4,0,8,height,'#ad8d70');
  }));
  function stacks(x,z,pattern){
    opaque(x,z,6.227,.69,2.022,oak,timber);
    for(const a of [0,pi])local(x,z,a,()=>{
      solid(plane,0,1.018,.346,6.209,1.962,1,0xffffff,decals,shelves[pattern]);
    });
    shadeFloor(x,z,6.62,1.18);
  }
  for(let j=0;j<10;j++)for(let row=0;row<2;row++){
    const x=44.167+row*16.429;
    for(const a of [-1,1])local(x,39.071+a*12.884,pi/2,()=>{
      const u=(j-4.5)*1.34;
      for(const s of [-1,1])stacks(s*3.73,u,j%2);
    });
  }
  for(const z of [34.061,44.038]){
    for(let j=0;j<5;j++){
      const x=35.004+6.006*j;
      box(x,2.43,z,6.007,.885,.282,white);
      box(x,6.89,z,6.007,1.185,.29,white);
      box(x,9.996,z,6.007,5.064,.244,oak,timber);
      box(x,9.907,z,4.924,2.888,.31,0x596971);
      for(const u of [-1.234,0,1.234])box(x+u,9.907,z,.064,2.888,.344,alloy);
      for(const y of [3.804,5.427])box(x,y,z,5.99,.065,.156,alloy);
      window(x,4.554,z,5.89,3.337);
      box(x-2.997,6.39,z,.203,12.78,.39,white);
      barrier(x-2.997,z,.203,.39,4.14);
      solid(cube,x,3.451,z,1.951,.222,.362,0xfff4da,glow);
    }
    for(const y of [3.76,5.46])box(47.025,y,z,30.1,.951,.32,0xb6bdba);
  }
  // Timber head wall above the west opening to the reading room.
  box(31.994,7.852,39.064,.21,9.978,10.134,oak,timber);
  box(31.859,6.628,39.064,.121,7.416,9.911,white);
  // Daylight grid, end clock and paired computer islands.
  box(47.035,12.87,39.06,30.32,.34,10.393,0xefeee8);
  for(let j=0;j<39;j++)box(32.036+j*.789,12.49,39.06,.079,.52,10.124,white);
  for(let j=0;j<14;j++)box(47.043,12.49,34.052+j*.767,30.04,.52,.077,white);
  solid(cube,47.027,12.73,39.06,30.004,.144,10.066,0xfffaed,glow);
  local(62.21,39.064,-pi/2,()=>{
    opaque(0,0,10.15,.349,12.796,white);
    m.ellipse(0,7.104,.244,1.069,1.069,slate);
    for(let j=0;j<12;j++){
      const a=j*pi/6;
      box(.896*Math.cos(a),7.104+.896*Math.sin(a),.26,.064,.09,.035,black);
    }
    rod(0,7.104,.246,-.42,7.435,.246,.049,slate);
    rod(0,7.104,.246,.708,7.582,.246,.039,slate);
  });
  for(let j=0;j<4;j++){
    const x=36.59+j*6.405;
    for(const z of [36.905,42.096]){
      study(x,z,4,true);
      study(x,z-.91,4,true,pi);
    }
  }
  for(const z of [19.214,23.846,28.475,48.69,53.61,58.54]){
    study(22.87,z,3,false,pi/2);
    study(70.95,z,3,false,-pi/2);
    study(31.88,z,4,false);
  }
  for(const x of [26.914,47.03,65.55])for(const z of [31.712,46.394])
    opaque(x,z,.52,.52,2.93,white);
  local(29.1,26.4,pi,()=>{
    box(0,2.543,0,3.904,.432,.117,blue);
    sign('Study hall  ↖',0,2.543,.066,2.58,.315);
  });
  finish('Sydney Jones · Grove Wing stacks and central study hall',88);
  orient(plaza);
}
