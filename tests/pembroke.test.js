import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {area,toPts,inside,Grid} from '../src/geom.js';
import {openPassages,streetName} from '../src/streets.js';
import {ashtonGrade} from '../src/landmarks/ashton-grade.js';
import {exterior,line} from '../src/landmarks/exterior.js';
import {veterinarySchool} from '../src/landmarks/pembroke-veterinary.js';
import {roadSurface} from '../src/landmarks/pembroke-road.js';
import {clatterbridgeId,upperFloor} from '../src/landmarks/clatterbridge.js';
import {tropicalCampus} from '../src/landmarks/tropical-campus.js';
import {ansonIds,pembrokeStops,refuges,daulby,carPark,brownlowStreet,pembrokeWestIds,road,start,end,
  station,centre,stops,half,crossing,pembrokeMap,pembrokeTrees,scooterRow,yardCars,yardRows,
  bayWidth,bayDepth,inPembrokeYards} from '../src/landmarks/pembroke-plan.js';

const data=JSON.parse(readFileSync('data/liverpool.json','utf8'));
const {heightAt}=ashtonGrade();

test('Pembroke Place follows the mapped carriageway through the bend at Sherrington',()=>{
  const points=data.paths.filter(p=>p.name==='Pembroke Place').flatMap(p=>toPts(p.p));
  const samples=points.filter(([x])=>x>=-223&&x<=120.9);
  assert.ok(samples.length>=8);
  for(const [x,z] of samples){
    const [u]=station(x,z),[X,Z]=road(u);
    assert.ok(Math.hypot(X-x,Z-z)<1e-6);
  }
  for(let u=start;u<end;u+=.5)for(const v of [-half,0,half]){
    const [s,d]=station(...road(u,v));
    assert.ok(Math.abs(s-u)+Math.abs(d-centre(s)-v)<1e-6);
  }
  assert.ok(heightAt(...road(43))>heightAt(...road(-57))+1.5);
});

test('both shelters stand west of Ashton and the crossing is east, clear of trees and scooters',()=>{
  assert.deepEqual(stops.map(s=>s.side),[-1,1]);
  for(const {u,side,from,to} of stops){
    assert.ok(from<u-2&&u+2<to&&to<40);
    const p=road(u,side*6.76);
    assert.equal(streetName(...p),'Pembroke Place');
    assert.ok(pembrokeMap.some(([r])=>inside([r],...p)));
  }
  assert.ok(crossing>60);
  assert.equal(streetName(...road(crossing)),'Pembroke Place · crossing');
  for(const [x,z] of [...scooterRow,...pembrokeTrees]){
    const [u,d]=station(x,z);
    assert.ok(Math.abs(d-centre(u))>half+1);
    if(u< -100)assert.ok(!data.buildings.some(b=>inside(b.rings.map(toPts),x,z)));
    assert.ok(Math.abs(u-crossing)>2.5);
  }
});

test('Pembroke paving, kerbs and road paint follow the walkable grade',()=>{
  const paint=new T.MeshLambertMaterial(),uv=[0,0,1,1];
  const mat={paint,chip:paint,asphalt:paint,flags:paint,decals:paint,crossDecals:paint,art:{bus:uv},crossArt:{tactile:uv}};
  const model=exterior(T,null,mat);
  roadSurface(T,model,mat,heightAt);
  assert.ok(model.root.children.length>=2);
  for(const {geometry:g} of model.root.children){
    const a=g.attributes.position;
    for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite));
    assert.ok(g.index.array.every(i=>i<a.count));
    for(let i=0;i<a.count;i++){
      const h=a.getY(i)-heightAt(a.getX(i),a.getZ(i));
      assert.ok(h>.01&&h<.073);
    }
  }
});

test('Clatterbridge roof terraces step back from the curved end and retain the eastern wing',()=>{
  const ring=toPts(data.buildings.find(b=>b.id===clatterbridgeId).rings[0]);
  let last=area(ring);
  for(const limit of [85.78,91.82,97.89,107.2]){
    const level=upperFloor(ring,limit);
    assert.ok(inside([level],145,-242));
    assert.ok(level.every(([x,z])=>x-.128*(z+252)>=limit-1e-6));
    assert.ok(area(level)/last>0&&area(level)/last<1);
    last=area(level);
  }
});

test('the western slope continues downhill and both junctions meet their mapped streets',()=>{
  for(const [u,x,z] of [[daulby,-69.7,-244.5],[brownlowStreet,-99.1,-248.2],[carPark,-123.1,-251.3]]){
    const [X,Z]=road(u);
    assert.ok(Math.hypot(X-x,Z-z)<.06);
  }
  let last=Infinity;
  for(const [u,level] of [[-70,43.67],[-100,43.2],[-150,42.5],[-210,41.71]]){
    const h=heightAt(...road(u))+50.79;
    assert.ok(Math.abs(level-h)<.12&&h<last);
    last=h;
  }
  const [west,east]=refuges;
  assert.ok(brownlowStreet<west.a&&west.b<daulby&&daulby<east.a);
  assert.ok(west.a<west.north&&west.north+3<west.south&&west.south<west.b);
  for(const [x,d] of [[west.north,-4],[west.south,4],[(east.a+east.b)/2,east.d]]){
    assert.ok(pembrokeMap.some(([r])=>inside([r],...road(x,d))));
  }
  assert.ok(!pembrokeMap.some(([r])=>inside([r],...road(west.north,4))));
});

test('Pembroke House, LSTM and Wolfson keep separate mapped frontages',()=>{
  const [house,school,wolfson]=pembrokeWestIds.map(id=>toPts(data.buildings.find(b=>b.id===id).rings[0]));
  assert.ok(inside([house],...road(-82,-19)));
  assert.ok(inside([school],...road(-114,13)));
  assert.ok(inside([wolfson],...road(-183,-13)));
  for(const r of [house,school,wolfson]){
    for(let u=-210;u<-68;u+=1.25)for(const d of [-5,0,5])assert.ok(!inside([r],...road(u,d)));
  }
});

test('Wolfson and the public car park keep bays, access aisles and cars within the playable yards',()=>{
  const plan=openPassages(data);
  const walls=plan.buildings.filter(b=>pembrokeWestIds.includes(b.id)).map(b=>b.rings.map(toPts));
  for(const {u,d,bays,occupied,hatch} of yardRows){
    assert.equal(occupied.length,new Set(occupied).size);
    assert.ok(!occupied.includes(hatch));
    for(const x of [u,u+bays*bayWidth])for(const z of [d-bayDepth/2,d+bayDepth/2]){
      const point=road(x,z);
      assert.ok(inside([plan.edge],...point)&&inPembrokeYards(...point),String(point));
      assert.ok(!walls.some(r=>inside(r,...point)),String(point));
    }
  }
  for(const [u,d] of yardCars){
    const row=yardRows.find(b=>Math.abs(b.d-d)<.15);
    const index=(u-row.u)/bayWidth-.5;
    assert.ok(row.occupied.includes(Math.round(index))&&Math.abs(index-Math.round(index))<.01);
    assert.ok(Math.abs(d+33.05)>4.8&&Math.abs(d+18.86)>4.8);
  }
});

test('both Waterhouse turrets and the central ridge stand above the veterinary school eaves',()=>{
  const record={id:'w42737216',pad:heightAt(...road(-75,10)),rings:data.buildings.find(b=>b.id==='w42737216').rings.map(toPts)};
  const buildings={records:[record]},paint=new T.MeshLambertMaterial(),uv=[0,0,1,1];
  const mat={paint,brick:paint,decals:paint,art:{grid:[uv,uv,uv],vet:uv}};
  const m=exterior(T,buildings,mat);
  veterinarySchool(T,m,mat,buildings,heightAt);
  const peaks=[0,0,0];
  for(const {geometry:g} of m.root.children){
    for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite));
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const [u,d]=station(p.getX(i),p.getZ(i));
      if(d-centre(u)>12)continue;
      const j=u< -88?0:u> -68?2:1;
      peaks[j]=Math.max(peaks[j],p.getY(i)-record.pad);
    }
  }
  assert.ok(peaks[0]>19&&peaks[1]>17&&peaks[2]>19);
  assert.ok(Math.abs(peaks[0]-peaks[2])<.02);
});

test('the two LSTM buildings leave a walkable road under the glazed link and a recessed lobby',()=>{
  const plan=openPassages(data);
  const school=plan.buildings.filter(b=>b.id==='w84039668').map(b=>b.rings.map(toPts));
  assert.equal(school.length,2);
  for(let d=7;d<44;d+=.5)for(const u of [-168.68,-166.65,-164.51])
    assert.ok(school.every(p=>!inside(p,...road(u,d))));
  for(const u of [-171.1,-177,-183,-190]){
    assert.ok(school.every(p=>!inside(p,...road(u,9.91))));
    assert.ok(school.some(p=>inside(p,...road(u,11.31))));
  }
  for(const [name,x,z] of pembrokeStops)assert.ok(inside([plan.edge],x,z),name);
  for(const [u,d,s] of [[-224,-11,'Anson Street'],[-224,8,'Great Newton Street'],[-166.51,19.1,'Pembroke Street'],
    [-134,-8,'John E. Monk'],[-193,-8,'Wolfson Building'],[-132,11,'LSTM Old School'],[-181,9.1,'LSTM Reception']]){
    assert.ok(inside([plan.edge],...road(u,d)),s);
    assert.equal(streetName(...road(u,d)),s);
  }
  for(let u=-92;u>=-280;u--)assert.ok(heightAt(...road(u))>heightAt(...road(u-1)));
});

test('Pembroke Place collision matches the link, the gated yards and the entrance steps',()=>{
  const ids=[...pembrokeWestIds,...ansonIds],grid=new Grid(16),plan=openPassages(data);
  const records=plan.buildings.filter(b=>ids.includes(b.id)).map(b=>({...b,rings:b.rings.map(toPts)}));
  const buildings={grid,records},paint=new T.MeshLambertMaterial(),uv=[0,0,1,1];
  const art=new Proxy({text:()=>uv},{get:(o,k)=>o[k]??uv});
  const group=tropicalCampus(T,{paint,panes:paint,decals:paint,brick:paint,shrub:paint,art},buildings,heightAt);
  const centre=records.find(b=>b.id==='w84039668'&&b.rings[0][0][0]< -200);
  const stackRims=[];
  for(const {geometry:g} of group.children){
    for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite));
    assert.ok(g.index.array.every(i=>i<g.attributes.position.count));
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i);
      if(p.getY(i)>centre.top+5.9&&inside(centre.rings,x,z))stackRims.push(station(x,z)[0]);
    }
  }
  stackRims.sort((a,b)=>a-b);
  const stacks=stackRims.filter((x,i)=>!i||x-stackRims[i-1]>2);
  assert.equal(stacks.length,4,'four separate laboratory exhaust stacks');
  const at=(u,d)=>{
    const [x,z]=road(u,d),y=heightAt(x,z);
    return grid.at(x,z).filter(r=>inside(r.rings,x,z)).map(r=>[r.base-y,r.top-y]);
  };
  const under=at(-166.64,18.99);
  assert.equal(under.length,1);
  assert.ok(under[0][0]>4.9&&under[0][0]<5.3&&under[0][1]>8.85);
  for(const [u,d] of [[-135,-12],[-143,-14],[-153,-9.72],[-140.19,-10.16],[-171.23,8.7]]){
    assert.ok(at(u,d).some(([lo,hi])=>lo<.23&&hi>1.55),String(u));
  }
  for(const u of [-171.1,-155,-137.3,-135.8,-120,-97.4])for(const d of [-7.3,7.2])
    assert.ok(at(u,d).every(([lo])=>lo>1.95));
  const clinic=records.find(b=>b.id==='w364433125');
  assert.ok(clinic.rings[0].length>12);
  const old=records.find(b=>b.id==='w84039668').rings[0];
  const f=line(old[2],old[1]);
  const ground=heightAt(...f.xy(10.85,4.016));
  assert.equal(buildings.tropicalFloor(...f.xy(11.63,4.2)),undefined);
  for(let i=0;i<7;i++)assert.ok(Math.abs(buildings.tropicalFloor(...f.xy(11.63,3.86-i*.348))-ground-.156*(i+1))<1e-5);
});
