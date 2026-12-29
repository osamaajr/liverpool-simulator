import {line} from './exterior.js';
import {deliveryCab} from '../work-cab.js';
import {front,world,rect,wall,drive,yard,vans} from './donnan-plan.js';

const iron=0x222725,metal=0xa2a7a5,steel=0x72797b,white=0xf1eee4,navy=0x193969,
  amber=0xf5b829,red=0xbb2725,glass=0x35434a;
const pi=Math.PI;

// The service court has a single vehicular entrance. The long wall is
// broken by bays of vertical railings, not by additional driveways.
export function donnanYard(T,m,mat,{asphalt,patch,chip,bed,uni}){
  const {box,solid,post,rod,local,finish,obstacle,glass:light}=m;
  const along=(a,b,fn)=>{const f=line(a,b);local(...a,f.angle,()=>fn(f.len))};
  patch(world([[1,.06],[-43.7,.06],[-44.43,-1.43],[-44.43,-47.4],[-35,-47.4],[-35,-30],[1,-30]]),chip,.043,0xb7ba96);
  patch(yard,asphalt,.061,0xe6e5e3);
  patch(drive,asphalt,.086,0xe8e6df);
  patch(rect(-36.7,-29.36,-10,-9.43),asphalt,.064,0xf2eeea);
  function screen(a,b,n){
    along(a,b,w=>{
      const bay=w/n;
      box(w/2,.189,0,w,.351,.306,0x734437,mat.brick);
      for(let j=0;j<n;j++){
        const x=j*bay,p=n===1?w:Math.min(2.66,bay*.36);
        box(x+p/2,1.226,0,p,2.412,.335,0x914933,mat.brick);
        box(x+p/2,2.464,0,p+.051,.102,.397,0x6e4336);
        box(x+p/2,2.317,0,p+.017,.091,.365,0xbf694d,mat.brick);
        if(n===1)continue;
        const len=bay-p;
        for(const y of [.444,2.068,2.178])box(x+p+len/2,y,0,len,.046,.069,iron);
        const count=Math.ceil(len/.147);
        for(let i=0;i<count;i++){
          const pier=i%13===0,h=pier?2.142:2.039;
          box(x+p+i*len/count,.302+h/2,0,pier?.075:.024,h,pier?.088:.027,iron);
        }
      }
      obstacle(w*.5,0,w,.36,2.46);
    });
  }
  screen(wall[1],wall[0],3);screen(wall[1],wall[2],1);screen(wall[2],wall[3],4);
  for(const [a,b] of [[-39,-32],[-26,-20],[-17,-10]])bed(front.xy(a,-1.434),front.xy(b,-1.434),1.713,1.285);
  for(const d of [-39,-24,-10])bed(front.xy(-42.86,d),front.xy(-42.86,d+6.31),1.434,1.123);

  function notice(x,y,d,w,h,c){
    box(x,y,d,w,h,.059,c);
    box(x,y+.233*h,d+.031,.907*w,h*.383,0.017,c===navy?white:navy);
    for(let k=0;k<4;k++)box(x,y-h*(.067+k*.105),d+.037,w*(k===3?.49:.754),.022,.013,c===navy?white:iron);
  }
  function gate(){
    // Keep the pedestrian route along the canopy clear of the card post.
    box(-5.412,.09,-2.738,.102,.012,10.82,white);
    for(let i=0;i<4;i++)box(-5.414,.086,-9.516-i*1.494,.109,.012,.74,white);
    for(const x of [-9.14,-1.937]){
      box(x,.731,-4.113,.381,1.368,.379,0xa0a6ac);
      box(x,1.043,-4.113,.401,.57,.413,amber);
      box(x,1.421,-4.114,.428,.099,.426,iron);
      obstacle(x,-4.11,.422,.438,1.478);
    }
    local(-9.127,-4.106,0,()=>m.barrierArm(1.17,7.197,0,box=>{
      box(3.598,0,0,7.197,.139,.078,white);
      for(let i=0;i<10;i++)box(.507+i*.689,.001,.004,.344,.142,.088,red);
    }));
    box(-5.427,.183,-1.396,.567,.183,1.513,metal);
    box(-5.427,.756,-1.446,.272,1.152,.338,navy);
    box(-5.427,1.225,-1.428,.364,.473,.441,navy);
    box(-5.427,1.257,-1.193,.28,.244,.028,iron);
    box(-5.425,1.329,-1.174,.206,.047,.017,0x87dbbe);
    obstacle(-5.427,-1.4,.576,1.531,1.5);
    for(const d of [-.84,-2.14]){
      post(-5.427,.58,d,.068,.921,iron);
      for(const y of [.43,.826])post(-5.427,y,d,.071,.158,amber);
    }
    for(const x of [-9.143,-10.49]){
      post(x,1.42,-.315,.053,2.79,metal);obstacle(x,-.312,.136,.127,2.86);
    }
    notice(-9.802,2.268,-.112,1.564,.994,navy);
    notice(-9.812,1.328,-.115,1.53,.726,white);
    if(uni)solid(new T.PlaneGeometry(),-9.802,2.496,-.064,1.38,.275,1,white,uni.decals,uni.art.alsopBrand);
    for(const x of [-.56,-1.289]){
      post(x,.632,-1.27,.054,1.181,metal);
      post(x,.635,-2.68,.054,1.18,metal);
      rod(x,1.195,-1.27,x,1.195,-2.68,.055,metal);
      obstacle(x,-1.971,.112,1.518,1.255);
    }
  }
  function cabin(w,h,d,col,office){
    box(0,h/2+.189,0,w,h,d,col);
    box(0,h+.214,0,w+.176,.12,d+.166,steel);
    box(0,.202,0,w+.066,.186,d+.042,iron);
    for(const s of [-1,1])for(const t of [-1,1])box(s*w*.491,h/2+.181,t*d*.48,.103,h,.115,steel);
    if(office){
      box(-w*.322,1.238,d/2+.047,.964,2.142,.124,metal);
      for(let j=0;j<2;j++){
        const x=j*1.945-.229;
        box(x,1.761,d/2+.052,1.67,1.272,.113,white);
        box(x,1.761,d/2+.12,1.524,1.104,.036,glass);
        light(x,1.76,d/2+.143,1.52,1.101);
        for(let k=-3;k<=3;k++)box(x+k*.207,1.762,d/2+.181,.024,1.198,.033,steel);
      }
      notice(-w*.322,1.776,d/2+.125,.563,.396,navy);
    }else{
      for(const s of [-1,1])for(let j=-w*.451;j<w*.46;j+=.257)
        box(j,.182+h*.504,s*d*.5,.068,h*.94,.096,col);
    }
    obstacle(0,0,w,d,h+.28);
  }
  const wheel=new T.CylinderGeometry(1,1,1,14).rotateX(Math.PI/2);
  function vehicle(truck=false){
    const w=truck?2.398:1.974,l=truck?7.46:5.146,h=truck?3.511:2.28,cab=truck?2.06:1.97;
    m.parkVehicle({name:truck?'lorry':'van',length:l/2,width:w/2,height:h+.04,lift:.064,
      axle:l/2-(truck?.986:.776),speed:truck?10:13,lights:[.797,.86]},parts=>{
      const {box,solid}=parts;
      const x=l/2-cab/2;
      // Keep daylight below the frame and inset it behind the wheel faces.
      box(0,.422,0,l-.61,.204,w-.49,iron);
      box(-cab/2,h*.5+.245,0,l-cab-.052,h-.49,w,truck?0x30603f:white);
      box(-cab/2,h,0,l-cab,.086,w+.03,white);
      const sill=truck?1.49:1.37,roof=truck?2.542:2.155;
      box(l/2-.16,(sill+.395)/2,0,.32,sill-.395,w-.063,white);
      box(x-.147,roof,0,cab-.237,.176,w-.071,white);
      box(l/2,.863,0,.047,.437,w-.75,iron);
      for(const y of [.802,.883,.964])box(l/2+.026,y,0,.012,.02,w-.819,steel);
      box(l/2+.034,.71,0,.03,.125,.49,white);
      box(-l/2,.688,0,.08,.169,.491,amber);
      for(const s of [-1,1]){
        box(x-.571,(roof+sill)/2,s*(w/2-.055),.072,roof-sill,.06,white);
        box(x+.618,1.637,s*w/2,.095,.071,.193,iron);
        box(x+.618,1.739,s*(w/2+.103),.186,.317,.12,iron);
        box(l/2,1.027,s*(w*.397),.058,.181,.32,0xdce6ed);
        box(-l/2,.86,s*.797,.089,.517,.099,red);
        box(-cab/2,.533,s*w/2,l-cab,.171,.048,steel);
        if(truck)for(let j=0;j<20;j++)box(-3.54+j*.262,2.046,s*w/2,.065,2.634,.053,0x3a704f);
        const r=truck?.463:.353;
        for(const t of [-1,1]){
          const a=t*(l/2-(truck?.986:.776));
          solid(wheel,a,r+.006,s*(w/2-.066),r,r,.196,iron);
          solid(wheel,a,r+.006,s*(w/2+.041),.6*r,.6*r,.037,metal);
        }
      }
      return deliveryCab(T,parts,{rear:x-cab/2,front:l/2-.32,half:w/2-.064,sill,
        top:roof-.088,floor:truck?.828:.601,seat:x-.39,colour:white,speed:truck?10:13});
    });
  }
  local(...front.xy(0,0),front.angle,()=>{
    gate();
    local(-14.88,-10,-pi/2,()=>cabin(6.044,2.666,3.142,0xd8d6c8,true));
    local(-18.6,-25.21,0,()=>cabin(6.178,2.486,2.554,0x586a77,false));
    local(-26.17,-25.29,0,()=>cabin(6.02,2.457,2.617,0x3d5e8a,false));
    local(-7.27,-14.26,-pi/2,()=>vehicle(true));
    for(const [u,d,a] of vans)local(u,d,a,()=>vehicle());
    for(let j=0;j<5;j++){
      const x=-8.22-j*1.636;
      box(x,.679,-26.262,1.446,1.152,1.046,j%2?0x37584a:steel);
      box(x,1.301,-26.262,1.48,.147,1.111,j%2?iron:0x254974);
      for(const s of [-1,1])post(x+s*.53,.161,-25.915,.078,.18,iron);
    }
    obstacle(-11.493,-26.262,8.049,1.11,1.4);
    for(const d of [-25.82,-22.8,-19.77])box(-4,.073,d,5.57,.012,.093,0xd8d2bd);
    for(let k=0;k<9;k++){
      const u=-7.24-.592*k;
      post(u,.838,-28.737,.185,1.509,steel);
      post(u,1.687,-28.737,.098,.274,k%2===0?0x43739c:0xdbb558);
    }
    obstacle(-9.623,-28.737,5.28,.512,1.849);
  });
  finish('Grove Street · service gate, vehicles and brick boundary',238);
}
