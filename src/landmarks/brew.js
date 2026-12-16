import {exterior} from './exterior.js';
import {pleasantArt} from './pleasant-art.js';
import {court,reception} from './mount-pleasant.js';

export function unionBrew(T,buildings,guild){
  const materials=pleasantArt(T),{art,brick,mirror}=materials;
  const {root,orient,local,finish,solid,box,face,post,rod,contact,overhang,obstacle}=exterior(T,buildings,materials);
  const sheet=new T.PlaneGeometry(),dark=0x192120,steel=0x989999,cream=0xe6d9b9,white=0xf6f3eb,
    plum=0x513f3d,gold=0xf3b52e,pi=Math.PI;
  const window=(x,y,z,w,h,tint)=>solid(sheet,x,y,z,w,h,1,tint,mirror);
  orient(court);
  // Seven tripartite windows per ribbon, with frames proud of the brick.
  function ribbon(w,n,y){
    const pitch=w/n;
    box(w/2,y,.049,w,2.67,.21,cream);
    for(let i=0;i<n;i++){
      const x=pitch*(i+.5);
      box(x,y,.162,pitch-.24,2.11,.051,0x395058);
      window(x,y,.204,pitch-.29,2.07,0xd5e4eb);
      if((i+Math.round(y))%4===0)
        for(let j=-10;j<=10;j++)box(x+j*(pitch-.4)/21,y,.193,.08,2,.01,0x87959b);
      for(const k of [-1,1]){
        box(x+k*(pitch/2-.15),y,.22,.049,2.14,.074,white);
        box(x+k*pitch*.28,y,.22,.058,2.14,.074,white);
        box(x,y+k*1.047,.218,pitch-.26,.067,.066,white);
      }
    }
    overhang(w/2,y-1.33,.021,w,.33);
  }
  local(.51,-12.3,0,()=>{
    box(11.6,8.58,-5,23.2,17.16,10,plum,brick);
    box(11.6,17.17,-.08,23.28,.135,.4,dark);
    for(const y of [5.39,9.06,12.73])ribbon(23.18,7,y);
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
  });
  local(18,-12.3,-pi/2,()=>{
    box(6.15,4.148,-.518,12.31,8.296,1.04,plum,brick);
    ribbon(4.5,2,5.54);
    const side=(x,y,z,w,h,region)=>solid(sheet,x,y,z,w,h,1,0xffffff,guild.decals,region);
    side(8.407,4.223,.044,7.83,8.44,guild.art.iridescent);
    box(8.409,1.026,.073,7.832,2.04,.073,steel);
    for(let i=0;i<8;i++)box(4.53+1.1*i,4.237,.063,.019,8.42,.045,0x414059);
    for(const y of [2.91,4.41,7.36])box(8.415,y,.059,7.805,.023,.032,0x3f3851);
    for(const x of [5.8,8.37,10.94]){
      box(x,5.831,.096,2.435,1.993,.18,dark);
      window(x,5.831,.201,2.392,1.886,0xbfd0db);
      for(const t of [-1,1]){
        box(x+t*.818,5.831,.217,.048,1.916,.07,white);
        box(x,5.831+t*.94,.208,2.41,.061,.091,steel);
      }
    }
    for(let i=0;i<4;i++)face(6.18+1.546*i,1.734,.128,.968,2.971,art.posters[i+4]);
    face(10.656,3.93,.15,2.912,1.115,art.entrance);
    box(5.054,1.242,.142,.822,1.521,.189,dark);
    face(5.058,1.823,.251,.56,.223,art.text('cash'));
    box(5.056,1.343,.243,.497,.419,.101,0x657875);
    box(5.056,.908,.308,.499,.108,.171,steel);
  });
  // Coffee bar inside a glazed L. Both screens share the corner post.
  box(13.81,1.865,-10.156,8.407,3.704,4.25,0x362616);
  function cafe(w,n,door){
    box(w/2,3.482,-.173,w+.12,.537,.648,dark);
    box(w/2,3.754,-.117,w+.21,.076,.75,0x0d1417);
    box(w/2,.133,-.064,w,.259,.181,dark);
    face(w*.64,3.48,.162,Math.min(2.55,w*.57),.322,art.brewName);
    for(let i=0;i<n;i++){
      const b=w/n,x=b*(i+.5),entry=door&&i===n-1;
      box(i*b,1.706,0,.082,3.41,.14,dark);
      window(x,1.675,.026,b-.047,3.109,0x98b8af);
      if(entry){
        for(const s of [-1,1]){
          box(x+s*.06,1.343,.106,.046,.77,.065,steel);
          for(let j=0;j<6;j++)box(x+s*(.142+j*.112),1.69,.082,.041,.053,.032,white);
        }
        box(x,1.49,.05,.062,2.98,.11,dark);
        box(x,2.862,.03,b,.088,.16,dark);
      }else{
        face(x,1.642,.083,b*.79,1.74,art.brew[i%3],0xcfe9df);
        face(x+b*.346,2.53,.082,.375,.375,art.disc);
        box(x,.825,-.158,b,.184,.236,0xab7541);
        rod(x,3.243,-.1,x,2.681,-.1,.013,dark);
        post(x,2.65,-.1,.146,.13,0xffd781);
      }
    }
    contact(w/2,.031,0,w,.69);
  }
  local(9.6,-7.94,0,()=>cafe(8.4,5,true));
  local(9.6,-12.3,-pi/2,()=>cafe(4.36,3,false));
  post(17.86,2.157,-7.721,.076,4.314,dark);
  local(17.86,-7.721,-.62,()=>{
    face(0,4.178,.04,1.171,1.171,art.disc);
    face(0,4.178,-.04,1.171,1.171,art.disc);
  });
  // The hanging blade on the exposed café corner is visible along the kerb.
  post(9.55,2.081,-7.835,.062,4.162,dark);
  face(9.55,4.121,-7.796,1.002,1.002,art.disc);
  finish('Union Brew · corner café and Guild offices');

  const canopy=new T.ConeGeometry(1,.591,4,1,false,pi/4);
  const top=new T.CylinderGeometry(1,1,1,24);
  function table(x,z,shade,turn){
    local(x,z,turn,()=>{
      solid(top,0,.763,0,.462,.048,.462,gold);
      post(0,.399,0,.044,.751,gold);
      for(const a of [0,pi/2])local(0,0,a,()=>box(0,.064,0,.668,.081,.056,gold));
      obstacle(0,0,.77,.77,.791);
      if(shade){
        post(0,1.397,0,.041,2.74,steel);
        solid(canopy,0,2.709,0,2.59,1,2.59,0x242625);
        post(0,3.023,0,.127,.077,dark);
        for(const a of [-1,1])for(const b of [-1,1])rod(0,2.864,0,a*1.773,2.411,b*1.773,.024,steel);
        obstacle(0,0,.09,.09,3.04);
      }
      for(const angle of [0,pi,pi/2])local(0,0,angle,()=>{
        for(const s of [-1,1]){
          rod(.234*s,.03,.945,.204*s,.929,.908,.019,gold);
          rod(.239*s,.03,.47,.204*s,.465,.52,.019,gold);
        }
        for(let j=0;j<4;j++)box(0,.468,.541+.09*j,.453,.043,.083,gold);
        for(let j=0;j<3;j++)box(0,.67+.107*j,.903,.438,.079,.042,gold);
        obstacle(0,.712,.467,.429,.941);
      });
      contact(0,.03,-.974,1.81,1.935);
    });
  }
  for(const [x,z,a] of [[4.33,-6.79,.02],[7.22,-3.77,.04],[11.01,-4.69,-.03]])table(x,z,true,a);
  for(const [x,z,a] of [[4.15,-3.51,-.31],[8.07,-7.395,.27],[13.76,-4.07,-.28],[6.871,-9.683,-.16]])table(x,z,false,a);
  for(const x of [3.94,6.76,10.294,13.249]){
    for(const s of [-1,1]){
      post(x+s*.941,.591,-1.416,.032,1.102,dark);
      box(x+s*.941,.064,-1.416,.072,.067,.591,dark);
    }
    for(let j=0;j<5;j++)box(x,.277+j*.168,-1.416,1.878,.142,.058,j%2?0xb8ac9b:0xc4b8a8);
    box(x,1.11,-1.416,1.906,.053,.049,dark);
    obstacle(x,-1.416,1.93,.105,1.15);
  }
  for(const x of [6.7,14.32])solid(sheet,x,.032,1.334,2.41,.684,1,white,materials.decals,art.pointer,
    new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-pi/2));
  finish('Union Brew · parasols, screens and painted steel chairs',115);

  // Kerbside shelter. Three clear sections with a perforated steel back.
  local(13.086,5.322,0,()=>{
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
  });
  orient(reception);
  for(const x of [9.333,13.257])face(x,3.558,-.648,3.477,.957,art.entrance);
  finish('Mount Pleasant · yellow bus shelter and reception signs',165);
  return root;
}
