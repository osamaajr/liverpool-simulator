// Pembroke Street turns north behind Dover Court. Only the foot link
// follows the offset in the site boundary to the laboratory loading court.
export const clearedBuildings=new Set(['w264210356','w264210357','w264210372']);

export const northKerb=[[-200.43,-98.55],[-199.71,-97.42],[-199.31,-96.68],[-198.7,-96.13],
  [-197.95,-95.87],[-197.04,-95.84],[-186.84,-97.18],[-185.52,-97.58],[-184.53,-98.25],
  [-183.68,-99.22],[-183.15,-100.61],[-182.91,-101.98],[-178.15,-153.4]];
export const southKerb=[[-198.64,-87.51],[-198.22,-88.16],[-197.91,-88.86],[-197.3,-89.54],
  [-196.2,-89.95],[-185.6,-91.28],[-183.87,-91.19],[-182.42,-90.52],[-181.49,-89.48],
  [-180.95,-87.86],[-179.14,-76.35],[-174.07,-33.15]];
export const eastKerb=[[-172.59,-152.94],[-177.48,-101.24],[-177.53,-100.09],
  [-177.47,-98.12],[-177.16,-95.17],[-176.43,-90.19],[-174.78,-77.3],[-171.51,-53],[-170.16,-40.72],[-169.38,-33.91]];
export const junction=[...northKerb,...eastKerb,...southKerb.slice().reverse()];
export const walkNorth=[[-177.53,-101.4],[-168.92,-100.7],[-167.87,-100.74],[-162.51,-102.76],
  [-161.22,-102.93],[-157.27,-102.54],[-154.72,-101.95],[-151.61,-100.02]];
export const walkSouth=[[-177.36,-97.18],[-168.49,-96.43],[-167.41,-96.59],[-161.89,-98.72],
  [-161.28,-98.79],[-157.9,-98.53],[-155.08,-98.43],[-155,-94.22],[-151.7,-94.04]];
export const path=[...walkNorth,...walkSouth.slice().reverse()];
export const gardenCorner=[[-196.66,-86.73],[-195.88,-87.78],[-193.72,-88.37],[-183.02,-89.54],
  [-181.65,-78.68],[-195.16,-76.65]];
export const frontage=[[-198.86,-99.72],[-183.49,-101.45],[-184.35,-103.1],[-197.24,-101.46],
  [-207.67,-173.06],[-209.16,-172.85]];
export const farFront=[[-210.3,-180.78],[-208.78,-181.03],[-211.8,-199.2],[-212.94,-199.04]];
// Clearance behind Derby and Hartley removed the old teaching suite and
// both outbuildings. The dogleg follows the retained path past the labs.
export const annexExtent=[
  [-176.43,-96.32],[-168,-95.58],[-161.83,-98.24],[-155.4,-98],
  [-154.7,-84.6],[-155,-81.2],[-162.4,-81.8],[-163.9,-62.2],
  [-153.8,-61.4],[-153,-71.6],[-142.6,-70.8],[-145.1,-39.3],
  [-167.8,-40.58],[-174.72,-89.15]
];

export const linkMap=[
  [annexExtent,'#c9bca9'],
  [junction,'#fbfaf4'],[gardenCorner,'#91ac79'],[frontage,'#8da975'],[farFront,'#8da975'],[path,'#d8d5ce']
];
export function linkName(x,z){
  if(x> -178&&x< -154&&z< -96&&z> -104)return 'Dover Street · laboratory walk';
  if(z< -33&&z> -201&&Math.abs(x+203.05-(z+92.3)*.145)<5.6)return 'Great Newton Street';
  if((x>=-197.5&&x< -180&&Math.abs(z+94+(x+189)*.13)<4.52)||
    (z< -33&&z> -153&&Math.abs(x+180.13-(z< -97?-(z+97)*.093:(z+97)*.148))<4.21))return 'Pembroke Street';
}
