import {paddingtonYards} from './paddington-yards.js';
import {smithdownSigns} from './smithdown-signs.js';
import {smith,groveStops,groveLamps,garageBed} from './smithdown-plan.js';
import {rng} from '../geom.js';
import {line} from './exterior.js';
import {groveX,plazaSteps,landingDepth,squareBeds} from './paddington-plan.js';
import {plazaLight,squareGardens} from './paddington-gardens.js';

const pi=Math.PI,world=line([0,0],[1,0]);
const black=0x20272c,steel=0x70787a,galv=0xb1b8b5,silver=0xc2c1b9,cream=0xe8e3cf,ochre=0xd79935;
const colours=[0x526b36,0x74904b,0x86a154,0x6f8534,0x557236,0x73943b];
export const squareSeats=[[381.86,24.67],[385.24,26.09],[388.67,27.63],[392.18,29.42],[394.07,32.81]];

export function villageDetails(T,m,mat,surfaces){
  const {box,orient,local,post,rod,face,finish,obstacle,solid,contact,sit,slab}=m;
  const {art}=mat,{strip,patch,shrub,turf,flags,kerb,signs}=surfaces;
  const rand=rng(1709),disc=new T.CircleGeometry(1,12),bush=new T.IcosahedronGeometry(1,0);
  function fence(a,b,h,dark=false){
    const f=line(a,b),n=Math.ceil(f.len/1.85),colour=dark?0x33483f:steel;
    orient(f);
    for(let j=0;j<=n;j++)box(f.len*j/n,h*.5,0,.061,h,.064,colour);
    for(const y of [.23,h-.09])box(f.len/2,y,0,f.len,.055,.057,colour);
    for(let j=1;j<n*9;j++)box(f.len*j/(n*9),h*.51,0,.018,h-.07,.028,colour);
    obstacle(f.len/2,0,f.len,.078,h);
    orient(world);
  }
  function lamp(x,z,a,h=9.45){
    local(x,z,a,()=>{
      rod(0,.04,0,0,h,0,.076,black);
      rod(0,.04,0,0,1.77,0,.122,black);
      box(0,1.31,.113,.113,.184,.022,silver);
      box(0,h-.18,.7,.092,.126,1.47,black);
      box(0,h-.18,1.56,.35,.151,.873,black);
      box(0,h-.27,1.58,.28,.042,.665,0xfff6cb);
      obstacle(0,0,.21,.23,h);
    });
  }
  function bollard(x,z){
    rod(x,.03,z,x,.985,z,.081,galv);
    rod(x,.878,z,x,.963,z,.084,ochre);
    obstacle(x,z,.152,.152,.984);
  }
  function bin(x,z){
    post(x,.54,z,.357,1.07,black);post(x,1.039,z,.37,.051,0x555653);
    for(const a of [0,pi])local(x,z,a,()=>{
      box(0,.881,.332,.327,.181,.092,0x161818);
      face(0,.586,.367,.351,.089,art.text('LITTER'),cream);
    });
    obstacle(x,z,.643,.642,1.12);
  }
  function signal(x,z,a,active,walk=true){
    local(x,z,a,()=>{
      rod(0,0,0,0,3.72,0,.061,steel);
      rod(0,.056,0,0,1.405,0,.082,black);
      box(0,3.29,.146,.437,1.232,.154,0xc5cac6);
      box(0,3.28,.195,.377,1.183,.19,0x131b1d);
      for(let i=0;i<3;i++){
        const y=3.647-i*.361;
        solid(disc,0,y,.294,.128,.128,1,i===active?[0xff5038,0xffb248,0x34ef9d][i]:0x323535);
        box(0,y+.143,.39,.297,.032,.24,black);
        for(const s of [-1,1])box(.139*s,y+.058,.35,.023,.164,.166,black);
      }
      if(walk){
        box(.079,1.201,.134,.173,.406,.147,0xecb239);
        box(.079,1.2,.21,.142,.349,.021,0x232629);
        solid(disc,.078,1.117,.228,.039,.039,1,silver);
        box(.079,1.291,.229,.103,.043,.018,0xffb04a);
        local(0,0,pi/2,()=>{
          box(0,2.05,.102,.26,.458,.151,black);
          solid(disc,0,2.14,.182,.052,.052,1,active===2?0xf5533a:0x4eb899);
        });
      }
      obstacle(0,0,.184,.219,3.94);
    });
  }
  orient(world);
  for(const [x,z,a,c] of [
    [340.18,20.05,-1.56,0],[345.42,31.97,1.58,0],[350.06,10.21,pi+.03,2],
    [361.01,11.54,pi+.04,2],[361.48,17.57,.06,2],[372.05,12.71,.09,2],
    [349.46,46.54,pi+.06,2],[359.64,43.44,pi+.06,2],[359.49,51.34,.07,2],
    [370.11,51.44,.05,2],[378.96,41.37,.95,0],[388.26,30.6,.53,0],
    [371.89,22.47,-1.439,0]
  ])signal(x,z,a,c);
  for(const [x,z,a] of [[371.27,44.12,-2.65],[382.17,46.77,-2.83],[345.24,19.98,-1.67]]){
    local(x,z,a,()=>{
      rod(0,0,0,0,3.11,0,.048,steel);
      box(0,2.693,.062,.617,.814,.063,steel);
      face(0,2.693,.101,.606,.805,art.zone);obstacle(0,0,.111,.122,3.19);
    });
  }
  for(const [x,z,a] of [[359.7,53.31,.039],[360.68,19.35,.086],[360.89,9.62,pi]]){
    local(x,z,a,()=>{
      box(0,.65,0,.393,1.18,.267,black);
      box(0,.657,.139,.326,1.067,.03,0xffd043);
      solid(disc,0,.924,.16,.144,.144,1,0x264593);
      m.piece(0,.938,.176,.037,.173,.015,cream,-.71);
      box(.04,.877,.183,.091,.025,.023,cream);
      obstacle(0,0,.41,.3,1.24);
    });
  }
  for(const z of [-77.9,-50.33,-19.16,16.11]){
    const x=groveX(z);
    // The west kerb sweeps inwards ahead of the junction.
    lamp(z===16.11?349.12:x-10.86,z,1.64);
    if(z!==16.11)lamp(x+10.65,z+3.24,-1.46);
  }
  for(const args of groveLamps)lamp(...args);
  for(const [u,v] of [[18.74,-5.99],[59.29,6.06],[96.58,3.93],[118.54,-3.87],
    [121.31,3.96],[149.3,-3.9],[178.26,2.97],[185.84,-5.29]])
    lamp(...smith.xy(u,v),smith.angle+(v>0?pi:0),8.21);
  for(const [x,z,a] of [[376.07,23.41,-.389],[389.43,30.95,-.58],
    [465.81,94.03,.01],[497.92,93.62,-.54],
    [510.23,134.44,-1.31]])lamp(x,z,a,8.49);
  for(const [x,z] of [[389.48,-35.94],[427.14,-27.91],[470.16,50.36],[501.73,69.22]]){
    rod(x,.06,z,x,6.34,z,.074,black);box(x,6.34,z,.42,.17,.421,black);
    box(x,6.17,z,.32,.139,.321,cream);obstacle(x,z,.161,.161,6.49);
  }
  for(const [x,z] of [[429.04,20.29],[463,42.1]])plazaLight(m,x,z,-.413);
  // CCTV mast on the paved nose at the corner of Grove Street.
  local(378.95,19.41,.74,()=>{
    post(0,.72,0,.265,1.43,black);rod(0,0,0,0,7.64,0,.101,black);
    for(const a of [0,pi/2,pi])local(0,0,a,()=>{
      box(0,7.13,.32,.087,.079,.651,steel);box(0,7.1,.689,.174,.159,.355,silver);
      box(0,7.1,.869,.126,.099,.021,black);
    });
    obstacle(0,0,.56,.55,7.7);
  });
  for(const [x,z] of [[377.74,22.99],[380.06,24.05],[396.26,35.18],[397.75,35.73],
    [399.38,36.25],[400.88,36.73],[402.36,37.21],[403.85,37.71],[405.37,38.22],[406.84,38.67],
    [442.83,57.01],[444.51,55.61],[446.15,54.2],[447.84,52.8]])bollard(x,z);
  for(const q of [[379.11,23.61],[396.41,20.22],[371.59,50.21],[449.31,57.13],[393.04,-44.51],[345.64,34.98]])bin(...q);
  finish('Grove Street · signals, push buttons, signs and lanterns',196);

  // Silver slatted seat modules along the curve. The backs of the
  // shorter seats face the pavement, so they look out across the square.
  function bench(x,z,a,w=2.29,back=true,wood=false){
    local(x,z,a,()=>{
      const slat=j=>wood?[0xf4e2d5,0xfff6eb,0xedd4bb][j%3]:[silver,galv,0xbdbdb7][j%3];
      const timber=wood?mat.timber:undefined;
      box(0,.244,0,w-.21,.375,.56,0x484b4d);
      for(let j=0;j<6;j++)box(0,.487,(j-2.5)*.103,w,.069,.085,slat(j),timber);
      for(const s of [-1,1])for(let j=0;j<4;j++)
        box(0,.141+j*.091,.301*s,w,.065,.055,slat(j),timber);
      if(back)for(let j=0;j<4;j++)box(0,.566+j*.095,-.309,w,.072,.061,slat(j),timber);
      for(const s of [-1,1]){
        const u=s*(w*.5-.177);
        if(back)box(u,.68,-.346,.055,.438,.044,steel);
        box(s*(w*.5-.064),.269,0,.043,.428,.57,steel);
        rod(u,.51,-.277,u,.703,-.26,.028,steel);
        rod(u,.703,-.26,u,.703,.224,.028,steel);
        rod(u,.703,.224,u,.51,.249,.028,steel);
      }
      contact(0,.06,.29,w,.497);sit(0,.526,.018,w-.25);
      obstacle(0,-.018,w,.615,back?.872:.53);
    });
  }
  squareSeats.forEach(([x,z],i)=>bench(x,z,i===4?-1.05:-.389,2.27,false));
  bench(388.52,4.15,1.975,2.36,true,true);
  bench(393.74,7.97,pi-.07,2.51,true,true);
  const lip=line(squareBeds[0][0],squareBeds[0][1]);
  bench(...lip.xy(lip.len/2,-.411),lip.angle+pi,4.84,true,true);
  bench(431.65,-31.65,pi/2,2.37);
  for(const [x,z] of [[402.51,8.42],[407.23,10.01],[411.77,11.52]]){
    post(x,.092,z,.35,.115,0x48443e);
    post(x,.302,z,.405,.329,0x8b8b85);
    post(x,.463,z,.422,.035,0x5d5c59);
    post(x,.496,z,.417,.047,0xc7b294);
    for(let j=-4;j<=4;j++){
      const v=j*.087;
      box(x,.523,z+v,2*Math.sqrt(.417**2-(Math.abs(v)+.04)**2),.011,.078,0xffeddb,mat.timber);
    }
    contact(x,.044,z-.066,.805,.621);
    sit(x,.529,z);obstacle(x,z,.769,.769,.529);
  }
  // Cycle stands near the corner, and the park entrance railings.
  for(const [x,z,a,count] of [[395.54,3.57,-.17,5],[482.25,64.59,-.402,4],[456.02,94.21,.017,3],[438.24,109.43,.46,4]]){
    local(x,z,a,()=>{
      for(let j=0;j<count;j++){
        const u=j*1.067;
        for(const s of [-1,1])rod(u,.04,.417*s,u,.886,.417*s,.032,steel);
        rod(u,.886,-.417,u,.886,.417,.032,steel);
        obstacle(u,0,.089,.89,.896);
      }
      if(x===395.54||x===482.25)local(.23,0,pi/2,()=>m.storeBike?.());
    });
  }
  finish('Paddington Village · seating, bikes and railings',112);


  function bed(a,b,width,h,leaves=true){
    const f=line(a,b),w=f.len;
    orient(f);
    box(w/2,h*.5+.019,0,w,h,width,0x716f66);
    box(w/2,h+.042,0,w+.083,.108,width+.07,0xb4afa2);
    box(w/2,h+.109,0,w-.19,.037,width-.216,0x624f40);
    contact(w/2,.053,width*.5,w,.48);
    obstacle(w/2,0,w,width,h+.16);
    if(leaves){
      for(let j=.4;j<w;j+=.45)for(const s of [-1,1]){
        const v=s*width*(.09+rand()*.16),H=.164+rand()*.208;
        solid(bush,j,h+.17+rand()*.14,v,.36+rand()*.27,H,.201+rand()*.26,colours[Math.floor(rand()*6)],shrub);
      }
    }
    orient(world);
  }
  function hedge(a,b,h=1.29,w=.971){
    const f=line(a,b);
    orient(f);const count=Math.ceil(f.len/.696);
    box(f.len/2,.183,0,f.len,.282,w,0x777365);
    for(let i=0;i<count;i++){
      const s=f.len/count;
      box(s*(i+.5),h*.5+.218,0,s+.015,h+rand()*.091,w-.074+rand()*.061,
        [0x688347,0x4f763e,0x5e7d3e,0x5a803a][i%4],shrub);
    }
    obstacle(f.len/2,0,f.len,w,h+.24);
    contact(f.len/2,.054,w*.46,f.len,.757);
    orient(world);
  }
  squareGardens(T,m,shrub);
  bed([458.81,47.49],[462.64,49.16],1.36,.26);
  bed([466.57,46.82],[474.14,50.01],1.84,.25);
  bed([483.97,54.18],[489.91,56.72],1.98,.32);
  bed([495.86,61.6],[506.11,65.62],1.44,.27);
  bed([377.14,-76.79],[382.67,-81.85],2.44,.38);
  bed([384.51,-83.33],[393.38,-84.68],2.63,.52);
  bed([394.84,-47.03],[403.82,-45.48],1.98,.467);
  bed(...garageBed,1.28,.3);
  // Open grilles around the smaller trees leave the pedestrian line clear.
  for(const [x,z] of [[396.25,30.91],[392.92,24.72],[390.14,19.07],[383.15,-8.41],
    [384.25,-15.82],[385.61,-22.27],[502.71,62.12]]){
    local(x,z,-.413,()=>{
      box(0,.061,0,1.52,.077,1.49,0x504534);
      for(const s of [-1,1])for(let j=0;j<5;j++)box(s*(.275+j*.113),.098,0,.063,.031,1.37,0x50514b);
      for(const s of [-1,1])box(0,.086,s*.741,1.59,.099,.065,0x85817d);
    });
  }
  // Lawn and perimeter of the small animal practice, and the NMR hedge.
  hedge([344.6,-41.29],[348.91,-68.59],1.13,1.18);
  hedge([344.83,44.22],[344.38,61.03],1.24,1.454);
  hedge([344.32,63.38],[345.89,86.5],1.24,1.48);
  hedge([345.94,86.5],[346.48,100.64],1.22,1.44);
  fence([439.78,-77.68],[401.2,-84.09],1.09);
  fence([439.81,-77.68],[436.11,-52.71],1.127);
  // Each flight continues through a flat landing to a sloping apron.
  // Keep the top open and put the barriers along the sides of the drop.
  for(const [x,z,a,w,n,apron] of plazaSteps){
    const top=.153*n,bays=Math.ceil(w/1.47),run=apron-landingDepth;
    local(x,z,a,()=>{
      for(let j=0;j<n;j++){
        const h=.153*(n-j),v=-.78+j*.331;
        box(0,(h-.044)/2,v,w,h-.044,.331,0x898780);
        for(let k=0;k<bays;k++)
          box(((k+.5)/bays-.5)*w,h-.021,v,w/bays-.012,.046,.331,
            [0x858680,0x81817e,0x8d8c89][(j+k)%3]);
        box(0,h+.005,v+.13,w,.012,.048,0xeee7d3);
      }
      box(0,top/2,-(landingDepth+.9455)/2,w,top,landingDepth-.9455,0xaaa79c);
      local(0,0,-pi/2,()=>{
        m.profile([[-apron,0],[-landingDepth,0],[-landingDepth,top]],-w/2,w,0xaaa79c);
      });
      // Lay the same size flags on the sloped return as on the side path.
      const slope=Math.atan2(top,run);
      const paving=new T.PlaneGeometry(w,Math.hypot(run,top));
      const {uv,position}=paving.attributes;
      for(let j=0;j<position.count;j++)uv.setXY(j,position.getX(j),position.getY(j));
      paving.rotateX(-pi/2-slope);
      solid(paving,0,top/2+.007,-(apron+landingDepth)/2,1,1,1,0xe7e6dd,flags);
      for(let j=0;j<5;j++){
        box(0,top+.007,-1.592+j*.075,w-.42,.015,.041,0x706e68);
        box(0,.034,n*.331-.516+j*.075,w-.42,.015,.041,0x706e68);
      }
      for(let j=1;j<bays;j++)
        box(w*(j/bays-.5),top+.002,-(landingDepth+.9455)/2,.014,.006,landingDepth-.9455,0x797971);
      for(const side of [-1,1]){
        const u=side*(w/2-.068);
        const end=.331*n-.72;
        obstacle(u,(end-apron)/2,.092,end+apron,.98+top);
        for(const h of [.454,.974]){
          rod(u,top+h,-.9,u,top+h,-landingDepth,.037,steel);
          rod(u,top+h,-landingDepth,u,h,-apron,.037,steel);
        }
        for(let j=0;j<=6;j++){
          const d=-landingDepth-run*j/6,y=top*(1-j/6);
          rod(u,y,d,u,y+.974,d,.031,steel);
        }
        for(let i=1;i<=12;i++){
          const t=i/13;
          rod(u,.03,-.9+t*n*.331,u,top*(1-t)+.95,-.9+t*n*.331,.015,steel);
        }
        rod(u,.04,-.9,u,.974+top,-.9,.035,steel);
        rod(u,.04,.331*n-.72,u,1.071,.331*n-.72,.035,steel);
        rod(u,.974+top,-.9,u,1.071,end,.044,steel);
      }
    });
  }
  finish('Paddington Village · granite planters, clipped hedges and railings',191);
  paddingtonYards(T,m,mat,surfaces);
  // Fenced utility building facing the parking bays at the end of Elm Grove.
  local(521.86,92.34,-.386,()=>{
    box(0,3.88,0,22.15,7.76,9.21,0x897864,mat.brick);
    box(0,7.84,0,22.53,.24,9.58,0x49494a);
    face(0,3.577,4.62,13.86,6.524,art.fins);
    obstacle(0,0,22.15,9.2,7.93);
  });
  // Mark the extents of the tarmac behind the residence.
  patch([[493,69],[498.07,72],[493.97,88.7],[490.7,89.7]],.047,turf,0xd8dfbb);
  patch([[500.55,72.55],[527,66.26],[547.71,69.18],[543.02,83.54],[503,77.93]],.042,flags);
  for(const p of [[[502.37,80.22],[505.17,75.23],[516.45,79.88],[514.96,85.27]],
    [[497.69,91.24],[500.15,84.54],[505.37,87.93],[502.39,93.07]]]){
    patch(p,.045,turf);kerb([...p,p[0]]);
  }
  for(let i=0;i<9;i++)strip([498.42+2.49*i,71.4+i*.95],[497.8+2.49*i,73+i*.95],.086,.052,0xd7d4c5);
  finish('Paddington · eastern pedestrian link, service yards and hoarding');

  const sheet=new T.PlaneGeometry();
  for(const {x,z,yaw:a,name} of groveStops){
    local(x,z,a,()=>{
      box(0,.071,.04,4.62,.072,2.14,0xac9485);
      box(0,2.631,.025,3.93,.123,1.419,0x858d90);
      for(let i=-3;i<=3;i++)box(i*.594,2.701,.023,.05,.044,1.423,steel);
      box(0,2.571,-.64,3.91,.091,.094,black);
      box(0,2.43,.015,1.34,.046,.153,0xfff4cc);
      for(const side of [-1,1]){
        box(side*1.831,2.51,.022,.077,.19,1.409,0xe0ae37);
        box(side*1.833,1.349,-.218,.069,.049,.799,steel);
      }
      box(-1.195,1.707,-.559,.77,.611,.05,black);
      solid(sheet,-1.195,1.707,-.528,.732,.563,1,cream,signs.material,signs.times);
      for(const u of [-1.29,-.43,.43,1.29]){
        box(u,.71,-.31,.046,.29,.042,steel);
        box(u,.84,-.297,.045,.049,.413,steel);
      }
      box(0,2.523,.71,3.87,.182,.046,0xebc342);
      for(const u of [-1.832,0,1.832])box(u,1.304,-.61,.071,2.59,.075,steel);
      m.glass(0,1.36,-.613,3.63,2.22);
      box(0,1.363,-.576,3.71,.038,.023,cream);
      box(0,.523,-.29,2.814,.093,.388,0xd6ad4b);
      for(const u of [-1.19,1.19])box(u,.29,-.32,.065,.5,.068,steel);
      obstacle(0,-.41,3.74,.53,2.63);
      sit(0,.569,-.25,2.8);
      post(2.49,1.304,.04,.054,2.608,steel);
      obstacle(2.49,.04,.129,.129,3.16);
      box(2.49,2.898,.04,1.128,.61,.063,0xeec338);
      for(const a of [0,pi])local(2.49,.04,a,()=>{
        face(0,3.014,.044,.97,.188,art.text('BUS STOP'),black);
        face(0,2.789,.044,1.02,.148,art.text(name),black);
      });
    });
  }
  // Service doors, guard rails and low buildings beyond the energy centre.
  orient(line([467.2,170.5],[510.1,148.7]));
  box(23.26,1.78,2.06,33.61,3.56,4.13,0x616a71);
  for(let i=0;i<3;i++){
    face(11.67+i*9.51,1.71,4.139,7.34,2.893,art.fins);
    box(11.67+i*9.51,3.3,4.231,.547,.116,.251,cream);
  }
  obstacle(23.26,2.06,33.61,4.13,3.56);
  orient(world);
  for(let i=0;i<5;i++){
    const u=394.44+i*32.71;
    lamp(u,[-95.2,-90.2,-84.4,-78,-74.6][i],-pi,10.69);
  }
  // The buildings across the lane remain visible beyond the car park.
  for(const [x,z,a,w,d,h,col] of [
    [500.17,210.62,-1.037,24.51,12,11.46,0xb16d51],
    [508.73,200.54,-.531,48.6,11.6,10.81,0x9f624b]
  ])local(x,z,a,()=>{
    box(0,h/2,0,w,h,d,col,mat.brick);
    box(0,h+.17,0,w+.47,.342,d+.51,0x4b4a4a);
    const count=Math.floor(w/3.46);
    for(let j=0;j<count;j++){
      const u=w*((j+.5)/count-.5);
      face(u,h*.495,d/2+.01,1.67,h-.973,art.window[j%7]);
      box(u,h-.28,d/2+.102,2.14,.112,.33,0x6d6258);
      if(j%3===0)box(u,h+.679,0,.6,1.24,.79,col);
    }
  });
  finish('Grove Street shelters and south end of Smithdown Lane',234);

  smithdownSigns(T,m,mat,signs);

  // Face the two mapped North View rows, leaving the alley between them.
  // The existing skyline volumes supply the rear walls.
  const roof=new T.BoxGeometry(1,1,1);
  for(const [a,b,count] of [[[656.1,-65.4],[611.1,-64.7],10],[[679.7,-67.7],[658.4,-67.5],5]]){
    const row=line(a,b),w=row.len/count;
    orient(row);
    for(let i=0;i<count;i++){
      const x=(i+.5)*w,side=i%2?1:-1;
      box(x,3.46,.11,w,6.92,.54,[0x97503e,0xa35c46,0x89493b][i%3],mat.brick);
      for(const y of [1.65,4.81]){
        face(x-.75*side,y,.4,1.51,1.88,art.window[i%7]);
        box(x-.75*side,y-.97,.44,1.69,.11,.21,cream);
      }
      const door=x+1.08*side;
      box(door,1.21,.4,1.07,2.42,.11,i%2?0x273c45:0x542827);
      face(door,4.81,.41,.93,1.88,art.window[(i+1)%7]);
      box(door,.14,.61,1.32,.27,.68,galv);
      box(x,6.85,.41,w,.2,.24,cream);
      for(const sign of [-1,1]){
        const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),sign*.367);
        solid(roof,x,7.86,-4+sign*2.39,w,.16,5.17,0x514f52,undefined,null,q);
      }
      if(i%2===0)box(x+w/2,9.05,-4,.79,1.85,1.1,0x86473a,mat.brick);
    }
  }
  finish('North View terraced frontage',465);

}
