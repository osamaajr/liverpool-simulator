import {searchCampus,resultLimit} from './map-directory.js';
import {chatham as crownDrive} from './landmarks/chatham-lane-plan.js';
import {mathsMap,mathsParkingRing} from './landmarks/maths-parking-plan.js';
import {libraryMap} from './landmarks/cohen-plan.js';
import {electronicsMap,frontage as labFront} from './landmarks/electronics-plan.js';
import {hillStopMap,hillStop,hillEast} from './landmarks/hill-stop.js';
import {smithMap} from './landmarks/smithdown-plan.js';
import {groveSouthMap,front as labFrontage} from './landmarks/donnan-plan.js';
import {groveCourtMap} from './landmarks/grove-court-plan.js';
import {gardenStops,eastGardenMap} from './landmarks/chemistry-walk-plan.js';
import {plazaStop,approachMap} from './landmarks/research-plan.js';
import {gnsMap,point as newton} from './landmarks/newton-plan.js';
import {hartMap,route as cryptWalk} from './landmarks/hart-plan.js';
import {difMap,rear as difRear} from './landmarks/dif-plan.js';
import {at as brownlow,brownlowMap} from './landmarks/brownlow-street-plan.js';
import {boilerMap} from './landmarks/boiler-plan.js';
import {approach as engineeringLane,yard as brodieYard,workshopCourt} from './landmarks/engineering-plan.js';
import {court as quad,treeRing,seatArcs} from './quad-plan.js';
import {courtMap} from './landmarks/waterhouse-plan.js';
import {school as northRow,doors as terraceDoors} from './landmarks/terrace-plan.js';
import {plant as gardenPoint} from './landmarks/square.js';
import {crossing,oxfordMap} from './landmarks/oxford-plan.js';
import {dentalStops,hospitalMap} from './landmarks/dental-plan.js';
import {mulberryMap,mulberryStops} from './landmarks/mulberry-plan.js';
import {londonMap} from './landmarks/london-plan.js';
import {derbyMap,derbyStops} from './landmarks/west-derby-plan.js';
import {mapAreas as royalMap,stops as royalStops} from './landmarks/royal-plan.js';
import {mapAreas as clinicalMap,stops as clinicalStops} from './landmarks/clinical-plan.js';
import {mapAreas as lowHillMap,stops as lowHillStops} from './landmarks/lowhill-plan.js';
import {pembrokeMap,pembrokeStops} from './landmarks/pembroke-plan.js';
import {doverMap} from './landmarks/dover-plan.js';
import {ashtonStreetMap,street as ashtonPoint} from './landmarks/ashton-street-plan.js';
import {sportsFront,sportsMap} from './landmarks/sports-plan.js';
import {padelAxis,padelCourts} from './landmarks/padel-plan.js';
import {pingPongTables} from './table-tennis-plan.js';
import {square as villageSquare,refuge,northLawn,shortcut,hotelDrive} from './landmarks/paddington-plan.js';
// World metres, north up. Destinations use pavement viewpoints, not building centroids.
// name, x, z, yaw, pitch, optional search terms
import {rampApproach,rampStop} from './landmarks/library-entry.js';
import {plazaApproach} from './landmarks/library-plaza.js';
import {plaza as library,westRoute,northRoute,libraryName} from './landmarks/library-walk.js';
import {beach,beachMap} from './landmarks/beach-plan.js';
import {lennon,lennonMap} from './landmarks/lennon-plan.js';
import {groveMap} from './landmarks/grove-plan.js';
import {vineMap} from './landmarks/vine-plan.js';
import {chathamWalk,promenades,lawns,rectangle} from './landmarks/south-plan.js';
import {walkAxis,doorAxis} from './landmarks/rathbone-plan.js';
import {paradeMap,vineWood} from './landmarks/myrtle-plan.js';
import {precinctMap} from './landmarks/myrtle-gate-plan.js';
import {cambridgeMap,frame as cambridge,entry as gordonDoor} from './landmarks/cambridge-plan.js';
import {bedfordMap,studios,music,park,back} from './landmarks/bedford-plan.js';
import {rendall,yardMap,lane} from './landmarks/rendall-plan.js';
import {vineFront,bertieDoor,cafeName} from './landmarks/vine-court.js';
import {passage,serviceLane,labYard,artsYard} from './landmarks/lodge-plan.js';
import {towerCourt,towerBays,storeRoof,towerEntry,courtTrees} from './landmarks/chadwick-tower-plan.js';
import {at,axis,mifFront,support} from './landmarks/chatham-plan.js';
import {court,foundation,reception,terrace} from './landmarks/mount-pleasant.js';
import {closest, Grid, inside} from './geom.js';
import {hubWest,hubEast,hubDoors} from './landmarks/hub-502.js';
import {hillFront,sections,busStops,shelterWidth} from './landmarks/brownlow-plan.js';
import {newtonMap} from './landmarks/engineering-west.js';
import {crownLawns,crownPaths} from './landmarks/crown-garden-plan.js';
import {kioskMap} from './landmarks/peach-plan.js';
import {crownLane} from './landmarks/crown-plan.js';
import {kerb as crownKerb} from './landmarks/crown-plan.js';
import {lifeApproach,bioApproach,rossApproach,duncanApproach,crownPaving,lawn as lifeLawn,approaches} from './landmarks/life-plan.js';
import {gymPads} from './landmarks/calisthenics.js';
const pi=Math.PI;
export const stops=[
 ['The Quadrangle',4.7,-19.6,pi+.185,.14,'Victoria Building clock tower'],
 ['George Holt Building',26,-24,-.56,.26,'Physics laboratory'],
 ['Harrison Hughes',-12.46,7.83,1.733,.172,'238 Harrison Hughes Laboratory School of Engineering entrance doors'],
 ['Victoria Arch',-10.7,26,pi+.113,.12,'Brownlow Hill bridge'],
 ['Brownlow Hill',9,56,pi-.75,.02,'shops'],
 ['Harold Cohen Library',57.52,-27.535,-1.4923,.213,'Ashton Street HCL'],
 ['Guild of Students',63,63,3.61,.322,'Reilly Building Gilmour Hall'],
 ['Digital Innovation Facility',-80.19,-90.8,pi-.089,.16,'DIF digital engineering 817'],
 ['Waterhouse Buildings',-45.34,-85.07,-.21,.32,'Waterhouse Buildings Dover Street Royal Infirmary block B'],
 ['Waterhouse · Block A',-7.08,-82.26,-.248,.29,'Waterhouse Building A Dover Street'],
 ['Waterhouse · Block C',-83.08,-88.86,-.247,.36,'Waterhouse Building C Dover Street'],
 ['Foresight Centre',...brownlow(-215.09,-1.39),-.634,.259,'Waterhouse Block J ramp'],
 ['Sherrington Lecture Theatres',43,-188.7,-2.02,.08,'Sherrington Building 311b Lecture Theatre 1 and 2 SLT Ashton Street'],
 ['Royal Liverpool Hospital',233,-169,-.7,.26,'clinical'],
 ['Liverpool Bio Innovation Hub',-15.4,-346,.48,.17,'Bio Hub'],
 ['Life Sciences',...lifeApproach,'Life Sciences Building 215 Crown Street car park 18'],
 ['The Spine',371.76,35.81,-.827,.53,'Royal College of Physicians The Base cafe'],
 ['International College',439.73,31.6,-3.09,.214,'University of Liverpool UoLIC academic wing'],
 ['Crown Place',235.38,122.29,.462,.397,'Ground Place halls of residence'],
 ['Central Teaching Hub',239.54,113.16,3.418,.149,'CTH lectures labs Abstract Frieze'],
 ['Materials Innovation Factory',...mifFront.xy(0,35),mifFront.angle,.193,'MIF 807 Materials Science Material Science Chatham Street solar loungers'],
 ['502 Teaching Hub',...hubWest.xy(hubDoors.main,6.6),hubWest.angle,.19,'lecture theatres Guild Teaching Hub 502 Mount Pleasant main entrance'],
 ['502 East Steps',...hubEast.xy(hubDoors.rear,9.2),hubEast.angle,.155,'502 Teaching Hub rear ramp University Place outdoor gym'],
 ['Sports and Fitness Centre',...sportsFront.xy(70.69,16.03),sportsFront.angle,.113,'gym sports centre active liverpool sport liverpool pool university place'],
 ['School of Architecture',87,283.1,-1.696,.126,'Liverpool School of Architecture LSA extension Leverhulme'],
 ['Abercromby Square',140.7,385,pi-.084,.065,'Abercrombie Square garden gazebo Georgian houses'],
 ['Sydney Jones Library',...library.xy(9.94,19.22),library.angle-.042,.123,'SJL Sidney Jones entrance library cafe'],
 ['Yoko Ono Lennon Centre',...lennon.xy(38.92,-10.12),2.28,.19,'Yoko Ono Lennon Centre Tung Auditorium Oxford Street Grove Street'],
 ['Law and Social Justice',...chathamWalk.xy(1.28,3.12),chathamWalk.angle+pi/2,.203,'Liverpool Law School School of Law and Social Justice SLSJ'],
 ['Management School',...chathamWalk.xy(90.334,-4.8),chathamWalk.angle+pi,.195,'ULMS Grove Wing management school extension'],
 ['Vine Court',240.5,626.02,.52,.22,'halls of residence reception Vine Core Myrtle Street'],
 [cafeName,...vineFront.xy(bertieDoor,6.5),vineFront.angle,.081,"Bertie and Bella's Berties and Bellas Bertie's and Bella's Bertie & Bella's Bertie and Bella’s Berties & Bellas restaurant cafe Vine Court Chatham Street"]
];
// Detailed arrivals for routes, location labels and local inspection.
export const more=[
 ['Brownlow Street',...brownlow(-232.8,.42),3.061,.065,'Pembroke Place visitor car park 28'],
 ['Waterhouse · Circular Ward',...brownlow(-186,.56),-2.01,.31,'Royal Infirmary Brownlow Street round ward'],
 ['Waterhouse · Block D',...brownlow(-143,.17),-1.04,.19,'Waterhouse entrance Blocks A B C D E F Brownlow Street'],
 ['Brownlow Street · Dover junction',...brownlow(-95.1),3.061,.08,'Derby Hartley Brodie'],
 ['Cathedral · West Garden',-143.47,81.62,2.892,.171,'Brownlow Hill Lutyens Crypt west steps garden'],
 ['Liverpool Science Park · IC2',-163.35,83.82,2.58,.294,'Astrophysics Research Institute Innovation Centre 2 Brownlow Hill'],
 ['Duckinfield Street',-188.89,86.76,2.18,.19,'Brownlow Hill west pavement'],
 ['XJTLU Pavilion',131.49,243,-.081,.129,'Chinese garden Suzhou 西浦亭 architecture lawn seating'],
 ['Architecture garden',106,230.6,-1.65,.069,'Chinese garden benches padel courts lawn'],
 ['Architecture · north lawn',107,233,3.45,.14,'LSA gallery new extension'],
 ['Architecture · Abercromby Square',...northRow.xy(20.67,10.42),northRow.angle,.175,'Georgian terrace 24 25 26 27 Oxford Street'],
 ['25 Abercromby Square',...northRow.xy(terraceDoors[0]+1.35,2.88),northRow.angle+.22,.092,'Architecture entrance Georgian balcony'],
 ['Mathematics car park',151.49,183.21,1.494,.09,'Peach Street University Place padel parking Maths'],
 ['Padel courts',...padelAxis.xy(padelCourts[0].mid+.64,11.15),padelAxis.angle,-.14,'play paddle tennis sport doubles outdoor gym 502'],
 ['Outdoor gym',100.52,213.81,.76,-.24,'calisthenics gym ring pull-ups rings monkey bars pull-up bars parallel bars parallel bar dips sit-ups incline push-ups triceps dips inverted rows exercise machines chest press shoulder press 502'],
 ['Basketball and table tennis',...sportsFront.xy(58.93,8.16),sportsFront.angle+.39,.096,'sport hoops half court'],
 ['Table tennis',...pingPongTables[0].xy(0,2.48),pingPongTables[0].yaw,-.24,'ping pong ping-pong University Place blue table'],
 ['Table tennis · Sports Centre',...pingPongTables[1].xy(0,2.48),pingPongTables[1].yaw,-.24,'ping pong ping-pong sports hall grey table'],
 ['Container gym',...sportsFront.xy(35.23,12.42),sportsFront.angle+.41,.094,'outdoor weights bench press barbell boxing punching bag running loop sled sledge track'],
 ['Oxford Street crossing',...crossing.xy(-.36,6.54),crossing.angle,.12,'University Place Bedford Street North Abercromby Square green scooters Sports Centre'],
 ['Oxford Street basketball',...sportsFront.xy(26.07,14.94),sportsFront.angle+.966,.074,'south hoop second half court'],
 ['Energy Centre',53.66,-84.72,1.01,.174,'415 Energy Centre 1 CHP Combined Heat and Power Plant Dover Street'],
 ['Victorian Boiler House',53.78,-127.15,.896,.205,'357 Energy Centre 2 former Royal Infirmary chapel'],
 ['Boiler House · service yard',16.06,-127.21,-1.008,.18,'Ashton Street Energy Centre engine house Waterhouse link'],
 ['Boiler House · rear court',20.96,-179.45,3.073,.13,'Cedar House former Royal Infirmary Block A'],
 ['Dover Street',46.52,-86.19,1.269,.055,'Ashton Street Waterhouse Energy Centre junction'],
 ['Dover Street · west',-107.52,-92.13,-1.658,.095,'Brownlow Street Waterhouse Block C'],
 ['DIF · rear terrace',...difRear.xy(-.19,7.52),-.084,.118,'Digital Innovation Facility rear stairs ramp Brodie'],
 ['Brodie · service court',-74.87,-47.31,.62,.09,'Engineering rear Whelan'],
 ['Engineering · workshop yard',-104.77,17.65,-1.79,.065,'Harrison Hughes Walker Active Learning Laboratory rear'],
 ['Engineering Lane',-101.25,-8.74,-1.43,.093,'Harrison Hughes Brodie service road'],
 ['Great Newton Street',...hillFront.xy(-27.17,5.84),hillFront.angle-.19,.128,'Brownlow Hill corner Engineering west gate'],
 ['Engineering · west court',...hillFront.xy(-17.08,-14.64),hillFront.angle-1.91,.198,'Mechanical Engineering Great Newton Street car park'],
 ['Active Learning Lab',...hillFront.xy(19.3,15.85),hillFront.angle-.841,.504,'Engineering Brownlow Hill glass cube'],
 ['Dover Street · crossing',53.12,-74.23,.55,.042,'George Holt Ashton Street zebra crossing'],
 ['Thompson Yates · Veterinary Science',-38.14,-64.237,-1.28,.136,'Former medical museum Dover Street School of Veterinary Science rear courtyard'],
 ['Johnston · Dover Street',5.52,-67.84,2.78,.249,'Johnston Building service court laboratories rear'],
 ['Dover Street · laboratory yard',7.33,-69.32,1.766,.064,'Thompson Yates Johnston rear service store light well'],
 ['George Holt · light well',12.99,-59.68,-3.043,.208,'Dover Street laboratory ventilation ducts'],
 ['George Holt · Dover Street',43.2,-66.71,1.911,.172,'service lane Johnston Building rear'],
 ['School of Medicine',45.26,-186.94,1.328,.158,'Cedar House 360 Ashton Street MBChB Liverpool School of Medicine Medical Pioneers'],
 ['Sherrington · Medical School',44.8,-160.2,-1.125,.176,'311a Ashton Street Sherrington reception'],
 ['Nuffield Wing',124.97,-64.86,.076,.111,'Sherrington 311d'],
 ['School of Dentistry',26.21,-230.91,-.116,.157,'322 Liverpool School of Dentistry Liverpool Dental School BDS Pembroke Place'],
 ['School of Dentistry · ramp',45.82,-243.37,1.455,.057,'School step free'],
 ['Liverpool Dental Hospital · ramp',5.65,-248.06,1.455,.057,'NHS step free'],
 ['Physiology',152.91,-58.08,.076,.114,'Sherrington 311f'],
 ...dentalStops,
 ['Special Care Dentistry',-62,-299,-1.45,.15,'Daulby Street'],
 ['Ashton Street · downhill',58.72,-60.73,.084,.027,'Harold Cohen Library HCL north campus Dover Street to Pembroke Place'],
 ['Ashton Street · parking',...ashtonPoint(19.26,-5.6),-.11,.067,'Sherrington bays Energy Centre'],
 ['Ashton Street · gates',...ashtonPoint(116.6,-1.54),3.216,.031,'Cedar House barriers Pembroke Place'],
 ['Sherrington · ramp',54.28,-199.01,-3.0646,-.1,'step free 311b'],
 ...pembrokeStops,...derbyStops,...royalStops,...clinicalStops,...lowHillStops,
 ['Library Plaza',...library.xy(-12.36,10.85),library.angle-1.02,.022,'Sydney Jones Grove Wing Chatham Street steps Chapters garden'],
 ['Chapters Café',...library.xy(9.62,5.32),.42,-.04,'Sydney Jones terrace cafe picnic tables'],
 ['Sydney Jones · footbridge',...library.xy(...westRoute[0]),library.angle-Math.PI/2,-.158,'Chatham Street Abercromby bridge steps Barbara Hepworth Squares with Two Circles'],
 ['Sydney Jones · glazed link',...library.xy(11,6.1),library.angle-1.62,.193,'Library Plaza Grove Wing link bridge'],
 ['Beach Volleyball Court',...beach.xy(10.09,-7.14),beach.angle-.155,.012,'sand volleyball sandball sport Liverpool Oliver Lodge Oxford Street'],
 ['Volleyball · Oxford Street',...beach.xy(12.44,2.64),beach.angle+.065,.042,'sand court street railings Materials Innovation Factory sign'],
 ['Oliver Lodge Garden',...beach.xy(8.43,-42.46),beach.angle,-.161,'Guild growing beds allotment campus vegetable garden'],
 ['Materials Innovation Factory · Gates',...beach.xy(31.65,1.49),beach.angle,.025,'Oxford Street driveway service road Donnan MIF gate'],
 ['Oliver Lodge Courtyard',...at(-1.43,175.42),axis.angle-.142,.168,'South approach Oxford Street physics yard'],
 ['Oxford Street · bridge',...library.xy(-7.2,-74.2),library.angle-1.31,.208,'Sydney Jones Library Oliver Lodge enclosed bridge'],
 ['Sydney Jones · ramp',...library.xy(...rampStop),library.angle-.176,.065,'step free Abercromby Wing right entrance'],
 ['Abercromby Square · west gate',80,397.4,-1.655,.055,'Bedford Street South rose garden'],
 ['Garden House',130,403,-1.5,.042,'Abercromby Square gazebo pavilion bench'],
 ['Liverpool Heroes Memorial',82.67,363.6,3.127,.112,'Noel Chavasse VC statue Abercromby Square'],
 ['Abercromby Square · east lawn',175,406,1.485,.09,'garden gazebo'],
 ['Abercromby Square · south gate',135.6,444.5,-.084,.06,'park'],
 ['Guild Entrance',105.52,141.7,1.09,.198,'University Place Bedford'],
 ['Robert Robinson & Donnan Laboratories',303,198,-1.57,.21],
 ...gardenStops,
 ['Robert Robinson · Grove Street',361.29,182,2.26,.21,'Chemistry 213 Robert Robinson Laboratories Centre for Materials Discovery'],
 ['Chemistry Garden',305.8,195.25,-.04,.115,'Robert Robinson garden tables Donnan courtyard'],
 ['Donnan Laboratories · Service yard',...labFrontage.xy(-5.3,1.31),1.49,.09,'Oxford Street Grove Street Chemistry deliveries'],
 ['Grove Street · Laboratories',...labFrontage.xy(80,1.44),2.83,.15,'Donnan Chemistry Robert Robinson'],
 ['Grove Street · Chemistry gate',346.69,145.81,1.34,.068,'service court campus entrance Crown Place Centre for Materials Discovery'],
 ['Crown Place · Grove Walk',331.12,143.84,1.28,.079,'Central Teaching Hub CTH paths and gardens Grove Street'],
 ['Stephenson Institute',215.87,188.84,1.481,.11,'renewable energy SIRE sustainability'],
 ['Bikiosk',222.55,151.86,1.481,.11,'bike kiosk workshop Peloton'],
 ['Chatham Street',217.89,166.23,3.052,.088,'100 metre 100m running track sprint track walking route central campus'],
 ['School of Physical Sciences',...at(-.36,support.door+3.06),axis.angle+1.47,.021,'student support student experience reception Chadwick 207 chemistry maths physics'],
 ['Three Uprights',...at(15.17,74.76),axis.angle+.048,.036,'Chatham Street sculpture Chemistry Central Teaching Labs'],
 ['Oliver Lodge Passage',...at(1.24,119.96),axis.angle+pi+.027,.182,'physics tunnel Chatham Street'],
 ['Surface Science Research Centre',...at(-1.98,157.96),axis.angle+.443,.056,'210 Surface Science entrance'],
 ['Oxford Street',201.3,351.3,2.75,.085,'Abercromby Square crossing Sydney Jones Library'],
 ['Chadwick Tower',...at(towerEntry.door,112.98),axis.angle,.054,'Muspratt Lecture Theatre Institute for Risk and Uncertainty Tower Entrance'],
 ['Chadwick Tower Court',...at(1.34,113.61),axis.angle+1.46,.401,'Chesnut Street Chestnut Street Chadwick undercroft'],
 ['Car Park 13.5',...at(-46.29,113.67),axis.angle-pi/2,.081,'Peach Street Chadwick blue badge bays'],
 ['IT Services',227.2,27.28,.091,.18,'Computing Services Brownlow Hill'],
 ['NMR Centre for Structural Biology',312,-6.6,-1.15,.18,'Nuclear Magnetic Resonance Centre Crown Street'],
 ['Brownlow Hill · Crown Street stop',...hillEast.xy(hillStop.station-5.21,-5.35),-1.47,.062,'bus stop shelter 2800S42040A NMR corner'],
 ['Brownlow Hill · laboratory lawn',282.1,20.8,.04,.16,'Life Sciences south frontage'],
 ['Guild Shop',...reception.xy(21.1,8.1),reception.angle,.144,'Guild Shop ramp'],
 ['Mount Pleasant',51,71,2.964,.12,'Mt Pleasant Brownlow Hill'],
 ['Foundation Building',51.55,87.45,1.161,.329,'Career Studio Sir Peter Rigby Centre for Enterprise'],
 ['Union Brew',...court.xy(8.1,5.22),court.angle-1.014,.14,'Cafe Liverpool Guild of Students'],
 ['Hart Building',16,130,.414,.153,'Mount Pleasant accessible parking'],
 ['Hart · Crypt walk',...cryptWalk[0],1.23,.114,'Metropolitan Cathedral Foundation Building footpath'],
 ['Electrical Engineering · East',158,41,-.13,.24,'236 Electronics Block B'],
 ['Electrical Engineering · Link',...labFront.xy(-3.22,6.43),labFront.angle,.34,'Block A glazed bridge Brownlow Hill'],
 ['Electrical Engineering · Rear',...labFront.xy(19.23,-54.46),labFront.angle-Math.PI,.18,'Block B staff car park 19'],
 ['Brownlow Hill · Posters',...labFront.xy(72.76,7.17),labFront.angle,.025,'IT Services posters service yard'],
 ['Electronics · Service Lane',...labFront.xy(61.51,-44.15),labFront.angle-Math.PI,.09,'Block B laboratories loading yard'],
 ['University Veterinary Practice',375.85,131.64,-.28,.062,'Veterinary Practice Reception UVP Grove Street small animal waiting room'],
 ['Cancer Research Centre',-49,-391,1.61,.28],['Liverpool Dental Hospital',-21,-235.26,-.116,.217,'Liverpool University Dental Hospital NHS Pembroke Place'],
 ['Jane Herdman Building',...brownlow(-162.4,1),1.54,.31,'Earth Ocean Ecological Sciences'],
 ['Earth Sciences',-167,-89,0,.22],['National Oceanography Centre',...brownlow(-129.8,.52),1.81,.27,'Joseph Proudman Building NOC'],
 ['Whelan Building',-49.7,-12.93,-.12,.28,'School of Health Sciences Whelan arch Thompson Yates'],
 ['Eleanor Rathbone Building',...rendall.xy(doorAxis,65.45),rendall.angle+pi,.13,'entrance outdoor study garden'],
 ['Rathbone Garden',...rendall.xy(30.7,walkAxis),rendall.angle+1.79,.058,'Eleanor Rathbone Green outdoor study orange loungers picnic tables'],
 ['Roxby · Table Tennis',...pingPongTables[2].xy(-.55,2.48),pingPongTables[2].yaw,-.24,'ping pong ping-pong courtyard South Campus Teaching Hub Chatham Street'],
 ['Chatham Street Car Park',177.04,608.05,1.27,.061,'South Campus Teaching Hub parking Myrtle Street barrier'],
 ['Chatham Street · Myrtle gate',180.12,631.36,-.08,.067,'Vine Court gate'],
 // Frame the entrance with the camera in the gap between the garden piers.
 ['University of Liverpool Maths School',...back.xy(47.46,-1.54),1.815,.155,'ULMaS Pilkington'],
 ['Back Bedford Street',...back.xy(72,0),-.084,.127,'Music gardens Maths School'],
 ['Mulberry Place',14.52,548.97,-1.78,.118,'Mulberry Street'],
 ['Mulberry Place Car Park',...park.xy(8.11,1.34),2.62,.164,'Rathbone accessible bays'],
 ['Music · Bedford Street South',...studios.xy(7.91,7.82),1.49,.151,'86 87 Music studios'],
 ['School of Music',...music.xy(-5.36,7.77),1.484,.187,'82 Bedford Street South'],
 ['Rendall Building',...rendall.xy(-12.18,23.05),rendall.angle-pi/2,.185,'432 Bedford Street South entrance'],
 ['Garstang Museum',...rendall.xy(85.83,lane),rendall.angle+.56,.19,'archaeology 14 Abercromby Square Chatham Street'],
 ['Behind Abercromby Square',...rendall.xy(102.84,lane),rendall.angle+pi/2,.097,'Rendall walk behind Law and Social Justice Garstang'],
 ['Rendall · east entrance',...rendall.xy(55.83,29.35),rendall.angle+pi/2,.14,'Roxby Law passage'],
 ['Rendall Courtyard',...rendall.xy(31.37,29.63),rendall.angle+1.16,.052,'sculpture lecture theatres 432'],
 ['Gordon Stephenson Building',...cambridge.xy(61.96,gordonDoor),1.487,.186,'Geography Planning Music 109 Architectural Studios Bedford Street South'],
 ['Bedford House',...cambridge.xy(18.86,-85.45),3.058,.21,'Oxford Street Cambridge Street undercroft'],
 ['Cambridge Street Car Park',...cambridge.xy(28.1,-4.8),-.084,.09,'Bedford House rear parking'],
 ['The Cambridge Hotel',...cambridge.xy(4.41,.46),-2.89,.184,'Mulberry Street pub beer garden'],
 ['Liverpool University Press',...cambridge.xy(15.59,1.18),3.058,.247,'4 Cambridge Street LUP'],
 ['Sir Alastair Pilkington · Mulberry Street',...cambridge.xy(1.54,93.94),-.19,.18,'Maths School west elevation'],
 ['Cedar House · Mulberry Street',...cambridge.xy(-3.95,26.25),1.49,.2,'Cambridge Court student accommodation'],
 ['South Campus Teaching Hub',...chathamWalk.xy(-25.78,31.1),chathamWalk.angle+pi,.155,'SCTH'],
 ['Justice Garden',...chathamWalk.xy(-24.6,37.9),chathamWalk.angle-pi/2,.015,'garden law trellises'],
 ['Chatham Building',...chathamWalk.xy(-.53,13.4),chathamWalk.angle-1.716,.327,'Welsh Methodist chapel Management School'],
 ['Myrtle Street',185.57,623.2,-1.52,.038,'Myrtle Street walk Vine Court'],
 ['Chemist Cares',280.88,628.7,-.07365,.086,'pharmacy chemist Vine Court Myrtle Street'],
 ['Myrtle Parade',120.3,637.6,2.708,.133,'Myrtle Street shops KFC Heron Foods'],
 ['Chaiiwala · Myrtle Parade',98.58,644.19,3.18,-.045,'Chawla Chaiwala karak chai café unit 3'],
 ['Sweet Time Bakery',88.14,644.81,3.25,-.054,'Myrtle Parade cake bread tea unit 2'],
 ['Eleanor Rathbone · Myrtle Street',69.02,612.58,-.076,.042,'psychology south door lawn benches'],
 ['Myrtle Street · west walk',117,617.1,2.023,.046,'Chaiiwala campus verge'],
 ['Bedford Close',60.3,677.2,-2.18,.036,'Bedford Street South'],
 ['Tesco Express · Myrtle Street',153,641.43,3.04,.08,'Myrtle Parade supermarket'],
 ['92 Degrees · Myrtle Street',192,637.75,3.066,.079,'coffee cafe ninety two degrees'],
 ['Myrtle Street · Grove Street',303.7,628.7,-1.72,.036,'crossing junction'],
 ['Mr Zhang’s Kitchen',35.4,609.34,-2.86,.067,"Mr Zhang's Kitchen Mr Zhang Kitchen Myrtle Street restaurant"],
 ['Myrtle Street · Catharine Street',-16,605.45,1.59,.046,'Mulberry Street junction'],
 ['Vine Street',247.2,630.1,-2.2,.13,'Myrtle Street trees Grove Street'],
 ['Vine Court West',...chathamWalk.xy(29.37,60.65),chathamWalk.angle-pi+.61,.145,'west courtyard blocks B C cycle stores'],
 ['Vine Court East',...chathamWalk.xy(94.65,57.66),chathamWalk.angle-pi+.53,.145,'east courtyard blocks D E F cycle stores'],
 ['Subway · Myrtle Street',182.88,618.88,-1.108,.153,'Vine Court'],
 ['Tung Auditorium · Oxford Street',...lennon.xy(29.32,6.28),lennon.angle+pi-.245,.038,'Yoko Ono Lennon Centre upper doors ramp'],
 ['Lennon Centre · Plaza',...lennon.xy(-4.78,22.05),lennon.angle-pi/2,.15,'Brett Building west entrance'],
 ['Grove Street · Linear Park',...lennon.xy(38.79,35.76),lennon.angle,.095,'Yoko Ono Lennon Centre cycle stands benches'],
 ['Behind Sydney Jones',303.02,474.65,3.058,.106,'Sydney Jones Library Grove Wing rear walkway Management School car park'],
 ['Grove Street Car Park',...lennon.xy(38.05,65.6),2.87,.105,'car park 2 barriers zebra crossing Sydney Jones'],
 ['Melville Grove · Gate',331.26,469.91,-1.651,.169,'Melville Grove entrance reception halls of residence'],
 ['ADHD Foundation Garden',258.5,445.68,.34,.082,'Brett garden umbrella sculptures Yoko Ono Lennon Centre'],
 ['Melville Grove · South',325,507,-1.4,.13],['Melville Grove · North',335,418,-1.42,.15],
 ['Kaplan Living',366.29,32.53,-1.872,.307,'Captain accommodation residence Smithdown Lane halls Paddington Village'],
 ['Kaplan Living · Entrance',433.14,28.57,-2.96,.165,'Kaplan doors reception Liverpool International College entrance'],
 ['Paddington Village',389.84,32.51,-1.365,.237,'public square seating The Spine'],
 ['Grove Street',332.02,24.99,-1.6057,.14,'200 Brownlow Hill junction crossing'],
 ['Smithdown Lane',420.19,114.12,-.187,.391,'Kaplan south end Elm Grove'],
 ['Elm Grove',440.52,93.65,-1.81,.177,'College rear service road'],
 ['Novotel',371.32,-85.26,-2.104,.573,'Hotel Kensington Restaurant Paddington Village'],
 ['Novotel · Entrance',387.1,-66.26,-1.737,.146,'hotel reception forecourt lobby'],
 ['The Spine · Entrance',409.1,14.29,.168,.154,'Royal College of Physicians lobby revolving doors spiral stair'],
 ['Grove Street · Brownlow Hill stop',348.59,79.08,.17,.05,'bus shelter Crown Place'],
 ['Grove Street · Smithdown Lane stop',365.68,126.68,2.9,.07,'bus shelter University Veterinary Practice'],
 ['Veterinary Practice · Forecourt',380.67,135.63,.284,.059,'Blue Badge bays Vet practice parking cycle stands'],
 ['Veterinary Practice · Car Park',434.02,142.3,1.91,.09,'Smithdown Lane UVP Small Animal Practice entrance'],
 ['Small Animal Practice',354.19,110.08,-1.96,.064,'University Veterinary Practice Grove Street vet'],
 ['Brownlow Hill · Peach Street',145.964,43.871,-1.972031,.009366,'junction street view Crown Place corner'],
 ['Alsop Arcade',149.793,43.419,pi+.064,.12,'Life Express Mini Market Post Office Oven Door Bakery shops behind Alsop Building'],
 ['Caffè Nero',165.73,62.934,-2.381,.153,'cafe nero caffe nero Crown Place coffee'],
 ['Subway · Crown Place',192.4,36.42,pi-.055,.137,'sandwiches Brownlow Hill'],
 ['Crown Place · Brownlow Hill',154.58,37.953,-2.173,.29,'Crown Place Brownlow Hill shops'],
 ['Crown Place Car Park',...crownDrive.xy(5.89,1.325),pi-.093,.041,'Brownlow Hill Chatham Street barriers staff parking and deliveries'],
 ['Crown Place · Reception',233.1,112.15,.672,.184,'Crown Place reception entrance Chatham Street accommodation Ground Place reception'],
 ['Crown Place · Gardens',273.8,121.05,1.36,.123,'Crown Place gardens courtyard benches'],
 ['Crown Place · Grove Street',374.89,15.62,2.361,.329,'Crown Place Grove Street corner'],
 ['Alsop Building',103.5,38.6,-2.285,.115,'Student Services'],
 ['Mathematics & Oceanography',105.66,139.05,-1.6477,.09,'Maths Mathematical Sciences Building University Place gateway passage 206'],
 ['Peach Street',161.1,136.69,2.314,.157,'Maths rear entrance steps ramp'],
 ['Peach Street · Chinese Garden',149.1,223.76,-2.946,.113,'XJTLU garden path Chadwick Stephenson Physics workshops Architecture'],
 ['Peach Street Crossing',163.53,94.71,-1.976,-.164,'Pride rainbow crossing Crown Place'],
 ['Peach Street Car Park',163.77,108.41,2.34,.055,'Maths corner barrier'],
 ['The Augustus John',157.95,94,1.33,-.034,'pub terrace beer garden Alsop courtyard'],
 ['Chadwick Building',189.03,116.39,3.065,-.051,'Chadwick North Entrance lecture theatres Crown Place bridge'],
 ['Alsop Bridge',106.79,81.47,-1.91345,.015,'Career Studio passage covered walkway round benches Augustus John pub Peach Street'],
 ['Teaching Hub · Living Wall',222.5,165.58,-1.657,.18,'Central Teaching Hub side entrance planted wall'],
 ['Chadwick Lecture Theatres',207.15,165.24,1.481,.077,'east entrance bridge Rotblat Barkla'],['Oliver Lodge Building',...at(2.55,passage.door),axis.angle-pi/2,.046,'Department of Physics 208 Oliver Lodge Laboratory'],
 ['Roxby Building',132,516,3.13,.2,'Geography'],
 ['Veterinary School',-184.98,-89.35,3.02,.12,'Veterinary Teaching Suite Great Newton Street Pembroke Street 401'],
 ['Newton Way',...newton(25.85,3.98),1.25,.115,'Great Newton Street junction'],
 ['Great Newton Street · railway bridge',...newton(-16.2,4.74),-1.45,.19,'Lime Street cutting Engineering Derby Veterinary'],
 ['Dansie Street',...newton(-88,4.96),-.54,.21,'Great Newton Street Pembroke Street'],
 ['Great Newton House',...newton(-199,4.78),2.1,.18,'iQ student accommodation'],
 ['Engineering · access road',-173.85,29.31,-1.46,.117,'Brownlow Street Great Newton Street car park gate'],['Derby Building',...brownlow(-51,1.3),1.86,.26],
 ['Pembroke Street · Dover link',-181.63,-99.63,-1.63,.12,'Dover Court laboratories Hartley Great Newton Street'],
 ['Hartley Building',-114,-89,2.11,.22],['Dover Court',...newton(-178.5,4.78),-1.428,.18,'Great Newton Street residence entrance'],
 ['School of the Arts',185,363,1.09,.18],['Bedford Street South',83,401,1.55,.21],
 ['South terrace',191,448,1.94,.14,'Archive Studies Abercromby Square'],
 ['Central Teaching Labs',220,173,-1.28,.11],['Brodie Tower',-65.35,-13.7,.63,.28,'233 Brodie Building School of Engineering engineers'],
 plazaStop,
 ['Ronald Ross Building',...rossApproach],['Biosciences Building',...bioApproach,'Bio Sciences 216 Crown Street'],
 ['Crown Street',...crownKerb(3.82,1,1.36),-1.71,.048,'Life Sciences lecture theatres Car Park 18 bus stops'],
 ['William Henry Duncan Building',...duncanApproach],['Ashton Building',20.06,-5.63,4.57,.25],
 ['Red Between',12.32,-22.88,-.072,-.044,'sculpture George Holt Building'],
 ['Ashton Arch',30.7,-28.92,-1.476,.14,'George Holt Ashton Street'],
 ['Thompson Yates & Johnston',-6,-13,.315,.2,'Thompson Yates & Johnstone'],
 ['Victoria Gallery & Museum',62.72,30.715,1.558,.179,'Waterhouse Café Waterhouse Cafe VG&M VGM cafe museum shop Ashton Street'],
 ['Ashton Street',66.87,46.49,.024,.202,'Quadrangle entrance green scooters banners Brownlow Hill'],
 ['Mechanical Engineering',...hillFront.xy(67.4,17.04),hillFront.angle+.98,.308,'234 School of Engineering Active Learning Labs Laboratory'],
 ['Engineering Posters',...hillFront.xy(76.4,18.16),hillFront.angle+1.017,.096,'Brownlow Hill campaign boards Lutyens Crypt'],
 ['Brownlow Hill Bus Stop',...hillFront.xy(113.8,3.21),hillFront.angle+1.32,.041,'Metropolitan Cathedral shelter Walker Engineering'],
 ['Victoria Arch · street',...hillFront.xy(146.7,6.53),hillFront.angle+1.183,.099,'Brownlow Hill bridge west end pavement'],
 ['Electrical Engineering · Brownlow Hill',78.69,44.21,-.897,.21,'EEE Brownlow Hill frontage scooter parking'],
 ['Electrical Engineering',69.25,20.485,-1.53,.093,'EEE Electronics 235 Ashton Street Electrical Lecture Theatre ELT Block A'],
 ['Walker Building',...hillFront.xy(126.78,10.06),hillFront.angle+.152,.515,'237 School of Engineering Walker Engineering Laboratories'],['Metropolitan Cathedral',-69.39,73.37,2.797593,.29,'church Lutyens crypt Brownlow Hill'],
 ['Cathedral Steps',-58.117,90.03,1.226796,.17,'piazza outdoor altar crypt stairs'],
 ['University Square',78.74,61.58,2.973,.139,'Uni Square Reilly steps'],
 ['Guild Reception',...reception.xy(8.7,6.03),reception.angle,.085,'Students Union Mount Pleasant Guild entrance opposite Career Studio Mountford Hall Montford Hall The Courtyard canteen The Street'],
 ['The Sphinx',...reception.xy(52.35,3.02),reception.angle,.108,'Pub bar Guild Garden Mount Pleasant'],
 ['Sphinx Garden',...reception.xy(terrace.gate,9.13),reception.angle+pi,.032,'Guild beer garden courtyard terrace picnic tables'],
 ['Mount Pleasant · Guild Shop',24.34,142.56,-2.71,.112,'cycle stands Hart Mountford Hall'],
 ...mulberryStops,
 ['502 service entrance',-10.55,192.68,-2.18,.07,'Mount Pleasant Sphinx cycle store'],
 ['Mount Pleasant · Visitor parking',-30.6,221.5,-2.035,.08,'campus map car park cathedral cycle store'],
 ['Cathedral car park',-49.75,257.8,1.085,.052,'Mount Pleasant cathedral east drive accessible entrance'],
 ['Cathedral House',-29.09,219.18,1.26,.075,'Mount Pleasant east staircase convent'],
 ['Cathedral · Mount Pleasant',-139.94,290.4,-.312,.315,'Hope Street cathedral main steps'],
 ['126 Mount Pleasant',-91,297,-1.77,.18,'Cathedral Oxford Street'],
 ['Tesco Express',...foundation.xy(18.27,-10.1),pi+foundation.angle,.104,'cash machine ATM'],
 ['Greggs',...foundation.xy(34.62,-10.16),pi+foundation.angle,.1],
 ['Subway',...foundation.xy(41.96,-10.28),pi+foundation.angle,.1],
 ['Costa Coffee',...foundation.xy(49.31,-10.5),pi+foundation.angle,.1],
 ['Ryman',...foundation.xy(57,-10.7),pi+foundation.angle,.1,'stationery print shop'],
 ['Foundation Entrance',...foundation.xy(68.91,-11.06),pi+foundation.angle,.28,'Brownlow Hill revolving doors'],
 ['Victoria Building',21,58,.17,.39,'clock tower Brownlow Hill']
];
const $=id=>document.getElementById(id);
// Allow the entire rotating radar to fit, including at the last crossing.
export function chartBounds(edge){
  const x=edge.map(p=>p[0]),z=edge.map(p=>p[1]),pad=88;
  const left=Math.floor(Math.min(...x))-pad,top=Math.floor(Math.min(...z))-pad;
  return {left,top,W:Math.ceil(Math.max(...x))+pad-left,H:Math.ceil(Math.max(...z))+pad-top};
}
function plan(data,{left,top,W,H}){
  const chart=document.createElement('canvas');chart.width=W*2;chart.height=H*2;
  const g=chart.getContext('2d');g.scale(2,2);g.translate(-left,-top);
  g.fillStyle='#e5e3d7';g.fillRect(left,top,W,H);
  function line(r){g.moveTo(r[0],r[1]);for(let i=2;i<r.length;i+=2)g.lineTo(r[i],r[i+1])}
  function polygon(a,c){g.beginPath();a.rings.forEach(line);g.fillStyle=c;g.fill('evenodd')}
  data.areas.filter(a=>['park','grass','wood','pitch'].includes(a.k)).forEach(a=>polygon(a,'#88ad83'));
  // Outline the court before the paths so both through aisles remain legible.
  for(const area of mathsMap)if(area.k==='paving')polygon(area,'#fffdf1');
  polygon({rings:[mathsParkingRing]},'#b9b8b4');
  g.lineJoin=g.lineCap='round';
  for(const p of data.paths){g.beginPath();line(p.p);g.strokeStyle=p.k==='road'?'#fffffb':'#fffdf1';g.lineWidth=p.w;g.stroke()}
  // Keep the two cut-throughs visible between the rows of clipped trees.
  g.save();
  g.translate(quad.cx,quad.cz);
  g.beginPath();g.arc(0,0,quad.disk,0,2*Math.PI);g.fillStyle='#fffdf1';g.fill();
  g.beginPath();g.arc(0,0,(quad.inner+quad.outer)/2,0,2*Math.PI);
  g.lineWidth=quad.outer-quad.inner;g.strokeStyle='#e5e3d7';g.stroke();
  g.fillStyle='#517d57';
  for(const {point:[x,z]} of treeRing){
    g.beginPath();g.arc(x-quad.cx,z-quad.cz,.64,0,2*Math.PI);g.fill();
  }
  g.strokeStyle='#966b47';g.lineWidth=.89;
  for(const {from,to} of seatArcs){
    g.beginPath();g.arc(0,0,3.64,from,to);g.stroke();
  }
  g.restore();
  // Show the real pavement edge and both shelter positions on the minimap.
  const edges=[...sections.map(([u,n])=>hillFront.xy(u,n)),...sections.map(([u,,s])=>hillFront.xy(u,s)).reverse()];
  polygon({rings:[edges.flat()]},'#fffffb');
  for(const {x,z} of busStops){
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([i,j])=>hillFront.xy(x+i*shelterWidth/2,z+j*.76));
    polygon({rings:[corners]},'#667f86');
  }
  for(const points of promenades)polygon({rings:[points.flatMap(p=>chathamWalk.xy(...p))]},'#fffdf1');
  for(const bed of lawns)polygon({rings:[rectangle(...bed).flatMap(p=>chathamWalk.xy(...p))]},'#88ad83');
  polygon({rings:[vineWood.flat()]},'#9f9e7f');
  for(const [ring,col] of vineMap)polygon({rings:[ring.flatMap(p=>chathamWalk.xy(...p))]},col);
  for(const [ring,col] of kioskMap)polygon({rings:[ring.flat()]},col);
  for(const [type,,ring] of crownPaths)polygon({rings:[ring.flat()]},type==='asphalt'?'#c7c6c0':type==='grey'?'#e3e0d4':'#fffdf1');
  for(const ring of crownLawns)polygon({rings:[ring.flat()]},'#88ad83');
  polygon({rings:[northLawn.flat()]},'#88ad83');
  polygon({rings:[shortcut.flat()]},'#fffdf1');
  for(const [ring,col] of [...hillStopMap,...libraryMap,...electronicsMap])polygon({rings:[ring.flat()]},col);
  for(const area of crownPaving)polygon(area,'#fffdf1');
  for(const strip of [crownLane,...approaches])polygon({rings:[strip.flat()]},'#fffffb');
  for(const [ring,col] of approachMap)polygon({rings:[ring.flat()]},col);
  polygon({rings:[lifeLawn.flat()]},'#88ad83');
  polygon({rings:[villageSquare.flat()]},'#fffdf1');
  polygon({rings:[hotelDrive.surface.flat()]},'#fffffb');
  for(const [ring,col] of smithMap)polygon({rings:[ring.flat()]},col);
  for(const [ring,col] of [...groveCourtMap,...groveSouthMap,...eastGardenMap])polygon({rings:[ring.flat()]},col);
  polygon({rings:[refuge.flat()]},'#aaa59a');
  for(const [ring,col] of [...brownlowMap,...groveMap,...lennonMap,...beachMap,...pembrokeMap,...derbyMap,...clinicalMap,...royalMap,...lowHillMap,...londonMap,...hospitalMap,...mulberryMap,...doverMap,...courtMap,...boilerMap,...hartMap,...ashtonStreetMap])polygon({rings:[ring.flat()]},col);
  for(const [ring,col] of [...yardMap,...precinctMap,...bedfordMap,...cambridgeMap,...paradeMap])polygon({rings:[ring.flat()]},col);
  polygon({rings:[workshopCourt.flat()]},'#dedacf');
  for(const [ring,col] of [...newtonMap,...gnsMap])polygon({rings:[ring.flat()]},col);
  for(const p of [engineeringLane,brodieYard])polygon({rings:[p.flat()]},'#b9b8b4');
  for(const [ring,col] of difMap)polygon({rings:[ring.flat()]},col);
  polygon({rings:[towerCourt.flatMap(p=>at(...p))]},'#b6b5b2');
  for(const {u,t,width,depth,badge} of towerBays){
    const w=width/2-.19,d=depth/2;
    polygon({rings:[[...at(u-w,t-d),...at(u+w,t-d),...at(u+w,t+d),...at(u-w,t+d)]]},badge?'#8cabbf':'#ddd9d0');
  }
  for(const [u,t,w,d] of courtTrees){
    const ring=rectangle(u-w/2,t-d/2,u+w/2,t+d/2).flatMap(p=>at(...p));
    polygon({rings:[ring]},'#759a70');
  }
  const {west,east,north,south}=storeRoof;
  polygon({rings:[[...at(west,north),...at(east,north),...at(east,south),...at(west,south)]]},'#728290');
  polygon({rings:[serviceLane.flatMap(p=>at(...p))]},'#c6bcb0');
  polygon({rings:[labYard.concat([[14,148]]).flatMap(p=>at(...p))]},'#99897d');
  polygon({rings:[artsYard.flatMap(p=>at(...p))]},'#b5afa5');
  for(const [area,col] of sportsMap)polygon(area,col);
  for(const {mid} of padelCourts)for(const dir of [-1,1]){
    const a=mid+dir*.16,b=mid+dir*10;
    polygon({rings:[[[a,1.72],[b,1.72],[b,11.72],[a,11.72]].flatMap(p=>padelAxis.xy(...p))]},'#528ab2');
  }
  for(const [area,col] of oxfordMap)polygon(area,col);
  for(const [radius,colour] of [[6.86,'#e7dcc8'],[2.62,'#677681']]){
    g.beginPath();g.arc(...gardenPoint(1.29,-1.96),radius,0,Math.PI*2);g.fillStyle=colour;g.fill();
  }
  gymPads.forEach((pad,i)=>polygon(pad,i===3?'#c19748':'#3e6a61'));
  data.buildings.forEach(b=>polygon(b,b.backdrop?'#9da8af':b.id==='w264213447'?'#a65442':'#495d70'));
  for(const route of [[60.9,-31.4,57.9,-67.8,56.5,-82.9,47.8,-186.3,45.9,-209.2,46.6,-230.5,27,-232.65,28,-242],[36.5,-189,43.7,-186.6,51.92,-187.1,51.66,-195.6,54.65,-195.83,56.07,-181],[-10.6,29,-8.1,51],[36,-29.5,56,-31.3],
    rampApproach.flatMap(p=>library.xy(...p)),
    plazaApproach.flatMap(p=>library.xy(...p)),
    westRoute.flatMap(p=>library.xy(...p)),
    northRoute.flatMap(p=>library.xy(...p)),
    [...foundation.xy(1.9,-6),...foundation.xy(1.9,-2.28),...foundation.xy(78.6,-2.28),...foundation.xy(78.6,-16.6)],
    [...court.xy(1.5,4.04),...court.xy(27,4.04),...court.xy(31,5.39),
      ...reception.xy(4.5,3.8),...reception.xy(8.7,4.72),...reception.xy(8.7,-2.6),
      ...reception.xy(11.3,-16),...reception.xy(11.6,-32),...reception.xy(8,-50),...reception.xy(8,-60)],
    [...reception.xy(13.98,7.1),...reception.xy(14.6,4.85),...reception.xy(26,4.85),
      ...reception.xy(31,2.56),...reception.xy(42,2.96),...reception.xy(47,2.96),
      ...reception.xy(52.35,2.96),...reception.xy(52.35,1.1)],
    [...reception.xy(52.35,2.96),...reception.xy(62.9,2.96),...reception.xy(65.6,3.93),
      ...reception.xy(71.5,3.93),...reception.xy(72.13,4.38),...reception.xy(74.28,4.38),...hubWest.xy(hubDoors.main,.82)],
    [...reception.xy(52.35,2.96),...reception.xy(52.35,7.58),...reception.xy(terrace.gate,7.58),...reception.xy(terrace.gate,9.66)],[104,139,142.5,142],[111,84,129,88,136,89.6],
    [...at(-57.4,113.5),...at(0,113.21)],
    [221.3,124.8,217.9,166.2,207.8,278.7,...at(1.86,132),...at(1.86,149),...at(-.15,164),...at(.04,190)],[191.5,164.4,240.4,167.8],
    [-85.63,80.17,-61.16,88.94],[-73.4,84.56,-93.8,141.51]]){
    g.beginPath();line(route);g.strokeStyle='#b77b28';g.lineWidth=3.8;g.stroke();
    g.strokeStyle='#ffde59';g.lineWidth=2.4;g.stroke();
  }
  // Tint the completed plan, including every road, lawn and custom layer.
  // Leave the street pattern legible on the far side of the perimeter.
  g.beginPath();line(data.edge.flat());g.closePath();g.rect(left,top,W,H);
  g.globalCompositeOperation='saturation';g.fillStyle='#888';g.fill('evenodd');
  g.globalCompositeOperation='source-over';g.fillStyle='#909caab0';g.fill('evenodd');
  g.beginPath();line(data.edge.flat());g.closePath();
  g.strokeStyle='#16475b';g.lineWidth=4;g.stroke();
  g.lineCap='butt';g.setLineDash([7,4]);g.strokeStyle='#7ff5eb';g.lineWidth=2;g.stroke();
  return chart;
}
export function campusMap(data,player,buildings,markers,travel){
  const bounds=chartBounds(data.edge),{left,top,W,H}=bounds;
  const chart=plan(data,bounds),ctx=$('map').getContext('2d'),board=$('board'),list=$('places'),search=$('search');
  $('atlas').style.setProperty('--chart-ratio',W/H);
  $('scale').style.width=100*100/W+'%';
  board.prepend(chart);
  const px=x=>100*(x-left)/W+'%',pz=z=>100*(z-top)/H+'%';
  const here=$('here');
  // Never drop the player inside a wall, tree, planter or a dead corner.
  function clear(x,z){
    for(let i=0;i<9;i++){
      const u=x+(i?.95*Math.sin(i*pi/4):0),v=z+(i?.95*Math.cos(i*pi/4):0);
      if(!inside([data.edge],u,v)||buildings.grid.at(u,v).some(b=>b.base<buildings.heightAt(u,v)+1.9&&inside(b.rings,u,v)))return false;
    }
    return true;
  }
  function arrival(stop){
    const [name,x,z,yaw,pitch]=stop;
    let fallback,best=-Infinity;
    for(let r=0;r<20;r++)for(let j=0;j<Math.max(1,r*6);j++){
      const a=yaw+j*pi*2/(r*6||1),u=x+Math.sin(a)*r,v=z+Math.cos(a)*r;
      if(!clear(u,v))continue;
      // Prefer an unobstructed view. In narrow alleys, angle the camera
      // along the street before resorting to a close-up against a wall.
      if(r>7&&best>2.25)return fallback;
      for(const turn of [0,.29,-.29,.56,-.56,.88,-.88]){
        const heading=yaw+turn;
        let d=.3;
        for(;d<=4.16;d+=.25){
          const a=u+Math.sin(heading)*d,b=v+Math.cos(heading)*d;
          const ground=buildings.heightAt(a,b);
          if(buildings.grid.at(a,b).some(t=>t.base<ground+1.8&&t.top>ground+.55&&inside(t.rings,a,b)))break;
        }
        const candidate=[name,u,v,heading,pitch];
        if(!turn&&d>4.15)return candidate;
        const score=d-Math.abs(turn)*1.2-r*.12;
        if(score>best){fallback=candidate;best=score}
      }
    }
    return fallback;
  }
  // Keep fine-grained labels for walking and route inspection. A door on
  // the 3D model is not itself a destination on the player map.
  const locationRadius=19,labelCell=32,locations=new Grid(labelCell),routes=new Map();
  function addLocation(name,x,z){
    const r=locationRadius;
    locations.add({name,x,z},x-r,z-r,x+r,z+r);
  }
  for(const stop of [...stops,...more]){
    const dest=arrival(stop);
    if(!dest)continue;
    const [name,x,z]=dest;
    addLocation(name,x,z);
    routes.set(name,{name,stop:name,dest,detail:(name+' '+(stop[5]||'')).toLowerCase()});
  }
  for(const m of markers){
    if(routes.has(m.name))continue;
    const dest=arrival([m.name,m.x+Math.sin(m.a)*6,m.z+Math.cos(m.a)*6,m.a,.14]);
    if(dest)addLocation(m.name,dest[1],dest[2]);
  }
  // Campus walks link to #waypoints to find a precise starting point.
  // These route descriptions never participate in normal building search.
  function waypoints(q){
    const matches=[];
    for(const route of routes.values()){
      if(route.name.toLowerCase()===q)return [route];
      if(matches.length<resultLimit&&route.detail.includes(q))matches.push(route);
    }
    return matches;
  }

  let rows=[];
  function button(name,parent){
    const el=document.createElement('button');el.textContent=name;parent.append(el);return el;
  }
  function add({name,stop}){
    const dest=routes.get(stop)?.dest;
    if(!dest)return;
    const [,x,z]=dest;
    const number=rows.length+1;
    const row=button(name,list);
    row.dataset.n=String(number).padStart(2,'0');
    row.onclick=()=>travel(...dest.slice(1));
    const pin=button(number,board);
    pin.className='pin';pin.title=name;pin.setAttribute('aria-label',name);pin.tabIndex=-1;
    pin.style.left=px(x);pin.style.top=pz(z);pin.onclick=row.onclick;
    for(const [el,other] of [[pin,row],[row,pin]]){
      el.onmouseenter=el.onfocus=()=>{
        other.classList.add('hot');
        if(el===pin)row.scrollIntoView({block:'nearest'});
      };
      el.onmouseleave=el.onblur=()=>other.classList.remove('hot');
    }
    rows.push({row,pin,x,z});
  }
  // Separate close pins at the current zoom without moving arrival points.
  function spread(){
    const w=board.clientWidth,h=board.clientHeight;
    if(!w||!h)return;
    const busy=[],rad=(rows[0]?.pin.offsetWidth??0)/2;
    for(const {pin,x,z} of rows){
      const cx=(x-left)*w/W,cy=(z-top)*h/H;
      for(let i=0;i<220;i++){
        const u=cx+Math.cos(i*2.4)*Math.sqrt(i)*3.3,v=cy+Math.sin(i*2.4)*Math.sqrt(i)*3.3;
        if(busy.some(b=>Math.hypot(u-b.u,v-b.v)<b.rad+rad+2))continue;
        // Keep crowded groups on the playable side of the line.
        if(i&&!inside([data.edge],left+u*W/w,top+v*H/h))continue;
        busy.push({u,v,rad});pin.style.left=u+'px';pin.style.top=v+'px';
        pin.classList.toggle('left-side',u<w*.32);
        pin.classList.toggle('right-side',u>w*.68);break;
      }
    }
  }
  new ResizeObserver(spread).observe(board);
  search.oninput=()=>{
    const q=search.value.trim().toLowerCase();
    const walk=window.location.hash==='#waypoints';
    const results=walk&&q?waypoints(q):searchCampus(q);
    for(const {row,pin} of rows){row.remove();pin.remove()}
    rows=[];
    results.forEach(add);
    $('place-heading').textContent=walk?'Campus walks':q?'Search results':'Main destinations';
    $('none').hidden=!!rows.length;
    list.scrollTop=0;
    spread();
  };
  function open(){
    search.placeholder=window.location.hash==='#waypoints'?'Find a walking route stop':'Building or department';
    search.value='';search.oninput();
    here.style.left=px(player.pos.x);here.style.top=pz(player.pos.z);
    here.style.setProperty('--heading',-player.state.camYaw+'rad');
    search.focus({preventScroll:true});
  }
  // Index each segment with its original label radius. Grid lists retain
  // insertion order, so equal-distance intersections keep the first label.
  const roads=new Grid(labelCell);
  for(const {p,w,name} of data.paths){
    if(!(name&&w>=2))continue;
    const r=w/2+4;
    for(let j=2;j<p.length;j+=2){
      const ax=p[j-2],az=p[j-1],bx=p[j],bz=p[j+1];
      roads.add({ax,az,bx,bz,name,limit:r*r},
        Math.min(ax,bx)-r,Math.min(az,bz)-r,Math.max(ax,bx)+r,Math.max(az,bz)+r);
    }
  }
  const cafeApproach=[[.8,0],[17.7,0],[17.7,4],[14,7],[8.6,7],[.8,4]].map(p=>vineFront.xy(...p));
  let labelX,labelZ,lastLabel;
  function location(x,z){
    if(x===labelX&&z===labelZ)return lastLabel;
    lastLabel=lookup(x,z);
    labelX=x;labelZ=z;
    return lastLabel;
  }
  function lookup(x,z){
    if(inside([cafeApproach],x,z))return cafeName;
    if(x>185&&x<274&&z>370&&z<513){
      const room=libraryName(x,z);
      if(room)return room;
    }
    if(x>82&&x<193&&z>364&&z<444)return 'Abercromby Square';
    let best=1e8,label='';
    for(const q of roads.at(x,z)){
      if(Math.abs(x-q.bx)+Math.abs(z-q.bz)>220)continue;
      const d=closest(x,z,q.ax,q.az,q.bx,q.bz)[2];
      if(d<q.limit&&d<best){label=q.name;best=d}
    }
    if(label)return label;
    best=locationRadius;
    for(const q of locations.at(x,z)){
      const d=Math.hypot(q.x-x,q.z-z);
      if(d<best){label=q.name.split(' (')[0];best=d}
    }
    return label||(x>374&&z<140?'Paddington Village':z<43?'North Campus':z<350?'Central Campus':'South Campus');
  }
  let mapX,mapZ,mapYaw;
  ctx.canvas.addEventListener('contextrestored',()=>{mapYaw=undefined});
  function draw(){
    const {x,z}=player.pos,{camYaw}=player.state;
    // A race has moving markers even at rest. Redraw once after it ends
    // to remove the route, including when pause takes a radar snapshot.
    if(!player.race&&x===mapX&&z===mapZ&&camYaw===mapYaw)return;
    mapX=x;mapZ=z;mapYaw=player.race?undefined:camYaw;
    ctx.fillStyle='#a9b2bc';ctx.fillRect(0,0,340,340);
    ctx.save();ctx.translate(170,170);ctx.rotate(camYaw);
    ctx.drawImage(chart,(left-x)*3,(top-z)*3,W*3,H*3);
    if(player.race){
      const {track,passed,cpu,distance}=player.race;
      ctx.save();
      ctx.scale(3,3);ctx.translate(-x,-z);
      ctx.beginPath();
      for(let i=Math.max(0,Math.floor(distance)-8);i<=Math.min(track.length,distance+90);i+=2)
        ctx.lineTo(...track.samples[i]);
      ctx.lineJoin=ctx.lineCap='round';
      ctx.lineWidth=4.6;ctx.strokeStyle='#13223a';ctx.stroke();
      ctx.lineWidth=2.6;ctx.strokeStyle='#ffcc43';ctx.stroke();
      const dot=(p,colour)=>{
        ctx.beginPath();ctx.arc(p.x,p.z,3.7,0,Math.PI*2);
        ctx.fillStyle=colour;ctx.fill();ctx.lineWidth=1.1;ctx.strokeStyle='#13223a';ctx.stroke();
      };
      if(track.gates[passed])dot(track.gates[passed],'#ffcc43');
      dot(cpu.pose,'#23c8ff');
      ctx.restore();
    }
    ctx.translate(0,-142);ctx.rotate(-camYaw);
    ctx.fillStyle='#152033';ctx.beginPath();ctx.arc(0,0,19,0,7);ctx.fill();
    ctx.fillStyle='white';ctx.font='bold 24px sans-serif';ctx.textAlign='center';ctx.fillText('N',0,8);ctx.restore();
    ctx.beginPath();ctx.moveTo(170,146);ctx.lineTo(187,186);ctx.lineTo(170,178);ctx.lineTo(153,186);ctx.closePath();
    ctx.strokeStyle='#13223a';ctx.lineWidth=7;ctx.stroke();ctx.fillStyle='#ffcf48';ctx.fill();
  }
  // Activities share map arrivals. Equipment needs a closer approach than
  // a building, so accept a precise spot without adding it to search.
  function visit(stop){
    const point=Array.isArray(stop)?stop:routes.get(stop)?.dest.slice(1);
    if(!point)return false;
    travel(...point);
    return true;
  }
  return {draw,open,location,visit};
}
