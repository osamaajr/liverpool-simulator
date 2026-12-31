// Single-purpose visual snapshots, never gameplay inputs or match results.
// The Worker shares this validation with the client. Keep Three out of it.
export const sceneType={seat:1,workout:2,tableTennis:3,padel:4,volleyball:5,basketball:6,sprint:7,race:8};
export const seats=['bench','table','stool','chair'];
export const exercises=['bench','chest','shoulder','boxing','sitUps','pushUps','triceps','rows','dips','rings','monkeyBars'];
export const strokes=[null,'serve','drive','lob','slice','smash','bandeja','volley','topspin','dig','set','attack','tip','spike'];
// Court header: kind, role, ready server, winning team, visible, ball xyz.
// Then per athlete: x, z, vx, vz, shot, contact time, contact xyz.
// Positions and velocities are in centimetres, times in milliseconds.
export const header=8,athleteSize=9;
export const solo=0,host=1,away=2;

export function participants(kind,role){
  if(role===away)return 1;
  const count=kind===sceneType.tableTennis?2:4;
  return role===host?count-1:count;
}

const inRange=(n,min,max)=>n>=min&&n<=max;
export function validFrame(a){
  if(a===null)return true;
  if(!Array.isArray(a)||a.length>header+4*athleteSize)return false;
  for(const n of a)if(!Number.isInteger(n)||Math.abs(n)>10000)return false;
  const [kind,mode]=a;
  switch(kind){
    case sceneType.seat:
      return a.length===2&&inRange(mode,0,seats.length-1);
    case sceneType.workout:
      return a.length===4&&inRange(mode,0,exercises.length-1)&&inRange(a[2],0,7100)&&inRange(a[3],0,1000);
    case sceneType.tableTennis:
    case sceneType.padel:
    case sceneType.volleyball:{
      if(!inRange(mode,solo,kind===sceneType.volleyball?solo:away))return false;
      if(a.length!==header+athleteSize*participants(kind,mode))return false;
      if(!inRange(a[2],-1,participants(kind,solo)-1)||!inRange(a[3],-1,1)||!inRange(a[4],0,1))return false;
      for(let i=5;i<header;i++)if(Math.abs(a[i])>2400)return false;
      for(let i=header;i<a.length;i+=athleteSize){
        if(Math.abs(a[i])>800||Math.abs(a[i+1])>1200||Math.abs(a[i+2])>1500||Math.abs(a[i+3])>1500)return false;
        if(!inRange(a[i+4],0,strokes.length-1)||Math.abs(a[i+5])>1000)return false;
        for(let j=i+6;j<i+athleteSize;j++)if(Math.abs(a[j])>2400)return false;
      }
      return true;
    }
    case sceneType.basketball:
      // Relative ball / burst xyz, spin, heading, burst time, scored, optional body.
      if((a.length!==8&&a.length!==23)||!inRange(a[6],-1,1100)||!inRange(a[7],0,1))return false;
      for(let i=1;i<=3;i++)if(Math.abs(a[i])>3000)return false;
      for(let i=8;i<a.length;i++)if(Math.abs(a[i])>4000)return false;
      return true;
    case sceneType.sprint:
    case sceneType.race:
      return a.length===7&&Math.abs(a[4])<=3142&&inRange(a[5],0,8000)&&inRange(a[6],0,1000);
    default:return false;
  }
}
