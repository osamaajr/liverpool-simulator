import {sportsFront,tables} from './landmarks/sports-plan.js';
import {lot,tennis} from './landmarks/myrtle-gate-plan.js';

// Local +z runs along the playing surface towards the human end. The two
// concrete tables and the Roxby steel table sit on different pavements.
function table([x,z],axis,top){
  const yaw=axis.angle+Math.PI/2,c=Math.cos(yaw),s=Math.sin(yaw);
  return {kind:'tableTennis',x,z,yaw,top,
    xy:(u,v)=>[x+c*u+s*v,z-s*u+c*v],
    distance(p){
      const dx=p.x-x,dz=p.z-z;
      return Math.hypot(Math.max(0,Math.abs(dx*c-dz*s)-.7625),Math.max(0,Math.abs(dx*s+dz*c)-1.37));
    }
  };
}

export const pingPongTables=[
  ...tables.map(pair=>table(sportsFront.xy(...pair),sportsFront,.7805)),
  table(tennis,lot,.822)
];

export function tableTennisAt(p,datum=0){
  return pingPongTables.find(t=>Math.abs(p.y-datum-(t.top-.76))<.32&&t.distance(p)<1.38);
}
