// Local metres, clockwise in the X/Z plan. Follow the backs of the
// modelled blocks so their entrances, pavements and courtyards stay usable.
// The export's older "backdrop" flags predate several of these districts.
import {inside} from './geom.js';
import {offsetLine} from './pavements.js';
import {hospitalKerb} from './landmarks/lowhill-north.js';
import {hotelBend,southKerb} from './landmarks/vernon-plan.js';
import {siteFront} from './landmarks/paddington-site.js';
import {hillFront,newtonCentre} from './landmarks/brownlow-plan.js';
import {point as newton,southEnd} from './landmarks/newton-plan.js';
import {road as pembroke} from './landmarks/pembroke-plan.js';
import {smith} from './landmarks/smithdown-plan.js';
import {front as labs,nurseryDrive} from './landmarks/donnan-plan.js';
import {lennon} from './landmarks/lennon-plan.js';
import {frame as mulberry} from './landmarks/cambridge-plan.js';

const newtonJunction=[
  // Leave Great Newton House in bounds, then follow the pavement
  // between the corner shops and Great Newton Street.
  [-265.1,-199.9],[-261.28,-204.31],[-262.21,-212.68],
  [-250.24,-214.72],[-232.13,-217.92],[-224.35,-219.6],
  // Follow the shop wall. Its brick return is only 1.1 m from the
  // kerb at the alley, so the boundary must not take up the pavement.
  [-224.94,-222.4],[-228.84,-252.9],
  // Cross Pembroke Place just west of the junction. Keep the turn
  // onto Anson Street open without extending down to London Road.
  pembroke(-230.6,7.65),pembroke(-234,5.5),pembroke(-234,-5.5),
  pembroke(-233.5,-8.7)
];
const pembrokeRear=[
  pembroke(-242.7,-35.8),
  // Wrap the two parking rows within Wolfson's L, then step around
  // the back of John E. Monk before the Oakes Street service courts.
  [-228,-302.6],[-210.6,-305.15],pembroke(-206,-42.4),
  pembroke(-159,-42.4),
  pembroke(-159,-27.6),pembroke(-100.7,-27.6),
  // Wrap both wings of Pembroke House and turn up the west pavement
  // of Daulby Street to the North West Cancer Research Centre.
  [-96.8,-277.9],[-94.08,-300.4],[-83.76,-299.1],[-81.78,-312.6],
  [-68.5,-311.05],[-67.45,-313.44],[-62.24,-343.3],[-59.9,-363.1],
  [-82.6,-365.48],[-102,-365.34],[-112.2,-396.2],[-92,-406.6],
  [-74,-414.75],[-52,-419]
];
const hospital=[
  // Daulby Street, the Dental link, Clatterbridge and the Royal podium.
  [-43,-436],[6,-427],[5,-334],[64,-322],[152,-290],[177,-277],
  [189,-264],[239,-266],[286,-259],[286.84,-241.71],[286,-241],
  [289.4,-237.1],[290.6,-238.2],[359.7,-232.5],[364,-232.8],
  [365,-260],[367.5,-261.6],[371.6,-321.2],
  // Keep the Royal footway up to the Low Hill kerb. Cut across the
  // junction between the West Derby and Minshull pedestrian crossings.
  ...hospitalKerb,[363.85,-157.1],[362.12,-152.61],[359.31,-148.34],[356,-144.93],
  [366.5,-134],[375.4,-119.8],[379.9,-108.6],[386.42,-100.3]
];
const villageEdge=[
  // Leave a passage around the end of the guardrail at the Grove Street
  // crossing before rejoining the Novotel kerb.
  [hotelBend[0][0],-95.3],...hotelBend.slice(1),southKerb[1],[454.2,-87.41],
  // Follow the hoarding past The Spine and across the path east of Kaplan.
  ...offsetLine(siteFront,.64),
  // Follow the paving edge down to Elm Grove. The diagnostic centre,
  // drop-off lane and planted strip beyond the college are city scenery.
  [492.82,63.22],[508.93,93.33],
  [504.86,106.84],[496.52,110.62],[493.05,105.32],[491.29,104.03],
  // Leave the road and crossing open, outside the stepped face of the
  // multi-storey car park. Turn down the back of the Smithdown pavement.
  [469.1,104.47],[444.27,106.07],[437.91,107.64],
  smith.xy(76.95,-6.76),smith.xy(92.44,-6.76),smith.xy(147,-5.75),
  // Cross the lane beyond the practice gates and return along the
  // retained wall around the cleared site, clear of the railway path.
  smith.xy(147,6.87),smith.xy(132.1,6.87),[422.9,179.1]
];
const groveEdge=[
  // Return past the railway walk and follow the outside of the nursery
  // access, turning head and timber fence back to Grove Street.
  [410.78,178.2],[408.75,203.74],[382.5,201.75],
  nurseryDrive.xy(nurseryDrive.len+3.5,-4.45),[388.3,269.98],
  // The wooded bank starts at the back of the 2.69 m east pavement.
  // Use the same survey axes as the Donnan and Oxford Street kerbs.
  labs.xy(57.32,16.34),labs.xy(-21,16.34),lennon.xy(63.42,-45),
  lennon.xy(63.42,-32.16),lennon.xy(66.84,-29.18),
  // Follow Melville Place, then the gap between the last hall and the
  // terrace facing Myrtle Street. Keep the whole terrace in the backdrop.
  [362.2,371.14],[400.3,372.32],[406.61,372.83],[406.38,379.54],
  [396.21,475.1],[391.96,536.02],[384.23,611.14],[352.91,608.77],
  [348.75,612.28],[328.42,610.51],[328.42,626.27],
  // Close the east arm just beyond the signal stop line. Turn along
  // the site hoarding so both Grove Street pavements remain connected.
  [329.34,627.23],[329.34,646.48],[323.58,646.19],[321.98,663.36]
];
const myrtleSouth=[
  // Close Grove beyond the crossing rail ends, then follow the iron
  // fence behind the woodland to the mouth of Vine Street.
  [305.61,661.92],[306.02,657.71],[250.62,653.68],[243.24,653.1],
  // Wrap the 92 Degrees block and close Chatham between the last shop
  // and the first Georgian house. The residential service lane is outside.
  [241.45,675.14],[183.6,669.72],[164.89,667.17],[151.91,666.33],
  // Turn down the east side of the service path behind Myrtle Parade.
  // Follow the iron gate and hedge along the far pavement of Bedford Close.
  [137.7,666.55],[135.44,695.7],[130.55,696],[126.26,696.31],
  [121.15,695.92],[119.3,695.47],[60.5,690.09],[48.05,689.04],
  // Cross Bedford Street South beyond the junction, then pass between
  // the silver-roofed halls and the first pair of houses.
  [48.53,683.39],[27.72,681.71],[14.31,680.65]
];
const myrtleEdge=[
  // Back Mulberry Street to the alley at the west gable of Mr Zhang’s row.
  [14.92,673.51],
  [16.85,648.88],[17.39,633.44],[17.92,617.99],
  // Follow the pavement past the Ritz, then Catharine and Caledonia
  // streets. Keep a continuous route to the university residence.
  [14.94,617.53],[-4.2,615.92],[-16,617.16],[-17.18,619.11],
  [-20.05,627.76],[-32.82,659.74],[-36.62,666.93],[-51.54,661.44],
  [-51.25,659.58],[-69.44,652.89],
  // Wrap Philharmonic Court and return on the far pavement, clear of
  // Maple House. The concert hall further west stays in the backdrop.
  [-72.89,662.5],[-91.9,712.05],[-107.28,706.89],[-105.9,701.5],
  [-166.1,678.5],[-158.85,656.41],[-149,628.1],[-145.84,617.81],
  [-137.41,621.36],[-119.9,627.26],[-89.6,637.66],[-74,641.8],
  [-60.22,647.32],[-46.4,652.05],[-43.17,648.81],[-35.27,623.42],
  [-34.09,616.03],[-38.18,608.15],[-31.6,596.46],
  // Turn north along Mulberry Street in front of the college.
  [-25.12,597.4],[-23.55,594.84],mulberry.xy(-9.93,103.84),mulberry.xy(-8.92,92.92),
  // Clear the projecting glass bay and sign at the north end.
  mulberry.xy(-8.92,60.4),mulberry.xy(-8.4,59.22),mulberry.xy(-8.4,53.18)
];
const oxfordEdge=[
  // Wrap Cedar House and the finished hall opposite it. The back courts
  // beyond their gardens and the Arrad Street blocks stay in the city.
  mulberry.xy(-28.55,46.44),mulberry.xy(-28.55,31.42),
  mulberry.xy(-35.62,31.42),mulberry.xy(-35.62,17.56),
  mulberry.xy(-33.18,14.21),mulberry.xy(-33.18,-22.41),
  mulberry.xy(-25.24,-22.41),mulberry.xy(-25.24,-32.57),
  // Follow the lawn back to the west pavement of Mulberry Street.
  // The two shallow returns opposite Bedford House sit just behind it.
  mulberry.xy(-17.66,-36.8),mulberry.xy(-7.32,-39.56),
  mulberry.xy(-5.36,-41.73),mulberry.xy(-5.52,-83.78),
  // Turn west at Oxford Street, along the pavement opposite the bus
  // stop. Keep the cathedral steps and Mount Pleasant junctions open.
  [7.49,353.04],[-6.87,351.84],[-43.05,348.89],[-63.27,347.27],
  [-66.23,345.77],[-71.03,345.33],[-74.16,346.11],[-99.9,343.38],
  [-134.4,339.52],[-152.9,337.39],[-176.3,332.18],
  // Cross beyond Hope Street, then follow the west side of the cathedral
  // forecourt. Leave the flags inside and the unfinished offices outside.
  [-172.12,311.42],[-155.24,259.39],[-177.81,251.66],[-181.35,249.59],
  [-184.1,230.63],[-197.12,227.6],[-215.1,228.26]
];
const scienceParkEdge=[
  // Great Orford junction, then the west side of Duckinfield Street. Step
  // around the projecting glass bay opposite IC2, keeping LJMU outside.
  [-225.7,226.8],[-225.9,222.6],[-218.7,221.6],
  [-218.45,208.4],[-201.1,159.6],[-195.6,142.7],[-195.05,139.3],
  [-197.2,120],[-196.17,108.4],[-196.52,106.84],[-199.52,105.74],[-200.85,91.6],
  // Cross Brownlow Hill just west of the pedestrian approach. Turn along
  // the back of the pavement to the Great Newton Street corner.
  hillFront.xy(-57.2,18.7),hillFront.xy(-57.2,3.1),hillFront.xy(-40,2.5),
  hillFront.xy(newtonCentre(.8)-7.25,.8),
  // The bridge parapet is 5.79 m from the centre line. Keep the glow
  // just in front of it, clear of both walking routes.
  newton(southEnd,-7.25),newton(8.1,-5.39),newton(1.8,-5.39),
  newton(-17.2,-5.39),newton(-29.13,-5.39),
  newton(-87,-5.65),newton(-111,-5.4),newton(-122.5,-5.8),
  // Turn through the gap between the last houses and Great Newton House.
  newton(-161.7,-6.3),[-259.5,-156.6],[-266,-176]
];
export const campusEdge=[
  ...hospital,...villageEdge,...groveEdge,...myrtleSouth,
  ...myrtleEdge,...oxfordEdge,...scienceParkEdge,
  ...newtonJunction,...pembrokeRear
];

// Keep automatic scenery out of the rear yards and hospital backdrop.
export const northMask=[...pembrokeRear,...hospital,...villageEdge,[423,211],[817,211],[817,-697],[pembrokeRear[0][0],-697]];

// Minimum horizontal distance to the closed walkable ring. Use the same
// segment projection at vertices and on straight sections, with no per-frame
// sampling of the ground or allocation of temporary vectors.
export function edgeDistance(edge,x,z){
  let best=Infinity;
  for(let i=0,j=edge.length-1;i<edge.length;j=i++){
    const a=edge[j],b=edge[i],dx=b[0]-a[0],dz=b[1]-a[1];
    const u=x-a[0],v=z-a[1],t=Math.max(0,Math.min(1,(u*dx+v*dz)/(dx*dx+dz*dz||1)));
    const d=(u-t*dx)**2+(v-t*dz)**2;
    if(d<best)best=d;
  }
  return Math.sqrt(best);
}

export function campusBuildings(buildings,edge){
  const rings=[edge];
  return buildings.map(b=>{
    const p=b.rings[0];
    let x=0,z=0;
    for(let i=0;i<p.length;i+=2){x+=p[i];z+=p[i+1]}
    const backdrop=!inside(rings,2*x/p.length,2*z/p.length);
    if(backdrop===!!b.backdrop)return b;
    return {...b,backdrop,silhouette:false};
  });
}
