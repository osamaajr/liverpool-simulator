// The court camera follows the home team when the ends switch. Ball and
// player positions already use this camera-relative frame in both halves.
export function padelSound(audio){
  const steps=[0,.44,.32,.61];
  let muted=false;
  function play(material,ball,power=.45){
    if(muted||material==='out')return;
    const distance=1/(1+Math.max(0,8-ball.z)*.043);
    const gain=material==='strike'?.34+.24*power:material==='net'?.2:.33;
    audio?.hit('sports',material,gain*distance,.94+.14*power,ball.x*.14);
  }
  function footwork(dt,players,phase){
    if(muted||phase!=='live')return;
    for(const [i,p] of players.entries()){
      steps[i]+=Math.hypot(p.vx,p.vz)*dt;
      if(steps[i]<1.29)continue;
      steps[i]%=1.29;
      audio?.hit('sports','rubber',i?.005:.014,1.02+i*.025,p.x*.13);
    }
  }
  return {play,footwork,toggle(){muted=!muted;return muted}};
}
