import {line} from '../src/landmarks/exterior.js';
import {frame as mulberry} from '../src/landmarks/cambridge-plan.js';
import {streetPoint} from '../src/landmarks/pleasant-road.js';
import {aisle,mulberryStops,northHall,oxfordFront} from '../src/landmarks/mulberry-plan.js';

export async function checkMulberry(page,openAtlas,checkLocation,checkWalk){
  for(const [name,x,z] of mulberryStops){
    await openAtlas();
    await page.fill('#search',name);
    await page.keyboard.press('Enter');
    await checkLocation(x,z,.06);
  }
  const world=line([0,0],[1,0]);
  const routes=[
    ['126 and 128 shared forecourt',world,[[-66.82,285.49],[-64.51,286.62],[-62.96,290.62],[-63.53,292.43]]],
    ['Oxford Street covered footway',oxfordFront,[[1.3,2.38],[47.78,2.38]]],
    ['Mount Pleasant lawn stop',world,[170,176,181,184,187,191].map(d=>streetPoint(d,-6.44))],
    ['Visitor car park to the east bays',aisle,[[-33,0],[47,0]]],
    ['502 via the crossing to Oxford Street',aisle,[[0,-10],[0,3],[0,53],[0,105.27],[-.27,108.6]]],
    ['Sports hall side of the crossing',aisle,[[2.07,35],[2.07,52.94],[-6.84,52.94]]],
    ['West bays to the tree belt',aisle,[[-6,0],[-6,15.61],[-28,15.61]]],
    ['Garden to the north lawn',northHall,[[21,31],[34.43,27.9],[34.43,15.2],[34.92,9.81],[35.54,-3.45]]],
    ['Mulberry Court to the lane',world,[northHall.xy(18,32),[-13.11,300.08],[-9.81,299.83],[-7,300.35],[-5.21,301.74],[4.82,302.69],aisle.xy(-10,74.99),aisle.xy(-8.08,75.38),aisle.xy(-4,74.42),aisle.xy(0,74.32)]],
    ['Oxford Street to the bus stop',world,[[11.87,340.52],[-1.45,337.74],[-21.67,335.97],[-33.3,334.81]]],
    ['Oxford Street south pavement to Hope Street',world,[[9,352.38],[-99.9,342.1],[-152.9,336.1],[-164,333.64]]],
    ['Mulberry Street to Cedar House',mulberry,[[-4.47,-86],[-4.47,-41],[-4.47,-9],[-4.45,3.2],[-6,21.2],[-6.51,36]]],
    ['Oxford Street junction past Bedford House',mulberry,[[-.8,-91],[-.8,-84],[1.11,-79],[1.11,-5]]]
  ];
  for(const [name,frame,path] of routes){
    await checkWalk(name,frame,path);
    await checkWalk(name+' return',frame,path.slice().reverse());
  }
}
