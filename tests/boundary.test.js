import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inside,toPts} from '../src/geom.js';
import {openPassages,streetName} from '../src/streets.js';
import {stops,more,chartBounds} from '../src/map.js';
import {edgeDistance} from '../src/campus-edge.js';
import {campusBoundary} from '../src/boundary.js';
import {point as newton} from '../src/landmarks/newton-plan.js';
import {artSchoolId,ic2Id} from '../src/landmarks/precinct-plan.js';
import {road as pembroke} from '../src/landmarks/pembroke-plan.js';
import {gill,moor} from '../src/landmarks/london-plan.js';
import {mountIds,terraceCars} from '../src/landmarks/paddington-mount.js';
import {works,compound} from '../src/landmarks/paddington-site.js';
import {vernonPads} from '../src/landmarks/vernon-road.js';
import {crossings as lowHillCrossings} from '../src/landmarks/lowhill-plan.js';
import {smith,garage,parkingId,collegeId,clinicId} from '../src/landmarks/paddington-plan.js';
import {clinicDrive,clinicWalk} from '../src/landmarks/grove-court-plan.js';
import {front as labs,nurseryId,nurseryFence,driveHead} from '../src/landmarks/donnan-plan.js';
import {lennon,crossingPoints} from '../src/landmarks/lennon-plan.js';
import {frame as mulberry,schoolId,collegeId as artsCentreId} from '../src/landmarks/cambridge-plan.js';

const {edge,buildings}=openPassages(JSON.parse(readFileSync('data/liverpool.json','utf8')));
const playable=(x,z)=>inside([edge],x,z);

test('The campus perimeter is a single simple ring with room for the radar and arrivals',()=>{
  const {left,top,W,H}=chartBounds(edge);
  const turn=([x,z],[a,b],[u,v])=>(a-x)*(v-z)-(b-z)*(u-x);
  for(let i=0;i<edge.length;i++){
    const a=edge[i],b=edge[(i+1)%edge.length],[x,z]=a;
    assert.ok(Math.min(x-left,z-top,left+W-x,top+H-z)>Math.SQRT2*170/3);
    assert.notDeepEqual(a,b);
    for(let j=0;j<i;j++){
      const c=edge[j],d=edge[(j+1)%edge.length];
      assert.ok(turn(a,b,c)*turn(a,b,d)>=0||turn(c,d,a)*turn(c,d,b)>=0,'Crossed at '+[i,j]);
    }
  }
  for(const [name,x,z] of [...stops,...more]){
    assert.ok(playable(x,z)&&edgeDistance(edge,x,z)>10,name);
  }
});

test('All sides of the outer campus buildings are in colour, with the city beyond',()=>{
  for(const id of [collegeId,ic2Id,schoolId,'w44722328',
    'w214818627','w193386912','w596647460','w596647461','r16220757']){
    const b=buildings.find(item=>item.id===id);
    assert.ok(b&&!b.backdrop&&!b.silhouette,id);
  }
  for(const b of buildings){
    // Two hospital links share walls with the Royal, with up to 11 cm
    // overlap in the source outlines. Sample the walls as well as corners.
    const points=toPts(b.rings[0]);
    for(let i=0;i<points.length;i++){
      const [a,bz]=points[i],[c,d]=points[(i+1)%points.length];
      const n=Math.ceil(Math.hypot(c-a,d-bz)/2);
      for(let j=0;j<n;j++){
        const x=a+(c-a)*j/n,z=bz+(d-bz)*j/n;
        if(playable(x,z)===!!b.backdrop)assert.ok(edgeDistance(edge,x,z)<.15,b.id+' at '+[x,z]);
      }
    }
  }
  for(const p of [[383,-345],[676,-93],[-485,-295],[58,803],[535,427]])assert.ok(!playable(...p));
});

test('Low Hill and Mount Vernon are scenery beyond the Royal and Novotel pavements',()=>{
  for(const id of mountIds){
    const b=buildings.find(item=>item.id===id);
    assert.ok(b?.backdrop&&!b.silhouette&&b.rings[0].length>=6,id);
  }
  for(const [x,z] of [[402,-298],[400.2,-196.76],[415,-210],[429.28,-221.66],
    [411,-164],[495,-203],[539,-122],[615,-117.6],...terraceCars])
    assert.ok(!playable(x,z),String([x,z]));
  for(const p of [[383,-318],[381,-230],[380,-180],[376,-145],[393,-130],[412,-112],
    [399.1,-308],[396.9,-251],[393.1,-178],[394,-147],[426,-120.5],[476,-112.56],
    [513,-106.84],[551,-101.09],[565,-99.41],[575,-114],[605,-91.4],[588,-70],[598,-20],
    ...vernonPads.map(p=>p.centre)])assert.ok(!playable(...p),String(p));
  for(const p of [[346.3,-91.5],[364.1,-111.1],[373.6,-318],[370,-257],[363.7,-178],
    [359,-153],[390.55,-91.26],[403,-96],[418,-92],[445,-87],[451,-83],
    ...lowHillCrossings.slice(0,3).flat(),...lowHillCrossings.slice(6,8).flat()])
    assert.ok(playable(...p),String(p));
});

test('Paddington Central and the roads past the Irvine Street junction are grey scenery',()=>{
  for(const ring of [works,compound]){
    for(const [i,[x,z]] of ring.entries()){
      const [u,v]=ring[(i+1)%ring.length];
      for(let j=0;j<20;j++){
        const p=[x+(u-x)*j/20,z+(v-z)*j/20];
        assert.ok(!playable(...p)&&edgeDistance(edge,...p)>.45,String(p));
      }
    }
  }
  for(const p of [[451.9,7.1],[445.72,-12.04],[497,-31],[560,-25],[568,-138],
    [647,-91.2],[616,-14],[602,55],[599,82]])
    assert.ok(!playable(...p),String(p));
  for(const p of [[434,-19],[438,15],[447.1,9.1],[433.14,28.57],[467,44]])
    assert.ok(playable(...p),String(p));
});

test('The boundary separates the college court from the diagnostic centre and its access lane',()=>{
  const clinic=buildings.find(b=>b.id===clinicId);
  assert.ok(clinic?.backdrop&&!clinic.silhouette);
  assert.ok(buildings.find(b=>b.id==='w842665585')?.backdrop);
  for(const p of [[502.6,66.8],[507,61],[518,65],[540,63],[592.3,46.3],
    [517,66],[534,72],[590,81],[513,73],[543,81],[577,93],[575,4.44]])
    assert.ok(!playable(...p),String(p));
  // The college entrance, service steps, racks and return to Elm Grove.
  for(const p of [[479,48.7],[491,54],[491.8,59],[482.25,64.59],[477.87,65.7],
    [475.78,70.38],[473.55,80.43],[473.45,91.3],[489.79,98.93],[497.56,103.68]])
    assert.ok(playable(...p)&&edgeDistance(edge,...p)>1,String(p));
});

test('Elm Grove and Smithdown Lane separate the practice from the grey car park and yards',()=>{
  const byId=new Map(buildings.map(b=>[b.id,b]));
  for(const id of [parkingId,'w842665589','w1496762204'])assert.ok(byId.get(id)?.backdrop,id);
  for(const point of garage)assert.ok(!playable(...point)&&edgeDistance(edge,...point)>.4,String(point));
  for(const p of [...clinicDrive,...clinicWalk,[376.2,114.2],[497.56,103.68]])assert.ok(playable(...p),String(p));
  for(let x=437;x<=491;x++){
    assert.ok(playable(x,94)&&playable(x,103.5),String(x));
    assert.ok(!playable(x,111),String(x));
  }
  for(let u=78;u<=146;u++){
    for(const v of [-5,0,5])assert.ok(playable(...smith.xy(u,v)),String([u,v]));
    assert.ok(!playable(...smith.xy(u,-8)),String(u));
  }
  assert.ok(!playable(...smith.xy(149,0))&&!playable(444,181));
  const destinations=[...stops,...more];
  assert.ok(!destinations.some(([name])=>name==='Paddington Village Car Park'));
  const [,x,z]=destinations.find(([name])=>name==='Elm Grove');
  assert.equal(streetName(x,z),'Elm Grove');
});

test('Grove Street keeps both pavements and the halls open but closes the nursery drive',()=>{
  const byId=new Map(buildings.map(b=>[b.id,b]));
  for(const id of ['w42729158','w193386910','w193386912','w917391339']){
    const b=byId.get(id);
    assert.ok(b&&!b.backdrop,id);
  }
  // Retain the nursery, house in the clearing and residential blocks as city scenery.
  for(const id of [nurseryId,'w780521543','w271738759','w271738773','w271735828','w271735837','w271735834']){
    const b=byId.get(id);
    assert.ok(b?.backdrop&&b.rings[0].length>=6,id);
  }
  assert.ok(![...stops,...more].some(([name])=>name==='Kids in Bloom'));
  for(const p of [...nurseryFence,...driveHead,[362,199.95],[367.9,200.3],[372.8,201.7]])
    assert.ok(!playable(...p),String(p));
  for(const p of [[360.7,193.9],[360.3,199.85],[359.8,206.5],[341.7,204.7],[343.27,470.91],[356.39,471.69]])
    assert.ok(playable(...p),String(p));
  for(let u=-21;u<=105;u++){
    for(const d of [1.36,8,15.87])assert.ok(playable(...labs.xy(u,d)),String([u,d]));
    for(const d of [17.15,38,61])assert.ok(!playable(...labs.xy(u,d)),String([u,d]));
  }
  for(const p of crossingPoints)assert.ok(playable(...lennon.xy(...p)),String(p));
  for(const p of [[400.3,379],[390.2,474.6],[385.9,535.5],[374.7,599]])
    assert.ok(playable(...p)&&edgeDistance(edge,...p)>5,String(p));
});

test('The east edge of Myrtle Street clears the signals and separates the halls from the terrace',()=>{
  for(const [x,z] of [[303.6,635.5],[316.4,625.4],[325.4,635.9],[314.3,649.4],[318.8,659.4]])
    assert.ok(playable(x,z)&&edgeDistance(edge,x,z)>3,String([x,z]));
  for(const z of [629,636,643]){
    assert.ok(playable(328.6,z));
    assert.ok(!playable(330,z));
  }
  for(const id of ['w193386910','w847457142','w250002942','w271431975','w446528834']){
    const b=buildings.find(b=>b.id===id),campus=id!=='w271431975'&&id!=='w446528834';
    assert.equal(!b.backdrop,campus,id);
    for(const [x,z] of toPts(b.rings[0]))assert.equal(playable(x,z),campus,id);
  }
  assert.ok(!more.some(([name])=>name==='Myrtle Street · Crown Street'));
});

test('The south edge keeps the Myrtle shops and woodland but excludes the terraces and flats',()=>{
  for(const p of [[318.8,659.4],[303.6,645.84],[253.21,647.75],[248,650],
    [243,636.16],[192,637.75],[177,664],[165.41,647.23]])
    assert.ok(playable(...p),String(p));
  for(const p of [[313,665],[278,661],[246,656],[211,695],[176,672],[168,707]])
    assert.ok(!playable(...p),String(p));
  for(const id of ['w432318451','w432318463','w271429682','w420087211','w271429720','w271429725','w271429715']){
    const b=buildings.find(b=>b.id===id);
    assert.ok(b?.backdrop,id);
    for(const p of toPts(b.rings[0]))assert.ok(!playable(...p),id+' at '+p);
  }
  assert.ok(!more.some(([name])=>name==='Chatham Street · terrace'));
});

test('Bedford Close stays open up to the gate, with Bedford Walk and the flats in grey',()=>{
  const byId=new Map(buildings.map(b=>[b.id,b]));
  for(const id of ['w596647448','w596647454','w596647461','w271429710','w271429728','w271429737'])
    assert.equal(byId.get(id)?.backdrop,false,id);
  for(const n of [696,697,683,708,688,727,732,690,734,699,698,718,719,721,693,722,709])
    assert.equal(byId.get('w271429'+n)?.backdrop,true,String(n));
  // Check both footways and the lane all the way to the service path.
  for(let x=55;x<=133.7;x+=.5){
    const z=682.2+(x-55.4)*6.4/78.3;
    for(const d of [-5,0,5])assert.ok(playable(x,z+d),String([x,z+d]));
    assert.ok(!playable(x,z+9),String(x));
  }
  for(const p of [[133.7,688.6],[135.5,666.8],[123.7,695.4],[59.33,686.55],[16.9,679]])
    assert.ok(playable(...p),String(p));
  for(const p of [[123.7,696.8],[93,696],[90.2,740.7],[127.3,744.1],[54,691],[17,683],[45,772]])
    assert.ok(!playable(...p),String(p));
});

test('The Myrtle Street edge separates Mr Zhang’s row and the Maths School from the college',()=>{
  const byId=new Map(buildings.map(b=>[b.id,b]));
  for(const id of [artsCentreId,'w86314567','w596647468','w60980308','w1222073543','w436060299']){
    const b=byId.get(id);
    assert.ok(b?.backdrop&&!b.silhouette&&b.rings[0].length>=6,id);
  }
  assert.equal(byId.get(artsCentreId).rings.length,2);
  for(const id of ['w86314568','w271429710']){
    const b=byId.get(id);
    assert.ok(b&&!b.backdrop,id);
  }
  for(const p of [[48.6,583.4],[19.7,619.53],[40,621],[50,621.8],[-25.7,614.2]])
    assert.ok(playable(...p),String(p));
  for(const p of [[14.8,619.53],[10,640],[-40,596.5],[-50,628],[-192,556]])
    assert.ok(!playable(...p),String(p));
  for(let d=54;d<=103;d++){
    assert.ok(playable(...mulberry.xy(-7.4,d)),String(d));
    assert.ok(!playable(...mulberry.xy(-10,d)),String(d));
  }
});

test('Oxford Street and the cathedral forecourt stay open in front of the grey terraces',()=>{
  const byId=new Map(buildings.map(b=>[b.id,b]));
  // Keep the whole block, including the rear courts and the three joined
  // office footprints west of the cathedral, as visible city scenery.
  for(const id of ['w214460330','w214460351','w432340343','w214460356','w214460327',
    'w858716926','w208567241','w264204810','w214818624','w208567253','w208567261',
    'w44722823','w347674206','w854968753']){
    const b=byId.get(id);
    assert.ok(b?.backdrop&&!b.silhouette&&b.rings[0].length>=6,id);
  }
  for(const id of ['w1509755888','w214818627','w214818628','w44724255','w42729313']){
    const b=byId.get(id);
    assert.ok(b&&!b.backdrop&&!b.silhouette,id);
  }
  for(const p of [[7.8,305.4],[-33.3,334.81],[-137,313],[-164,328],[-146,248.6]])
    assert.ok(playable(...p),String(p));
  for(const [x,z] of [[5,346.56],[-44,341.8],[-99.9,336.6],[-152.9,330.6],[-166,327.69]]){
    for(const offset of [-5,0,5])assert.ok(playable(x,z+offset),String([x,z+offset]));
    assert.ok(!playable(x,z+8),String(x));
  }
  for(let d=-83;d<=-43;d++){
    assert.ok(playable(...mulberry.xy(-4.5,d)),String(d));
    assert.ok(!playable(...mulberry.xy(-6.2,d)),String(d));
  }
});

test('The boundary closes Catharine Street and both footways at Myrtle Street',()=>{
  for(const x of [-33,-26,-20]){
    assert.ok(playable(x,617));
    assert.ok(!playable(x,620));
  }
  for(const p of [[-28.4,625.7],[-41.6,657.4],[-137.2,625.8],[-80.1,650.6]])
    assert.ok(!playable(...p),String(p));
  assert.ok(![...stops,...more].some(([name])=>name==='Philharmonic Court'));
});

test('The west boundary follows the Science Park side of LJMU and the Great Newton pavement',()=>{
  const byId=new Map(buildings.map(b=>[b.id,b]));
  for(const id of [artSchoolId,'w277508502','w270881043','w270881007','w270880984','w208567934'])
    assert.ok(byId.get(id)?.backdrop,id);
  for(const id of ['w270880982','w270881004','w277508487','w277508496'])
    assert.ok(!byId.has(id),id);
  for(const id of ['w310720831','w237524390'])
    assert.ok(byId.has(id)&&!byId.get(id).backdrop,id);
  for(const p of [[-215.3,225],[-216,208.7],[-199.1,160.2],[-193.6,139.2],[-198.5,83.2],[-179,74]])
    assert.ok(playable(...p),String(p));
  for(const p of [[-218,262],[-223,210],[-208,98],[-213,83],[-248,60],[-256,12]])
    assert.ok(!playable(...p),String(p));
  // The hanging bay overhangs the footprint at the bend in Duckinfield Street.
  assert.ok(!playable(-197.18,107.43)&&playable(-195.98,107.43));
  for(let z=-213;z<68;z++){
    for(const offset of [-4.66,0,4.66])assert.ok(playable(...newton(z,offset)),String(z));
    assert.ok(!playable(...newton(z,-8)),String(z));
  }
  assert.ok(![...stops,...more].some(([name])=>/John Lennon|LJMU/.test(name)));
});

test('Pembroke Place ends at the Anson and Great Newton junction, clear of both medical school entrances',()=>{
  const byId=new Map(buildings.map(b=>[b.id,b]));
  for(const id of ['w270881035','w270881017','w1040780161','w444302609','w1013285341',
    'w270880973','w270881015','w270880975','w270881016','w1178122532','w420087196',
    'w1178122531','w1178122533','w1178122534','w1178122535','w1178122536',
    'w208567245','w444302633','w270881018','w596647462','w208567934']){
    const b=byId.get(id);
    assert.ok(b?.backdrop&&b.rings[0].length>=6,id);
  }
  for(const id of ['w364433125','w84039668','w310720831']){
    const b=byId.get(id);
    assert.ok(b&&!b.backdrop&&!b.silhouette,id);
  }
  for(let u=-400;u<=-237;u++)
    for(const d of [-7.5,0,7.5])assert.ok(!playable(...pembroke(u,d)),String([u,d]));
  for(const street of [gill,moor]){
    for(let d=7;d<=44;d++)assert.ok(!playable(...street(0,d)),String(d));
  }
  // The junction, both side streets and their pavements remain connected.
  for(let u=-228;u< -218;u++)
    for(const d of [-7.5,0,7.5])assert.ok(playable(...pembroke(u,d)),String([u,d]));
  // The west pavement narrows against the corner shop on Great Newton Street.
  for(let d=9;d<=48;d++)
    for(const offset of [-3.9,0,4.6])assert.ok(playable(...pembroke(-224.4+.224*(d-9.2)+offset,d)),String([d,offset]));
  for(let d=-9;d>=-34;d--)
    for(const offset of [-4.6,0,4.6])assert.ok(playable(...pembroke(-225.82+.392*(d+8.71)+offset,d)),String([d,offset]));
});

test('The Pembroke Place frontage stays open while the Oakes Street yards are outside',()=>{
  const byId=new Map(buildings.map(b=>[b.id,b]));
  for(const id of ['w193388675','w196560957','w196563127','w208567234','w196564032'])
    assert.ok(byId.get(id)?.backdrop,id);
  for(const id of ['w196563316','w364433125','w465709332','w196564031','w596647470'])
    assert.ok(byId.has(id)&&!byId.get(id).backdrop,id);
  for(let u=-218;u<=-70;u++){
    for(const d of [-7.5,0,7.5])assert.ok(playable(...pembroke(u,d)),String(u));
  }
  for(const u of [-159,-148,-135,-123,-115,-103]){
    assert.ok(playable(...pembroke(u,-24)),String(u));
    assert.ok(!playable(...pembroke(u,-30)),String(u));
  }
  for(const p of [[-118,-302],[-180,-320],[-206,-336],[-132,-350],[-86,-317]])
    assert.ok(!playable(...p),String(p));
  const daulby=[[-69.7,-244.5],[-61.1,-312.9],[-55.8,-343.3],[-47.9,-409.6]];
  for(let i=1;i<daulby.length;i++){
    const [x,z]=daulby[i-1],[a,b]=daulby[i];
    for(let t=0;t<=1;t+=.02)for(const offset of [-5,0,5])
      assert.ok(playable(x+t*(a-x)+offset,z+t*(b-z)),String([i,t,offset]));
  }
});

test('The visible mesh follows the closed collision line and fades on both sides',()=>{
  const ring=[[0,0],[100,0],[100,90],[0,90]],surface=(x,z)=>.08*x-.03*z;
  const {mesh,update}=campusBoundary(ring,surface);
  const {position,uv}=mesh.geometry.attributes;
  assert.equal(edgeDistance(ring,-3,-4),5);
  assert.equal(edgeDistance(ring,4,45),4);
  assert.equal(position.getX(position.count-2),position.getX(0));
  assert.equal(position.getZ(position.count-2),position.getZ(0));
  for(let i=0;i<position.count;i+=2){
    const x=position.getX(i),z=position.getZ(i);
    assert.ok(edgeDistance(ring,x,z)<1e-5);
    assert.ok(Math.abs(position.getY(i)-uv.getY(i)-surface(x,z))<1e-5);
    assert.ok(uv.getY(i)<0&&uv.getY(i+1)>0);
  }
  for(const [x,z,visible] of [[50,45,false],[18,45,true],[1,45,true],[-8,45,true],[-50,45,false]]){
    update({x,z});
    assert.equal(mesh.visible,visible);
  }
  assert.equal(update({x:3,z:2}),2);
  assert.equal(mesh.material.depthWrite,false);
});

test('Grove Street north crossing clears the boundary around the Novotel guardrail',()=>{
  const [x,z]=[384.67,-95.1];
  for(let i=0;i<=40;i++){
    const t=i/40,X=x+(391-x)*t,Z=z+(-90.3-z)*t;
    assert.ok(playable(X,Z)&&edgeDistance(edge,X,Z)>.65,`blocked at ${X}, ${Z}`);
  }
  assert.ok(!playable(388,-98),'Mount Vernon traffic lane stays outside campus');
});
