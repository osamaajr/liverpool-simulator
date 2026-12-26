import {at,span,rows,link,service,westExit,lowerLane,southTurn,wardDrive,labs,bearing} from './brownlow-street-plan.js';
import {along} from './dover-plan.js';

const white=0xe8e4d6,yellow=0xefc347;
export function brownlowPaving(p){
  const {fill,strip,mark,edge,tar,flags,setts,stone,pavers}=p;
  const band=(a,b,l,r,mat,h,col)=>fill(span(a,b,l,r),mat,h,col,bearing);
  const paint=(a,b,col=white,w=.085)=>mark(a,b,w,col,.061);
  const length=(d,a,b,...args)=>paint(at(a,d),at(b,d),...args);
  const across=(z,l,r,...args)=>paint(at(z,l),at(z,r),...args);
  // Flags to the building lines, with a narrow channel in front of the kerbs.
  // Use the actual corners here: both laboratory frontages diverge from the road.
  fill([[-107.5,-239.5],at(-240.05,6.9),[-96.6,-200.9],[-87,-196],at(-184,7),
    [-112,-184.3]],flags,.027,0xc4c1bf);
  fill([[-116.1,-177.7],at(-178,-1),at(-96,-1),[-121.3,-101.8],
    [-117.9,-146.5],[-118,-148.8]],flags,.026,0xf3f0ec);
  fill(link,tar,.031);
  strip([-111,-181.32],[-168.75,-185.42],4.35,tar,.037,0xe3e2e2);
  strip([-116.1,-178.09],[-155.5,-179.31],1.42,flags,.04);
  edge([[-112.8,-183.73],[-166.64,-188.03]]);
  fill([at(-199,1),[-96.6,-200.9],[-67.5,-197.9],[-67.93,-193],[-87.4,-194.4],
    [-87.63,-186.1],at(-186,5)],pavers,.032,0xd5ccc2);
  fill([at(-188,2),[-87.6,-188.9],[-86.98,-189.15],[-88.3,-170.15],[-88.5,-167.6],
    [-94.3,-168],[-95.42,-150.9],at(-150,2)],flags,.028,0xccc9c1);
  // Visitor aisle and the angled bays by LSTM.
  band(-239.99,-87.6,-2.92,2.92,tar,.042,0xefedef);
  fill([at(-210,-2.87),at(-206.03,-7.54),at(-184.12,-7.54),at(-179,-2.87)],tar,.034);
  band(-177.75,-97,-7.81,-2.86,tar,.033,0xfdfaf8);
  band(-197.2,-153.96,2.86,8.24,tar,.034);
  for(const s of [-1,1]){
    const end=s===-1?-210:-197.2;
    edge([at(-239.8,s*2.87),at(end,s*2.87)],.179,.057);
    strip(at(-239.8,s*2.69),at(end,s*2.69),.225,setts,.05,0xb2b1ae);
    for(const d of [2.38,2.57])length(s*d,-239.78,end,yellow,.084);
    for(const z of [-218.01,-215.32])across(z,s*.15,s*2.48,white,.083);
    band(-217.68,-215.63,s*2.98,s*4.16,pavers,.052,0xe4ba8e);
    for(let j=0;j<7;j++)across(-217.52+.28*j,s*3.09,s*4.03,0xd4a57e,.092);
  }
  for(let i=-3;i<=3;i++)length(i*.787,-217.82,-215.52,white,.407);
  edge([at(-210,-2.87),at(-206.03,-7.54),at(-184.12,-7.54)]);
  edge([at(-177.75,-7.81),at(-102.1,-7.81),at(-101.2,-8.58)]);
  edge([at(-197.2,2.87),at(-197.2,8.24),at(-154,8.24),at(-154,2.88)]);
  strip(at(-177.7,-7.57),at(-102,-7.57),.25,setts,.049,0xb3aea5);

  // Block D and the enclosed side court of Block C.
  fill([at(-154,2.84),[-95.38,-153.8],[-95.4,-150.9],[-87,-150.1],[-87.8,-139.2],
    [-84.4,-138.9],[-89.6,-136],[-100.3,-136.8],at(-134,2.84)],stone,.035);
  strip([-93.76,-150.6],[-99.33,-141.9],4.18,flags,.046,0xe1d6c7);
  fill([at(-139,2.8),[-100.3,-136.8],[-103,-99.8],at(-96,3)],flags,.028,0xdedbd2);
  fill(wardDrive,tar,.037,0xe3e2de);
  edge([...wardDrive,[-102.8,-101.9]]);
  strip([-91.82,-99.26],[-98.84,-99.8],.65,tar,.051);
  strip([-95.32,-103.22],[-95.86,-95.15],6.34,tar,.053);
  fill([[-89.6,-136],[-84.4,-138.9],[-86.4,-102.1],[-90.6,-102.4],[-91,-96.2],
    [-92.42,-99]],pavers,.026,0xd4cbc0);
  edge([at(-154,2.91),at(-98.64,2.91),at(-97,3.47),along(-105,-3.02)],.171,.054);
  for(const d of [2.42,2.6])length(d,-153.97,-98.56,yellow);
  for(let i=0;i<=6;i++){
    const z=-135.17+5.64*i,x=-89.7-(z+136)*.076;
    paint([x,z],[x-2.66,z-.22],0xc7c6bd,.072);
    if(i)paint([x-2.66,z-.22],[x-2.23,z-5.86],0xc7c6bd,.07);
  }

  // The route behind the two laboratory facades. The adjoining drive
  // crosses on the diagonal and the rear loading bay is a dead end.
  fill(service,setts,.024,0xb3a79a);
  fill(westExit,pavers,.025,0xd8cdbf);
  strip([-150.12,-126.97],[-152.41,-102.41],10.82,tar,.029,0xc9bfba);
  strip([-152.58,-96.7],[-176.93,-98.89],6.21,tar,.033,0xeeebe5);
  strip([-141.63,-129.01],[-143.78,-104.32],3.21,setts,.037,0xada7a4);
  strip([-155.02,-97.12],[-168.73,-98.36],4.97,tar,.045);
  strip([-156.44,-104.5],[-176.22,-101],2.11,stone,.04);
  edge([[-139.68,-103.21],[-158.93,-105.13],[-172.55,-103.24]]);
  edge([[-157.35,-130.52],[-159.65,-105.62]]);
  edge([[-164.82,-77.43],[-161.95,-87.44],[-161.55,-90.88]]);
  for(let i=0;i<5;i++)paint([-144.46-i*.479,-126.22+i*5.56],[-141.41-i*.479,-125.95+i*5.56],0xcdc1ac);
  fill([[-174.84,-186.31],[-155.53,-181.63],[-168.91,-166.06],[-176.1,-153.4]],stone,.021,0xafa897);
  strip([-166.67,-185.44],[-174.48,-185.98],2.11,flags,.052);
  strip([-174.34,-186.56],[-172.46,-158.38],2.31,pavers,.038);
  // Across Dover, continue the space between Hartley, Derby and Brodie
  // to the bend at the west end of the engineering lane.
  fill(labs,tar,.029);
  fill([[-124,-82.3],[-124.63,-78],[-128.9,-22.2],[-130.4,-13.6],[-159.4,-15.9],[-160,-8],
    [-117.89,-3.06],[-111.6,-2.7],[-112.7,-14.8],[-106.8,-70.9],[-106,-82.6],
    along(-105,3.04),at(-93,-1)],flags,.024,0xcdc7bd);
  strip([-155,-97.17],along(-105),5.99,tar,.043,0xeeeceb);
  strip([-155,-93.59],[-121.5,-90.59],1.25,flags,.049);
  edge([[-154.97,-94.22],[-122.63,-91.31],[-119.72,-88.91]]);
  edge([along(-105,3.04),at(-90.28,4.68),at(-88,3.21),at(-84,3.21)]);
  for(let i=0;i<3;i++){
    const x=-136.26+i*7.621;
    paint(along(x,-2.84),along(x+.23,-5.34));
  }
  for(const d of [-2.84,-5.34])paint(along(-136.26,d),along(-121.01,d));
  band(-89.9,-19,-7.91,3.17,setts,.031,0xd1ccc5);
  band(-89.17,-19,-2.53,2.76,tar,.044,0xe6e4e3);
  strip(at(-84,-2.51),at(-27,-2.51),.41,stone,.047,0xc3bfb6);
  edge([at(-82.95,-7.84),at(-25.3,-7.84)]);
  edge([at(-84,2.96),at(-19,2.96),[-112,-13.12]]);
  for(const s of [-1,1])for(const d of [2.17,2.35])length(s*d,-89,-82,yellow);
  fill([at(-20,-2.53),at(-20,2.76),[-114.59,-14.27],[-112,-12.96],
    [-112,-5.08],[-116,-5],[-116.43,-1.16],[-121.1,-1.52],[-121.16,-11.21],
    [-119.9,-13.1]],tar,.036);
  fill(lowerLane,flags,.026,0xc6c0b7);
  strip([-159.64,-12.39],[-119.42,-9.1],4.49,tar,.033);
  strip([-172.63,-13.81],[-159.61,-12.39],3.841,pavers,.034);
  edge([[-172.41,-11.81],[-159.83,-10.11],[-127.69,-7.56]]);
  fill(southTurn,pavers,.028,0xb1aaa4);
  strip([-117.72,-7.39],[-119.5,23.47],5.123,tar,.041,0xece9e4);
  strip([-117.65,-7.42],[-111.79,-7.01],5.12,tar,.043);
  strip([-119.5,23.47],[-175.51,29.57],5.11,tar,.042);
  edge([[-114.48,-4.96],[-115.91,19.84],[-116.59,24.66],[-119.25,26.1],[-175.47,32.03]]);
  for(let i=0;i<=9;i++){
    const x=-124.34-i*.172,z=-6.275+i*2.61;
    paint([x-2.36,z-.154],[x+2.36,z+.154]);
  }
  for(let i=-3;i<=3;i++)paint([-119.21+i*.761,18.52],[-119.29+i*.761,19.292],white,.301);
  for(const x of [-126.77,-122.01])paint([x,-6.32],[x-1.56,17.21]);
  edge([[-159.11,-14.67],[-128.35,-12.01],[-122.16,-11.56],at(-17,-2.77)]);
  for(const [start,pitch,d,k,cars] of rows){
    const pt=(j,h)=>at(start+pitch*(j-.5)+k*h,d+h),half=k?1.91:2.43;
    for(let j=0;j<=cars.length;j++)paint(pt(j,-half),pt(j,half));
    for(const s of [-half,half])paint(pt(0,s),pt(cars.length,s),white,.071);
  }
  function hatch(z,Z,l,r){
    for(const d of [l,r])length(d,z,Z,yellow);
    for(const v of [z,Z])across(v,l,r,yellow);
    for(let u=z-(r-l)+.32;u<Z;u+=.95){
      const a=Math.max(0,z-u),b=Math.min(r-l,Z-u);
      paint(at(u+a,l+a),at(u+b,l+b),yellow,.099);
    }
  }
  for(const [z,Z] of [[-149.23,-145.91],[-130.45,-123.31],[-99.87,-95.87],[-87.85,-83.17]])hatch(z,Z,-7.56,-2.71);
  for(const z of [-196.6,-192.23,-187.86]){
    hatch(z,z+1.15,3.02,7.98);
    across(z+1.18,3.02,7.98,yellow);
  }
  for(const d of [3.02,7.98])length(d,-196.6,-183.8,yellow);
  // Yellow wheelchair stencils in the two broad bays facing the ward.
  for(const z of [-193.82,-189.45,-185.08]){
    const pos=(u,v)=>at(z+u,5.45+v);
    const pt=i=>pos(-.21+.512*Math.cos(i),-.21+.512*Math.sin(i));
    for(let i=0;i<14;i++)paint(pt(1.29+i*.314),pt(1.29+(i+1)*.314),yellow,.113);
    for(const [a,b] of [[[.04,.59],[.04,-.19]],[[.04,.25],[.491,.25]],[[.04,-.19],[.517,-.19]],
      [[.517,-.19],[.774,-.707]],[[.774,-.707],[.946,-.637]]])paint(pos(...a),pos(...b),yellow,.119);
    paint(pos(-.062,.811),pos(.132,.811),yellow,.257);
  }
  // Square slotted gullies set just inside the kerb.
  for(const [d,z] of [[-2.7,-230.32],[2.71,-213.94],[-7.46,-171.5],[-7.46,-125.82],
    [2.71,-146.89],[2.71,-110.4],[2.8,-80.4],[-2.55,-56.9],[2.77,-27.65]]){
    across(z,d-.21,d+.21,0x484646,.401);
    for(let i=-2;i<=2;i++)across(z+i*.072,d-.17,d+.17,0x272525,.039);
  }
  // The little court between the ward fingers. Two access paths meet
  // in a circular paved clearing, visible between the trees from above.
  const circle=(x,z,r)=>Array.from({length:32},(_,i)=>[x+r*Math.cos(i*Math.PI/16),z+r*Math.sin(i*Math.PI/16)]);
  strip([-65.13,-193.37],[-68.26,-154.2],1.69,stone,.031);
  strip([-75.6,-174.78],[-56.6,-173.16],1.52,stone,.029);
  fill(circle(-66.66,-174.08,3.68),pavers,.035);
  fill(circle(-66.66,-174.08,3.34),flags,.042);
  strip([-78.9,-156.17],[-56.04,-154.27],1.91,pavers,.027);
  strip([-68.7,-194.5],[-58,-193.54],2.4,pavers,.028);
}
