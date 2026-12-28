import {fixture} from '../fixtures.js';
import {exterior} from './exterior.js';
import {pleasantArt} from './pleasant-art.js';
import {court,stop,reception,offices,returnWall,brewDepth,brewWidth,brewOutline,tower} from './mount-pleasant.js';

// Dimensions in metres, in the frame of the kerb. The last row ends
// short of the brickwork, leaving a continuous path around the terrace.
export const brewTables=[
  [4.94,1.22,1.49],[7.41,1.4,1.64],[11.52,1.2,1.34,3],
  [4.22,-.95,.15],[6.64,-.9,1.34,3],[9.06,-1.17,1.61],[11.64,-1.02,1.67],[14.53,-1.12,-.24],
  [5.87,-3.53,1.61],[8.82,-3.47,1.48,3],[11.31,-3.46,1.53],[13.77,-3.63,1.29]
];

export function unionBrew(T,buildings,guild){
  const materials=pleasantArt(T),{art,brick,mirror}=materials;
  const {sit,root,matrix,orient,local,finish,solid,box,face,post,rod,contact,overhang,obstacle}=exterior(T,buildings,materials);
  const sheet=new T.PlaneGeometry(),dark=0x192120,steel=0x989999,cream=0xe6d9b9,white=0xf6f3eb,
    plum=0x513f3d,gold=0xf2c729,pi=Math.PI;
  const window=(x,y,z,w,h,tint)=>solid(sheet,x,y,z,w,h,1,tint,mirror);
  orient(offices);
  // Three bands of tripartite windows above the dark brick return.
  function ribbon(w,n,y){
    const pitch=w/n;
    box(w/2,y,.049,w,2.09,.21,cream);
    for(let i=0;i<n;i++){
      const x=pitch*(i+.5);
      const blind=(i+Math.round(y))%4===0;
      box(x,y,.162,pitch-.24,1.76,.051,blind?0x667981:0x445866);
      window(x,y,.204,pitch-.29,1.72,0xd5e4eb);
      if(blind)
        for(let j=-10;j<=10;j++)box(x+j*(pitch-.4)/21,y,.193,.078,1.65,.01,0xc1c3bd);
      for(const k of [-1,1]){
        box(x+k*(pitch/2-.15),y,.22,.049,1.76,.074,white);
        box(x+k*pitch*.28,y,.22,.058,1.76,.074,white);
        box(x,y+k*.857,.218,pitch-.26,.067,.066,white);
      }
    }
    overhang(w/2,y-1.04,.021,w,.24);
  }
  {
    // Only the upper floors extend above the passage beyond the café.
    const upper=offices.len+8.4,base=offices.len+.85;
    box(base/2,1.69,-5,base,3.38,10,plum,brick);
    box(upper/2,8.47,-5,upper,10.18,10,plum,brick);
    box(upper/2,13.569,-5,upper-.18,.044,9.91,0x4d5051);
    box(upper/2,13.56,-.08,upper+.08,.119,.4,dark);
    for(const y of [4.32,7.16,10])ribbon(offices.len,4,y);
    contact(2.1,.034,.094,4.2,.626);
    for(const y of [.54,2.55,4.08,7.14,11.02])box(.135,y,.088,.223,.074,.192,steel);
    post(.135,6.026,.157,.074,12.012,dark);
    for(let i=0;i<4;i++){
      const x=1.65+i*3.3;
      box(x,2.81,.062,3.32,.707,.212,cream);
      box(x,2.81,.18,2.98,.436,.083,dark);
      for(const s of [-1,1])for(let j=0;j<6;j++)box(x+s,2.628+j*.073,.232,.91,.039,.07,steel);
    }
    box(.631,12.19,.087,.092,2.334,.15,white,guild.lights);
    for(const [i,s] of ['Liverpool','Guild of','Students'].entries()){
      const w=[1.62,1.41,1.55][i],x=.72+w/2,y=13.153-i*.42;
      box(x,y,.111,w,.39,.16,white,guild.lights);face(x,y,.206,w-.11,.362,art.text(s),dark);
    }
  }
  orient(returnWall);
  {
    const w=returnWall.len;
    box(w/2,3.367,-.518,w+.01,6.734,1.04,plum,brick);
    box(w/2,6.735,-.422,w+.07,.13,1.191,dark);
    box(w/2,6.613,-3.72,w,.145,6.73,0x4d5051);
    ribbon(brewDepth,2,4.63);
    local(brewDepth,0,0,()=>{
      const panel=w-brewDepth;
      solid(sheet,panel/2,3.405,.044,panel,6.762,1,white,guild.decals,guild.art.iridescent);
      box(panel/2,1.026,.073,panel,2.04,.073,steel);
      for(let i=0;i<=9;i++)box(i*panel/9,3.4,.063,.019,6.73,.045,0x414059);
      for(const y of [2.91,4.41,6.12])box(panel/2,y,.059,panel,.023,.032,0x3f3851);
      for(let i=0;i<3;i++){
        const x=panel*(i+.5)/3,b=panel/3;
        box(x,4.936,.096,b-.011,1.916,.18,dark);
        window(x,4.936,.201,b-.085,1.862,0xbfd0db);
        for(const t of [-1,1]){
          box(x+t*b*.304,4.936,.217,.048,1.916,.07,white);
          box(x,4.936+t*.94,.208,b-.053,.061,.091,white);
        }
      }
      for(let i=0;i<4;i++)face(1.65+1.38*i,1.606,.128,1.115,2.827,art.posters[i+4]);
      face(panel-1.677,3.225,.15,2.912,1.115,art.entrance);
      box(.532,1.242,.142,.822,1.521,.189,dark);
      face(.532,1.823,.251,.56,.223,art.text('cash'));
      box(.532,1.343,.243,.497,.419,.101,0x657875);
      box(.532,.908,.308,.499,.108,.171,steel);
    });
  }
  // The sliding door looks north towards Reilly. The long west face
  // around the corner is all glass. Both edges share the footprint.
  orient(offices);
  const left=offices.len-brewWidth,centre=left+brewWidth/2;
  fixture(root,matrix,centre,2.64,2.45,'pool');
  box(centre,.056,brewDepth/2,brewWidth,.068,brewDepth,0xac9478);
  box(centre,2.784,brewDepth/2,brewWidth,.164,brewDepth,0x4c4232);
  box(centre,2.898,brewDepth/2,brewWidth+.01,.078,brewDepth,dark);
  box(centre,1.41,.14,brewWidth,2.82,.17,0x42352c);
  // Tiled counter, timber slats, shelves and cup stacks behind the glazing.
  for(let j=0;j<4;j++){
    box(centre,1.2+j*.393,.32,6.87,.055,.34,0xb99669);
    for(let k=0;k<18;k++)post(centre-3.15+k*.37,1.35+j*.393,.39,.09,.24,k%3?cream:plum);
  }
  box(centre+.35,.531,2.48,5.85,1.07,.88,0x8a6442);
  box(centre+.35,1.105,2.48,5.96,.109,1.02,0x312c28);
  for(let j=0;j<47;j++)box(centre-2.49+j*.123,.59,2.934,.059,.91,.041,0xbd9868);
  box(centre-.52,1.386,2.48,1.27,.51,.65,steel);
  for(let j=0;j<3;j++)post(centre+.53+j*.27,1.435,2.66,.091,.55,white);
  function fascia(w,x){
    box(w/2,2.681,-.094,w+.105,.391,.356,dark);
    box(w/2,2.898,-.067,w+.181,.076,.388,0x0d1417);
    box(w/2,.092,-.028,w,.142,.153,dark);
    box(x,2.681,.099,1.956,.36,.042,0x101718);
    face(x,2.681,.126,1.79,.274,art.brewName);
    contact(w/2,.031,0,w,.58);
  }
  function pane(x,w,illustration){
    const mid=x+w/2;
    box(x,1.29,0,.064,2.56,.139,dark);
    window(mid,1.319,.011,w-.033,2.35,0x809ba2);
    if(illustration===undefined)return;
    if(illustration<0)face(mid,1.368,.088,.64,.64,art.disc);
    else face(mid,1.379,.088,w*.81,1.15,art.brew[illustration]);
    box(mid,.852,-.224,w,.083,.354,0xb58b5c);
    rod(mid,2.704,-.412,mid,2.27,-.412,.012,dark);
    post(mid,2.224,-.412,.119,.113,0xffd781);
    fixture(root,matrix,mid,2.224,-.412,'pendant');
  }
  local(left,0,-pi/2,()=>{
    const w=brewDepth,door=w-1.981,run=w-2.57;
    fascia(w,door+.209);
    for(let i=0;i<4;i++)pane(i*run/4,run/4,[0,-1,1,2][i]);
    // Door, narrow sidelight and fixed return pane match the threshold.
    pane(run,1.178);pane(run+1.178,.569);pane(run+1.747,.823);
    box(door,2.356,.034,1.201,.271,.127,dark);
    box(door,2.305,.12,.291,.04,.084,0x555e61);
    box(door,.126,.058,1.171,.163,.119,dark);
    face(door,1.294,.092,.511,.231,art.brewGlass);
    for(let j=0;j<9;j++)box(door+(j-4)*.113,1.043,.103,.032,.032,.012,white);
    box(door,.023,.105,1.178,.021,.205,steel);
    // Freestanding blade sign on the outermost corner, beside the door.
    post(w,1.46,0,.083,2.92,dark);
    local(w+.232,0,pi*.193,()=>{
      post(0,1.827,0,.077,3.654,dark);
      for(const y of [3.264,3.573])box(.27,y,0,.638,.057,.066,dark);
      const disc=new T.CylinderGeometry(.474,.474,.107,40).rotateX(pi/2);
      solid(disc,.744,3.384,0,1,1,1,dark);
      for(const s of [-1,1])local(.744,s*.059,s<0?pi:0,()=>face(0,3.384,0,.906,.906,art.disc));
      obstacle(0,0,.165,.165,3.65);
    });
  });
  local(left,brewDepth,0,()=>{
    fascia(brewWidth,brewWidth*.46);
    for(let i=0;i<6;i++)pane(i*brewWidth/6,brewWidth/6,[2,0,-1,1,2,0][i]);
    box(brewWidth,1.29,0,.075,2.56,.139,dark);
  });
  finish('Union Brew · corner café and Guild offices');

  orient(court);
  // The paving follows the café outline to the Guild corner. Use the
  // same metric texture pitch on the narrow return as beside the tables.
  const [ox,oz]=court.xy(0,0),c=Math.cos(court.angle),s=Math.sin(court.angle);
  const toCourt=([x,z])=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c];
  const corner=toCourt(reception.xy(0,0));
  const paving=[[tower[1][0],6],...tower.slice(1),...brewOutline.map(toCourt),corner,[corner[0],6]];
  const flags=new T.ShapeGeometry(new T.Shape(paving.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-pi/2);
  const stone=materials.ashlar.clone(),{position,uv}=flags.attributes;
  stone.userData.uv=true;
  for(let j=0;j<uv.count;j++)uv.setXY(j,position.getX(j)/4.1,-position.getZ(j)/4.1);
  solid(flags,0,.024,0,1,1,1,0xe0d3bd,stone);
  for(const u of [2.1,15.62,19.68,25.95]){
    box(u,.025,2.88,.044,.004,6.23,0x9d9586);
  }
  // The café parasols stand on their own weighted bases, between the
  // tables. Keep their poles out of the seating and the approach lane.
  const canopy=new T.ConeGeometry(1.49,.412,8,1,true,pi/8);
  const lining=new T.ConeGeometry(1.49,-.412,8,1,true,pi/8).rotateX(pi);
  const cap=new T.ConeGeometry(.38,.112,8,1,false,pi/8);
  const top=new T.CylinderGeometry(1,1,1,28);
  for(const [x,z] of [[5.75,-2.54],[8.99,-.26],[12.04,-2.1]])local(x,z,0,()=>{
    contact(0,.033,-.243,.502,.554);
    post(0,.066,0,.249,.088,dark);
    post(0,1.32,0,.029,2.59,steel);
    solid(canopy,0,2.41,0,1,1,1,0x202329);
    solid(lining,0,2.404,0,1,1,1,0x22252b);
    solid(cap,0,2.59,0,1,1,1,0x181b21);
    post(0,2.659,0,.063,.061,dark);
    for(let i=0;i<8;i++){
      const a=pi*(i+.5)/4;
      rod(0,2.589,0,1.48*Math.sin(a),2.195,1.48*Math.cos(a),.012,0x434747);
      rod(0,2.143,0,.737*Math.sin(a),2.385,.737*Math.cos(a),.015,0x434747);
    }
    obstacle(0,0,.42,.42,.114);
    obstacle(0,0,.062,.062,2.68);
  });
  function chair(){
    // Tubular frame, two back slats and a seat facing the table centre.
    for(const s of [-1,1]){
      rod(.219*s,.026,.81,.204*s,.825,.773,.015,gold);
      rod(.218*s,.026,.391,.204*s,.48,.42,.015,gold);
      rod(.204*s,.441,.415,.204*s,.441,.782,.015,gold);
    }
    rod(-.202,.825,.773,.202,.825,.773,.015,gold);
    for(let j=0;j<4;j++)box((j-1.5)*.104,.46,.583,.096,.022,.368,gold);
    for(const y of [.623,.737])box(0,y,.763,.408,.089,.023,gold);
    obstacle(0,.592,.433,.413,.841);
    sit(0,.471,.59,0,0,'table');
    contact(0,.035,.375,.417,.426);
  }
  for(const [x,z,turn,count=2] of brewTables)local(x,z,turn,()=>{
    solid(top,0,.758,0,.326,.031,.326,gold);
    post(0,.405,0,.036,.714,gold);
    for(const a of [0,pi/2])local(0,0,a,()=>box(0,.052,0,.492,.053,.049,gold));
    obstacle(0,0,.563,.563,.774);
    for(const angle of (count===3?[0,pi,pi/2]:[0,pi]))local(0,0,angle,chair);
    contact(0,.031,-.252,.499,.526);
  });
  // The timber screens run parallel to the bus cage. Leave a break
  // opposite the centre aisle and a broad route past the freestanding menu.
  local(14.54,2.08,.36,()=>{
    box(0,.931,0,.759,1.814,.759,dark);
    for(let i=0;i<4;i++)local(0,0,i*pi/2,()=>face(0,.931,.383,.757,1.809,art.brewBoard[i%2]));
    obstacle(0,0,.765,.765,1.84);
  });
  for(const x of [4.81,7.14,10.32,12.65]){
    local(x,2.6+x*.021,-.021,()=>{
      for(const s of [-1,1]){
        post(s*.846,.505,0,.022,.961,dark);
        box(s*.846,.048,0,.066,.046,.527,dark);
      }
      for(let j=0;j<5;j++){
        box(0,.224+j*.147,0,1.674,.137,.046,j%2?0xb8ac9b:0xc4b8a8);
        for(const sign of [-1,1])box(sign*.788,.224+j*.147,.026,.019,.019,.007,steel);
      }
      box(0,.964,0,1.739,.042,.046,dark);
      contact(0,.032,-.24,1.95,.53);
      obstacle(0,0,1.74,.116,.986);
    });
  }
  for(const [x,z] of [[8.11,4.433],[17.24,3.28],[25.28,3.41]])solid(sheet,x,.032,z,2.19,.637,1,white,materials.decals,art.pointer,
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
  finish('Mount Pleasant · yellow bus shelter',165);
  return root;
}
