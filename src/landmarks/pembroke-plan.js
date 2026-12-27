import {line} from './exterior.js';

// Local metres along the tangent outside Dentistry, positive towards Ashton.
// South is positive across the street. The bend follows the OSM centreline.
export const pembroke=line([0,-235.65116],[38.9,-231.35116]);
const cs=Math.cos(pembroke.angle),sn=Math.sin(pembroke.angle);
export function station(x,z){
  return [cs*x-sn*(z+235.65116),sn*x+cs*(z+235.65116)];
}
const axis=[[-462.6,-302.8],[-443.3,-296.1],[-317.6,-273.1],[-256.2,-265.4],
  [-223,-261.7],[-123.1,-251.3],[-69.7,-244.5],[7.7,-234.8],[46.6,-230.5],[72.5,-226.4],[88.8,-222],[120.9,-210.7]].map(p=>station(...p));
export const start=axis[4][0],carPark=axis[5][0],daulby=axis[6][0],end=axis.at(-1)[0];
export function centre(u){
  let i=1;
  while(i<axis.length-1&&u>axis[i][0])i++;
  const [a,b]=axis[i-1],[c,d]=axis[i];
  return b+(d-b)*(u-a)/(c-a);
}
export function road(u,d=0){return pembroke.xy(u,centre(u)+d)}
export function bearing(u){return line(road(u-.5),road(u+.5)).angle}
// The stagger on the western refuge leaves a clear route between the two rails.
export const refuges=[
  {a:-94.1,b:-83.6,d:-1.01,r:1.264,north:-91.63,south:-86.07},
  {a:-68.56,b:-61.64,d:-1.57,r:1.038}
];
export const brownlowStreet=-99.88;
export const ansonIds=['w208567245','w1178122536','w1178122535','w1178122534','w1178122533'];
export const pembrokeWestIds=['w196563316','w84039668','w364433125'];
// OSM follows the roof of the enclosed link across Pembroke Street.
// Separate the two footprints at the soffit and recess the reception wall.
export const lobbyWidth=21.92,lobbyDepth=2.12;
export function schoolGround(flat){
  const r=[];
  for(let i=0;i<flat.length;i+=2)r.push([flat[i],flat[i+1]]);
  const f=line(r[1],r[0]);
  return [r.slice(3,11).flat(),[r[0],f.xy(lobbyWidth,0),f.xy(lobbyWidth,-lobbyDepth),
    f.xy(0,-lobbyDepth),r[2],...r.slice(11)].flat()];
}
export const half=5.5,crossing=81.23;
export const stops=[
  {u:7.8,side:-1,from:-7.4,to:22.3,back:7.65,width:3.16},
  {u:11.36,side:1,from:-1.42,to:34.51,back:6.81,width:4.39}
];
export const cedar=line([24.3,-217.9],[5.9,-220]);
export const railDepth=5.77;
export const practice=line([-11.6,-221],[-64.1,-227]);
export const scooterRow=[-3.91,-3.04,-2.21,-1.37,-.54,.32,1.47,2.28,3.17].map((u,i)=>
  [...pembroke.xy(u,8.24+.084*Math.sin(i*2)),pembroke.angle-1.22+.127*Math.cos(i*4.7)]);
// The front bays have their own marked stalls, cars and ticket machines.
export function inPembrokeYards(x,z){
  if(x< -163||x> -85||z> -249||z< -287)return false;
  const [u,v]=station(x,z),d=v-centre(u);
  return u>=-162.03&&u<=-89.52&&d< -9.34&&d>(u< -145.46?-24.6:-26.5);
}
export const pembrokeTrees=[
  [...pembroke.xy(-13.86,11.8),0,1.42,1.47],
  [...pembroke.xy(-54.66,11.27),0,1.52,1.6],
  [...pembroke.xy(-57.02,12.38),0,1.81,1.65],
  [...road(-240.08,-24.45),0,1.53,1.57],
  [...road(-243.84,-31.27),2,1.32,1.39],
  // The mature plane trees flank the market and its bus stops. The
  // pavement immediately in front of Monument Buildings is clear.
  [...road(-336.74,-8.91),0,1.29,1.45],
  [...road(-345.18,-8.46),0,2.07,2.03],
  [...road(-354.32,-8.28),2,1.41,1.64],
  [...road(-364.74,-8.67),0,1.96,1.98],
  [...road(-383.82,-9.01),0,1.95,2.02],
  [...road(-391.45,-26.41),2,1.42,1.63],
  [...road(-316.1,-54.68),0,1.42,1.56],
  [...road(-148.09,9.08),2,1.16,1.27],
  [...road(-154.48,9.17),2,1.34,1.45],
  [...road(-160.53,9.21),2,1.18,1.31],
  [...pembroke.xy(46.45,-15.63),0,1.46,1.63],
  [...road(59.92,9.42),0,1.39,1.47],
  [...road(67.86,9.13),0,1.57,1.62],
  [...road(74.74,9.0),0,1.31,1.53],
  [...road(88.51,9.52),0,1.37,1.64],
  [...road(96.13,9.21),0,1.56,1.59]
];

const band=(a,b,c,d)=>[[a,c],[a,d],[b,d],[b,c]].map(p=>road(...p));
export const pembrokeMap=[
  [band(-145.46,-141.09,-9.68,-20.15),'#495f72'],
  [band(-139.31,-129.34,-9.77,-19.81),'#495f72'],
  [band(-139.31,-131.37,-19.8,-23.51),'#495f72'],
  [band(-143.94,-136.6,10.79,15.62),'#89ad85'],
  [band(-132.51,-125.1,10.79,15.37),'#89ad85'],
  [band(-169.87,-163.74,17.16,21.23),'#97a8b1'],
  ...stops.map(({u,side:s,width,back})=>[band(u-width/2-.18,u+width/2+.18,s*(back-1.26),s*(back+.3)),'#707e87']),
  [band(crossing-1.92,crossing+1.92,-half,half),'#dfdace'],
  ...refuges.map(({a,b,d,r})=>[band(a,b,d-r,d+r),'#bcb7ab']),
  [band(refuges[0].north-1.24,refuges[0].north+1.24,-half,-1),'#dedbd2'],
  [band(refuges[0].south-1.24,refuges[0].south+1.24,-1,half),'#dedbd2'],
  [band(-58.4,-38,9.49,12.1),'#89ad85'],
  [band(-16.83,-10.46,9.46,14.65),'#89ad85'],
  [band(-4.65,15.25,9.39,10.97),'#89ad85'],
  [band(18.52,39.29,9.39,10.97),'#89ad85'],
  [band(58,76.77,8.45,12),'#89ad85'],
  [band(84.31,101,8.55,12),'#89ad85']
];
export const pembrokeStops=[
  ['Pembroke Place',...road(49.97,-1.71),1.604,.062,'Ashton Street junction looking west bus stops'],
  ['Pembroke Place · crossing',...road(crossing,7.61),pembroke.angle,.071,'Sherrington pedestrian signals'],
  ['Cedar House · Pembroke Place',...road(19.31,-2.16),2.881,.214,'Nurses Home steps iron railings'],
  ['Ashton Street bus stops',...road(16.87,.82),1.537,.017,'Pembroke Place shelters hospital bus stop'],
  ['Brownlow Group Practice',...road(-16.88,4.72),1.984,.116,'former Royal Infirmary carriage arch Foresight Centre GP'],
  ['Pembroke Place West',...road(-3.65,1.12),1.446,.064,'Dental Hospital towards Daulby Street'],
  ['Daulby Street',...road(-69.18,2.81),-.124,.073,'Pembroke Place junction'],
  ['Pembroke House',...road(-74.1,-4.14),.31,.138,'LSTM iiCON Daulby Street'],
  ['School of Veterinary Science',...road(-77.87,-4.23),3.027,.234,'Waterhouse turrets Brownlow Street'],
  ['Liverpool School of Tropical Medicine',...road(-99.24,-3.98),2.153,.126,'LSTM Brownlow Street Pembroke Place'],
  ['Pembroke Place · westbound',...road(-119.84,1.406),1.475,.068,'beyond Daulby Street towards Anson'],
  ['John E. Monk',...road(-127.12,2.8),.415,.139,'37 39 Pembroke Place tailor suit hire car park'],
  ['LSTM Old School',...road(-134.92,-4.04),3.043,.181,'Liverpool School of Tropical Medicine historic entrance'],
  ['Pembroke Street',...road(-166.72,2.15),3.046,.119,'LSTM glazed footbridge'],
  ['LSTM Reception',...road(-195.74,-.73),-2.508,.186,'Centre for Tropical and Infectious Diseases CTID Pembroke Place'],
  ['Wolfson Building',...road(-188.56,1.51),.302,.137,'LSTM Pembroke Place Well Travelled Clinics'],
  ['The Bullring Bar',...road(-260.38,-2.91),-2.861,.157,'Great Newton Street pub'],
  ['Lower Gill Street',...road(-276.13,-2.24),3.017,.124,'double steps Georgian house'],
  ['Pembroke Studios',...road(-284.42,-4.37),2.258,.269,'Our Barber Charcoal Grill'],
  ['Moor Place',...road(-323.24,-3.18),-2.47,.183,'cycle lane'],
  ['Monument Buildings',...road(-320.47,2.15),-.76,.131,'bathrooms shutters'],
  ['London Road',...road(-326.22,.31),1.365,.074,'bus stops towards Greek Street'],
  ['Bêkas Cafê',...road(-329.11,-3.61),2.544,.146,'Bekas Cafe Bon Bon Reeds Happy Brother Canteen Subway'],
  ['Monument Place',...road(-341.81,-17.75),-.713,.096,'market square'],
  ['Windsor Court',...road(-354.45,-3.26),2.145,.227,'Student Castle'],
  ['George III Monument',...road(-387.36,-11.48),.961,.179,'equestrian statue'],
  ['Anson Street',...road(-232.28,.89),-1.628,.124,'Wolfson Building Great Newton Street'],
  ['Clatterbridge Cancer Centre',...road(62.54,4.11),-1.087,.287,'NHS Pembroke Place glass terraces']
];
