// One bit per movement control, independent of the client's render rate.
export const directions=['KeyA','KeyD','KeyW','KeyS','ShiftLeft'];
export const inputInterval=100;
export const strikes=new Set(['Space','KeyQ','KeyX']);

export function validControls({x,z,keys,hit,release,cancel}){
  return Number.isFinite(x)&&Math.abs(x)<=4.92&&Number.isFinite(z)&&z>=-9.82&&z<=-1.25&&
    Number.isInteger(keys)&&keys>=0&&keys<(1<<directions.length)&&
    (hit===undefined||strikes.has(hit))&&(release===undefined||strikes.has(release))&&
    (cancel===undefined||typeof cancel==='boolean');
}
