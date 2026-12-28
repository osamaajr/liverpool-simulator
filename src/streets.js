import {lawn,westPath,court as cohenYard,toCampus} from './landmarks/cohen-plan.js';
import {fixture} from './fixtures.js';
import {blockB,electronicsLink,bridge,soffit,rectangle,electronicsRoofs,electronicsMap,localPoint} from './landmarks/electronics-plan.js';
import {section as groveSection} from './landmarks/smithdown-plan.js';
import {labs as southLabs,nurseryId,nursery,front as groveFront} from './landmarks/donnan-plan.js';
import {chemistryId,splitChemistry} from './landmarks/grove-court-plan.js';
import {newtonHeights,gnsMap,newtonName,iq,vet,dover} from './landmarks/newton-plan.js';
import {at as brownlow,brownlowMap} from './landmarks/brownlow-street-plan.js';
import {thompsonGround,whelan} from './landmarks/engineering-plan.js';
import {cathedralDrive} from './landmarks/cathedral-drive.js';
import {roofLevel as rathboneDeck} from './landmarks/rathbone-plan.js';
import {precinctName,houses,eastTerrace} from './landmarks/myrtle-gate-plan.js';
import {cambridgeName,cambridgeBuilding} from './landmarks/cambridge-plan.js';
import {bedfordName} from './landmarks/bedford-plan.js';
import {rendallFoot,rendallId,yardName} from './landmarks/rendall-plan.js';
import {streetName as lowHillName} from './landmarks/lowhill-plan.js';
import {campusBuildings,northMask} from './campus-edge.js';
import {hospitalEdge} from './landmarks/hospital-edge.js';
import {derbyName} from './landmarks/west-derby-plan.js';
import {dentalName} from './landmarks/dental-plan.js';
import {mulberryName,hallHeight,lawnStop} from './landmarks/mulberry-plan.js';
import {pleasantDrives} from './landmarks/pleasant-drives.js';
import {pavingMaterial} from './paving-stone.js';
import {pleasantFurniture,stopsAlongHill} from './landmarks/pleasant-furniture.js';
import {lifeVolumes,roof,crownPaving} from './landmarks/life-plan.js';
import {londonPlan,londonName} from './landmarks/london-plan.js';
import {schoolGround,station as pembrokeStation,centre as pembrokeCentre,crossing as pembrokeCrossing} from './landmarks/pembroke-plan.js';
import {paving as doverPaving,museum,annexe} from './landmarks/dover-plan.js';
import {ashtonPaths} from './landmarks/ashton-plan.js';
import {seating} from './interactions.js';
import {brownlowEast,peachPaving} from './landmarks/brownlow-east.js';
import {ic2,ic2Id,artSchoolId,ic2Lower,ic2Height,precinctLevel} from './landmarks/precinct-plan.js';
import {crownRoad,crownSurfaces} from './landmarks/crown-road.js';
import {engineeringRoad} from './landmarks/brownlow-road.js';
import {labPlan,walkerPlan,toStreet,hillPosition,newtonCentre} from './landmarks/brownlow-plan.js';
import {engineeringGround} from './landmarks/quad.js';
import {gardenPaths,housePlan,ids as squareIds} from './landmarks/square.js';
import {oxfordLink} from './landmarks/library-bridges.js';
import {plaza} from './landmarks/library-walk.js';
import {libraryPaving} from './landmarks/sydney-jones.js';
import {fromBeach,inBeach,pathZ} from './landmarks/beach-plan.js';
import {lodgeId,lodgeWings,passage,artsYard} from './landmarks/lodge-plan.js';
import {tower,towerCourt} from './landmarks/chadwick-tower-plan.js';
import {world,kiosk,walkPaving,station,offset,mifFront,factoryOutline} from './landmarks/chatham-plan.js';
import {theatreGround,streetExtent,streetAprons,onSouthPeach} from './landmarks/peach-plan.js';
import {mathsMap,inMathsLot} from './landmarks/maths-parking-plan.js';
import {mathsGround,mathsPaving} from './landmarks/maths.js';
import {placeBeds} from './landmarks/university-place.js';
// Street-level outlines for walkable arches, arcades and projecting upper floors.
import {victoriaGround,victoriaPiers} from './landmarks/gallery.js';
import {hubGround,hubPaving} from './landmarks/teaching-hub.js';
import {alsopGround} from './landmarks/alsop.js';
import {alsopPaving} from './landmarks/alsop-passage.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rng} from './geom.js';
import {squareGreen} from './landmarks/university-square.js';
import {guildId,guildFootprint} from './landmarks/guild.js';
import {court,reception,guildLocation,shop,studio,well,foundation,foundationGround} from './landmarks/mount-pleasant.js';
import {roadPoint,streetPoint,eastFlare,pleasantPath,visitorAisle,start,end,oxford,kerbRuns} from './landmarks/pleasant-road.js';
import {pleasantArt} from './landmarks/pleasant-art.js';
import {surface} from './garden.js';

// Hardstanding under the clinical wings, in the service yards and around
// both bends in Ashton Street. The road paint is drawn over these areas.
const medicalPaving=[
  [45,-284,76,-271,130,-256,155,-200,111,-207,82,-225,47,-229],
  [-64,-238,-5,-230,39,-224,42,-208,-11,-218,-64,-223],
  [-67,-261,50,-250,58,-240,78,-231,101,-207,56,-195,33,-204,-64,-240],
  [28,-216,60,-201,71,-76,77,-59,49,-50,46,-68,17,-79,22,-129,27,-135],
  [65,-92,173,-101,171,-65,126,-60,66,-59],
  [70,-167,117,-175,122,-99,72,-91],
  [9,-124,34,-128,27,-170,12,-168],
  [-113,-71,-111,-93,-53,-90,-51,-71],
  [13,-122,30,-121,27,-84,9,-83],
  [27,-186,40,-188,45,-159,31,-158],
  [-85,-280,52,-266,52,-246,-85,-253]
].map(ring=>({k:'paving',rings:[ring]}));

import {gardenBeds,gardenPaths as pavilionPaths} from './landmarks/xjtlu.js';
import {architectureGround,schoolPaving} from './landmarks/architecture.js';
import {sportsPaving} from './landmarks/sports-ground.js';
import {magneticPlan} from './landmarks/magnetic-centre.js';
import {paddingtonPlan,groveX,nmrId} from './landmarks/paddington-plan.js';
import {myrtlePlan,myrtleName} from './landmarks/myrtle-plan.js';
import {derby,hartley} from './landmarks/derby-plan.js';
import {clearedBuildings,linkName} from './landmarks/dover-link-plan.js';
// Generic Gill Street blocks and the unfinished part of the Brownlow
// Hill row beyond the new west edge. Keep the modelled corner houses.
const westPlaceholders=new Set(['w270880982','w270881004',
  ...Array.from({length:10},(_,i)=>'w'+(277508487+i))]);
// The southern end of Pembroke Street is a gated service access.
// The continuation over the tracks is a utilities span, not a road.
function pembrokeEnd(p){
  if(p.name!=='Pembroke Street'||p.p.at(-1)< -15)return [p];
  if(p.p[1]>=-15)return [];
  return [{...p,p:[-182.9,-96.3,-178.7,-89.4,-171.72,-33.55,-169.5,-18.8]}];
}
export function openPassages(data){
  data=hospitalEdge(londonPlan(myrtlePlan(paddingtonPlan(data))));
  const school=data.buildings.find(b=>b.id==='w84039668');
  const wings={
    ...(school?{w84039668:schoolGround(school.rings[0])}:{}),
    w1491017251:[architectureGround(data.buildings.find(b=>b.id==='w1491017251').rings[0])],
    w264210365:[engineeringGround],w264212452:[whelan.flat()],
    w1422149746:[world(kiosk).flat()],
    w193390738:[foundationGround],w42729397:alsopGround,w42729264:mathsGround,
    w42729162:[hubGround],
    [guildId]:guildFootprint(),
    w264213447:[
      victoriaGround,
      ...victoriaPiers
    ],
    w264213450:[
      [38.5,-32.15,37.9,-37.6,29.3,-36.8,29.5,-34.9,18.3,-33.8,15.6,-61.1,36.5,-63.1,36.6,-60.7,49.8,-61.9,52,-33.45],
      [39.2,-23.2,38.85,-27.25,52.35,-28.55,52.6,-24.2]
    ]
  };
  const heights={...newtonHeights,[eastTerrace]:9.41,r1282618:rathboneDeck,w596647454:19.6,w596647448:19.6,w596647461:16.55,w596647460:25.72,
    ...Object.fromEntries(houses.map(id=>[id,11.7])),w250004870:roof.bio,w42733242:8.06,w44722593:7.42,w1509755885:hallHeight,w1509755886:hallHeight,w1491017251:16.48,w364433130:13.85,w1589268239:10.65,w42729313:15.77,w1422149746:3.1,w249599302:7.4,w218755380:5.7,w218755384:10.2,w193390737:8.27,w193390738:22.56};
  const buildings=data.buildings.flatMap(b=>{
    if(clearedBuildings.has(b.id)||westPlaceholders.has(b.id))return [];
    if(b.id==='w264210370')return [{...b,rings:[derby.flat()]}];
    if(b.id==='w264210371')return [{...b,rings:[hartley.flat()]}];
    if(b.id===chemistryId){
      const [, ...north]=splitChemistry(b);
      return [...southLabs.map(({ring,h,name})=>({...b,h,name,rings:[ring.flat()]})),...north];
    }
    if(b.id===nurseryId)return [{...b,h:5.05,name:'Kids in Bloom',rings:[nursery.flat()]}];
    if(b.id==='w264212444')return [
      {...b,rings:[thompsonGround]},
      {...b,h:9.48,rings:[museum.flat()]},
      {...b,h:4.46,rings:[annexe.flat()]}
    ];
    const cambridge=cambridgeBuilding(b);
    if(cambridge)return [cambridge];
    if(b.id===rendallId)return [{...b,h:9.38,rings:[rendallFoot]}];
    if(b.id===lodgeId)return lodgeWings.map(({ring,h})=>({...b,h,rings:[world(ring).flat()]}));
    if(b.id===ic2Id)return [{...b,h:ic2Height,rings:[ic2Lower.flatMap(p=>ic2.xy(...p))]}];
    if(b.id===artSchoolId)return [{...b,h:14.96}];
    if(b.id===blockB)return electronicsRoofs.map(r=>({...b,rings:[rectangle(...r).flat()],h:r[4]}));
    if(b.id===electronicsLink)return [{...b,rings:[rectangle(...bridge).flat()],h:bridge[4],minHeight:soffit}];
    if(b.id===nmrId){
      const {upper,lower}=magneticPlan(b.footprint);
      return [{...b,h:5.75,rings:[upper.flat()]},{...b,h:3.36,rings:[lower.flat()]}];
    }
    if(b.id==='w236634927')return lifeVolumes.map(volume=>({...b,...volume}));
    if(b.id==='w502458717')return [{...b,h:20.25,rings:[factoryOutline.flatMap(p=>mifFront.xy(...p))]}];
    if(b.id==='w182089737')return [
      {...b,rings:[toStreet(walkerPlan)],h:13.05},
      {...b,rings:[toStreet(labPlan)],h:10.6,name:'Mechanical Engineering'}
    ];
    if(b.id===dover){
      // Keep a continuous footway between the street and the north lobby.
      const ring=b.rings[0].slice();
      ring[4]+=1.68;ring[2]+=.19;
      return [{...b,h:heights[b.id],rings:[ring]}];
    }
    if(b.id===iq||b.id===vet)return [{...b,h:heights[b.id],name:b.id===iq?'Great Newton House':'Veterinary Teaching Suite'}];
    if(squareIds.includes(b.id))return [{...b,...housePlan}];
    const model=heights[b.id]?{...b,h:heights[b.id]}:b;
    // The enclosed link over Oxford Street clears the carriageway below.
    if(b.id==='w47123111'){
      const {outline,h,minHeight}=oxfordLink;
      return [{...model,h,minHeight,rings:[outline.flatMap(p=>plaza.xy(...p))]}];
    }
    if(b.id===tower.id){
      const {west,east,north,south,soffit,roof}=tower;
      const ring=world([[west,north],[east,north],[east,south],[west,south]]);
      return [{...b,name:'Chadwick Tower',rings:[ring.flat()],minHeight:soffit,h:roof}];
    }
    if(b.id==='w218755384')return [{...model,rings:[theatreGround(b.rings[0])]}];
    // Sydney Jones has a recessed ground floor and solid upper floors.
    if(b.id==='w44724259')return [{...model,minHeight:5.72}];
    return wings[b.id]?.map(r=>({...model,rings:[r]}))??[model];
  });
  return {...data,northMask,buildings:campusBuildings(buildings,data.edge),
    // Mask the camera-following grass across paved entrances and courts.
    areas:[...[...gnsMap,...brownlowMap].map(([ring])=>({k:'paving',rings:[ring.flat()]})),...crownPaving,...peachPaving.map(r=>({k:'paving',rings:[r]})),{k:'paving',rings:[[14,145,63,116,94,133,91,149,52,152,48,191,15,190]]},{k:'paving',rings:[streetExtent.flat()]},...gardenBeds,...streetAprons,...mathsMap,...medicalPaving,doverPaving,...sportsPaving,{k:'paving',rings:[schoolPaving]},...data.areas.map(a=>a.k==='park'&&a.rings[0][0]===89.6&&a.rings[0][1]===363.8?{...a,k:'grass'}:a),{k:'grass',rings:[toCampus(lawn).flat()]},...[westPath,cohenYard].map(r=>({k:'paving',rings:[toCampus(r).flat()]})),...electronicsMap.map(([ring])=>({k:'paving',rings:[ring.flat()]})),{k:'paving',rings:[libraryPaving]},{k:'paving',rings:[walkPaving]},...[towerCourt,artsYard].map(r=>({k:'paving',rings:[world(r).flat()]})),...placeBeds.map(r=>({k:'grass',rings:[r]})),{k:'grass',rings:[squareGreen]},{k:'paving',rings:[[25,57,61,55,82,110,42,157,12,148,3,118,18,91]]},{k:'paving',rings:[hubPaving]},{k:'paving',rings:[alsopPaving]},{k:'paving',rings:[mathsPaving]},{k:'paving',rings:[[114,51,133,48,133,56,114,57]]}],
    paths:[...data.paths.flatMap(pembrokeEnd).flatMap(ashtonPaths).map(pleasantPath).map(visitorAisle),...gardenPaths,...pavilionPaths,{k:'path',w:4,p:[30,-29,38.5,-29.7,52.2,-31,64,-32]}]};
}
export function streetName(x,z){
  if(x>116&&x<215&&z> -32&&z<35){
    const [u,v]=localPoint(x,z);
    if(u> -6.3&&u<0&&v<4&&v> -14)return 'Electrical Engineering · Block A link';
    if(u>0&&u<65&&v<4.2&&v> -54)return 'Electrical Engineering · Block B';
    if(u>=65&&u<82.5&&v<4.4&&v> -42)return 'Brownlow Hill · service yard';
  }
  if(x>308&&x<338&&z> -39&&z< -3)return 'NMR Centre for Structural Biology';
  const localName=newtonName(x,z);
  if(localName)return localName;
  const approachName=lowHillName(x,z)??derbyName(x,z);
  if(approachName)return approachName;
  if(x< -141&&x> -198&&z>18&&z<86){
    const [u,v]=hillPosition(x,z);
    if(v<7.58&&v> -41&&Math.abs(u-newtonCentre(v))<6.25)return 'Great Newton Street';
    if(u> -26&&u<3&&v<0&&v> -35.5)return 'Engineering · west court';
  }
  const courtName=mulberryName(x,z);
  if(courtName)return courtName;
  const bedford=cambridgeName(x,z)??bedfordName(x,z);
  if(bedford)return bedford;
  const westLink=linkName(x,z);
  if(westLink)return westLink;
  const yard=yardName(x,z);
  if(yard)return yard;
  const precinct=precinctName(x,z);
  if(precinct)return precinct;
  const myrtle=myrtleName(x,z);
  if(myrtle)return myrtle;
  if(z>=217.29&&z<366&&x>300&&x<397){
    const offset=x-groveFront.xy((322.5-z)/Math.sin(groveFront.angle),0)[0];
    // The east pavement widens at the join with the nursery drive.
    if(offset>-.4&&offset<17.2)return 'Grove Street';
    if(offset>=17.2&&z<266)return 'Kids in Bloom';
    if(offset<0&&z>321&&z<365)return 'Donnan Laboratories';
  }
  if(x>342&&x<374&&z>=47.1&&z<217.29){
    const [,w,,,e]=groveSection(z);
    if(x>w-2.48&&x<e+2.48)return 'Grove Street';
  }
  if(x>343&&z> -97&&z<180){
    if(Math.abs(x-groveX(z))<11.75&&z<47.1)return 'Grove Street';
    if(x>426&&x<502&&x>397.03+(z-44.5)*.5265){
      const offset=z-99.46-Math.min(3.1,Math.max(0,444-x)*.26);
      if(offset> -7.3&&offset<5.36)return 'Elm Grove';
    }
    if(z>26&&x>369&&Math.abs(x-(z<44?366.5+(z-28.6)*1.72:393.3+(z-44.5)*.5265))<9.95)return 'Smithdown Lane';
    if(x>392&&z>21&&z<44&&x<448)return 'Kaplan Living · International College';
    if(x>373&&x<446&&z> -40&&z<=21)return 'The Spine · Paddington Village';
    if(x>388&&x<449&&z<=-40)return 'Novotel · Paddington Village';
    if(x>365&&x<405&&z>76&&z<131)return 'Small Animal Practice';
  }
  if(x> -204&&x< -118&&z>81&&z<163){
    if(z>87&&z<144&&Math.abs(x+198.18-(z-89.31)*.09)<4.8)return 'Duckinfield Street';
    if(x> -193&&x< -165&&z>87&&z<151)return 'Liverpool Science Park';
    if(z>84&&precinctLevel(x,z)<-.35)return 'Lutyens Crypt';
  }
  const guild=guildLocation(x,z);
  if(guild)return guild;
  if(x>129&&x<159&&z>78&&z<94)return 'The Augustus John';
  if(x>147&&x<172&&z>80&&z<112)return 'Peach Street';
  if(x>184&&x<196&&z>116&&z<129)return 'Chadwick Building';
  if(x>221&&x<234&&z>=101&&z<112)return 'Crown Place · Reception';
  if(x>220&&x<241&&z>=108&&z<123)return 'Crown Place';
  if(x>331&&x<351&&z>139&&z<156)return 'Grove Street · Chemistry gate';
  if(x>287&&x<326&&z>181&&z<211)return 'Chemistry Garden';
  if(x>289&&x<338&&z>=109&&z<=149)return 'Crown Place · Grove Walk';
  if(x>=241&&x<294&&z>=109&&z<124)return 'Crown Place · Gardens';
  if(inMathsLot(x,z))return 'Mathematics car park';
  if(onSouthPeach(x,z))return 'Peach Street';
  if(x>144&&x<204&&z>262&&z<300){
    const u=offset(x,z),t=station(x,z);
    if(t>=105.5&&t<133&&u> -60&&u< -7.8){
      if(u< -55)return 'Peach Street';
      if(u>=tower.west&&u<=tower.east&&t<=tower.south)return 'Chadwick Tower';
      if(t>=111.65&&t<115.91)return 'Chesnut Street';
      return 'Car Park 13.5';
    }
  }
  if(inBeach(x,z)){
    const [u,v]=fromBeach(x,z);
    if(v>.41)return 'Oxford Street';
    if(u>=0&&u<20&&v>pathZ)return 'Beach Volleyball Court';
    if(u>=0&&u<16&&v>=-58.15)return 'Oliver Lodge Garden';
    if(u>=16||v< -58.15)return 'Materials Innovation Factory';
  }
  if(x>180&&x<260&&z>111&&z<380){
    const t=station(x,z),u=offset(x,z);
    if(t>192&&t<205)return 'Oxford Street';
    if(u>=passage.left&&u<=passage.right&&t>passage.north&&t<passage.south)return 'Oliver Lodge Building';
    if(u< -1.7&&u> -9.8&&t>148&&t<158.5)return 'Surface Science Research Centre';
    if(u> -9&&u<14&&t>=passage.south&&t<190)return 'Oliver Lodge · Oxford Street approach';
    if(u>-27&&u<-9&&Math.abs(t)<3)return 'Chadwick Lecture Theatres';
    if(u<-4.35&&u>-9&&t>50&&t<80)return 'Chadwick · Physical Sciences';
    if(u>=9&&u<49&&t>81&&t<117)return 'Materials Innovation Factory';
    if(u>-10&&u<9&&t>-41&&t<192)return 'Chatham Street';
  }
  const dx=x+76.6,dz=z-93.5,west=Math.abs(dx*.9414+dz*.3373),south=dz*.9414-dx*.3373;
  if(west<41 && south>0 && south<68)return 'Cathedral Piazza';
  if(west<18 && south<=0 && south>-12)return 'Lutyens Crypt';
  if(x>109&&x<143&&Math.abs(z-139.37-(x-109)*.077)<5.4)return 'Mathematical Sciences Building';
  if (x>37 && x<54 && Math.abs(z+30)<4) return 'Ashton Arch';
  if (x>54 && x<61 && z>26 && z<38) return 'Victoria Gallery & Museum';
  if(x>131&&x<162.6&&z>48.658-(x-132)*.076&&z<60.7)return 'Alsop Arcade';
  if(z>44&&z<105&&Math.abs(x-168.8+(z-40.2)*.096)<5.89)return 'Peach Street';
  if(x>=119&&x<352&&Math.abs(z-29.8+(x-267.2)*(x<267.2?.10305:.03733))<10.1)return 'Brownlow Hill';
  if (x>78 && x<124 && z>30 && z<44) return 'Brownlow Hill';
  if(x>245&&x<265&&z> -73&&z< -55)return 'Life Sciences Building';
  if(x>295&&x<315&&z> -85&&z< -62)return 'Biosciences Building';
  if(x>231&&x<305&&z> -97&&z< -60)return 'Crown Street · Car Park 18';
  if(z>=-86&&z<20&&Math.abs(x-225.4-(z+52.6)*(z< -52.6?.667:.571))<8)return 'Crown Street';
  if(x> -90&&x< -71&&z> -69.8&&z< -58.8)return 'DIF · rear terrace';
  if(x> -97&&x< -72&&z> -60&&z< -43.5)return 'Brodie · service court';
  if(x> -116&&x< -43&&z>3&&z<33+(x> -85?12:0))return 'Engineering · workshop yard';
  if(x> -114&&x< -39&&z> -14.3&&z< -3.5)return 'Engineering Lane';
  if(x> -107&&x< -52&&z> -79.36+.089*x&&z< -72.96+.089*x)return 'Digital Innovation Facility';
  if(z< -14&&z> -239.7&&Math.abs(x-brownlow(z)[0])<8.48)return 'Brownlow Street';
  if (z<-60){
    const dentalPlace=dentalName(x,z);
    if(dentalPlace)return dentalPlace;
    if (z<-238&&z>-251&&x>19&&x<47) return 'School of Dentistry';
    if (z<-242&&z>-255&&x>-32&&x<1) return 'Liverpool University Dental Hospital';
    if (x>29&&x<43&&z<-183&&z>-204) return 'Cedar House · School of Medicine';
    if (x>51.8&&x<58&&z<-175&&z>-196) return 'Sherrington Lecture Theatres';
    if (x>53&&x<60&&z<-155&&z>=-175) return 'Sherrington · Medical School';
    if (x>115&&x<135&&z>-78) return 'Nuffield Wing';
    if (x>146&&x<165&&z>-70) return 'Sherrington · Physiology';
    if(x>-426&&x<139&&z> -344&&z< -192){
      const [u,d]=pembrokeStation(x,z),v=d-pembrokeCentre(u);
      if(u< -240&&v<42&&v>(u< -310?-60:-23))return londonName(u,v);
      if(u< -62){
        if(u< -219&&v>5.48)return 'Great Newton Street';
        if(u< -222&&v< -5.48)return 'Anson Street';
        if(u< -162&&v< -6&&v> -20)return 'Wolfson Building';
        if(u> -140&&u< -129&&v< -6.2&&v> -20)return 'John E. Monk';
        if(u< -170&&v>6.21&&v<14)return 'LSTM Reception';
        if(u> -145.5&&u< -124&&v>7&&v<18)return 'LSTM Old School';
        if(Math.abs(u+166.79)<3.1&&v>5.48)return 'Pembroke Street';
        if(v< -6&&Math.abs(u+70.25)<5.1)return 'Daulby Street';
        if(v< -8&&u> -91&&u< -75)return 'Pembroke House';
        if(v>5.5&&Math.abs(u+99.88)<4.82)return 'Brownlow Street';
        if(v>6.3&&v<20&&u> -95)return 'School of Veterinary Science';
        if(v>7&&u< -105)return 'Liverpool School of Tropical Medicine';
      }
      if(v>8&&u> -39&&u< -21)return 'Brownlow Group Practice';
      if(v>8&&u> -5&&u<41&&d<18)return 'Cedar House · School of Medicine';
      if(v< -7&&u>70&&u<145)return 'Clatterbridge Cancer Centre';
      if(Math.abs(u-pembrokeCrossing)<2.2&&Math.abs(v)<7.94)return 'Pembroke Place · crossing';
      if(Math.abs(v)<8.15)return 'Pembroke Place';
    }
    if (x>-113&&x<48&&Math.abs(z+83.36-.087*x)<4.4) return 'Dover Street';
    if (z>-225&&Math.abs(x-63.47-z*.084)<9.6) return 'Ashton Street';
  }
  if (x>52 && x<78 && z<43 && z>-68) return 'Ashton Street';
  if (x>-14 && x<-4 && z>32 && z<49) return 'Victoria Building';
  if (z>45 && z<90 && Math.abs(z-57+x*.116)<13) return 'Brownlow Hill';
  if (x>57 && x<119 && z>49 && z<109) return 'University Square';
  if(z>=147&&z<=338&&x>-111&&x<30){
    const [u,v]=streetPoint(end+(z-148)*1.17);
    if(Math.hypot(x-u,z-v)<13)return 'Mount Pleasant';
  }
  if ((Math.abs(x-51)<13 && z>56 && z<102) || (Math.abs(x-48.7+.60*(z-94))<12 && z>=94 && z<150)) return 'Mount Pleasant';
  return '';
}

// Draw the asphalt, stone paving and painted lines from sections of the OSM street centrelines.
export function streets(buildings,data){
  const group=new T.Group(), parts=[], road=[], paving=[], random=rng(53);
  const stone=surface(false);
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
  const g=canvas.getContext('2d'),d=g.createImageData(512,512);
  for(let i=0;i<d.data.length;i+=4){
    const v=73+38*(random()-.5)+12*random()**18;
    d.data.set([v,v+2,v+6,255],i);
  }
  g.putImageData(d,0,0);
  const map=new T.CanvasTexture(canvas);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const ash=new T.MeshLambertMaterial({map});
  map.userData.footing='asphalt';
  const iron=0x292f36,metal=0x505c61,cream=0xdedccf,gold=0xe5b23c;
  const face=new T.Matrix4();
  const orient=(x,z,a)=>face.makeRotationY(a).setPosition(x,0,z);
  function add(geo,hex,x,y,z,ay=0){
    const pos=geo.attributes.position,c=new T.Color(hex),rgb=new Float32Array(pos.count*3);
    for(let i=0;i<pos.count;i++)c.toArray(rgb,3*i);
    geo.setAttribute('color',new T.BufferAttribute(rgb,3));
    parts.push(geo.rotateY(ay).translate(x,y,z).applyMatrix4(face));
  }
  const box=(x,y,z,w,h,b,c,a=0)=>add(new T.BoxGeometry(w,h,b),c,x,y,z,a);
  const pole=(x,z,h,r,c)=>add(new T.CylinderGeometry(r*.75,r,h,8),c,x,h/2,z);
  function slab(x,z,w,l,y,asphalt=false){
    const geo=new T.PlaneGeometry(w,l).rotateX(-Math.PI/2).translate(x,y,z).applyMatrix4(face);
    const {position:p,uv}=geo.attributes,scale=asphalt?.22:1;
    for(let i=0;i<4;i++)uv.setXY(i,p.getX(i)*scale,-p.getZ(i)*scale);
    (asphalt?road:paving).push(geo);
  }
  function barrier(x,z,w,b,h){
    const r=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
      const p=new T.Vector3(x+i*w/2,0,z+j*b/2).applyMatrix4(face);return [p.x,p.z];
    });
    const X=r.map(v=>v[0]),Z=r.map(v=>v[1]);
    buildings.grid.add({rings:[r],base:0,top:h},Math.min(...X),Math.min(...Z),Math.max(...X),Math.max(...Z));
  }
  const line=(x,z,w,b,c=cream,y=.049)=>add(new T.PlaneGeometry(w,b).rotateX(-Math.PI/2),c,x,y,z);
  const roadPath=[[-158.6,76.9],[-46.7,62.2],[-9.7,58.3],[30.4,52.8],[50.8,50.9],[112.9,45.7]];
  function brownlow(path){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[ex,ez]=path[i],w=Math.hypot(ex-x,ez-z);
      const faceAngle=Math.atan2(ez-z,ex-x);
      orient(x,z,-faceAngle);
      // Stop the level flags before the descending west steps.
      if(i===1)slab(w/2,-1.62,w+2,18.76,.0145);
      else slab(w/2,0,w+2,22,.014+i*.0005);
      // The laboratory frontage joins this segment twenty metres past its start.
      if(i<3)continue;
      const start=i===3?20:0;
      slab((w+start)/2,0,w-start+.8,8.25,.031+i*.00065,true);
      if(i===3){
        for(let k=start+3;k<w-10;k+=6){
          line(k,1.34,2,.105);
          line(k,-1.34,2,.105);
        }
        line(w-5,-1.81,.28,4.3);
        for(const z of [-2.65,0]){
          line(w-12,z,3.5,.144);
          for(const sign of [-1,1])box(w-10.72,.05,z+sign*.22,1.18,.005,.155,cream,sign*.406);
        }
        line(w-12.7,.418,.147,.886);
        for(const sign of [-1,1])box(w-12.7+sign*.16,.05,.63,.718,.005,.15,cream,sign*1.05);
      }else for(let k=i===4?15:27;k<w-2;k+=6)line(k,0,2,.105);
      for(const s of [-1,1]){
        let left=start,right=w;
        if(s===1){if(i===4)right-=5;if(i===5)left+=10.68}
        // End the solid kerb before the studded landing and use the same
        // offset for the painted lines on both sides of the road.
        if(i===3)right-=1.89;
        if(i===4)left+=1.89;
        // The broad crossing outside Ashton Plaza runs from station
        // 9.64 to 20.36. Leave the full depth of both tactile pads clear.
        const ranges=i===5?[[left,9.55],[20.46,right]]:[[left,right]];
        const point=(u,d)=>[x+u*Math.cos(faceAngle)-d*Math.sin(faceAngle),
          z+u*Math.sin(faceAngle)+d*Math.cos(faceAngle)];
        for(const [lo,hi] of ranges){
          if(hi<=lo)continue;
          buildings.walks.run(point,lo,hi,s*4.08,s,{road:.034,tint:0xf4e7d1});
          for(const r of [3.71,3.92]){
            const end=i===4&&s===1?w-r:hi;
            line((lo+end)/2,s*r,end-lo,.084,0xe4bf51);
          }
        }
        for(let k=left+10;k<right;k+=24){
          if(i===5&&k<21)continue;
          line(k,s*3.44,.48,.38,0x252831);
          for(let j=-3;j<4;j++)line(k+j*.06,s*3.44,.027,.34,metal,.052);
        }
      }
    }
  }
  const crownAsphalt=[],crownFlags=[];
  crownRoad(T,buildings,{road:crownAsphalt,paving:crownFlags,orient,add,box,line});
  crownSurfaces(T).forEach((material,i)=>{
    const parts=i?crownFlags:crownAsphalt;
    const mesh=new T.Mesh(mergeGeometries(parts),material);
    mesh.name=i?'Crown Street flags':'Crown Street asphalt';group.add(mesh);
    parts.forEach(g=>g.dispose());
  });
  engineeringRoad(T,{road,orient,box,line,add});
  brownlow(roadPath);
  group.add(brownlowEast(T,buildings,{road,orient,slab,line,box,add}));
  // Quarter circle where Brownlow Hill turns into Mount Pleasant. Both
  // kerbs share the same tangent frame at this junction.
  const corner=Math.atan2(5.2,62.1),pivot=10.68;
  orient(50.8,50.9,corner);
  function bendPoint(r,i){
    const a=i*Math.PI/64;
    return [pivot-r*Math.cos(a),pivot-r*Math.sin(a)];
  }
  const turn=[[4,4],...Array.from({length:33},(_,i)=>bendPoint(6.5,i))];
  const asphalt=new T.ShapeGeometry(new T.Shape(turn.map(([x,z])=>new T.Vector2(x,-z))))
    .rotateX(-Math.PI/2).translate(0,.036,0).applyMatrix4(face);
  const {position:ap,uv:au}=asphalt.attributes;
  for(let i=0;i<ap.count;i++)au.setXY(i,ap.getX(i)*.22,-ap.getZ(i)*.22);
  road.push(asphalt);
  buildings.walks.add(turn.slice(1).map(([u,v])=>{
    const q=new T.Vector3(u,0,v).applyMatrix4(face);
    return [q.x,q.z];
  }),1,{width:2.47,tint:0xf4e7d1,road:.036});
  const pivotPoint=new T.Vector3(pivot,0,pivot).applyMatrix4(face);
  for(let i=0;i<32;i++){
    orient(pivotPoint.x,pivotPoint.z,corner-(i+.5)*Math.PI/64);
    for(const r of [6.76,6.97])line(-r,0,.083,r*Math.PI/64+.006,0xe4bf51);
  }
  // Mount Pleasant. Bend the whole cross-section, including the kerbs and
  // road markings. Independent rectangles used to leave gaps at the joins.
  orient(0,0,0);
  function ribbon(a,b,offset,width,y,height=0){
    const n=Math.ceil((b-a)*2);
    const geo=height?new T.BoxGeometry(b-a,height,width,n):
      new T.PlaneGeometry(b-a,width,n).rotateX(-Math.PI/2);
    const p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      const d=(a+b)/2+p.getX(i),r=offset+p.getZ(i);
      // Keep both edges of the centre dashes on the original centreline.
      const [x,z]=streetPoint(d,r-(r< -1?eastFlare(d):0));
      p.setXYZ(i,x,p.getY(i)+y,z);
    }
    if(height)geo.computeVertexNormals();
    return geo;
  }
  const strip=(a,b,r,w,y,color,h)=>add(ribbon(a,b,r,w,y,h),color,0,0,0);
  const carriageway=ribbon(start-.4,oxford+.1,0,8.25,.027);
  const {position:roadPos,uv:roadUV}=carriageway.attributes;
  for(let i=0;i<roadPos.count;i++)roadUV.setXY(i,roadPos.getX(i)*.22,-roadPos.getZ(i)*.22);
  road.push(carriageway);
  // The block-paved bend at 126 follows the same curve as the paint.
  const setts=ribbon(248.45,oxford-4.16,0,8.17,.038);
  const {position:stones,uv:joints}=setts.attributes;
  for(let i=0;i<stones.count;i++)joints.setXY(i,stones.getX(i),-stones.getZ(i));
  const granite=pavingMaterial('blocks');
  granite.color.setHex(0x878995);
  const bend=new T.Mesh(setts,granite);
  bend.name='Mount Pleasant · stone setts';
  group.add(bend);
  for(const d of [248.45,263.22,oxford-4.34])strip(d,d+.18,0,8.17,.043,0x98999d);
  for(let k=start+21;k<oxford-7;k+=6)strip(k-1,k+1,0,.105,.049,cream);
  for(const side of [-1,1]){
    // Pave both footways as one continuous ribbon through each bend.
    const from=side<0?end-7:48.5;
    const footway=ribbon(from,oxford-4.16,side*5.64,3.12,.032);
    const {position:q,uv}=footway.attributes;
    for(let i=0;i<q.count;i++)uv.setXY(i,q.getX(i),-q.getZ(i));
    paving.push(footway);
    for(const [a,b] of kerbRuns(side)){
      // One broad kerbside restriction inside each bus cage. Never
      // print the double yellows through the cage or its end bars.
      const stops=side<0?[[1.85,20.292],[lawnStop-10,lawnStop+6.1]]:stopsAlongHill.map(([d])=>[d-6.1,d+11.8]);
      if(a< -30.7){
        for(const r of [3.71,3.92])strip(side>0?start+r:a,-30.7,side*r,.084,.049,0xe4bf51);
      }
      let cursor=a< -30.7?-26.98:a;
      function yellows(end){
        if(end>cursor)for(const r of [3.71,3.92])strip(cursor,end,side*r,.084,.049,0xe4bf51);
      }
      for(const [lo,hi] of stops){
        if(hi<=a||lo>=b)continue;
        yellows(lo);
        cursor=Math.min(b,hi);
        strip(Math.max(a,lo),cursor,side*3.91,.21,.052,0xe8c770);
      }
      yellows(b);
      for(let k=a+10;k<b-1;k+=24){
        strip(k-.24,k+.24,side*3.44,.38,.049,0x252831);
        for(let j=-3;j<=3;j++)strip(k+j*.06-.0135,k+j*.06+.0135,side*3.44,.34,.052,metal);
      }
    }
  }
  group.add(pleasantDrives(T,buildings,road,paving,data));
  group.add(cathedralDrive(T,buildings,road,paving,data));
  orient(0,0,0);
  // Painted bus cage outside the café. The offsets exclude the bay flare.
  const yellow=0xe8c770;
  strip(1.85,20.292,-2.731,2.58,.036,0x904c42);
  for(let i=0;i<11;i++)strip(2.156+1.65*i,3.126+1.65*i,-1.54,.112,.044,yellow);
  for(const x of [1.94,20.186])strip(x-.055,x+.055,-2.738,2.421,.044,yellow);
  const {art,decals}=pleasantArt(T);
  function busLettering(d,side,mark=ribbon(d-2.49,d+2.49,side*2.635,1.587,.054)){
    const {uv}=mark.attributes,[u,v,uw,vh]=art.stop;
    const rgb=new Float32Array(uv.count*3),inkColor=new T.Color(yellow);
    for(let j=0;j<uv.count;j++){
      const x=uv.getX(j),y=uv.getY(j);
      uv.setXY(j,u+(side<0?1-y:y)*uw,v+(side<0?x:1-x)*vh);
      inkColor.toArray(rgb,j*3);
    }
    mark.setAttribute('color',new T.BufferAttribute(rgb,3));
    group.add(new T.Mesh(mark,decals));
  }
  busLettering(8.368,-1);
  // The inbound shelter at the north lawn has a worn red bus cage
  // independent of the stop outside the cathedral on the other side.
  const lo=lawnStop-10,hi=lawnStop+6.1;
  strip(lo,hi,-2.745,2.55,.036,0x855247);
  for(let k=lo+.24;k<hi-.98;k+=1.62)strip(k,k+.974,-1.54,.112,.052,yellow);
  for(const x of [lo,hi])strip(x-.06,x+.06,-2.73,2.4,.052,yellow);
  busLettering(lawnStop-1.76,-1);
  for(const [d] of stopsAlongHill){
    const a=d-6.1,b=d+11.8;
    if(d>200)strip(a,b,2.738,2.58,.036,0x995a47);
    for(let k=a+.3;k<b-1;k+=1.65)strip(k,k+.97,1.54,.112,.051,yellow);
    for(const x of [a,b])strip(x-.055,x+.055,2.74,2.42,.052,yellow);
    busLettering(d+2.85,1);
  }
  // Eastbound stop on Oxford Street by the arcade.
  orient(-33.42,342.87,-Math.atan2(22.9,242.7));
  line(0,-2.66,17.8,2.47,0x815044,.041);
  line(0,-3.86,17.8,.138,yellow,.053);
  for(let k=-8.15;k<8.42;k+=1.62)line(k,-1.49,.98,.11,yellow,.053);
  for(const x of [-8.84,8.84])line(x,-2.68,.116,2.46,yellow,.053);
  busLettering(0,-1,new T.PlaneGeometry(4.98,1.587).rotateX(-Math.PI/2)
    .translate(0,.056,-2.637).applyMatrix4(face));
  group.add(pleasantFurniture(T,buildings));
  orient(47.31,70.93,1.487);
  for(const z of [-1.12,-.49]){
    line(0,z,6.087,.613,0x625f5e,.035);
    for(let i=0;i<51;i++)line(i*.118-2.956,z,.034,.606,0x888482,.037);
  }
  orient(48.7,94.2,Math.atan2(-53.8,-32.7));
  slab(45.45,9.84,6.104,11.67,.041,true);
  for(const sign of [-1,1]){
    const x=45.45+sign*3.052;
    box(x,.064,8.4,.178,.12,8.354,0xb7b5b2);
    for(const k of [.21,.422])line(x-sign*k,8.45,.077,8.89,yellow,.057);
    line(x+sign*.571,6.31,1.005,4.06,0x858481,.037);
    for(let j=0;j<17;j++)for(let i=0;i<4;i++)line(x+sign*(.241+i*.211),4.48+j*.229,.051,.061,0xa5a59a,.041);
  }
  line(45.451,4.414,5.941,.25,iron,.061);
  for(let j=0;j<71;j++)line(42.53+j*.083,4.414,.022,.224,metal,.067);
  for(let j=0;j<15;j++)line(23.54+j*1.672,-2.015,.98,.094);
  for(const x of [23,48.174])for(let j=0;j<3;j++)line(x,-2.217-j*.553,.095,.344);
  // Short spurs, oval lanterns and tapered posts beyond the crossing.
  for(const [x,z,angle] of [[45.72,65.09,1.5],[...roadPoint(-17,4.33),1.43],[...roadPoint(11,4.33),1.15],[32.598,110.69,.976],[...roadPoint(40.66,4.82),.989],[29.23,136.56,-2.164]]){
    orient(x,z,angle);
    pole(0,0,7.711,.092,metal);
    pole(0,0,1.273,.125,metal);
    box(0,6.991,.576,.086,.079,1.204,metal);
    add(new T.SphereGeometry(1,14,8).scale(.199,.099,.436),iron,0,7.029,1.36);
    add(new T.SphereGeometry(1,12,6).scale(.16,.054,.36),0xffedb7,0,6.952,1.369);
    fixture(group,face,0,6.952,1.369,'lantern');
    barrier(0,0,.204,.204,7.71);
  }
  orient(0,0,0);
  slab(85,78,58,49,.011);slab(63,-9,27,108,.009);
  orient(83.9,33.4,.089);slab(18.5,5.32,54,12,.02);
  orient(82.85,21.75,-1.481);slab(0,6.01,24.22,12.6,.018);
  function apron(outline,holes){
    const pts=r=>r.map(([x,z])=>new T.Vector2(x,-z));
    const shape=new T.Shape(pts(outline));
    for(const {ring} of holes)shape.holes.push(new T.Path(pts(ring)));
    const geo=new T.ShapeGeometry(shape).rotateX(-Math.PI/2).translate(0,.021,0);
    const {position:p,uv}=geo.attributes;
    for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i),-p.getZ(i));
    paving.push(geo);
  }
  // The west wing diverges from the road. Loop around the recessed path
  // and through-lobby cut, then follow the edge of the Sphinx Garden.
  apron([court.xy(-5,-16),[75,113],[68,151],[41,155],
    reception.xy(67,-1),reception.xy(67,17.65),reception.xy(49.6,17.65),reception.xy(49.6,9.02),reception.xy(40,9.02),
    [12,155],court.xy(-5,10.8)],[shop]);
  apron([[29,60],[54,57],[58,79],[52,96],[33,123],[23,117],[17,92]],[well,studio]);
  apron([[21,114],[34,114],[15,148],[11,147],[13,125]],[]);
  orient(50.8,50.9,-1.487);slab(16,0,23,19,.019);
  orient(44,-30,.095);slab(1,0,32,5,.021);
  // Pave the service corner under the scooter row and the cycle stands.
  orient(-46.7,72.5,Math.atan2(8.5,78.3));slab(-5.48,5.75,12.2,14.12,.022);
  orient(-35.4,-22.8,Math.atan2(3.1,34.8));slab(17.4,2.85,34.8,6.33,.016);
  orient(-12.9,49,Math.atan2(7.7,67));
  slab(4.55,-8.5,8.34,21.6,.027);
  // Open pavement outside Victoria, with pale stone seats on inset bases.
  for(const x of [13.9,22.2,36.31,53.9]){
    box(x,.163,3.11,3.53,.28,.47,0x76645b);
    box(x,.402,3.11,3.91,.31,.66,0xd2c0aa);
    barrier(x,3.11,3.91,.66,.557);
    seating(buildings,face,x,.557,3.11,3.9);
  }
  for(const [a,b] of [[9.58,37.73],[45.81,66.92]]){
    box((a+b)/2,.676,.192,b-a,1.349,.407,0x69584f);
    box((a+b)/2,1.38,.21,b-a,.13,.53,0x9a7864);
    for(let i=0;i<4;i++){
      const y=i*.317;
      box((a+b)/2,y+.094,.404,b-a,.016,.016,0x483c36);
      for(let u=a+.57*(i%2);u<b;u+=1.14)box(u,y+.25,.405,.013,.31,.015,0x483c36);
    }
  }
  // Tactile paving and marked pedestrian crossing.
  orient(30.4,52.8,.11);
  for(const s of [-1,1]){
    for(let j=0;j<18;j++)line(s*1.72,j*.45-3.8,.15,.21);
    line(0,s*4.79,3.56,1.11,0xc98967,.047);
    for(let j=-10;j<=10;j++)for(let k=0;k<5;k++)line(j*.16,s*(4.43+k*.17),.06,.06,0xae7459,.052);
    // Four connected lengths, starting beyond the crossing studs.
    const z=s<0?1.34:0;
    for(let i=0;i<4;i++){
      const dz=i%2?.57:-.57;
      add(new T.PlaneGeometry(Math.hypot(2,dz)+.026,.1).rotateX(-Math.PI/2),
        cream,s*(3.07+i*2),.052,z,Math.atan(-s*dz/2));
    }
  }
  // Lanterns and traffic signals east of the arch.
  for(const x of [24,48,133]){
    const side=x===48 ? 1:-1;
    orient(x,57-.118*x+5*side,.118);
    pole(0,0,7.3,.109,metal);pole(0,0,1.14,.155,iron);
    box(0,7.25,-.4*side,.12,.09,.91,metal);
    box(0,7.19,-.94*side,.36,.12,.8,iron);box(0,7.116,-.94*side,.3,.04,.72,0xfff4cf);
    fixture(group,face,0,7.116,-.94*side);
    barrier(0,0,.21,.21,7.2);
  }
  for(const [x,z,a] of [[28.1,48.47,1.69],[33.16,57.36,-1.45],[46,46,1.69],[60.7,55.05,-1.45],[46,58,0],[71.9,54.26,-1.45]]){
    orient(x,z,a);
    if(x>50||x<40)barrier(0,0,.174,.174,3.9);
    pole(0,0,3.9,.077,iron);box(0,3.31,0,.54,1.52,.19,iron);
    for(let j=0;j<3;j++)add(new T.CircleGeometry(.173,14),j===((x===46)?0:2)?(j?0x22df92:0xff3025):0x13191c,0,3.74-j*.43,.11);
    fixture(group,face,0,x===46?3.74:2.88,.11,x===46?'stop':'signal');
    box(0,1.1,.06,.19,.37,.18,gold);
  }
  // Small-scale cues along both ends of the route.
  const labels=document.createElement('canvas');labels.width=1024;labels.height=512;
  const ink=labels.getContext('2d'),panels=[];
  function panel(name,row,x,y,z,w,h){
    ink.fillStyle=row===0?'#faf9e7':'#1d3553';ink.fillRect(0,row*128,1024,128);
    ink.fillStyle=row===0?'#171925':'#fffcf2';ink.textBaseline='middle';ink.textAlign='center';ink.font='bold 85px Arial';
    ink.fillText(name,512,row*128+68,964);
    const geo=new T.PlaneGeometry(w,h).translate(x,y,z).applyMatrix4(face),uv=geo.attributes.uv;
    for(let j=0;j<4;j++)uv.setY(j,(3.02-row+.96*uv.getY(j))/4);
    panels.push(geo);
  }
  orient(-4.6,30.57,Math.PI+.124);
  box(0,1.25,0,1.88,2.5,.16,0x18304a);barrier(0,0,1.88,.16,2.5);
  box(0,2.4,.084,1.87,.057,.02,gold);
  panel('Brownlow Hill   ↗',1,0,2.09,.091,1.84,.31);
  panel('←   Victoria Building',2,0,1.65,.091,1.84,.27);
  panel('Harrison Hughes   →',3,0,1.21,.091,1.84,.27);
  const atlas=new T.CanvasTexture(labels);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
  group.add(new T.Mesh(mergeGeometries(panels),new T.MeshLambertMaterial({map:atlas})));

  // Litter bins, bench on Ashton Street and the Brownlow Hill bike stands.
  for(const [x,z] of [foundation.xy(8.07,-4.62),foundation.xy(73.32,-4.11),[59.35,18.14]]){
    orient(x,z,.115);pole(0,0,1.06,.324,iron);
    add(new T.CylinderGeometry(.26,.34,.12,12),metal,0,1.11,0);
    for(const y of [.2,.73,1.02])add(new T.CylinderGeometry(.35-y*.08,.35-y*.08,.02,12),gold,0,y,0);
    box(0,.88,0,.39,.17,.536,0x070a10);barrier(0,0,.56,.56,1.15);
  }
  for(const [x,z,a] of [[61,20,1.5]]){
    orient(x,z,a);
    for(const side of [-1,1])box(side*.99,.29,0,.23,.56,.66,0xbab5ab);
    for(let j=-3;j<=3;j++)box(0,.56,j*.1,2.45,.09,.085,0xa46f47);
    barrier(0,0,2.45,.68,.61);
    seating(buildings,face,0,.605,0,2.45);
  }
  orient(...foundation.xy(5.62,-4.29),foundation.angle);
  for(let i=-2;i<=2;i++){
    for(const s of [-1,1])pole(i*1.01,.372*s,.75,.033,metal);
    add(new T.TorusGeometry(.37,.033,5,10,Math.PI).rotateY(1.57),metal,i*1.01,.75,0);
    barrier(i*1.01,0,.084,.83,1.12);
  }
  for(const [batch,material] of [[paving,stone],[road,ash],[parts,new T.MeshLambertMaterial({vertexColors:true})]]){
    const mesh=new T.Mesh(mergeGeometries(batch),material);mesh.name='Brownlow Hill';group.add(mesh);
    batch.forEach(g=>g.dispose());
  }
  return group;
}
