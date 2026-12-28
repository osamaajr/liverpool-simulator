import {derby,serviceCourt} from './west-derby-plan.js';

// West Derby Street. All plan positions are world metres. The west branch
// serves the taxi rank, the east branch passes the accessible bays.
export const id='r16220757';
export const stops=[
  ['Royal Liverpool · main entrance',248,-179.15,-.36,.201,'Royal Liverpool University Hospital entrance NHS West Derby Street'],
  ['Royal Liverpool · taxi rank',224,-180.97,-1.17,.11,'hospital taxis and drop off']
];
export const streetTrees=[157.6,172.34,182.47,189.13].map(u=>derby(u,-6.06));
export const trees=[[125.37,-223.51,2,.46,.574],[137.91,-218.87,2,.393,.514],
  [148.3,-214.86,2,.47,.635],...streetTrees.map(([x,z],i)=>[x,z,2,.48+.046*(i%3),.72+.039*i]),[204.1,-187.39,0,.43,.56],[265.1,-167.34,0,.53,.67]];
export const northKerb=[[213.984,-183.688],[214.62,-184.54],[217.55,-186.83],[221.4,-188.14],
  [226.99,-189.52],[231.88,-189.69],[236.82,-189.04],[241.89,-187.46],[244.22,-185.9],
  [245.66,-183.88],[246.51,-181.31],[246.36,-178.81],[245.62,-175.48],[246.13,-173.08],[247.603,-171.736]];
export const inner=[[218.812,-181.971],[220.27,-182.35],[222.49,-182.87],
  [226.31,-183.01],[229.48,-182.62],[232.73,-181.39],[235.61,-179.36],[236.86,-176.99],
  [237.69,-175.53],[238.51,-174.98],[242.775,-173.452]];
export const island=[...inner];
export const verge=[[121.89,-219.62],[146.76,-209.66],[211.24,-184.53],[254.46,-169.06],[296.62,-152.11],
  [302.14,-166.76],[262.41,-190.19],[243.88,-202.16],[190.23,-204.9],[135.59,-242.46],[118.53,-239.37]];
export const drive=[...northKerb,...inner.slice().reverse()];
export const beds=[
  [[121.48,-225.94],[154.99,-213.12],[154.34,-211.63],[120.97,-224.58]],
  [[222.31,-182.45],[227.53,-182.46],[231.31,-181.55],[234.8,-179.73],[235.62,-176.42],[230.34,-178.38]],
  [[254.31,-171.39],[259.24,-169.4],[259,-168.77],[254.1,-170.77]],
  [[261.5,-170.38],[267.81,-168.18],[262.35,-167.37]],
  [[269.48,-167.48],[275.26,-165.05],[269.76,-164.4]]
];
// The pair of short windowed ends flank a single ramp from West Derby Street.
export const cabinCentre=41.15,cabinDepth=-15.1;
export const cabins=[cabinCentre-2.6,cabinCentre+2.6];
export const cabinFootprints=cabins.map(u=>[[-1.65,3],[1.65,3],[1.65,-3],[-1.65,-3]]
  .map(([s,v])=>derby(u+s,cabinDepth+v)));
export const mapAreas=[[verge,'#e7e3d9'],[serviceCourt,'#bbbaba'],[drive,'#bbbaba'],[island,'#eeebe5'],...beds.map(r=>[r,'#83a273']),...cabinFootprints.map(r=>[r,'#abb6bb'])];
