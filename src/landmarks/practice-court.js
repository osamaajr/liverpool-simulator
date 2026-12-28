import {line} from './exterior.js';
import {rng} from '../geom.js';
import {clinicDrive,clinicWalk,clinicApproach,yardApron,bays,accessible,front,bayWidth,bayDepth,aisle} from './grove-court-plan.js';

const white=0xd9d8cb,yellow=0xe2c476,grey=0x92999a,iron=0x3f4444;
const blue=0x255289;

export function practiceCourt(T,m,mat,{patch,strip,tar,turf,paint,kerb,shrub,signs}){
  const {local,box,post,solid,rod,contact,obstacle,finish}=m;
  const rand=rng(89951),card=new T.PlaneGeometry();
  // Large, warm grey square slabs outside the entrance. Their joints follow
  // the front of the building rather than the north-south campus grid.
  const g=mat.canvas(512,512);
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
    const x=i*64,y=j*64,v=183+rand()*12;
    g.fillStyle='#928c82';g.fillRect(x,y,64,64);
    g.fillStyle='rgb('+[v+8,v+2,v-7]+')';g.fillRect(x+1,y+1,63,63);
    g.fillStyle='#f0ede477';g.fillRect(x+1,y+1,63,1.4);
    for(let k=0;k<520;k++){
      g.fillStyle=k%2?'#2c262119':'#fffff52b';
      g.fillRect(x+rand()*64,y+rand()*64,1.16,1.59);
    }
  }
  const stone=new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true});
  stone.userData.uv=true;stone.map.repeat.setScalar(1/4.8);stone.map.rotation=bays.angle;
  const drive=clinicDrive;
  // The Grove Street path forks at the directory. One branch continues
  // past the railway, the other widens out to meet the cycle hoops.
  patch([[367.76,117.32],[370.9,115],[372.34,81.79],[391.78,82.21],
    [395.59,93.08],[401,122],[390,131],[368.4,127.5]],.047,turf,0xc1d698);
  patch(clinicWalk,.072,stone,0xedece7);
  patch(clinicApproach,.075,stone);
  patch(drive,.061,tar,0xeae9e4);
  patch(yardApron,.062,tar,0xdadad6);
  kerb(drive.slice(1,7));kerb(drive.slice(7,14));kerb(drive.slice(14));
  kerb(yardApron.slice(3,6));
  // Continue the narrow pavement round the corner, between the building
  // and the island. Leave the accessible transfer area flush.
  kerb(drive.slice(0,2));
  kerb([drive.at(-1),bays.xy(0,7.05)]);
  kerb([bays.xy(0,4.94),drive[0]]);
  const pavement=[[373.8,124],[379.98,125.84],[378.14,132.97],[375.03,133.33],[372.5,129.76]];
  patch(pavement,.077,stone);
  const stripes=(u,z,w,d)=>{
    for(let t=.15;t<w+d;t+=.62){
      const a=Math.max(0,t-d),b=Math.min(t,w);
      strip([u+a,z+t-a],[u+b,z+t-b],.073,.078,yellow);
    }
  };
  function wheelchair(x,z){
    const arc=t=>[x+.53*Math.cos(t),z+.53*Math.sin(t)];
    for(let j=0;j<18;j++)strip(arc(.33+j*.275),arc(.33+(j+1)*.275),.096,.085,yellow);
    post(x-.164,.084,z-1.006,.178,.013,yellow);
    strip([x-.136,z-.783],[x+.002,z-.11],.12,.085,yellow);
    strip([x-.09,z-.54],[x+.393,z-.54],.11,.085,yellow);
    strip([x-.046,z-.132],[x+.612,z-.132],.122,.085,yellow);
    strip([x+.552,z-.162],[x+.83,z+.411],.119,.086,yellow);
    strip([x+.76,z+.398],[x+.99,z+.284],.109,.086,yellow);
  }
  local(...bays.xy(0,0),bays.angle,()=>{
    // Two 2.52 x 4.80 m spaces on the building side, including the
    // shared transfer strip. The third, unmarked space is a standard bay.
    for(const x of accessible){
      stripes(x-aisle,front,aisle,bayDepth);
      for(const edge of [x-aisle,x,x+bayWidth])paint(edge,front+bayDepth/2,.088,bayDepth,.082,yellow);
      for(const z of [front,front+bayDepth])paint(x+(bayWidth-aisle)/2,z,bayWidth+aisle,.084,.08,yellow);
      wheelchair(x+bayWidth/2,front+3.67);
    }
    stripes(0,front+bayDepth,7.64,aisle);
    paint(3.82,front+bayDepth+aisle,7.64,.082,.081,yellow);
    for(const x of [0,7.64])paint(x,front+bayDepth+aisle/2,.08,aisle,.082,yellow);
    paint(10.11,front+bayDepth/2,.082,bayDepth,.081,white);
    for(const [x,n,w,z] of [[0,5,2.505,14.06],[13.89,2,2.53,14.28]]){
      for(let i=0;i<=n;i++)paint(x+w*i,z,.084,4.81,.078,white);
      paint(x+w*n/2,z+2.37,n*w,.088,.079,white);
    }
    paint(13.21,14.396,1.246,4.72,.073,0xc4c0b3);
    for(let i=0;i<6;i++)paint(13.21,12.4+i*.796,1.26,.021,.077,grey);
    // Blister tiles and the flush section between the two kerb runs.
    paint(-.42,6,.84,2.09,.085,0xd6b376);
    for(let i=0;i<10;i++)for(let j=0;j<24;j++)
      box(-.789+.081*i,.09,5.061+.081*j,.03,.009,.03,0xe6c590);
    for(let i=0;i<=5;i++)paint(-.42,4.995+i*.399,.838,.013,.093,grey);
    paint(-.42,6,.013,2.03,.093,grey);
    // Short row of Sheffield stands faces the accessible bays.
    for(let i=0;i<3;i++){
      const z=2.2+1.02*i;
      for(const s of [-1,1]){
        post(-.99+s*.424,.455,z,.032,.782,grey);
        post(-.99+s*.424,.094,z,.087,.043,iron);
        for(let j=0;j<4;j++){
          const p=k=>[-.99+s*(.293+.131*Math.cos(k*Math.PI/8)),.845+.131*Math.sin(k*Math.PI/8),z];
          rod(...p(j),...p(j+1),.032,grey);
        }
      }
      rod(-1.29,.976,z,-.69,.976,z,.032,grey);
      obstacle(-.99,z,.917,.074,.99);
    }
    for(const x of [1.32,5.14]){
      post(x,1.01,1.34,.031,1.9,grey);
      box(x,1.73,1.34,.353,.52,.041,white);
      box(x,1.8,1.368,.328,.349,.023,blue);
      box(x+.005,1.536,1.368,.253,.027,.022,blue);
      m.ellipse(x-.027,1.779,1.385,.086,.086,white);
      box(x-.039,1.829,1.39,.023,.129,.011,white);
      box(x+.02,1.796,1.391,.13,.021,.012,white);
      rod(x+.08,1.79,1.39,x+.119,1.706,1.39,.012,white);
      box(x-.04,1.916,1.389,.042,.044,.011,white);
      obstacle(x,1.34,.08,.08,2);
    }
    for(const z of [3.58,9.54]){
      const x=z<5?4.39:.53;
      paint(x,z,.454,.358,.083,iron);
      for(let i=-3;i<=3;i++)paint(x+i*.057,z,.026,.316,.088,0x727476);
    }
  });
  for(const x of [391.2,394.44,397.69])
    strip([x-1.44,110.43],[x+1.39,115.12],.072,.082,0xbcb8ae);
  for(const z of [119.25,126.35,133.49])paint(398.07-(z-119)*.075,z,2.12,.077,.079,white);
  // Darker repairs and gratings along the eastern kerb and driveway.
  for(const [x,z,a] of [[394.61,122.74,1.53],[394.24,131.05,1.53],[406.6,139.38,-.226],
    [418.99,147.52,-.226],[388.04,135.14,-.279]]){
    local(x,z,a,()=>{
      paint(0,0,.713,.516,.071,0x646562);
      paint(0,0,.53,.389,.077,0x343a39);
      for(let j=-3;j<=3;j++)paint(j*.067,0,.026,.342,.081,0x737875);
    });
  }
  // The open asphalt runs into a fenced service compound at the rear.
  for(const [x,z,a] of [[395.16,132.1,1.52],[394.11,117.51,1.59],[401.51,145.29,-.25],[374.07,142.01,-.27]]){
    local(x,z,a,()=>{
      post(0,2.06,0,.061,4.07,iron);
      post(0,.398,0,.088,.74,iron);
      box(0,4.11,.07,.33,.111,.58,iron);
      box(0,4.046,.079,.279,.023,.491,0xefeddd);
      obstacle(0,0,.152,.152,4.2);
    });
  }
  local(368.24,141.09,-1.87,()=>{
    box(0,1.071,0,1.18,1.96,.143,0x244987);
    solid(card,0,1.71,.076,1.16,.68,1,0xffffff,signs.material,signs.practice);
    box(0,.844,.076,.942,.983,.021,0xadb4b7);
    box(0,.844,.089,.871,.906,.022,0x7b8283);
    for(const s of [-1,1])post(s*.49,.166,0,.046,.31,iron);
    obstacle(0,0,1.18,.162,2.08);
  });
  finish('Grove Street · practice drive, parking and footpath',250);
  // Low red and green shrubs in the inside curve, with a narrow planted
  // screen beside the parallel spaces. Keep the diagonal shortcut open.
  const crown=new T.IcosahedronGeometry(1,0);
  const leaf=new T.OctahedronGeometry(1);
  function plant(a,b,d,h,colors){
    const f=line(a,b);
    local(...a,f.angle,()=>{
      box(f.len/2,.057,0,f.len,.063,d*.86,0x554234);
      contact(f.len/2,.092,-d*.57,f.len,d*1.23);
      for(let j=0;j<f.len;j+=.46){
        for(const s of [-1,1]){
          const r=.68+.49*rand(),k=Math.floor(rand()*colors.length);
          const x=j+.21,z=d*s*(.086+.165*rand());
          solid(crown,x,h*.327*r+.115,z,.56*r,h*.444*r,.387*d,colors[k],shrub);
          for(let i=0;i<4;i++){
            const v=z+s*d*(.09+.22*rand()),u=x+.46*rand()-.23;
            const t=h*r*(.49+.34*rand())+.097;
            solid(crown,u,t,v,.152+.178*rand(),.12+.174*rand(),.23,colors[(k+i)%colors.length],shrub);
            for(let a=0;a<3;a++){
              const X=u+.28*rand()-.14,Z=v+s*(.02+.116*rand());
              solid(leaf,X,t+.153+.079*rand(),Z,.049,.082,.054,colors[(i+a)%colors.length]);
            }
          }
        }
      }
      obstacle(f.len/2,0,f.len,d*.82,h);
    });
  }
  const hedge=[0xa2bd7a,0xb7c590,0x7e994f,0xd4d3a6],copper=[0xe1895e,0xcb6742,0xc8845a,0x8c934c];
  plant([373.09,124.8],[371.54,128.95],2.38,1.36,copper);
  plant([371.67,129.54],[373.43,133.25],1.94,1.03,hedge);
  plant([373.45,133.66],[372.46,137.73],2.12,1.28,copper);
  plant([372.14,137.68],[369.73,140.12],1.28,.61,hedge);
  plant([401.72,112.23],[401.13,122.48],1.54,1.31,hedge);
  plant([401.01,122.73],[400.18,130.72],1.66,.95,hedge);
  finish('Veterinary Practice · entrance planting and lane screen',165);
}
