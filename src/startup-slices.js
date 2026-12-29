// Call between complete objects, never partway through writing a geometry.
// A single expensive building may exceed the budget. Let input, painting and
// context-loss events through before starting another batch.
export function startupSlices(afterYield){
  const sliceMs=32;
  let deadline=performance.now()+sliceMs;
  return async function yieldToBrowser(){
    if(performance.now()<deadline)return;
    if(globalThis.scheduler?.yield)await globalThis.scheduler.yield();
    else await new Promise(resolve=>setTimeout(resolve,0));
    afterYield?.();
    deadline=performance.now()+sliceMs;
  };
}
