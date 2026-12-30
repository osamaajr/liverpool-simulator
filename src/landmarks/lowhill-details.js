import {line} from './exterior.js';
import {islands} from './lowhill-plan.js';

const ink=0x25292c,metal=0x65696c,edge=0x989b9d,white=0xeeeade,pi=Math.PI;
export function streetFurniture(T,m,mat,markings){
  const {box,post,solid,local,obstacle,rod,piece}=m;
  const disc=new T.CircleGeometry(1,12),square=new T.PlaneGeometry();
  function signal(x,z,a,light,push=1){
    local(x,z,a,()=>{
      rod(0,0,0,0,4.07,0,.073,metal);
      post(0,.738,0,.097,1.466,ink);
      box(0,3.42,.172,.521,1.332,.147,0xc8cccd);
      box(0,3.42,.19,.487,1.302,.166,ink);
      for(let i=0;i<3;i++){
        const h=3.816-i*.392;
        box(0,h+.159,.358,.332,.032,.246,ink);
        for(const side of [-1,1])box(side*.153,h+.063,.357,.029,.186,.221,ink);
        solid(disc,0,h,.277,.142,.142,1,i===light?[0xff4931,0xffc23b,0x46ed9d][i]:[0x492a2a,0x403526,0x263834][i]);
      }
      if(push)local(0,0,push*pi/2,()=>{
        box(0,1.186,.131,.241,.464,.203,0xe7b638);
        box(0,1.187,.238,.18,.397,.036,ink);
        solid(disc,0,1.079,.26,.042,.042,1,edge);
        box(0,1.279,.26,.119,.066,.024,0xf0c449);
        box(0,2.123,.176,.309,.49,.169,ink);
        const col=light===2?0xeb3928:0x56c590;
        solid(disc,0,2.23,.265,.045,.045,1,col);
        box(0,2.139,.266,.071,.102,.016,col);
        for(const k of [-1,1])piece(k*.038,2.045,.267,.03,.133,.016,col,.343*k);
      });
      obstacle(0,0,.218,.228,4.09);
    });
  }
  for(const [x,z,a,light,push] of [
    [347.88,-140.76,-1.89,2,1],[352.05,-136.01,-1.89,2,-1],[357.56,-138.14,.75,0,1],
    [357.21,-131.96,1.79,2,1],[355.04,-119.75,1.89,2,-1],[347.98,-112.91,1.89,2,1],
    [357.85,-102.19,.068,0,-1],[370.78,-101.18,.072,0,1],[371.91,-94.28,3.18,0,-1],
    [381.89,-94.02,3.22,0,1],[378.72,-104.58,3.22,0,0],[371.38,-138.71,.042,0,-1],
    [374.12,-142.03,pi,0,1],[384.9,-142.41,pi,0,-1],[390.11,-140.26,-2.43,0,1],
    [398.55,-140.36,-2.43,0,-1],[392.45,-123.52,1.417,2,-1],[389.81,-96.16,1.41,2,1],
    [355.42,-116.54,-1.89,2,0],
    [562.92,-98.77,-1.71,2,0],[564.16,-83.89,-1.71,2,0],
    [589.82,-87.61,1.56,2,0],[602.58,-70.75,1.56,2,0],
    [584.07,-65.61,.34,0,1],[575.37,-59.89,.38,0,-1],
    [572.34,-103.92,-2.91,0,0],[582.5,-100.3,-2.91,0,0]
  ])signal(x,z,a,light,push);
  function rail(a,b){
    const f=line(a,b),n=Math.ceil(f.len/1.92);
    local(...a,f.angle,()=>{
      for(let i=0;i<=n;i++)box(i*f.len/n,.566,0,.064,1.081,.061,metal);
      for(const h of [.18,1.056])box(f.len/2,h,0,f.len,.047,.052,metal);
      for(let i=1;i<n*10;i++)box(f.len*i/(n*10),.606,0,.019,.837,.026,metal);
      obstacle(f.len/2,0,f.len,.092,1.11);
    });
  }
  // Follow the south kerb of the West Derby refuge, 35 cm inside the island.
  const kerb=line(islands[0][7],islands[0][6]);
  for(const p of [
    [[355.57,-137.15],[357.62,-138.6],[358.71,-133.13],[355.85,-133.7]],
    [[357.89,-118.94],[359.43,-118.38],[359.11,-115.94],[354.28,-116.74]],
    [kerb.xy(5,-.35),kerb.xy(10.69,-.35)],
    [[351.94,-110.17],[355.52,-106.48],[357.37,-103.67]],
    [[371.72,-134.58],[372.75,-130.83],[373.75,-135.4]],
    [[370.41,-97.55],[370.42,-90.53],[371.97,-90.51],[372.03,-93.85]],
    [[384.5,-136.86],[384.34,-127.26],[385.66,-125.98]],
    [[391.33,-123.82],[399.33,-122.66],[396.15,-126.24]],
    [[386.86,-91.51],[383.76,-87.34],[381.68,-82.66]],
    [[361.93,-158.55],[363.3,-172.7]]
  ])for(let i=1;i<p.length;i++)rail(p[i-1],p[i]);
  for(const [x,z,a] of [[338.28,-123.01,-1.89],[359.82,-117.29,1.286],[373.44,-130.03,.066],[399.85,-123.06,1.41],[371.22,-90.47,.08]]){
    local(x,z,a,()=>{
      box(0,.603,0,.396,1.12,.258,ink);box(0,.625,.148,.342,.969,.112,0xf4c644);
      solid(disc,0,.79,.212,.152,.152,1,0x184fac);
      piece(0,.79,.218,.033,.166,.012,white,-.78);
      box(-.047,.731,.227,.092,.021,.013,white);box(-.082,.767,.227,.019,.092,.013,white);
      obstacle(0,0,.414,.335,1.2);
    });
  }
  local(358.39,-117.69,1.285,()=>{
    post(0,1.59,0,.047,3.18,edge);
    box(0,2.834,0,.698,.946,.071,metal);
    solid(square,0,2.834,.043,.663,.911,1,white,markings.paint,markings.tiles.zoneEnd);
    obstacle(0,0,.113,.113,3.18);
  });
  // The board stands on the hotel side of Minshull Street. Its stiffeners
  // and post clips are visible on the return leg from Kaplan.
  local(380.09,-61.42,pi-.082,()=>{
    box(0,3.79,0,4.55,3.307,.106,0x939995);
    solid(square,0,3.79,.061,4.52,3.277,1,white,markings.paint,markings.tiles.brownlow);
    for(const y of [2.38,3.31,4.27,5.17]){
      box(0,y,-.085,4.411,.078,.074,0xbbbdb8);
      for(const x of [-1.474,1.474])box(x,y,-.204,.208,.094,.183,metal);
    }
    for(const x of [-1.474,1.474]){
      post(x,2.667,-.179,.087,5.318,edge);
      obstacle(x,-.179,.181,.181,5.32);
    }
    obstacle(0,0,4.54,.14,5.431,2.14);
  });
  // Single lamps on the approaches, two heads on the central reservations.
  for(const [x,z,a,twin] of [
    [299.38,-148.16,.36],[318.34,-142.1,.34],[326.24,-122.09,-2.76],
    [350.86,-143.02,1.2],[363.21,-163.87,1.54],[374.67,-168.43,1.57,true],
    [389.25,-132.13,-1.52,true],[371.34,-92.84,-1.52,true],[398.14,-138.64,-1.24],
    [410.64,-96.77,-2.86],[426.52,-106.14,-.156,true],[452.51,-102.01,-.156,true],
    [482.05,-94.62,-.156,true],[512.11,-90.34,-.156,true],[542.32,-86.44,-.13,true],
    [614.8,-87.22,-.016,true],[649.5,-86.69,-.016,true],[681.17,-86.21,-.016,true]
  ])local(x,z,a,()=>{
    const h=twin?11.86:9.71;
    rod(0,0,0,0,h,0,.083,metal);post(0,.9,0,.128,1.87,metal);
    for(const side of twin?[-1,1]:[1]){
      rod(0,h-.339,0,0,h+.08,1.86*side,.063,metal);
      box(0,h+.061,1.944*side,.387,.197,.937,metal);
      box(0,h-.047,1.966*side,.326,.056,.824,white);
    }
    obstacle(0,0,.237,.237,h);
  });
  // The contrasting entry slab, planted strip and lower fringe of the
  // hospital on the north side of the bend.
  for(const [a,b] of [[[304.9,-151.66],[327.18,-143.57]],[[328.37,-143.31],[335.83,-142.75]]]){
    const f=line(a,b);
    local(...a,f.angle,()=>{
      box(f.len/2,.111,0,f.len,.152,1.55,0x937b68);
      for(const z of [-.769,.77])box(f.len/2,.142,z,f.len,.228,.122,0xbab8ad);
      obstacle(f.len/2,0,f.len,1.58,.24);
      const leaf=new T.IcosahedronGeometry(1,0);
      for(let i=.35;i<f.len;i+=.47)for(const s of [-1,1])
        solid(leaf,i,.31,s*.32,.41,.241+.121*Math.sin(i*13+s),.432,Math.cos(i)>.24?0x65813f:0x70803b,mat.shrub);
    });
  }
  for(let i=0;i<7;i++){
    const x=301.95+1.37*i,z=-151.46+.468*i;
    post(x,.529,z,.063,1.05,metal);post(x,.904,z,.064,.074,white);
    obstacle(x,z,.132,.132,1.067);
  }
  local(333.51,-111.33,2.68,()=>{
    box(0,1.121,0,1.09,2.15,.189,metal);
    solid(square,0,1.132,.101,1.05,2.063,1,white,markings.paint,markings.tiles.directions);
    obstacle(0,0,1.14,.208,2.21);
  });
  m.finish('Low Hill · signals, pedestrian barriers, lamps and gardens',245);
}
