// Local metres, north is -Z. Bearings run clockwise from the east side.
// Dimensions scaled from the aerial view and the two mapped lawn outlines.
export const court={cx:10.5,cz:-5.2,disk:4.71,inner:8.92,outer:11.05,
  east:-.042,west:Math.PI+.294,halfPath:1.53,level:.36,paving:.012};
export const polar=(angle,radius)=>[court.cx+Math.cos(angle)*radius,court.cz+Math.sin(angle)*radius];
const {east,west,inner,outer}=court;
export const treeRows=[[east+.305,west-.316,15],[west+.303,east+2*Math.PI-.308,12]];
export const treeRing=treeRows.flatMap(([from,to,n])=>
  Array.from({length:n},(_,i)=>{
    const angle=from+(to-from)*i/(n-1);
    return {angle,point:polar(angle,(inner+outer)/2)};
  }));
// Three distinct lengths of curved seating. Backrests cover parts of
// each sweep, leaving plain boards between. Angles are in radians.
export const seatArcs=[
  {from:-2.38,to:-.554,backs:[[.04,.29],[.68,.95]]},
  {from:.414,to:1.342,backs:[[.04,.49]]},
  {from:1.982,to:2.976,backs:[[.48,.94]]}
];
export const columns=[[-.25,-5.22],[-4.29,2.85],[4.9,2.36]];
