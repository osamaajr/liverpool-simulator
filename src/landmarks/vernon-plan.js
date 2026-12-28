// Metres east and south of the campus origin. Keep both seams on the
// Low Hill cross-section and follow each kerb separately through the turn.
import {line} from './exterior.js';
export const mount=line([375.9,-106.3],[538.4,-80.8]);
// Centre of the sandstone coping. The terrace, roadside planting and
// playable edge share the same bend from Low Hill onto Mount Vernon.
export const mountWall=[[398,-197],[397.26,-178],[396.5,-164.4],[397.35,-156.14],[399.3,-149],
  [402.76,-142.16],[409.31,-134.47],[415.93,-129.92],[425,-126.3],[436.1,-122.46],[455,-119.04],
  [511.31,-111.25],[548,-116]];
export const northKerb=[mount.xy(44,-20.5),[458,-113.85],[510,-105.91],[553,-99.32],
  [565,-98],[568,-98.21],[570.52,-99.53],[572.21,-101.37],[573.26,-104.38],[573.07,-108.1],[557.4,-171.44]];
export const greenKerb=[[565.55,-172.52],[581.64,-108.4],[582.69,-103.6],[584.25,-100.15],
  [586.88,-97.56],[590.32,-96.34],[611,-95.63],[651,-95.31],[701,-95.24]];
export const terraceKerb=[[701,-70.37],[610,-71.24],[592.15,-71.82],[598,-44.17],[600.87,-25.7],
  [603.32,-18.61],[607.65,-13.78],[615.16,-10.48],[639,-4.22],[679,10.63]];
export const southKerb=[mount.xy(44,5.89),[446,-89.18],[481,-81.63],[509,-77.66],[543,-73.2],
  [554.3,-71.85],[559.6,-70.83],[564.5,-68.94],[569.03,-65.44],[573.34,-60.77],
  [577.54,-54.02],[584,-38.26],[592.71,-18.12],[597,-11.76],[605,-6],[614,-2.47],[637,3.81],[676,17.89]];
export const vernonRoad=[...northKerb,...greenKerb,...terraceKerb,...southKerb.slice().reverse()];
// The central reservation kicks south, making space for a right turn
// into Irvine Street. North View resumes on the far side of the signals.
export const divider=[mount.xy(16,-8.61),[449.44,-103.72],[456.91,-102.19],[469.74,-97.52],
  [524.39,-89.75],[564.56,-84.78],[565.42,-83.92],[565.22,-82.95],[564.28,-82.62],
  [524.07,-87.58],[469.17,-95.44],[456.19,-100.12],[449.08,-101.57],mount.xy(21.77,-6.23)];
export const refuges=[divider,[[589,-88.55],[591,-88.7],[702,-87],[702,-84.77],[591,-86.12],[589,-86.81]],
  [[578.85,-75.41],[580.92,-75.79],[583.25,-70.22],[585.17,-64.02],[583.73,-64.17],[579.14,-73.46]],
  [[564.92,-73.34],[567.35,-72.28],[573.87,-67.64],[576.09,-64.13],[575.41,-63.78],[570.43,-69.04],[564.86,-72.15]]];
export const greenBank=[[584.25,-106.4],[572,-154.83],[597.14,-151.91],[663,-107.43],
  [664.72,-104.64],[664.33,-101.7],[661.18,-98.68],[591,-99.08],[587.21,-101.51]];
export const sideWalk=[[423.68,-122.77],[468,-115.56],[533,-105.48],[566.5,-100.9],[570.88,-103.78],[570.44,-108.17],[555.08,-170.7]];
export const serviceEdge=[[419.34,-90.64],[450.68,-85.61],[465.16,-83.34],[477.87,-76.33],
  [489.06,-74.85],[501.14,-76.06],[516.19,-73.97],[550.45,-69.1],[560.82,-66.81],
  [568.73,-61.42],[574.31,-53.58],[581.31,-37.11],[590.18,-17],[596,-9],[604,-3],[613,.39],[636,6.7],[674.84,20.76]];
export const vernonMap=[[greenBank,'#88ab6c'],[vernonRoad,'#d1cfc6'],...refuges.map(p=>[p,'#a1acb3'])];
// Use the raised pedestrian refuges to stay clear of the site fence,
// the ends of the playable streets and the traffic lanes.
export const vernonStops=[
  ['Mount Vernon Green',561.18,-84.12,-.64,.11,'Mount Vernon Road North View signals'],
  ['Irvine Street',582.3,-69.5,-2.8,.105,'Paddington Village east crossing'],
  ['North View',595,-87.34,1.73,.12,'Kensington Fields Mount Vernon Green']
];
export function vernonName(x,z){
  if(x>588&&z> -98&&z< -69)return 'North View';
  if(x>554&&z< -96&&z> -172&&Math.abs(x-580-(z+93)*.24)<7.2)return 'Mount Vernon Green';
  if(x>570&&x<615&&z> -72&&z< -6&&Math.abs(x-586-(z+63)*.39)<12)return 'Irvine Street';
  if(x>387&&x<=588&&z> -129+(x-387)*.15&&z< -94+(x-387)*.15)return 'Mount Vernon Road';
}
