import {line} from './exterior.js';

// The northern stub of Chatham Street (OSM way 857870998). Measure south
// from Brownlow Hill. Positive offsets point west towards reception.
export const chatham=line([245.3,32],[238.3,107.4]);
export const mouth={end:10.6,east:-1.68,west:4.35};
// Park along the Brownlow Hill return, behind the tactile paving.
// Points are relative to the corner of the west block, along its wall.
const frontage=line([236.8,44.2],[207.4,47.5]);
export const entryScooters=[
  [.83,1.08,.42],[1.96,.77,-.24],[2.25,1.81,.37],[3.23,.98,-.18],
  [3.73,1.91,.48],[4.49,.84,-.3],[5.58,1.04,.68],[7.33,.86,-.19]
].map(([x,d,a])=>[...frontage.xy(x,d),frontage.angle+Math.PI+a]);

export const gates=[[22.95,1.36,4.35],[26.94,1.36,-1.68]];
// Set the line slightly west so that the through path at the eastern
// end of the chequered apron clears the last bollard at walking width.
export const posts=[5.96,4.09,2.2,.30].map(v=>chatham.xy(74.6,v));

// The eastern row breaks for a wider bay and its striped access aisle.
export const bays=[27.3,29.78,32.26,34.74,37.22,39.7,42.18,44.66,48.42,49.65,52.13,54.61,57.09];
export const aisle=8;
const colours=[3,2,1,0,5,null,null,null,null,4,3,7];
const car=(u,v,a,i)=>[...chatham.xy(u,v),chatham.angle+a,i];
export const chathamCars=colours.flatMap((colour,i)=>colour===null?[]:[
  car((bays[i]+bays[i+1])/2,-3.81,i%3===1?-Math.PI/2:Math.PI/2,colour)
]);
chathamCars.push(car(56,3.04,Math.PI,3),car(60.92,2.83,Math.PI,2));

const ring=(...pts)=>pts.map(p=>chatham.xy(...p));
const west=[71.4,4.35],east=[72.87,-2.12];
const neck=[62.9,4.35],door=[62.9,-1.96];
const left=[mouth.end,mouth.west],right=[mouth.end,mouth.east];
export const drive=[left,right,[26.92,mouth.east],[26.92,-6.24],[57.32,-6.24],
  [57.32,-1.76],door,neck,[40,4.35]];
// All three surfaces meet on the same skew line, short of the bollards.
export const approach=[
  ['check',.041,ring([mouth.end,8.2],left,[40,4.35],neck,west,[71.4,8.2],
    [29.7,8.2],[29.7,9.88],[19.49,9.88],[19.49,8.2]),0xeeeae0],
  ['check',.041,ring(right,[mouth.end,-8.2],[76.4,-8.2],east,door,[55,-1.68]),0xe5e1da],
  ['asphalt',.043,ring(...drive)],
  ['court',.043,ring(neck,door,east,west),0xc4b8a4],
  ['check',.049,ring([71.4,8.2],west,east,[76.4,-8.2],[78,-8.2],[77.18,-1.96],[75.81,6.21]),0xebe6da]
];
export const laneBeds=[
  ring([13.24,-1.83],[13.24,-3.52],[21.6,-3.52],[22.34,-3.08],[22.34,-1.74]),
  ring([22.46,4.44],[24.3,6.23],[29.06,6.23],[31.5,4.44]),
  ring([39.7,4.45],[40.93,5.46],[60.31,5.46],[61.57,4.45])
];
// This corner is continuous with the long bed below the south windows.
export const doorBorder=ring([68.71,-2.07],[68.71,-4.16]);
