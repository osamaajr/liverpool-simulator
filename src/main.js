import {prepareCampusTransforms} from './campus-transforms.js';
import {campusRenderer} from './campus-renderer.js';
import {startupSlices} from './startup-slices.js';
import {districtGeometry} from './district-geometry.js';
import {trimDistrictDraws} from './district-draws.js';
import {compactDistricts} from './compact-geometry.js';
import {districtTextures} from './district-textures.js';
import {withinDistrict} from './district-range.js';
import {tileGround} from './ground-tiles.js';
import {renderScale} from './render-scale.js';
import {dropUnusedUVs} from './static-geometry.js';
import {campusRelief,liftSurface} from './relief.js';
import {fitCampus} from './relief-mesh.js';
import {campusRoofs} from './landmarks/roofscape.js';
import {finishRoofs} from './roof-finishes.js';
import {flightRadius,flightHaze,inRange,horizonApron} from './flight-view.js';
import {U,palette} from './look.js';
import {inLane,laneCut} from './landmarks/chatham-grade.js';
import {lawnTrees as cohenTrees,court as cohenYard,toCampus as fromCohen} from './landmarks/cohen-plan.js';
import {electronicsTrees,rearLevel} from './landmarks/electronics-plan.js';
import {smithBank} from './landmarks/smithdown-plan.js';
import {southGroveTrees,inSouthGrove,nurseryId,groveSouthMap,groveBank} from './landmarks/donnan-plan.js';
import {chemistryIds,courtTrees,inCourt,cutting,groveCourtMap} from './landmarks/grove-court-plan.js';
import {greatNewton} from './landmarks/great-newton.js';
import {railCuts,inDerbyWorks,railLevel} from './landmarks/derby-plan.js';
import {newtonIds,gnsTrees,inNewton,vetLevel} from './landmarks/newton-plan.js';
import {bumpRise} from './landmarks/speed-bumps.js';
import {hartPaving} from './landmarks/hart-plan.js';
import {terraceLevel} from './landmarks/dif-plan.js';
import {brownlowTrees} from './landmarks/brownlow-street-plan.js';
import {cornerHouses,inNewtonJunction} from './landmarks/brownlow-plan.js';
import {courtPlanting} from './landmarks/engineering-plan.js';
import {oxfordLevel,plazaTrees} from './landmarks/oxford-plan.js';
import {lawnTrees,eastLawnHeight} from './landmarks/cathedral-drive.js';
import {cathedralHouseTrees,cathedralHouseFloor} from './landmarks/cathedral-house.js';
import {sportsPlanting,sportsLevel} from './landmarks/sports-plan.js';
import {driveTrees} from './landmarks/pleasant-drives.js';
import {mountFloor} from './landmarks/paddington-mount.js';
import {inVillage,onNmrLawn,villageTrees,villageFloor} from './landmarks/paddington-plan.js';
import {beachVolleyball} from './landmarks/beach.js';
import {beachLevel,beachTrees,beachPaving,inBeach} from './landmarks/beach-plan.js';
import {lennonPaving,lennonTrees,nearLennon,lennonLevel} from './landmarks/lennon-plan.js';
import {grovePaving,groveTrees,inGrove} from './landmarks/grove-plan.js';
import {planting as rathboneTrees,masks as rathbonePaving,campusExtent,eastTerrace,houses as chathamHouses} from './landmarks/myrtle-gate-plan.js';
import {rathbone} from './landmarks/eleanor.js';
import {rathboneWalk} from './landmarks/myrtle-gate.js';
import {cambridge} from './landmarks/cambridge.js';
import {cambridgeTrees,cambridgeExtent,cambridgePaving,cambridgeLevel,ids as cambridgeIds} from './landmarks/cambridge-plan.js';
import {bedfordSouth,bedfordTrees,bedfordExtent,bedfordPaving,bedfordLevel,ids as bedfordIds} from './landmarks/bedford-south.js';
import {yardPaving,yardExtent,yardTrees} from './landmarks/rendall-plan.js';
import {southExtent,southPaving,southTrees} from './landmarks/south-plan.js';
import {myrtleExtent,myrtleTrees,eastIds as myrtleEastIds} from './landmarks/myrtle-plan.js';
import {bedfordClose,ids as closeIds,trees as closeTrees} from './landmarks/bedford-close.js';
import {myrtleStreet} from './landmarks/myrtle-street.js';
import {myrtleWest,ids as myrtleWestIds} from './landmarks/myrtle-west.js';
import {myrtleParade,ids as myrtleParadeIds} from './landmarks/myrtle-parade.js';
import {myrtleEast} from './landmarks/myrtle-east.js';
import {southWalk} from './landmarks/south-walk.js';
import {approachPaving} from './landmarks/pleasant-steps.js';
import {gardenFloor,inGarden} from './landmarks/xjtlu.js';
import {inSchoolCourt} from './landmarks/architecture.js';
import {libraryFloor,libraryTrees,libraryPaving} from './landmarks/sydney-jones.js';
import {inWalk,walkCuts,walkLevel} from './landmarks/chatham-plan.js';
import {trackTrees,towerTrees} from './landmarks/chatham-track.js';
import {scienceWalk} from './landmarks/science-walk.js';
import {placeTrees} from './landmarks/university-place.js';
import {foundationBuilding} from './landmarks/foundation.js';
import {pleasantSouth} from './landmarks/pleasant-south.js';
import {hartTrees,hartBuilding} from './landmarks/hart.js';
import {avenueTrees} from './landmarks/university-square.js';
import {sphinxTrees} from './landmarks/sphinx-garden.js';
import {cuts,streetLevel} from './landmarks/mount-pleasant.js';
import {crownTrees,lifeLevel,inCrown} from './landmarks/life-plan.js';
import {peachCrossing} from './landmarks/peach-crossing.js';
import {peachCuts,peachLevel,streetExtent,peachTrees,gardenTrees,gardenStreetExtent} from './landmarks/peach-plan.js';
import {alsopCut} from './landmarks/alsop-passage.js';
import {captureGlazing} from './landmarks/glazing.js';
import {captureLibrary} from './landmarks/library-interior.js';
import {captureStreet} from './landmarks/pleasant-art.js';
import {loadReflections} from './reflections.js';
import labs,{ids as labsIds} from './landmarks/labs.js';
import {clatterbridgeId} from './landmarks/clatterbridge.js';
import royalFront,{ids as royalIds} from './landmarks/royal-front.js';
import clinicalFront,{ids as clinicalIds} from './landmarks/clinical-front.js';
import lowHill,{ids as lowHillIds} from './landmarks/lowhill-front.js';
import {trees as royalTrees,verge as royalVerge} from './landmarks/royal-plan.js';
import {trees as clinicalTrees,extent as clinicalExtent} from './landmarks/clinical-plan.js';
import {trees as lowHillTrees,lowhillPaving} from './landmarks/lowhill-plan.js';
import {derbyExtent,eastTurn,onApproach} from './landmarks/west-derby-plan.js';
import pembrokeStreet from './landmarks/pembroke-street.js';
import {londonIds,inLondonStreet} from './landmarks/london-plan.js';
import {pembrokeTrees,pembrokeWestIds,ansonIds,inPembrokeYards} from './landmarks/pembroke-plan.js';
import ashtonNorth,{roadsideTrees} from './landmarks/north-ashton.js';
import power,{ids as powerIds} from './landmarks/energy-centres.js';
import medicine,{ids as medicalIds} from './landmarks/medicine.js';
import dentistry,{ids as dentalIds} from './landmarks/dentistry.js';
import theatres,{ids as theatreIds} from './landmarks/north-theatres.js';
import pembroke,{ids as pembrokeIds} from './landmarks/pembroke.js';
import chatham,{ids as chathamIds} from './landmarks/chatham.js';
import physics,{ids as physicsIds} from './landmarks/physics.js';
import square,{grove,squareTrees,ids as squareIds} from './landmarks/square.js';
import terraces,{ids as terracesIds} from './landmarks/terraces.js';
import west,{ids as westIds} from './landmarks/west.js';
import village,{ids as villageIds} from './landmarks/east.js';
import north,{ids as northIds} from './landmarks/north.js';
import {wayfinding} from './wayfinding.js';
import {campusMap,stops} from './map.js';
import south,{ids as southIds} from './landmarks/south.js';
import {mathsTrees,inMathsClose} from './landmarks/maths-parking-plan.js';
import {parking,parkingAreas} from './parking.js';
import {sportsTrees,inSport} from './landmarks/sports-ground.js';
import central,{ids as centralIds} from './landmarks/central.js';
import * as T from 'three';
import {campusFloor,details,grassPatch} from './landscape.js';
import {campusBoundary,tintCity} from './boundary.js';
import {ashtonGrade} from './landmarks/ashton-grade.js';
import {makeHeightField} from './terrain.js';
import {paintGround} from './ground.js';
import {doverAnnex} from './landmarks/dover-annex.js';
import {buildBuildings} from './buildings.js';
import {buildTrees} from './trees.js';
import {buildSky} from './sky.js';
import {buildGulls} from './gulls.js';
import {nightCycle} from './night.js';
import {advanceTime} from './time-of-day.js';
import {createCharacterPicker} from './characters.js';
import {createPlayer} from './player.js';
import {installDebug} from './debug.js';
import ashton from './landmarks/ashton.js';
import {sciencePark} from './landmarks/science-park.js';
import {bankHeight,bankCut,ic2Paving,precinct,precinctLevel,precinctTrees,ic2Id,artSchoolId} from './landmarks/precinct-plan.js';
import {cathedral,cryptPaving,podium} from './landmarks/crypt.js';
import {avenue} from './planting.js';
import shops,{shopTrees} from './landmarks/shops.js';
import {hillTrees} from './landmarks/brownlow-east.js';
import {pavements} from './pavements.js';
import {pavingLevel} from './paved-level.js';
import {campusFootways} from './footways.js';
import {streets,openPassages,streetName} from './streets.js';
import {garden} from './garden.js';
import {court} from './quad-plan.js';
import {portraitLens} from './portrait-lens.js';
import {inside,toPts} from './geom.js';
import victoria from './landmarks/victoria.js';
import quad from './landmarks/quad.js';
import {campusOnline} from './online.js';
import {gameMenus} from './menus.js';
import {vehiclePreview} from './vehicle-preview.js';
import {raceView} from './race-view.js';
import {loadSettings} from './pause.js';
import {campusSound} from './sound.js';
import {showResult,clearResult} from './result-banner.js';
import {soundMap} from './sound-map.js';
import {skidMarks} from './skid-marks.js';
const $=id=>document.getElementById(id);
function showEffort(set){
  const panel=$('strength');
  if(!set&&panel.hidden)return;
  if(!set?.failed&&panel.classList.contains('failed')){
    clearResult('strength');
    panel.classList.remove('failed');
  }
  if(!set){panel.hidden=true;return}
  if(panel.hidden)panel.hidden=false;
  const meter=$('effort'),{name,reps,taps,goal,failed,best,remaining,fatigue}=set;
  if(failed){
    if(!panel.classList.contains('failed')){
      panel.classList.add('failed');
      showResult('strength',{
        won:reps>best,name:'Gym',mode:'Training',
        home:name,tally:reps+(reps===1?' rep':' reps'),away:best?(reps>best?'Was ':'Best ')+best:'Target '+set.target,
        detail:failed,action:panel.parentElement.classList.contains('touch')?'Retry for a new set  ·  Leave to exit':'R for a new set  ·  E to leave'
      });
    }
    return;
  }
  const label=(id,text)=>{
    const node=$(id);
    if(node.textContent!==text)node.textContent=text;
  };
  label('exercise',name);
  label('rep-count',reps+(reps===1?' rep':' reps'));
  label('rep-time',(Math.ceil(set.seconds*10)/10).toFixed(1)+' s');
  const record=reps>best&&best>0;
  const challenge=best?'Best '+best:'Target '+set.target;
  label('rep-best',record?'New personal best':challenge);
  label('rep-action',taps===goal?'Lifting…':'Tap '+taps+' / '+goal);
  panel.classList.toggle('urgent',remaining<.32);
  panel.classList.toggle('straining',fatigue>=.75);
  $('rep-best').classList.toggle('record',record||(!best&&reps>=set.target));
  $('rep-clock').firstElementChild.style.transform='scaleX('+remaining+')';
  if(meter.childElementCount!==goal){
    meter.replaceChildren(...Array.from({length:goal},()=>document.createElement('span')));
    meter.setAttribute('aria-valuemax',goal);
    meter.removeAttribute('aria-valuenow');
  }
  if(meter.getAttribute('aria-valuenow')!==String(taps)){
    meter.setAttribute('aria-valuenow',taps);
    for(let i=0;i<goal;i++)meter.children[i].classList.toggle('filled',i<taps);
  }
}
async function loadMap(){
  let data=window.campusData;
  if(!data){
    const response=await fetch('./data/liverpool.json');
    if(!response.ok)throw new Error('Campus map HTTP '+response.status);
    data=await response.json();
  }
  if(!data?.terrain?.h||!['buildings','areas','paths','edge','trees'].every(key=>Array.isArray(data[key]))){
    throw new Error('Missing campus map layers');
  }
  return openPassages(data);
}
async function start(){
  const boot=window.campusBoot;
  const yieldToBrowser=startupSlices(boot.assertContext);
  await boot.stage('graphics');
  // Preserve the millimetres between kerbs, road paint and paving from
  // walking height to high flight without jumping the near clipping plane.
  const canvas=$('view'),renderer=campusRenderer(canvas);
  boot.attach(renderer);
  const reflections=loadReflections();
  await boot.stage('data');
  const data=await loadMap();
  await boot.stage('terrain');
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(62,1,.09,9000);
  // Decrease only the 3D render scale on slow displays. DOM labels and radar stay sharp.
  const settings=loadSettings();
  let quality=settings.quality,scale=renderScale(quality),redraw=false;
  const resize=()=>{
    if(canvas.parentElement!==document.body)return;
    if(!innerWidth||!innerHeight)return;
    const ratio=Math.min(devicePixelRatio,1.5,1920/innerWidth)*scale.value;
    renderer.setDrawingBufferSize(innerWidth,innerHeight,ratio);
    redraw=true;
    camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  };
  resize();addEventListener('resize',resize);
  const hill=ashtonGrade(),field={...makeHeightField(data.terrain),hill,heightAt:hill.heightAt}, {heightAt}=field;
  const terrain=campusRelief(hill),{shift}=terrain;
  scene.userData.shift=shift;
  const ground=paintGround({...data,areas:[...data.areas,...[...groveCourtMap,...groveSouthMap].map(([ring])=>({k:'paving',rings:[ring.flat()]})),...lowhillPaving,...[derbyExtent,royalVerge].map(r=>({k:'paving',rings:[r.flat()]})),...southPaving,...rathbonePaving,...bedfordPaving,...cambridgePaving,...yardPaving,...grovePaving,...lennonPaving,...beachPaving,...parkingAreas,...hartPaving,cryptPaving,ic2Paving,{k:'paving',rings:[bankCut.ring.flat()]}]},field,renderer);
  const floor=campusFloor(ground.texture,field,[bankCut,...cuts,alsopCut,laneCut,...peachCuts,{ring:cutting},...walkCuts,...railCuts.map(ring=>({ring}))],ground.paving),grass=grassPatch(ground.texture,{...field,hill:terrain},ground.paving);
  const ids=['w44722593','w1509755885','w1509755886','w1509755888','w1422149746','w249599302','w47123111',
    'w264213447','w264213451','w264210365','w264212444','w264212452','w264213449','w264213450',
    'w182089737','w193390738','w42733274','w42733276','w44722328',...cornerHouses,
    clatterbridgeId,...royalIds,...clinicalIds,...lowHillIds,...pembrokeWestIds,...ansonIds,...londonIds,...powerIds,...medicalIds,...dentalIds,...theatreIds,...labsIds,nurseryId,...chemistryIds,...pembrokeIds,...chathamIds,...physicsIds,...squareIds,...terracesIds,
    ic2Id,artSchoolId,...westIds.filter(id=>!newtonIds.includes(id)),...newtonIds,...villageIds,...northIds,...southIds,...centralIds,...bedfordIds,...cambridgeIds,...closeIds,eastTerrace,...chathamHouses,...myrtleEastIds,...myrtleWestIds,...myrtleParadeIds
  ];
  // The mapped footprint supports a walkable plaza beneath the cathedral.
  const plot=data.buildings.find(b=>b.id==='w44722328');
  plot.h=podium;
  const custom=new Set(ids);
  await boot.stage('buildings');
  const buildings=buildBuildings(data,heightAt,custom,shift);
  await yieldToBrowser();
  buildings.bikes=[];
  const walks=buildings.walks=pavements(heightAt);
  campusFootways(data,walks);
  const plaza=data.areas.find(a=>a.k==='paving' && inside([toPts(a.rings[0])],10.5,-5.2));
  const outline=[toPts(plaza.rings[0])];
  const libraryCourt=toPts(libraryPaving);
  const roadZones=[derbyExtent,eastTurn,clinicalExtent,royalVerge];
  const inHospitalStreet=(x,z)=>onApproach(x,z)||(x>397&&x<700&&z> -127&&z< -65)||(x>=395&&x<555&&z< -109&&z> -198)||(x>70&&x<370&&z< -83&&z> -265&&roadZones.some(r=>inside([r],x,z)));
  const decor=details(data,buildings,custom,[...roadZones,libraryCourt,fromCohen(cohenYard),precinct,southExtent,yardExtent,myrtleExtent,campusExtent,bedfordExtent,cambridgeExtent,...cuts.map(c=>c.ring),alsopCut.ring,streetExtent,gardenStreetExtent,...walkCuts.map(c=>c.ring),...railCuts]);
  const trees=buildTrees({...data,fixedTrees:[...royalTrees,...clinicalTrees,...lowHillTrees,...sportsPlanting,...plazaTrees,...precinctTrees,...peachTrees,...southTrees,...yardTrees,...cambridgeTrees,...bedfordTrees,...rathboneTrees,...groveTrees,...myrtleTrees,...closeTrees,...crownTrees,...villageTrees,...courtTrees,...southGroveTrees,...trackTrees,...towerTrees,...driveTrees,...lawnTrees,...cathedralHouseTrees,...libraryTrees,...lennonTrees,...beachTrees,...pembrokeTrees,...gardenTrees,...courtPlanting,...brownlowTrees,...gnsTrees,...cohenTrees,...electronicsTrees,...mathsTrees,...squareTrees],matureTrees:[...sphinxTrees,...hartTrees,...sportsTrees,...grove],trees:[...sphinxTrees,...hartTrees,...sportsTrees,...toPts([...data.trees,...decor.planted,...grove,...roadsideTrees,26.32,109.8,30.84,103.41]).filter(([x,z])=>!inDerbyWorks(x,z)&&!inNewton(x,z)&&!inNewtonJunction(x,z)&&!(data.northMask&&inside([data.northMask],x,z))&&!inHospitalStreet(x,z)&&!inLondonStreet(x,z)&&!inPembrokeYards(x,z)&&!(x>57&&x<102&&z< -205&&z> -225)&&!inBeach(x,z)&&!nearLennon(x,z)&&!inGrove(x,z)&&!inVillage(x,z)&&!inCourt(x,z)&&!inSouthGrove(x,z)&&!inMathsClose(x,z)&&!onNmrLawn(x,z)&&!inGarden(x,z)&&!inSchoolCourt(x,z)&&!inside([libraryCourt],x,z)&&!inSport(x,z)&&!inWalk(x,z)&&!inside([precinct],x,z)&&!inside([southExtent],x,z)&&!inside([yardExtent],x,z)&&!inside([campusExtent],x,z)&&!inside([cambridgeExtent],x,z)&&!inside([bedfordExtent],x,z)&&!inside([myrtleExtent],x,z)&&!inside(outline,x,z)&&!inCrown(x,z)&&!inside([approachPaving],x,z)&&Math.hypot(x+64,z-59)>2).flat()]},(x,z)=>mountFloor(x,z,heightAt)??cathedralHouseFloor(x,z)??(groveBank(x,z)||smithBank(x,z)||eastLawnHeight(x,z)||bankHeight(x,z)||libraryFloor(x,z)||heightAt(x,z)),buildings,{blocked:(x,z)=>inDerbyWorks(x,z)||inside([cambridgeExtent],x,z)||inside([bedfordExtent],x,z)||inside([campusExtent],x,z)||inside([yardExtent],x,z)||inHospitalStreet(x,z)||inLondonStreet(x,z)||inPembrokeYards(x,z)||inBeach(x,z)||nearLennon(x,z)||inGrove(x,z)||inside([myrtleExtent],x,z)||inSport(x,z)||inVillage(x,z)||inCourt(x,z)||inside([precinct],x,z)||inside(outline,x,z)||inside([approachPaving],x,z)||inMathsClose(x,z)||ground.blocked(x,z)});
  const sky=buildSky();
  await yieldToBrowser();
  const horizon=horizonApron(floor,{...field,heightAt:terrain.heightAt});
  scene.add(sky.mesh,floor,horizon,grass,buildings.group,trees.group);
  scene.fog=new T.FogExp2(0xd5e6ff,.0026);
  const hemisphere=new T.HemisphereLight(0xe4f1ff,0xffe4d0,1.68);
  scene.add(hemisphere);
  const sun=new T.DirectionalLight(0xffefd6,2.25);sun.target.position.set(2,0,23);
  renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-90,right:90,top:86,bottom:-86,near:1,far:260});sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias=.045;sun.shadow.bias=-.00018;scene.add(sun,sun.target);
  const features=new T.Group(),retail=shops(T,buildings),lawn=garden(plaza,buildings);
  await yieldToBrowser();
  const surrounding=quad(T,buildings),museum=victoria(T),road=streets(buildings,data),streetTrees=avenue(buildings,[...avenueTrees,...shopTrees,...placeTrees,...hillTrees]),crypt=cathedral(plot,buildings);
  features.add(doverAnnex(T,buildings));
  await yieldToBrowser();
  features.add(sciencePark(T,data,buildings),beachVolleyball(T,buildings));
  const east=ashton(data,buildings);
  const builders=[ashtonNorth,pembrokeStreet,royalFront,clinicalFront,lowHill,power,medicine,dentistry,theatres,labs,pembroke,chatham,physics,square,terraces,west,greatNewton,village,north,south,central,myrtleStreet,myrtleWest,myrtleParade,myrtleEast,rathbone,rathboneWalk,bedfordSouth,bedfordClose,cambridge];
  const districts=[];
  for(const build of builders){
    districts.push(build(T,data,buildings,heightAt));
    await yieldToBrowser();
  }
  await boot.stage('details');
  features.add(southWalk(T,buildings),pleasantSouth(T,buildings,data),scienceWalk(T,buildings),peachCrossing(T,buildings),foundationBuilding(T,buildings),hartBuilding(T,buildings));
  await yieldToBrowser();
  features.add(wayfinding(T,data,buildings,stops),...districts,decor.group,museum,surrounding,lawn,retail,road,streetTrees,crypt,east);
  const vehicles=parking(T,data,buildings);
  await yieldToBrowser();
  const roofs=campusRoofs(T,buildings);
  features.add(vehicles,roofs);
  const footways=walks.finish();
  scene.add(footways);
  // The sun map lasts for an entire block. Moving scooters have contact
  // shadows of their own and must not leave a silhouette at their old rack.
  features.traverse(o=>{
    if(!o.isMesh)return;
    o.castShadow=!o.userData.mobile&&!o.material.isMeshBasicMaterial&&!o.material.transparent;
    o.receiveShadow=true;
  });
  dropUnusedUVs(features);
  await yieldToBrowser();
  finishRoofs(features,buildings,data);
  scene.add(features);
  tintCity([features,trees.group,footways],data.edge,field,ground.city,buildings.material);
  // Keep the local transforms of spinning wheels, pedals and lights live.
  features.traverse(o=>{if(!o.userData.mobile)o.matrixAutoUpdate=false});
  const pavingTop=pavingLevel(features,heightAt,ground.paving,field,footways);
  await fitCampus(T,terrain,buildings,floor,footways,features,trees.group);
  tileGround(floor,footways);
  // Install the surface shaders before the first render. Capture the daytime
  // probes only once, even if the last session ended after dark.
  const lighting=nightCycle({scene,features,sun,hemisphere,terrain,museum});
  await yieldToBrowser();
  await compactDistricts(scene,features);
  await boot.stage('frame');
  const pack=await reflections;
  boot.assertContext();
  road.visible=false;
  const streetView=captureStreet(T,renderer,scene,sky,pack?.street);
  road.visible=true;
  const libraryView=captureLibrary(T,renderer,scene,sky,pack?.library);
  captureGlazing(T,renderer,scene,sky,streetView,libraryView,pack);
  const gulls=buildGulls(buildings.records,terrain.heightAt);
  scene.add(gulls.mesh);
  lighting.snap(settings.time);
  const arch=(x,z)=>Math.abs(x-(-8.36+.115*(z-49)))<4.2&&z>=31&&z<49;
  const underlyingSurface=(x,z,feet)=>rearLevel(x,z)??buildings.magneticFloor?.(x,z,feet)??mountFloor(x,z,heightAt)??villageFloor(x,z,heightAt)??precinctLevel(x,z,feet)??lifeLevel(x,z)??buildings.crownFloor(x,z)??terraceLevel(x,z)??buildings.brownlowFloor?.(x,z)??vetLevel(x,z,heightAt)??(z<-60?
    buildings.gillFloor?.(x,z)??buildings.tropicalFloor?.(x,z)??buildings.medicineFloor?.(x,z)??buildings.theatreFloor?.(x,z)??buildings.dentalFloor?.(x,z)??heightAt(x,z):
    cambridgeLevel(x,z)??bedfordLevel(x,z)??peachLevel(x,z,feet)??walkLevel(x,z)??streetLevel(x,z)??buildings.alsopFloor(x,z)??Math.max(groveBank(x,z),beachLevel(x,z),lennonLevel(x,z),eastLawnHeight(x,z),cathedralHouseFloor(x,z)??0,heightAt(x,z),sportsLevel(x,z),oxfordLevel(x,z),libraryFloor(x,z),buildings.chathamFloor(x,z),buildings.steps502(x,z),gardenFloor(x,z),buildings.foundationSteps(x,z),buildings.quadFloor(x,z),buildings.guildFloor(x,z),buildings.squareFloor(x,z),buildings.electricalFloor(x,z),buildings.cohenFloor(x,z),buildings.hubFloor(x,z),buildings.mathsFloor(x,z),buildings.mathsParkingFloor(x,z),buildings.cathedralFloor(x,z,feet)));
  const modelSurface=(x,z,feet)=>railLevel(x,z,feet)??(walks.level(x,z,inLane(x,z)?-1:underlyingSurface(x,z,feet))+bumpRise(x,z));
  const avatar=createCharacterPicker(renderer,quadrangleView);
  const walkingSurface=buildings.surface=liftSurface(shift,modelSurface);
  function contactHeight(x,z,feet){
    const level=walkingSurface(x,z,feet),dy=shift(x,z);
    return dy+pavingTop(x,z,level-dy);
  }
  const surfaces=soundMap(data,trees.positions,ground,buildings,pavingTop);
  const sound=campusSound(settings,surfaces);
  const skids=skidMarks(T,scene,contactHeight,surfaces.surface);
  const player=createPlayer({avatar,camera,settings,sound,skids,dom:canvas,heightAt:walkingSurface,buildings,edge:[data.edge]});
  const boundary=campusBoundary(data.edge,walkingSurface);
  scene.add(boundary.mesh);
  scene.add(player.rig);
  lighting.lightPlayer(player.rig);
  const localDev=location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const walkHelp=$('help').textContent;
  const flyHelp='Flight   ·   WASD move   ·   Space up   ·   C down   ·   Wheel speed   ·   Shift boost   ·   F drop here';
  const shade=document.createElement('canvas');shade.width=shade.height=64;
  const brush=shade.getContext('2d'),gradient=brush.createRadialGradient(32,32,0,32,32,32);
  gradient.addColorStop(0,'rgba(21,14,18,.49)');gradient.addColorStop(1,'rgba(21,14,18,0)');
  brush.fillStyle=gradient;brush.fillRect(0,0,64,64);
  const shadow=new T.Mesh(new T.PlaneGeometry(1.1,.75).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,depthWrite:false}));
  shadow.position.y=.052;player.rig.add(shadow);
  const racing=raceView(scene,buildings.raceCars,walkingSurface,shadow);
  let next=0,last=performance.now();
  function placePlayer(x,z,yaw,pitch){
    player.go(x,z);
    Object.assign(player.state,{yaw,camYaw:yaw,camPitch:pitch,camDist:4.15});
  }
  const atlas=campusMap(data,player,buildings,decor.markers,(x,z,yaw,pitch)=>{
    placePlayer(x,z,yaw,pitch);
    menus.play();
  });
  placePlayer(...stops[0].slice(1));
  function locationName(){
    const {x,z}=player.pos;
    return inside(outline,x,z)?'The Quadrangle':streetName(x,z)||atlas.location(x,z);
  }
  const menus=gameMenus({
    player,canvas,atlas,avatar,location:locationName,localDev,settings,
    preview:vehiclePreview(T,renderer),
    apply(){
      if(menus.screen==='pause'){lighting.snap(settings.time,player);redraw=true}
      else if(menus.screen==='game')lighting.skipTo(settings.time);
      if(quality===settings.quality)return;
      quality=settings.quality;
      scale=renderScale(quality);
      resize();
    },
    resumed(){last=performance.now();next=0;scale.reset()}
  });
  prepareCampusTransforms(scene,buildings.group,trees.group,floor,footways);
  trimDistrictDraws(scene,features);
  const distant=[];
  // Cull the central streets by their own bounds as well. Hiding whole
  // blocks by the camera's quadrant made them flash on shadow updates
  // and cut off the ends of streets when looking through an arch.
  for(const group of [...districts,east,buildings.group,crypt,roofs,
      retail,road,streetTrees,lawn,surrounding,museum]){
    group.traverse(m=>{
      if(!m.isMesh || m.userData.mobile)return;
      const bounds=m.isInstancedMesh?m:m.geometry;
      if(!bounds.boundingSphere)bounds.computeBoundingSphere();
      distant.push({m,b:bounds.boundingSphere.clone().applyMatrix4(m.matrixWorld)});
    });
  }
  let trimGeometry,streamTextures,online;
  const frame=(dt,seconds=dt)=>{
    if(menus.screen==='map'||menus.screen==='studio')return;
    if(menus.screen==='pause'){
      // A resize (including the studio returning the canvas) clears WebGL.
      // Repaint the same camera once, without integrating a frame of physics.
      if(redraw){renderCampus(camera);redraw=false}
      return;
    }
    redraw=false;
    const now=performance.now();
    if(menus.screen==='title'){
      racing.update(null);
      player.rig.visible=false;camera.fov=62;camera.updateProjectionMatrix();
      const t=Math.sin(now*.00016);
      camera.position.set(3+t*1.6,7,-26);
      camera.lookAt(camera.aspect<1?22:47,17,32);
    }else{
      if(settings.cycle)settings.time=advanceTime(settings.time,seconds,settings.dayLength);
      player.update(dt);
      if(menus.screen==='game')menus.updateRace(seconds);
      racing.update(player.race,player.pos,dt);
      const p=player.pos;
      const flying=player.state.flying;
      if(!flying){
        // The finish can be a few centimetres above the structural floor.
        // Seat the shoes on it without shortening an adjoining stair or
        // moving the reference point for ramps, seating or transport.
        const contact=contactHeight(p.x,p.z,p.y);
        if(!player.state.activity)player.rig.position.y=Math.max(p.y,contact);
        const air=Math.max(0,p.y-contact);
        shadow.visible=player.state.activity!=='car'&&player.state.activity!=='passenger';
        shadow.position.y=.056-air;
        shadow.material.opacity=1-air*.53;
        shadow.scale.setScalar(1+air*.32);
        if(arch(camera.position.x,camera.position.z))camera.position.y=Math.min(camera.position.y,3.6+shift(camera.position.x,camera.position.z));
      }
      if(now>next){
        if(settings.minimap)atlas.draw();
        const verb=player.prompt,effort=player.effort;
        showEffort(effort);
        menus.touch?.update(verb);
        // Leave the exhausts visible even when popping in a parking bay.
        $('action').hidden=!!effort||!verb||Math.abs(player.state.speed)>.5||!!player.drivenCar?.effects?.popping;
        $('action').classList.toggle('training',player.state.activity==='workout');
        if($('verb').textContent!==verb)$('verb').textContent=verb;
        let help=walkHelp;
        if(flying)help=inside([data.edge],p.x,p.z)?flyHelp:'Fly back inside campus to drop with F';
        else if(player.passenger)help='Passenger　 Mouse  Look　 C  '+player.nextView+'　 E  Leave';
        else if(player.state.activity==='sprint')help='Space  Tap to sprint　 E  Quit　 Esc  Pause';
        else if(player.race)help='WASD\u00a0Drive　 Space\u00a0Brake　 R\u00a0Recover　 E\u00a0Quit　 Esc\u00a0Pause';
        else if(player.drivenCar?.motorcycle)help='W  Throttle　 S  Brake / back up　 A D  Lean　 Space  Brake　 H  Horn　 E  Dismount';
        else if(player.drivenCar?.response)help='WASD  Drive　 Space  Brake　 H  Horn　 L  '+['Blue lights','Add siren','Lights off'][player.drivenCar.signals]+'　 E  Exit';
        else if(player.state.activity==='car')help='W  Accelerate　 S  Brake / reverse　 A D  Steer　 Space  Brake　 Mouse  Look　 H  Horn　 E  Exit';
        else if(player.state.activity==='bike')help='W  Pedal　 A D  Steer　 S  Push back　 Space  Brake　 Shift  Sprint　 H  Bell　 E  Dismount';
        else if(player.state.activity==='scooter')help=(player.state.cabView?'W S  Ride / back up　 A D  Steer　 Mouse  Look':'WASD  Ride')+'　 Shift  Boost　 H  Bell　 E  Dismount';
        else if(player.state.activity==='basketball')help='M  Map　 Esc  Pause';
        else if(player.state.activity==='workout')help='Mouse  Look　 E  Stop　 Esc  Pause';
        else if(player.state.activity)help='Mouse  Look　 E  Stand up';
        const {activity,speed}=player.state;
        if(player.drivenCar?.shiftAction)help+='　 Shift  '+(player.drivenCar.shiftAction==='drift'?'Drift':'Exhaust pops');
        if(activity==='car'||activity==='bike'||activity==='scooter')help+='　 C  '+player.nextView;
        const meter=$('speed');
        meter.hidden=activity!=='car'&&activity!=='bike';
        if(!meter.hidden){
          meter.dataset.mode=activity==='bike'?'BIKE':speed<-.05?'R':'D';
          meter.textContent=String(Math.round(Math.abs(speed)*2.23694));
        }
        if($('help').textContent!==help)$('help').textContent=help;
        const place=flying
          ? 'Flight  ·  '+Number(player.flightSpeed.toFixed(2))+' m/s  ·  X '+p.x.toFixed(1)+'   Y '+p.y.toFixed(1)+'   Z '+p.z.toFixed(1)
          : locationName();
        if($('place').textContent!==place)$('place').textContent=place;
        next=now+50;
      }
    }
    const fc=window.toolkit.freeCam;
    if(fc){camera.position.set(...fc.pos);camera.lookAt(...fc.at)}
    if(menus.screen==='game'){
      online?.update(dt);
      if(player.passenger)player.syncPassenger();
      lighting.update(seconds,settings.time,player);
    }
    renderCampus(camera,dt);
  };
  // The studio borrows the campus canvas and scene. Only the camera orbits.
  // The gameplay rig keeps its location, seat, vehicle and camera state.
  function quadrangleView(host){
    const anchor=new T.Group(),contact=shadow.clone();
    anchor.name='Quadrangle fitting spot';
    const x=19.8,z=-19.75;
    anchor.position.set(x,walkingSurface(x,z)+court.paving,z);
    anchor.rotation.y=-.285;
    contact.material=shadow.material.clone();
    contact.material.opacity=1;
    contact.position.y=.005;
    contact.scale.setScalar(1);
    const fill=new T.PointLight(0xfff4ec,3.2,4);
    fill.position.set(.95,2.12,-1.58);
    anchor.add(contact,fill);
    const home=canvas.parentNode,next=canvas.nextSibling;
    let visible,lens;
    return {
      anchor,
      open(){
        lens=portraitLens(renderer);
        visible=player.rig.visible;
        player.rig.visible=false;
        online?.hideGuests();
        host.append(canvas);
        scene.add(anchor);
      },
      resize(w,h){
        renderer.setDrawingBufferSize(w,h,Math.min(devicePixelRatio,1.5,1920/Math.max(w,h)));
      },
      render(view,changed,distance,zoom){
        if(changed)renderer.shadowMap.needsUpdate=true;
        lens.draw(view,distance,zoom,renderCampus);
      },
      close(){
        scene.remove(anchor);
        lens.dispose();
        player.rig.visible=visible;
        renderer.shadowMap.needsUpdate=true;
        home.insertBefore(canvas,next);
        resize();
      }
    };
  }
  function renderCampus(camera,dt=0){
    const {x,z}=camera.position;
    const clearance=camera.position.y-terrain.heightAt(x,z);
    const aerial=window.toolkit.freeCam||player.state.flying;
    const range=aerial?flightRadius(clearance):0;
    const haze=aerial?flightHaze(clearance):1;
    horizon.visible=aerial&&clearance>12;
    scene.fog.density=.0026*haze;
    U.uFog.value.x=palette.fog[0]*haze;
    // Anchor the approach to the avatar, even if the follow camera has
    // swung out across the line. Inspection flight follows the lens.
    boundary.update(aerial||menus.screen==='title'||avatar.editing?camera.position:player.pos,aerial?clearance:0);
    // The elevated match camera sits in the trees behind the east court.
    // Clip the foreground canopy while retaining the entire playing deck.
    const near=!aerial&&!avatar.editing&&menus.screen!=='title'?player.padelNear:.09;
    if(camera.near!==near){camera.near=near;camera.updateProjectionMatrix()}
    lighting.updateShadows(renderer.shadowMap,x,z);
    gulls.update(dt,camera.position,U.uSunDir.value.y);
    for(const entry of distant)entry.m.visible=withinDistrict(camera.position,entry,range);
    grass.material.uniforms.clearance.value=clearance;
    grass.visible=clearance<7&&!(x>-155&&x<112&&z>-64&&z<90)&&!(x>0&&x<83&&z>75&&z<163);
    lawn.userData.grass.visible=Math.hypot(x-7,z,clearance)<35;
    for(const m of decor.group.children) {
      const b=m.geometry.boundingSphere;
      m.visible=inRange(camera.position,b,m.userData.limit,range);
    }
    vehicles.userData.update(camera.position,range);
    sky.update(camera.position);
    trees.update(camera.position,range);
    renderer.render(scene,camera);
    if(settings.streaming){
      trimGeometry??=districtGeometry(scene,distant);
      streamTextures??=districtTextures(scene,distant,renderer);
      const now=performance.now();
      trimGeometry(camera.position,range,now);
      streamTextures(camera.position,range,now);
    }else if(trimGeometry){
      // Stop releasing immediately. Start a fresh grace period if re-enabled.
      trimGeometry=streamTextures=null;
    }
  }
  installDebug({renderer,frame,player,heightAt:walkingSurface,shift,info:{fixtures:lighting.count,parking:vehicles.userData.occupancy,landmarks:ids,buildings:buildings.stats,trees:trees.stats}});
  frame(0);
  boot.finish();
  $('status').textContent='Play';$('play').disabled=$('open-map').disabled=$('customize').disabled=false;
  online=campusOnline(scene,camera,player,menus,avatar);
  renderer.setAnimationLoop(t=>{
    online?.sync();
    const screen=menus.screen;
    if(document.hidden||screen==='map'||screen==='studio'||(screen==='pause'&&!redraw)||
       (screen==='title'&&t-last<1000/30-1))return;
    const delta=Math.max(0,t-last);
    if(screen==='game'&&scale.sample(delta))resize();
    // Physics has a short step limit. The clock still keeps real elapsed
    // play time on slower machines. Resuming a menu resets the time origin.
    frame(Math.min(.08,delta/1000),delta/1000);last=t;
  });
}
start().catch(window.campusBoot.fail);
