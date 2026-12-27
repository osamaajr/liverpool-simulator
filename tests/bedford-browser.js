import {line} from '../src/landmarks/exterior.js';
import {greenLink,musicWalk,back,park,bend,music,studios} from '../src/landmarks/bedford-plan.js';
import {rendall} from '../src/landmarks/rendall-plan.js';

export async function checkBedfordWalk(checkWalk){
  const world=line([0,0],[1,0]);
  for(const [name,route] of [
    ['Bedford Street to Music',[musicWalk[0],musicWalk[1],greenLink[2],studios.xy(-7.91,5.28),studios.xy(-7.91,2.6)]],
    ['Music to Rathbone',greenLink],
    ['Through the Bedford bollards',[rendall.xy(-14.98,46),rendall.xy(-14.98,51),greenLink[2]]],
    ['Back Bedford Street via the gate',[back.xy(19,0),back.xy(37,0),back.xy(44,-1.09),
      back.xy(57,-1.09),back.xy(61,0),back.xy(77,0),[21.3,547.8],[3,546.27]]],
    ['Music rear path',[back.xy(54.65,-1),back.xy(54.65,-18.2)]],
    ['Mulberry bend and parking aisle',[...bend,park.xy(8,5),park.xy(8,18.78)]],
    ['Mulberry Place pedestrian bypass',[[21,548],[26.6,552.4],park.xy(5.21,-.86),park.xy(-.81,-.86),
      park.xy(-.81,23.41),park.xy(7.97,23.41),park.xy(7.97,41.52)]]
  ]){
    await checkWalk(name,world,route);
    await checkWalk(name+' return',world,[...route].reverse());
  }
  // No. 82's top tread ends 1.22 m out from the wall. Walk onto it
  // before turning around so the test actually covers all five risers.
  for(const [n,f,x,d,count] of [[82,music,-5.36,1.16,5],[86,studios,7.91,.89,4],[87,studios,-7.91,.89,4]]){
    const rise=Array(count).fill(18);
    await checkWalk('Music steps '+n,f,[[x,4.12],[x,d],[x,4.12]],[...rise,...rise.map(h=>-h)]);
  }
}
