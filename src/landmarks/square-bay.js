// University Square, in metres. Bearings run clockwise from north.
export const polar=(a,r)=>[91+r*Math.sin(a),92-r*Math.cos(a)];
export const wall={radius:37.35,alsop:.441,crossing:.218,depth:.48};
export const treeRadius=34.75;
export const lightColumn=[92.55,55.85];

// Measure from the Alsop end of the inscription towards the crossing.
// Positive offsets are on the street side of the curved stone face.
function atWall(along,out){
  return polar(wall.alsop-along/wall.radius,wall.radius+out);
}
export const endPost=atWall(-.45,-.22);

// Approximate the small groups in the October 2025 views. Two decks lie
// along the stone, with a looser fan at the end near the umbrella walk.
export const squareScooters=[
  [-.96,.69,-1.21],[.04,.85,-1.91],[.76,.83,-2.02],[1.50,1.05,-2.04],
  [2.88,3.03,-2.01],[2.29,1.42,-1.23],[3.04,.42,-3.46],
  [3.13,1.56,-1.56],[3.78,1.53,-1.43],[4.45,1.37,-1.48],
  [4.94,.42,-.33],[5.74,1.07,-2.09]
].map(([along,out,yaw])=>[...atWall(along,out),yaw]);
