// Use the real scene sampler, room connection and avatar renderer on
// separate pages. The viewer can arrive after a player has stopped moving.
export async function checkSpectators(viewer,actor){
  await viewer.evaluate(async()=>{
    const [T,{exterior,line},{resistanceMachines}]=await Promise.all([
      import('three'),import('/src/landmarks/exterior.js'),import('/src/landmarks/calisthenics.js')
    ]);
    const buildings={grid:{add(){}},shift:()=>0};
    const model=exterior(T,buildings,{paint:new T.MeshBasicMaterial()});
    model.orient(line([0,0],[1,0]));
    resistanceMachines(model);
    const station=buildings.interactions.find(entry=>entry.id==='chest');
    player.pos.set(0,0,0);
    player.workoutAt=id=>id===station.id?station:null;
    window.machine=station.equipment;
    window.label=()=>scene.children[0].children.find(c=>c.isSprite);
  });
  await actor.evaluate(async()=>{
    const {spectatorFrame}=await import('/src/spectator-source.js');
    const {padelMatch}=await import('/src/padel-match.js');
    player.pos.set(3,0,0);
    window.match=padelMatch(()=>.4);
    window.activity=null;
    player.spectatorFrame=()=>spectatorFrame(activity,null,null,player.pos,()=>0);
  });
  await viewer.waitForFunction(()=>Math.abs(scene.children[0].position.x-3)<.01&&label()?.position.y>1.5);
  await actor.evaluate(()=>{player.state.activity='chair';window.activity={kind:'chair'}});
  await viewer.waitForFunction(()=>label().position.y<1.5);
  await actor.evaluate(()=>{
    player.state.activity='workout';
    window.activity={kind:'workout',station:{id:'chest'},elapsed:.44,phase:.46};
  });
  await viewer.waitForFunction(()=>machine.rotation.x>.2);
  await actor.evaluate(()=>{
    player.state.activity='padel';
    window.activity={kind:'padel',match};
  });
  await viewer.waitForFunction(()=>machine.rotation.x===0&&scene.getObjectByName('Guest court')?.children.length===4);
  const z=await viewer.evaluate(()=>scene.getObjectByName('Guest ball').position.z);
  await actor.evaluate(()=>{
    match.press('Space');
    match.release('Space');
    for(let i=0;i<56;i++)match.update(1/60,new Set());
  });
  await viewer.waitForFunction(z=>Math.abs(scene.getObjectByName('Guest ball').position.z-z)>1,z);
  await viewer.evaluate(()=>{player.pos.x=250});
  await viewer.waitForFunction(()=>!scene.getObjectByName('Guest court'));
  await viewer.evaluate(()=>{player.pos.x=0});
  await viewer.waitForFunction(()=>scene.getObjectByName('Guest court')?.children.length===4);
  await actor.evaluate(()=>{player.state.activity=null;window.activity=null});
  await viewer.waitForFunction(()=>!scene.getObjectByName('Guest court')&&label().position.y>1.5);
  console.log('Seated guests, moving gym equipment, a solo rally with three CPU players and spectator re-entry passed');
}
