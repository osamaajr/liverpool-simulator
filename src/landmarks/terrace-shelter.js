import {shelter,flagsY} from './terrace-plan.js';
import {crossing} from './oxford-plan.js';

// A narrow shelter with the open side facing the footway. The public path
// to the steps stays on the building side of the yellow uprights.
export function terraceShelter(T,m,{art}){
  const {orient,local,box,post,rod,face,glass,obstacle,finish}=m;
  const pi=Math.PI,gold=0xf1c355,grey=0x979da3,metal=0xbec2c3;
  orient(crossing);
  local(...shelter,0,()=>{
    for(const s of [-1,1]){
      for(const z of [-.487,.487]){
        post(s*1.457,1.315,z,.054,2.54,gold);
        post(s*1.457,.115,z,.068,.143,grey);
      }
      local(s*1.457,0,s*pi/2,()=>{
        box(0,.636,0,.957,.716,.064,grey);
        glass(0,1.712,0,.911,1.407);
        for(const h of [.249,1.016,2.444])box(0,h,0,1.033,.079,.088,metal);
        box(0,2.619,0,.746,.211,.037,gold);
        face(0,2.618,.024,.607,.175,art.flag);
      });
      obstacle(s*1.457,0,.104,1.091,2.517);
      glass(.968*s,1.733,.49,.942,1.382);
      box(0,2.479,.505*s,2.952,.097,.067,gold);
    }
    box(0,.611,.49,2.83,.714,.062,grey);
    box(0,1.724,.495,.913,1.468,.075,grey);
    box(0,1.718,.548,.264,.158,.033,0xd59e30);
    for(const x of [-.076,0,.076])box(x,1.728,.567,.045,.046,.009,0xf1e4bd);
    for(const x of [-.482,.482])box(x,1.329,.487,.046,2.233,.081,metal);
    for(const h of [.22,1.011])box(0,h,.497,2.88,.081,.096,metal);
    local(0,.437,pi,()=>face(0,1.742,.012,.745,1.006,art.timetable));
    obstacle(0,.493,2.97,.101,2.48);
    // Thin barrel vault with four raised ribs.
    const point=j=>{const a=(j/12-.5)*1.97;return [2.155+.712*Math.cos(a),.712*Math.sin(a)]};
    for(let j=0;j<12;j++){
      const [y,z]=point(j),[Y,Z]=point(j+1);
      local(0,(z+Z)/2,pi/2,()=>m.piece(0,(y+Y)/2,0,Math.hypot(Y-y,Z-z)+.005,.039,3.158,0xcac6b9,Math.atan2(y-Y,Z-z)));
      for(const x of [-1.567,-.515,.515,1.567])rod(x,y,z,x,Y,Z,.031,metal);
    }
    m.contact(0,flagsY+.012,-.54,3.063,1.41);
    const seat=flagsY+.458;
    for(const x of [-1.055,1.055])post(x,.267,.179,.032,.431,0x384046);
    box(0,seat-.05,.13,2.465,.092,.351,0x535b60);
    box(0,seat+.015,.13,2.501,.049,.364,0xd9aa43);
    obstacle(0,.13,2.5,.371,seat);
    local(0,.113,pi,()=>m.sit(0,seat+.043,0,2.32));
  });
  finish('Abercromby Square · bus shelter',124);
}
