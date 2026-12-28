import {line} from './exterior.js';
import {crossingArt} from './crossing-art.js';
import {surfaces} from './surfaces.js';
import {rng} from '../geom.js';

// Grove Street west bank. The sparse line in front of the labs follows the
// back of the pavement. It breaks up where the diagonal walk crosses the lawn.
// Keep stake positions and tree instances together, including their LODs.
const saplings=[
  [352.13,-65.03,.47,.64],[351.49,-53.24,.411,.58],[350.65,-46.87,.48,.67],
  [350.09,-41.32,.465,.606],[349.53,-35.38,.442,.62],[349.17,-29.19,.407,.599],
  [348.62,-23.28,.427,.619],[348.23,-16.94,.383,.566],
  [347.33,-4.52,.425,.62],[342.78,.91,.36,.543],[342.34,7.34,.434,.627],
  [336.55,5.13,.369,.505]
];
export const groveTrees=[
  ...saplings.map(([x,z,w,h],i)=>[x,z,2,w,h,[0xc7d0b4,0xd4e4bd,0xc4d9c1][i%3]]),
  // Mature canopy near the crossing and the trees behind the blind return.
  [348.09,-104.46,3,1.49,1.56,0xc7d9c4],[349.41,-92.39,3,1.26,1.52,0xbbc6b5],
  [343.68,-89.51,0,1.14,1.41,0xb9cdb5],[350.11,-84.13,3,1.272,1.511,0xbac9bc],
  [346.5,-79.89,0,.99,1.18],[351.67,-74.32,2,.9,1.13],
  [319.21,9.63,3,1.86,1.42,0xbdcdb4],[324.13,9.26,3,1.29,1.28,0x9fb9aa],
  [318.77,1.89,0,1.41,1.49,0xb4bebe],[322.19,3.38,3,1.37,1.04,0xadc4ae],
  [314.81,14.83,3,1.18,1.19,0xb3c4a2],[307.44,14.52,2,.92,1.09,0xc5cfb9]
];

// The green board faces northbound traffic. The smaller plate is parallel
// to Grove Street. Abbreviations and route lettering are reconstructed.
function streetArt(T){
  const {canvas,texture}=surfaces(T),g=canvas(1024,1024);
  const green='#075842',white='#f5f3e7',ink='#24292b',amber='#fbce44';
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function label(s,x,y,size,width,color){
    g.fillStyle=color;g.font='bold '+size+'px Arial';g.textBaseline='middle';
    g.fillText(s,x,y,width);
  }
  function arrow(x,y,a){
    g.save();g.translate(x,y);g.rotate(a);g.fillStyle=white;
    g.beginPath();g.moveTo(0,-81);g.lineTo(53,-12);g.lineTo(17,-26);
    g.lineTo(17,79);g.lineTo(-17,79);g.lineTo(-17,-26);g.lineTo(-53,-12);
    g.closePath();g.fill();g.restore();
  }
  rect(0,0,1024,700,green);rect(8,8,1008,684,white);rect(17,17,990,666,green);
  arrow(111,121,0);label('Low Hill',232,116,96,425,white);
  label('(A580)',701,122,83,278,amber);
  rect(10,224,1004,8,white);
  arrow(111,332,-Math.PI*.5);label('City centre',230,330,87,463,white);
  label('A5047',724,330,82,249,amber);
  rect(206,408,772,244,white);
  // Hospital patch, local destinations and the rail symbol.
  rect(224,420,65,65,'#18539b');label('H',236,457,59,43,white);
  label('Royal Liverpool',310,457,64,636,ink);
  label('J. Moores University',310,535,62,646,ink);
  label('Lime Street',310,610,62,612,ink);
  for(const s of [-1,1]){
    rect(221,607+s*10,74,7,'#bd302c');
    g.save();g.translate(258,610+s*11);g.rotate(.48);
    rect(-27,-4,54,8,'#bd302c');g.restore();
  }
  // The low plate still reads GROVE STREET in the September 2026
  // panorama, although the map labels the north leg Minshull Street.
  rect(0,712,650,300,white);rect(5,717,640,290,ink);rect(11,723,628,278,white);
  label('GROVE',103,800,118,429,ink);label('STREET',82,928,118,485,ink);label('L7',541,768,63,80,'#a2272a');
  const mat=new T.MeshLambertMaterial({map:texture(g),vertexColors:true});
  return {mat,board:[.002,326/1024,.996,696/1024],plate:[.002,14/1024,646/1024,296/1024]};
}

// A broken, feathered edge blends worn grass, exposed earth and mulch into
// the surrounding lawn. Small sections follow the hill through the corner.
function wearMaterial(T){
  const {canvas,texture}=surfaces(T),g=canvas(256,256),random=rng(775);
  const im=g.createImageData(256,256);
  for(let j=0;j<256;j++)for(let i=0;i<256;i++){
    const r=Math.hypot(i-128,j-128)/128+.044*Math.sin(i*.16+j*.12)
      +.055*Math.cos(i*.21-j*.04)+.11*(random()-.5),k=4*(j*256+i);
    const n=206+random()*32+13*Math.sin(i*.22)*Math.sin(j*.27)+random()*12;
    im.data[k]=n;im.data[k+1]=n;im.data[k+2]=n;
    im.data[k+3]=255*Math.min(1,Math.max(0,(1-r)*2.13))*(.65+.35*random());
  }
  g.putImageData(im,0,0);
  return new T.MeshLambertMaterial({map:texture(g),vertexColors:true,transparent:true,depthWrite:false});
}

export function groveBank(T,m){
  const {orient,local,box,post,rod,solid,obstacle}=m;
  const rand=rng(74931),world=line([0,0],[1,0]);
  const {shrub}=crossingArt(T),{mat,board,plate}=streetArt(T);
  const sheet=new T.PlaneGeometry(),flat=new T.PlaneGeometry().rotateX(-Math.PI/2);
  const foliage=new T.IcosahedronGeometry(1,0),wear=wearMaterial(T);
  const steel=0x929794,bark=0x997756,tar=0x383933;
  orient(world);
  function patch(x,z,w,d,color,y=.046){
    solid(flat,x,y,z,w,1,d,color,wear,[0,0,1,1]);
  }
  function shrubs(a,b,r,h,n=1){
    const f=line(a,b),tones=[0x567245,0x6c8346,0x556e3d,0x819651,0x6c8746,0x597243];
    local(...a,f.angle,()=>{
      for(let i=0;i<n;i++)for(let u=.18;u<f.len;u+=.59+rand()*.33){
        const v=(i-(n-1)/2)*r*.89+(rand()-.5)*.394;
        const height=h*(.81+.22*rand()+.105*Math.sin(u*1.78));
        const col=tones[Math.floor(tones.length*rand())];
        solid(foliage,u,height*.47,v,r*(.94+.39*rand()),height*.647,r*(.81+.45*rand()),col,shrub);
        if(rand()>.37)solid(foliage,u+.29,height*.8,v+.21,r*.617,height*.353,r*.731,tones[i+1],shrub);
      }
    });
  }
  // The established NMR hedges have clipped inner faces. Their outside
  // growth obscures much of the wall when seen from the carriageway.
  for(const [a,b,r,h,n] of [
    [[328.7,-1.97],[333.49,-1.77],1.079,3.45,2],
    [[333.49,-1.77],[336.44,-11.25],1.098,3.67,2],
    [[336.42,-11.27],[339.05,-32.63],1.106,3.96,2],
    [[339.05,-32.63],[339.61,-36.41],.916,1.729,2],
    [[344.77,-41.14],[347.28,-56.06],.895,1.44,1],
    [[347.28,-56.06],[349.07,-68.65],.923,1.694,1],
    [[348.64,-67.98],[347.91,-75.33],.89,1.071,2],
    [[343.43,-84.46],[345.77,-79.54],1.224,1.34,2],
    [[340.46,-98.17],[342.79,-90.26],1.12,1.216,2]
  ])shrubs(a,b,r,h,n);

  // Lightly trodden shortcut from the rear edge of the footway to the
  // West Derby return. Keep a broken line of grass down the middle.
  const turn=[[356.48,-94.21],[354.82,-96.43],[351.56,-100.03],[347.95,-103.18],
    [344.56,-106.52],[341.38,-110.17],[338.45,-114.19]];
  for(let j=1;j<turn.length;j++){
    const f=line(turn[j-1],turn[j]);
    local(...turn[j-1],f.angle,()=>{
      for(let u=.17;u<f.len;u+=.513){
        const d=.109*Math.sin(u*1.44);
        patch(u,d,1.854,1.264+rand()*.431,0xa69a69);
        for(const s of [-1,1])patch(u,d+s*.154,.94,.336+rand()*.22,0xb29a78,.048);
      }
    });
  }
  // Soil in the shade of the broadleaves. Break up the ground colour
  // with individual leaves and feather the edges into the open lawn.
  for(const [x,z,w,d] of [[302,5.6,17,16],[309,8,19,18],[319,5,15,13],[304,14,12,12],[321,9,11,10]]){
    patch(x,z,w,d,0xb59c68,.056);
    patch(x+.6,z+.4,w*.79,d*.64,0xa18a62,.057);
    for(let i=0;i<159;i++){
      const a=rand()*6.283,r=Math.sqrt(rand())*.459;
      local(x+r*w*Math.cos(a),z+r*d*Math.sin(a),6.283*rand(),()=>{
        solid(flat,0,.062,0,.045+rand()*.08,1,.033+rand()*.044,[0xbb9146,0x785333,0xb49668,0x8b7941][i%4]);
      });
    }
  }
  // Short, uneven edge to the planting below the sign. Leave the face
  // of the nameboard visible from the junction.
  shrubs([302.98,-2.92],[312.12,-.556],.714,.62);
  shrubs([314.81,.27],[318.87,1.26],.757,.88);
  shrubs([319.53,1.59],[322.14,2.29],.854,1.03,2);
  shrubs([322.14,2.29],[328.77,-.63],.736,.71,2);
  shrubs([326.4,.05],[328.91,-.754],.88,1.661,1);
  for(const [x,z] of [[297,-2.81],[299.6,-2.41],[304,-1.45],[316.78,1.53],[326.99,2.49],[330.72,.78]]){
    solid(foliage,x,.139,z,.509+rand()*.27,.361,.477,0x918373);
    patch(x,z,1.94,1.487,0x825c37,.059);
  }
  // Thin tapering blades catch light from both sides. Make one small
  // clump and rotate it through the seed heads along the verge.
  const clump=new T.BufferGeometry(),points=[];
  for(let i=0;i<13;i++){
    const a=i*2.4,s=Math.sin(a),c=Math.cos(a),r=rand()*.17,d=r+.07+rand()*.139;
    const A=[s*r+c*.023,.012,c*r-s*.023],B=[s*r-c*.023,.012,c*r+s*.023];
    const tip=[s*d,.29+rand()*.55,c*d];
    points.push(...A,...B,...tip,...B,...A,...tip);
  }
  clump.setAttribute('position',new T.Float32BufferAttribute(points,3));
  clump.computeVertexNormals();
  function meadow(x,z,w,h){
    local(x,z,rand()*6.28,()=>{
      const colours=[0x979750,0xb4a863,0x99a464,0x928e4f,0xc3b277];
      solid(clump,0,.036,0,w,h,w,colours[Math.floor(rand()*5)]);
    });
  }
  for(let z=-34.7;z< -11.5;z+=.34){
    const x=338.26-(z+12)*.128+.14*Math.sin(z*1.32);
    patch(x+.68,z,3.77,2.23,0xb9b170,.058);
    for(let i=0;i<6;i++){
      const u=x+rand()*1.48,v=z+rand()*.4;
      if(i%3===0)solid(foliage,u,.103,v,.362,.092+rand()*.21,.457,0x9a995c,shrub);
      meadow(u,v,.97+rand()*.63,.34+rand()*.65);
    }
  }
  // Softer outer growth interrupts the tall clipped face. The gaps
  // leave the roof seam, access walk and the NMR nameplate exposed.
  shrubs([335.02,-2.77],[337.56,-10.41],.72,1.48,2);
  shrubs([337.43,-10.33],[340.08,-31.42],.765,1.97,1);
  for(let j=0;j<105;j++){
    const x=304.5+rand()*16.7,z=43.11-(x-304.5)*.166-rand()*1.13;
    meadow(x,z,1.36,.51+rand()*.66);
    if(j%3===0)solid(foliage,x,.254,z,.419,.31+rand()*.22,.446,0x718641,shrub);
  }
  for(let i=0;i<58;i++){
    const x=325.11+rand()*14.46;
    meadow(x,38.12-.041*(x-325)+rand()*.42,1.15,.51+rand()*.47);
  }
  for(let z=-74;z< -35;z+=1.357){
    const x=350.38-(z+7.26)*.071;
    patch(x-1.54-rand()*.68,z,1.147+rand()*1.65,1.61+rand()*2.7,0xbdb571);
  }
  patch(348.89,-83.82,7.25,8.39,0xc5b776);
  shrubs([304.49,42.73],[312.54,43.16],.57,.69,2);
  shrubs([313.51,41.66],[320.6,40.21],.48,.56,2);

  // Mulch circles, twin peeled timber stakes, a bracing rail, rubber tie
  // and watering inlet. Tree trunks and shadows come from the tree pass.
  for(const [x,z] of saplings)local(x,z,1.424+rand()*.593,()=>{
    patch(0,0,2.236,2.248,0x97754f,.051);
    patch(0,0,1.401,1.413,0x5a4732,.052);
    const h=1.172+rand()*.219;
    for(const s of [-1,1]){
      rod(s*.352,.021,0,s*.352,h,0,.044,bark);
      post(.352*s,h,0,.043,.014,0xb79c70);
      box(s*.352,h-.133,.058,.069,.065,.056,tar);
    }
    box(0,h-.145,-.054,.858,.117,.039,bark);
    box(0,h-.146,-.079,.58,.051,.03,tar);
    for(const s of [-1,1])rod(s*.127,h-.14,-.079,s*.048,h-.147,.066,.019,tar);
    post(.297,.124,-.258,.042,.178,tar);
    post(.297,.214,-.258,.046,.025,0x52584a);
  });

  // Northbound advance direction board with galvanised rear channels.
  local(351.19,-58.64,.091,()=>{
    const y=3.072,w=4.65,h=3.168;
    box(0,y,0,w,h,.091,0x8c918c);
    solid(sheet,0,y,.049,w-.024,h-.023,1,0xffffff,mat,board);
    for(const off of [-1.363,-.506,.446,1.369])
      box(0,y+off,-.064,w-.144,.067,.041,0xb2b3ad);
    for(const x of [-1.46,1.46]){
      rod(x,.011,-.133,x,4.496,-.133,.079,steel);
      for(const off of [-1.363,-.506,.446,1.369])box(x,y+off,-.152,.191,.067,.145,0x767d7c);
      obstacle(x,-.133,.178,.178,4.52);
    }
    obstacle(0,0,w,.134,y+h*.5,y-h*.5);
  });
  // Liverpool name plate set low in the grass, facing the road.
  local(355.03,-90.83,1.503,()=>{
    box(0,.857,0,1.334,.64,.075,0x303330);
    solid(sheet,0,.857,.041,1.302,.602,1,0xffffff,mat,plate);
    for(const x of [-.611,.611]){
      post(x,.56,-.073,.041,1.066,0x343534);
      for(const y of [.78,1.05])post(x,y,-.073,.055,.046,steel);
    }
    obstacle(0,-.019,1.334,.146,1.177);
  });
}
