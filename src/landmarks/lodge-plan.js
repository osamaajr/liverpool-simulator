// All dimensions are in the Chatham Street frame. The path runs south (+t)
// between two different entrances. The enclosed Oxford Street bridge is
// further south again and has its own outline in library-bridges.js.
export const lodgeId='w42729055';
export const passage={left:-1.68,right:5.82,north:132.67,south:148.19,clear:4.96,roof:16.3,door:140.36};
const {left:L,right:R,north:N,south:S,roof}=passage;
export const researchFront=[[-9.71,157.62],[-7.62,157.62],[-7.62,154.82],[-6.11,152.96],
  [-3.54,151.35],[L,151.35],[L,S]];
export const labYard=[[R,S],[5.75,155.8],[5.72,165.27],[7.51,167.02],[13.98,167.02]];
// Shared surface behind Nos. 19–23. The lane alongside the Leverhulme
// wing opens into a dog-leg around the two projecting service wings.
export const artsYard=[[-76,105.49],[-59.3,105.49],[-59.3,118.12],[-61.62,119.12],
  [-61.62,133.27],[-61.4,150],[-25.8,150],[-25.8,157.3],
  [-11.98,157.3],[-11.98,174.44],[-33.83,174.44],[-33.83,176.3],
  [-53.56,176.3],[-53.56,174.74],[-75.5,174.74],[-76.26,133.2],
  [-79.1,133.2],[-79.1,130.16],[-76,130.16]];
export const artsReturns=[
  {h:9.8,ring:[[-50.47,164.13],[-46.19,164.13],[-46.19,176.14],[-50.47,176.14]]},
  {h:10.68,ring:[[-64.6,162.24],[-58.86,162.24],[-58.86,172.87],[-64.6,172.87]]},
];
export const lodgeWings=[
  // The passage stays open at pavement level. The upper storeys span it.
  {h:roof,ring:[[-23.58,133.04],[L,N],[L,S],[-23.58,S]]},
  {h:roof,ring:[[R,N],[39.43,N],[39.57,S],[R,S]]},
  {h:10.1,ring:[[14.03,S],[33.44,S],[33.44,176.35],[14.19,176.35]]},
  {h:13,ring:[[33.44,S],[39.57,S],[39.88,176.51],[33.44,176.35]]},
  {h:12.93,ring:[[5.1,176.52],[14.19,176.35],[33.44,176.35],[39.88,176.51],[40.06,190.36],[5.82,189.84]]},
  {h:10.1,ring:[[-62.01,133.27],[-23.58,133.04],[-23.58,143.53],[-61.79,143.53]]},
  {h:6.12,ring:[[-61.79,143.53],[-23.58,143.53],[-23.58,S],[-26,151.24],[-42.68,151.24],[-42.68,157.53],[-61.55,157.53]]},
  {h:4.68,ring:[[-26,151.24],[-23.58,S],[-9.71,S],[-9.71,157.62],[-15.38,157.62],[-15.38,165.23],[-26,165.23]]},
  {h:3.59,ring:[[-9.71,S],...researchFront.slice().reverse()]},
  // Low roofs in the back court stop short of the terrace service wings.
  {h:2.78,ring:[[-34.33,151.24],[-26,151.24],[-26,165.23],[-34.33,165.23]]},
  ...artsReturns,
];

// The centre of the running track misses the centre of the arch by
// about two metres. Both kerbs curve back towards the Oxford Street mouth.
export const nearKerb=[[.53,124.19],[.53,149.83],[.39,151.09],[.11,152.29],[-.49,153.82],
  [-1.38,155.41],[-2.05,156.97],[-2.43,158.34],[-2.59,160.53],[-2.59,190.78],[-2.78,192.14],[-3.39,193.39],[-4.55,194.26],[-5.81,194.59]];
export const farKerb=[[3.37,124.19],[3.37,153.06],[3.53,154.1],[4.02,155.14],[4.74,156.12],
  [5.15,157.43],[5.15,166.2],[4.98,167.41],[4.28,168.75],[3.53,170.04],[3.09,171.56],
  [2.88,174.17],[2.88,190.77],[3.15,192.13],[3.74,193.29],[4.94,194.21],[5.91,194.46]];
export const serviceLane=[...nearKerb,...farKerb.slice().reverse()];
export const entranceRamp=[[134.12,.064],[138.84,.157],[141.9,.157],[146.63,.064]];
export function lodgeFloor(u,t){
  if(t<120||t>195||u< -15||u>14)return;
  const fade=Math.min(1,(t-120)/4,(195-t)/3,(u+15)/6,(14-u)/3);
  if(u>=3.65&&u<=R&&t>=entranceRamp[0][0]&&t<=entranceRamp.at(-1)[0]){
    for(let i=1;i<entranceRamp.length;i++){
      const [a,y]=entranceRamp[i-1],[b,Y]=entranceRamp[i];
      if(t<=b)return y+(t-a)*(Y-y)/(b-a);
    }
  }
  // Only a low flush kerb separates the paving from the service lane.
  return fade*.052;
}
