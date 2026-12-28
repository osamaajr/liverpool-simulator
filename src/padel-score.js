// Players 0 and 1 are the home pair. Keep the receiver on the same
// service side throughout a set, including its tie-break.
const order=[0,2,1,3];
export function padelScore(quick=false){
  const sets=[0,0],games=[0,0],points=[0,0],history=[];
  let turn=0,end=1,winner=0;
  const tie=()=>quick||games[0]===6&&games[1]===6;
  const total=()=>points[0]+points[1];
  function point(side){
    if(winner)return;
    const i=side===1?0:1,j=1-i;
    const breaker=tie();
    points[i]++;
    if(breaker && total()%6===0)end*=-1;
    if(points[i]<(breaker?7:4) || points[i]-points[j]<2)return;
    if(quick){
      winner=side;
      return;
    }
    games[i]++;
    if((games[0]+games[1])%2)end*=-1;
    turn=(turn+1)%4;
    points.fill(0);
    if(games[i]>=6 && (breaker||games[i]-games[j]>=2)){
      history.push(games.join('–'));
      if(++sets[i]===2)winner=side;
      else games.fill(0);
    }
  }
  function labels(){
    if(tie())return points.map(String);
    if(Math.min(...points)>=3)return points.map(n=>n>total()/2?'AD':'40');
    return points.map(n=>['0','15','30','40'][n]);
  }
  return {quick,sets,games,points,history,point,labels,
    get winner(){return winner},
    get end(){return end},
    get tiebreak(){return tie()},
    get box(){return total()%2?-1:1},
    get server(){return order[(turn+(tie()?Math.ceil(total()/2):0))%4]},
    get receiver(){return (this.server<2?2:0)+total()%2}
  };
}
