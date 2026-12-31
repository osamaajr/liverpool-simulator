import {tracks} from './race-tracks.js';
import {straights} from './sprint-match.js';
import {clock} from './race-match.js';

export const boards=new Map([
  ['tennis','Table tennis'],
  ['padel','Padel doubles'],
  ...tracks.map(t=>['race:'+t.id,t.name]),
  ...straights.map(t=>['race:'+t.id,'100 m · '+t.direction])
]);

export const countsWins=board=>board==='tennis'||board==='padel';

export function formatScore(board,value){
  if(countsWins(board))return value===1?'1 win':value+' wins';
  return clock(value/1000);
}
