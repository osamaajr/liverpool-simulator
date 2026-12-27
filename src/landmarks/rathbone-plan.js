import {rect,rendall,world,yard} from './rendall-plan.js';

// Metres from the NW corner of Rendall. The wall is slightly oblique to
// the paths. The mapped entrance is 2.5 m west of the centre of the block.
export const roofLevel=10.62;
export const walkAxis=63.86,doorAxis=-2.5,forecourt=70.71;
export const tableCentres=[7.06,20.94],loungers=[8.42,19.6],links=[4.6,14,23.41];
export const shelter=[28.51,53.75,36.24,62.64];
export const beds=[
  [1.12,65.07,3.58,70.59],[8.53,65.07,12.36,70.59],
  [15.64,65.07,19.47,70.59],[24.45,65.07,28.32,70.59]
];
const north=walkAxis-1.13,south=walkAxis+1.13;
export const paving={
  west:[rect(-36.4,68.41,-4.3,70.8),rect(-36.4,70.79,doorAxis,78.94)],
  front:[[[-4.3,forecourt],[30.32,forecourt],[30.32,south],[34.9,south],
    [34.9,70.55],[41.7,70.55],[41.7,79.88],[36.03,83.5],[35.89,78.25],[-4.3,78.58]]],
  approach:[rect(-4.3,49.96,.02,71.32),rect(.02,48.35,40.4,50.35)],
  walk:[rect(-4.22,north,43.37,south)],
  apron:[rect(1.11,south,30.33,forecourt)],
  links:links.map((x,i)=>rect(x-(i===1?1.53:1),south,x+(i===1?1.53:1),forecourt)),
  seats:loungers.map(x=>rect(x-2.81,60.64,x+2.81,north)),
  east:[rect(40.33,48.33,46.61,76.55)],
  shelter:[rect(...shelter)]
};
export const lawns=[rect(-16.65,50.2,.01,68.47),rect(.01,48.34,40.36,70.73)];
const paths=Object.values(paving).flat();
export const greenMap=[
  ...lawns.map(r=>[r,'#8faf7d']),...paths.map(r=>[r,'#f5f1e7']),
  ...beds.map(b=>[rect(...b),'#719364']),[paving.shelter[0],'#97a5ab']
].map(([poly,color])=>[world(poly),color]);
export const greenPaving=paths.map(r=>world(r));
// Leave clear space both for the entrance and for people using the seats.
export const greenTrees=[
  [3.04,56.68,3,1.99,1.96],[12.65,55.24,3,2.29,2.17],[23.8,56.76,3,2.09,2.17],
  [33.38,51.64,3,1.47,1.84],[-8.94,64.7,3,2.26,2.15],[-7.47,58.84,0,1.74,1.69],
  [-12.92,53.18,0,2.11,1.9],[-17.58,62.45,3,1.71,1.92]
].map(([u,v,...p])=>[...rendall.xy(u,v),...p]);
export function onGreen(x,z){
  const [u,v]=yard(x,z);
  return v>=48.36&&v<forecourt&&u> -17&&u<40.33;
}
