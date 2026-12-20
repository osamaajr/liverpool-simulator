import {exterior} from './exterior.js';
import {pleasantArt} from './pleasant-art.js';
import {court,stop,reception,offices,returnWall,brewDepth,brewWidth} from './mount-pleasant.js';

export function unionBrew(T,buildings,guild){
  const materials=pleasantArt(T),{art,brick,mirror}=materials;
  const {sit,root,orient,local,finish,solid,box,face,post,rod,contact,overhang,obstacle}=exterior(T,buildings,materials);
  const sheet=new T.PlaneGeometry(),dark=0x192120,steel=0x989999,cream=0xe6d9b9,white=0xf6f3eb,
    plum=0x513f3d,gold=0xf3b52e,pi=Math.PI;
  const window=(x,y,z,w,h,tint)=>solid(sheet,x,y,z,w,h,1,tint,mirror);
  orient(offices);
  // Seven tripartite windows per ribbon, with frames proud of the brick.
  function ribbon(w,n,y){
    const pitch=w/n;
    box(w/2,y,.049,w,2.67,.21,cream);
    for(let i=0;i<n;i++){
      const x=pitch*(i+.5);
      const blind=(i+Math.round(y))%4===0;
      box(x,y,.162,pitch-.24,2.11,.051,blind?0x667981:0x445866);
      window(x,y,.204,pitch-.29,2.07,0xd5e4eb);
      if(blind)
        for(let j=-10;j<=10;j++)box(x+j*(pitch-.4)/21,y,.193,.078,2,.01,0xc1c3bd);
      for(const k of [-1,1]){
        box(x+k*(pitch/2-.15),y,.22,.049,2.14,.074,white);
        box(x+k*pitch*.28,y,.22,.058,2.14,.074,white);
        box(x,y+k*1.047,.218,pitch-.26,.067,.066,white);
      }
    }
    overhang(w/2,y-1.33,.021,w,.33);
  }
  {
    box(11.6,8.58,-5,23.2,17.16,10,plum,brick);
    box(11.6,17.17,-.08,23.28,.135,.4,dark);
    for(const y of [5.39,9.06,12.73])ribbon(23.18,7,y);
    contact(4,.034,.094,8.1,.626);
    for(const y of [.54,2.55,4.08,7.14,11.02,14.21])box(.135,y,.088,.223,.074,.192,steel);
    post(.135,7.696,.157,.074,15.366,dark);
    for(let i=0;i<6;i++){
      const x=1.65+i*3.3;
      box(x,3.12,.062,3.32,1.04,.212,cream);
      box(x,3.12,.18,2.98,.61,.083,dark);
      for(const s of [-1,1])for(let j=0;j<6;j++)box(x+s,2.866+j*.103,.232,.91,.055,.07,steel);
    }
    box(.631,15.588,.087,.092,2.622,.15,white);
    for(const [i,s] of ['Liverpool','Guild of','Students'].entries()){
      const w=[1.62,1.41,1.55][i],x=.72+w/2,y=16.724-i*.42;
      box(x,y,.111,w,.39,.16,white);face(x,y,.206,w-.11,.362,art.text(s),dark);
    }
  }
  orient(returnWall);
  {
    const w=returnWall.len;
    box(w/2,4.148,-.518,w+.01,8.296,1.04,plum,brick);
    box(w/2,8.311,-.422,w+.07,.147,1.191,dark);
    box(w/2,8.218,-3.72,w,.145,6.73,0x4d5051);
    ribbon(brewDepth,3,5.54);
    const side=(x,y,z,w,h,region)=>solid(sheet,x,y,z,w,h,1,0xffffff,guild.decals,region);
    local(brewDepth,0,0,()=>{
      const panel=w-brewDepth;
      side(panel/2,4.223,.044,panel,8.44,guild.art.iridescent);
      box(panel/2,1.026,.073,panel,2.04,.073,steel);
      for(let i=0;i<=5;i++)box(i*panel/5,4.237,.063,.019,8.42,.045,0x414059);
      for(const y of [2.91,4.41,7.36])box(panel/2,y,.059,panel,.023,.032,0x3f3851);
      for(const x of [1.44,4.33]){
        box(x,5.831,.096,2.746,1.993,.18,dark);
        window(x,5.831,.201,2.691,1.886,0xbfd0db);
        for(const t of [-1,1]){
          box(x+t*.887,5.831,.217,.048,1.916,.07,white);
          box(x,5.831+t*.94,.208,2.696,.061,.091,steel);
        }
      }
      for(let i=0;i<3;i++)face(1.758+1.521*i,1.734,.128,.968,2.971,art.posters[i+4]);
      face(4.212,3.93,.15,2.912,1.115,art.entrance);
      box(.532,1.242,.142,.822,1.521,.189,dark);
      face(.532,1.823,.251,.56,.223,art.text('cash'));
      box(.532,1.343,.243,.497,.419,.101,0x657875);
      box(.532,.908,.308,.499,.108,.171,steel);
    });
  }
  // A narrow return faces reception. The long window and the doors look
  // across the tables towards the bow on the old brick building.
  orient(offices);
  const left=offices.len-brewWidth;
  // Interior depth behind the two glazed faces. Leave the corner open.
  box(left+brewWidth/2,.061,brewDepth/2,brewWidth,.083,brewDepth,0xac9478);
  box(left+brewWidth/2,3.58,brewDepth/2,brewWidth,.19,brewDepth,0x4c4232);
  box(left+brewWidth/2,1.41,.14,brewWidth,2.82,.17,0x42352c);
  for(let j=0;j<4;j++){
    box(left+2,1.2+j*.393,.32,3.78,.055,.34,0xb99669);
    for(let k=0;k<12;k++)post(left+.36+k*.29,1.35+j*.393,.39,.09,.24,k%3?cream:plum);
  }
  box(left+2.85,.531,2.48,1.1,1.07,4.63,0x8a6442);
  box(left+2.85,1.105,2.48,1.21,.109,4.81,0xd6bf9c);
  for(let j=0;j<38;j++)box(left+2.29,.59,.22+j*.122,.044,.9,.041,0xb38562);
  box(left+2.79,1.386,3.5,.82,.51,1.36,steel);
  for(let j=0;j<3;j++)post(left+2.58,1.74,3.14+j*.27,.091,.18,white);
  box(left+brewWidth/2,3.74,brewDepth/2,brewWidth,.121,brewDepth,dark);
  function cafe(w,n,door){
    box(w/2,3.482,-.173,w+.12,.537,.648,dark);
    box(w/2,3.754,-.117,w+.21,.076,.75,0x0d1417);
    box(w/2,.068,-.064,w,.131,.181,dark);
    face(w*(door?.5:.64),3.48,.162,Math.min(2.55,w*.57),.322,art.brewName);
    for(let i=0;i<n;i++){
      const b=w/n,x=b*(i+.5),entry=door&&i===1;
      box(i*b,1.706,0,.082,3.41,.14,dark);
      window(x,1.675,.026,b-.047,3.109,0x98b8af);
      if(entry){
        box(x,1.397,.07,b-.026,2.74,.041,0x36403e);
        window(x,1.404,.099,b-.063,2.681,0xa8c4c0);
        face(x,1.63,.127,.698,.314,art.brewGlass);
        box(x,2.862,.03,b,.154,.16,dark);
        box(x,.181,.058,b,.169,.125,dark);
        box(x+b*.394,1.135,.193,.038,.64,.047,steel);
        for(const y of [.85,1.42])box(x+b*.394,y,.147,.034,.035,.097,steel);
        for(let j=0;j<10;j++)box(x+b*(j-4.5)*.093,1.31,.143,.038,.047,.019,white);
      }else{
        face(x,1.642,.083,b*.79,1.56,art.brew[i%3],0xffffff);
        face(x+b*.346,2.53,.082,.375,.375,art.disc);
        box(x,.825,-.158,b,.184,.236,0xab7541);
        rod(x,3.243,-.1,x,2.681,-.1,.013,dark);
        post(x,2.65,-.1,.146,.13,0xffd781);
      }
    }
    contact(w/2,.031,0,w,.69);
  }
  local(left,0,-pi/2,()=>cafe(brewDepth,4,false));
  local(left,brewDepth,0,()=>cafe(brewWidth,3,true));
  post(left,1.721,brewDepth,.077,3.444,dark);
  local(left-.11,brewDepth+.123,-.74,()=>{
    post(0,2.143,0,.074,4.286,dark);
    box(-.19,3.872,0,.411,.124,.08,dark);
    const disc=new T.CylinderGeometry(.529,.529,.097,32).rotateX(pi/2);
    solid(disc,0,4.289,0,1,1,1,dark);
    for(const s of [-1,1])local(0,s*.056,s<0?pi:0,()=>face(0,4.29,0,1.036,1.036,art.disc));
  });
  finish('Union Brew · corner café and Guild offices');

  orient(court);
  // Large, staggered Yorkstone flags continue from the rotunda to the stop.
  const stone=materials.ashlar.clone(),flags=new T.PlaneGeometry(25.2,15.8).rotateX(-pi/2);
  stone.userData.uv=true;
  const uv=flags.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*25.2/4.1,uv.getY(j)*15.8/4.1);
  solid(flags,10.3,.024,-1.51,1,1,1,0xe0d3bd,stone);
  for(const u of [2.1,12.92,16.68,22.6]){
    box(u,.025,1.92,.068,.004,8.94,0x9d9586);
  }
  const canopy=new T.ConeGeometry(1,.565,8,1,false,pi/8);
  const top=new T.CylinderGeometry(1,1,1,24);
  function table(x,z,shade,turn){
    local(x,z,turn,()=>{
      solid(top,0,.763,0,.462,.048,.462,gold);
      post(0,.399,0,.044,.751,gold);
      for(const a of [0,pi/2])local(0,0,a,()=>box(0,.064,0,.668,.081,.056,gold));
      obstacle(0,0,.77,.77,.791);
      if(shade){
        contact(0,.036,-1.814,3.656,3.65);
        post(0,1.397,0,.041,2.74,steel);
        solid(canopy,0,2.709,0,1.735,1,1.735,0x242625);
        post(0,3.023,0,.127,.077,dark);
        for(let i=0;i<8;i++){
          const angle=pi*(i+.5)/4;
          rod(0,2.963,0,1.73*Math.sin(angle),2.421,1.73*Math.cos(angle),.018,0x434747);
        }
        obstacle(0,0,.09,.09,3.04);
      }
      for(const angle of (shade?[0,pi,pi/2]:[0,pi]))local(0,0,angle,()=>{
        for(const s of [-1,1]){
          rod(.234*s,.03,.945,.204*s,.929,.908,.019,gold);
          rod(.239*s,.03,.47,.204*s,.465,.52,.019,gold);
        }
        for(let j=0;j<4;j++)box(0,.468,.541+.09*j,.453,.043,.083,gold);
        for(let j=0;j<3;j++)box(0,.67+.107*j,.903,.438,.079,.042,gold);
        obstacle(0,.712,.467,.429,.941);
        sit(0,.49,.696,0,0,'table');
      });
      contact(0,.03,-.974,1.81,1.935);
    });
  }
  // The screens face the kerb. Keep a gap to the round doorway on the
  // left, and the widest through route on the right beside the café door.
  for(const [x,z,a] of [[4.42,-3.9,.04],[7.06,-.52,.37],[9.71,-3.82,-.18]])table(x,z,true,a);
  for(const [x,z,a] of [[3.68,-.57,-.12],[6.21,-6.98,.41],[8.23,-6.48,-.45],
    [10.02,-.52,-.211],[4.89,1.82,1.52],[8.12,1.8,1.59],[11.07,1.77,1.62],
    [7.74,-9.15,1.22],[16.26,-3.21,.19]])table(x,z,false,a);
  // Leave a through aisle in front of the screens. The menu marks the
  // entrance to the seating area without narrowing the route to reception.
  local(12.41,2.31,.36,()=>{
    box(0,.935,0,.804,1.831,.447,dark);
    for(const s of [-1,1])local(0,s*.23,s<0?pi:0,()=>face(0,.931,0,.801,1.814,art.brewBoard[0]));
    for(const s of [-1,1])local(s*.407,0,s*pi/2,()=>face(0,.929,0,.439,1.809,art.brewBoard[1]));
    obstacle(0,0,.83,.48,1.86);
  });
  for(const [x,z,a] of [[3.961,3.11,.013],[6.159,3.08,.013],[8.956,3.04,.013],[11.159,3.01,.013]]){
    local(x,z,a,()=>{
      for(const s of [-1,1]){
        post(s*.894,.502,0,.028,.961,dark);
        box(s*.894,.064,0,.072,.067,.591,dark);
      }
      for(let j=0;j<5;j++){
        box(0,.216+j*.15,0,1.781,.137,.053,j%2?0xb8ac9b:0xc4b8a8);
        for(const sign of [-1,1])box(sign*.819,.216+j*.15,.028,.024,.024,.007,steel);
      }
      box(0,.947,0,1.811,.042,.049,dark);
      contact(0,.032,-.24,1.95,.53);
      obstacle(0,0,1.84,.116,.976);
    });
  }
  for(const [x,z] of [[8.11,4.433],[15.05,2.702],[22.91,3.361]])solid(sheet,x,.032,z,2.19,.637,1,white,materials.decals,art.pointer,
    new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-pi/2));
  finish('Union Brew · parasols, screens and painted steel chairs',115);

  // Kerbside shelter. Three clear sections with a perforated steel back.
  local(stop.x,stop.z,stop.angle,()=>{
    const clear=new T.MeshBasicMaterial({color:0xbbd7dc,opacity:.18,transparent:true,side:T.DoubleSide,depthWrite:false});
    for(const x of [-1.86,1.86])for(const z of [-.62,.62]){
      post(x,1.298,z,.056,2.565,0xebb945);
      obstacle(x,z,.116,.116,2.569);
    }
    for(const y of [.24,1.02,2.491])box(0,y,-.615,3.747,.078,.091,steel);
    box(0,.622,-.608,3.691,.715,.041,0x767b79);
    box(0,1.726,-.624,1.167,1.387,.047,0x626965);
    for(let j=0;j<26;j++)box(0,1.099+j*.05,-.593,1.118,.014,.013,steel);
    solid(sheet,0,1.685,-.614,3.66,1.543,1,white,clear);
    for(const x of [-1.855,1.855])local(x,0,pi/2,()=>solid(sheet,0,1.353,0,1.184,2.35,1,white,clear));
    for(let j=0;j<10;j++){
      const point=i=>[2.5+.404*Math.sin(pi*i/10),-.723*Math.cos(pi*i/10)];
      const [y,z]=point(j),[Y,Z]=point(j+1);
      for(const x of [-1.88,-.63,.63,1.88])rod(x,y,z,x,Y,Z,.028,steel);
      local(0,(z+Z)/2,pi/2,()=>{
        const rot=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-Math.atan2(Y-y,Z-z));
        solid(new T.BoxGeometry(),0,(y+Y)/2,0,Math.hypot(Y-y,Z-z)+.006,.028,3.779,0x869699,materials.paint,null,rot);
      });
    }
    for(const t of [-1,1])box(0,2.493,t*.709,3.937,.079,.08,gold);
    obstacle(0,-.62,3.761,.094,2.51);
    for(const x of [-1.855,1.855])obstacle(x,0,.06,1.19,2.49);
    box(0,.548,-.421,3.42,.077,.373,0x858682);
    obstacle(0,-.427,3.431,.369,.594);
    box(0,2.399,.682,3.768,.256,.072,0x203e54);
    face(0,2.397,.727,2.228,.23,art.text('Mount Pleasant'));
    local(0,-.674,pi,()=>{
      box(0,1.62,0,1.08,1.38,.052,0x2a4756);
      box(0,1.61,.036,.92,1.209,.022,white);
      face(0,2.046,.054,.807,.093,art.text('Mount Pleasant'),0x102b47);
      for(let i=0;i<13;i++)box(0,1.889-.063*i,.055,.804,.021,.009,i%3?steel:0x246583);
    });
  });
  orient(reception);
  for(const x of [9.333,13.257])face(x,3.558,-.648,3.477,.957,art.entrance);
  finish('Mount Pleasant · yellow bus shelter and reception signs',165);
  return root;
}
