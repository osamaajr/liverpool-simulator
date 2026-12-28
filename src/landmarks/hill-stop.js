import {line} from './exterior.js';
import {rng} from '../geom.js';

const iron=0x23282a,yellow=0xf4c526,silver=0xa1a29d;
const pi=Math.PI;
export const hillStop={id:'2800S42040A',station:45.12,offset:-5.64};

export const hillEast=line([267.2,29.8],[355.6,26.5]);
// The flag, canopy and passenger seats share an origin. The NaPTAN
// location is the boarding point, not the centre of the canopy.
export const cage=[24.12,47.06];
export const layby=[[33.22,4.089],[36.37,6.146],[56.25,6.146],[59.52,4.089]];
const atHill=points=>points.map(p=>hillEast.xy(...p));
export const hillStopMap=[
  [atHill(layby),'#fffffb'],
  [atHill([[cage[0],-4.12],[cage[1],-4.12],[cage[1],-1.46],[cage[0],-1.46]]),'#c89483'],
  [atHill([[-1.71,-.76],[1.71,-.76],[1.71,.76],[-1.71,.76]].map(([u,d])=>[u+hillStop.station,d+hillStop.offset])),'#526977']
];

// This stop has a short flat yellow canopy. The larger, barrel-vaulted
// shelter against Crown Place belongs to the other direction.
export function hillFurniture(T,m,mats){
  const {box,solid,rod,glass,obstacle,local,sit}=m;
  const page=new T.PlaneGeometry(),flat=new T.PlaneGeometry().rotateX(-pi/2);
  const g=mats.canvas(1024,1024),rand=rng(39819);
  function fill(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function text(s,x,y,size,w,c='#fcfcf6',align='left'){
    g.textAlign=align;g.textBaseline='middle';g.font='bold '+size+'px Arial';
    g.fillStyle=c;g.fillText(s,x,y,w);
  }
  const white='#f8f7ec',green='#006646',blue='#184b9f',ink='#272b31',gold='#f7cd22';
  function badge(s,x,y,c,w=57){
    fill(x,y,w,61,c);text(s,x+w/2,y+33,53,w-7,white,'center');
  }
  // Eastbound stack on its single offset square post.
  fill(0,0,610,902,ink);fill(6,6,598,890,white);
  badge('P',82,24,blue);text('Paddington Village',151,56,48,432,ink);
  fill(79,96,508,118,'#884833');text('Williamson Tunnels',97,158,46,386);
  g.strokeStyle=white;g.lineWidth=8;g.beginPath();g.arc(536,155,32,pi,2*pi);g.stroke();
  for(const x of [501,564])fill(x,155,8,32,white);
  fill(501,187,71,5,white);
  text('↑',11,113,106,65,ink);fill(0,232,608,5,ink);
  fill(101,248,479,387,green);fill(118,259,282,65,blue);
  text('(M6, M62)',127,294,49,263);
  for(const [i,s] of ['Manchester','Warrington','Royal Liverpool','University','Hospital'].entries())
    text(s,i>2?295:119,359+59*i,47,336,white,i>2?'center':'left');
  text('←',10,452,101,87,ink);badge('H',473,468,'#c83025',71);
  fill(456,547,106,59,'#bc3026');text('A&E',465,578,39,87);
  fill(0,647,608,5,ink);fill(18,661,456,219,green);
  text('Toxteth',28,688,48,321);text('Edge Hill',28,741,48,328);
  badge('H',33,793,blue,65);text("Liverpool Women's",109,792,42,351);
  text('Hospital',211,846,44,242);text('→',481,769,107,115,ink);
  // Old Liverpool plates, including the little stepped corners.
  for(const [i,s] of ['BROWNLOW','CROWN'].entries()){
    const y=4+i*198;
    fill(626,y,392,188,ink);fill(632,y+6,380,176,white);
    for(const j of [0,1]){
      fill(656,y+14+157*j,332,4,ink);fill(640+360*j,y+29,4,132,ink);
      for(const k of [0,1]){
        fill(640+345*j,y+27+133*k,19,4,ink);
        fill(656+329*j,y+14+147*k,4,15,ink);
      }
    }
    text(s,822,y+63,55,335,ink,'center');text(i?'STREET':'HILL',811,y+127,58,222,ink,'center');
    text('L7',944,y+141,24,35,'#962922');
  }
  fill(624,405,194,268,ink);fill(630,411,182,256,white);
  fill(630,411,182,58,gold);text('BUS STOP',720,442,33,168,ink,'center');
  text('Merseytravel',720,496,27,172,ink,'center');
  badge('M',691,518,ink);text('Crown Street',720,611,32,174,ink,'center');
  text('Brownlow Hill',720,645,24,167,ink,'center');
  fill(830,405,190,268,gold);fill(836,411,178,256,'#34373b');
  fill(851,462,147,167,white);text('Bus times',864,479,23,128,ink);
  for(let i=0;i<17;i++)fill(859,497+i*7,111+rand()*20,3,i%6?ink:blue);
  fill(626,688,388,66,gold);text('merseytravel',820,721,48,361,ink,'center');
  text('STOP',742,829,104,207,white,'center');
  text('BUS',940,829,104,158,white,'center');
  text('LOADING ONLY',514,956,122,986,white,'center');
  const mat=new T.MeshLambertMaterial({map:mats.texture(g),alphaTest:.41,vertexColors:true});
  const rect=(x,y,w,h)=>[(x+1)/1024,1-(y+h-1)/1024,(w-2)/1024,(h-2)/1024];
  function sign(x,y,z,w,h,uv){
    solid(page,x,y,z,w,h,1,0xffffff,mat,uv);
  }
  local(26.61,-5.21,-pi/2,()=>{
    box(0,3.57,0,2.16,3.19,.091,0x737b7f);
    sign(0,3.57,.049,2.146,3.174,rect(0,0,610,902));
    for(let j=-2;j<=2;j++)box(0,3.57+j*.676,-.069,2.12,.078,.073,silver);
    box(.89,2.57,-.147,.191,5.04,.175,silver);
    obstacle(.89,-.147,.193,.175,5.08);
    obstacle(0,0,2.16,.097,5.17,1.975);
  });
  local(68.75,-10.14,0,()=>streetPlate(0));
  local(8.13,-9.54,-2.198,()=>streetPlate(1));
  function streetPlate(i){
    for(const x of [-.759,.759])box(x,.559,-.022,.047,1.049,.062,iron);
    sign(0,.771,.031,1.496,.716,rect(626,4+i*198,392,188));
    box(0,.771,-.014,1.527,.731,.073,iron);
    obstacle(0,0,1.562,.117,1.16);
  }

  // Weathered red surfacing below the yellow cage and stencil.
  const base=mats.canvas(1024,128);
  const im=base.createImageData(1024,128);
  for(let i=0;i<im.data.length;i+=4){
    const x=(i/4)%1024,z=Math.floor(i/4096);
    const wear=Math.cos(x*.084+Math.sin(z*.135))+Math.sin(x*.046+z*.13)+Math.cos(z*.27)
      +Math.sin(.023*x+.4*Math.sin(z*.09))+Math.cos(.051*z+.025*x);
    const track=Math.abs(Math.abs(z-63)-35);
    const scuff=Math.max(0,1-track/10)*(79+27*Math.sin(x/13));
    const a=rand()*41+Math.max(0,wear)*4;
    im.data[i]=121+a;im.data[i+1]=59+a;im.data[i+2]=52+a;
    im.data[i+3]=Math.max(0,Math.min(236,164+wear*22-91*rand()-scuff,Math.min(x,1023-x,z,127-z)*31));
  }
  base.putImageData(im,0,0);
  const paint=new T.MeshLambertMaterial({map:mats.texture(base),transparent:true,depthWrite:false});
  const mid=(cage[0]+cage[1])/2;
  solid(flat,mid,.044,-2.735,cage[1]-cage[0],1,2.613,0xffffff,paint,m.full);
  // Read in the direction of travel, one word per line.
  local(mid,-2.691,-pi/2,()=>{
    solid(flat,0,.056,-1.073,1.86,1,1.78,0xe9bc4c,mat,rect(626,760,225,133));
    solid(flat,0,.056,1.078,1.49,1,1.78,0xe9bc4c,mat,rect(854,760,169,133));
  });
  local(49.118,9.132,pi,()=>{
    rod(0,.013,0,0,2.791,0,.043,silver);
    box(0,2.42,.066,.532,.819,.048,iron);
    box(0,2.42,.094,.497,.788,.019,0xf7f7ef);
    box(0,2.688,.109,.484,.237,.018,0xecc74d);
    box(-.117,2.444,.112,.163,.177,.014,0x2f548e);
    for(let j=0;j<4;j++)box(.002,2.296-.059*j,.112,.352-.019*(j%2),.026,.017,iron);
    obstacle(0,0,.112,.112,2.83);
  });
  local(48.59,3.392,pi,()=>solid(flat,0,.055,0,7.74,1,.809,0xe5e1d2,mat,rect(0,902,1024,120)));
  local(hillStop.station,hillStop.offset,0,()=>{
    // Closed towards the traffic. The open rear and bench face the
    // lawn, leaving a passage behind the seats to the diagonal walk.
    const y=.151;
    for(const x of [-1.52,0,1.52]){
      box(x,y+1.166,.493,.062,2.33,.074,iron);
      box(x,y+2.262,0,.082,.077,1.48,iron);
    }
    for(const s of [-1,1]){
      glass(s*.76,y+1.17,.49,1.45,2.14,0x90b1b0);
      local(1.517*s,0,s*pi/2,()=>{
        glass(0,y+1.197,0,.995,2.086);
        for(const h of [.235,.949,2.204])box(0,y+h,0,1.062,.052,.07,h===.949?yellow:iron);
        box(s*.502,y+1.166,0,.073,2.33,.074,iron);
        obstacle(0,0,1.06,.083,2.47);
      });
    }
    for(const h of [.231,.945,2.185])box(0,y+h,.486,3.109,.059,.086,h===.945?yellow:iron);
    box(0,y+2.33,0,3.418,.109,1.528,0x525557);
    for(const s of [-1,1]){
      rod(-1.696,y+2.31,s*.77,1.696,y+2.31,s*.77,.079,yellow);
      box(1.693*s,y+2.318,0,.087,.155,1.514,yellow);
      box(.948*s,y+.26,.185,.075,.49,.209,iron);
    }
    box(0,y+.464,.193,2.16,.084,.365,yellow);
    for(const x of [-1.52,1.52])box(x,.118,-.496,.09,.192,.091,iron);
    for(const side of [0,pi])local(0,0,side,()=>{
      box(0,y+2.342,.824,3.447,.173,.041,yellow);
      sign(0,y+2.343,.851,1.079,.159,rect(626,688,388,66));
    });
    for(const x of [-1.52,0,1.52])box(x,y+.088,.493,.145,.25,.139,iron);
    for(const x of [-.74,0,.74])box(x,y+.431,.182,.031,.091,.386,iron);
    box(.83,y+1.527,.541,.843,1.147,.089,iron);
    sign(.83,y+1.527,.589,.802,1.112,rect(830,405,190,268));
    local(.83,.485,pi,()=>sign(0,y+1.527,.026,.793,1.103,rect(830,405,190,268)));
    box(1.91,.533,-.384,.168,.981,.172,0xc7c4bb);
    box(1.91,.994,-.384,.173,.065,.177,0x999a92);
    obstacle(1.91,-.384,.17,.17,1.04);
    local(-1.39,.444,-pi/2,()=>{
      box(0,y+2.573,0,.043,.594,.049,iron);
      box(0,y+2.823,0,.439,.626,.042,iron);
      for(const a of [0,pi])local(0,0,a,()=>sign(0,y+2.823,.026,.429,.608,rect(624,405,194,268)));
    });
    obstacle(0,.49,3.067,.095,2.48);
    obstacle(0,.192,2.159,.371,y+.511);
    sit(0,y+.507,.182,2.11,0);
  });
}
