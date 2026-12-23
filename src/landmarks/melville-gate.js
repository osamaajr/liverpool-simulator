import {onGrove} from './grove-plan.js';

const black=0x25272b,cream=0xe9cc9b,brown=0xa26046,lintel=0xc7a676;
export function melvilleGate(T,m,{brick,flags,panes},{rail,patch,run,sign,hedge}){
  const {box,solid,profile,local,rod,piece,obstacle,label,overhang}=m;
  // The two external end walls are 3.2 m apart. Keep the glass roof
  // above head height all the way through to the reception courtyard.
  local(343.27,470.91,-Math.PI/2-.081,()=>{
    patch([[-1.67,7],[1.67,7],[1.67,-13.25],[-1.67,-13.25]],.062,flags,0xebe5db);
    box(0,6.22,-1.89,3.36,5.62,4.11,brown,brick);
    box(0,3.307,-1.89,3.39,.225,4.19,lintel);
    obstacle(0,-1.88,3.35,4.12,9.04,3.18);
    for(const y of [5.33,8.88])box(0,y,.173,3.42,.16,.2,y>8?black:cream);
    for(const s of [-1,1]){
      const u=1.52*s;
      box(u,1.629,.323,.46,3.24,.784,brown,brick);
      box(u,.351,.374,.539,.652,.85,lintel);
      box(u,3.06,.38,.493,.368,.836,cream);
      obstacle(u,.325,.487,.817,3.36);
      box(s*.749,7.54,.218,1.13,1.68,.092,black);
      m.glass(s*.749,7.54,.27,1.02,1.56);
      box(s*.749,7.54,.281,.058,1.65,.051,black);
      for(const d of [-1,1])box(s*.749,7.54+d*.869,.26,1.326,.122,.239,cream);
      // Glazing slopes down to the eaves on either side of the passage.
      const glass=new T.PlaneGeometry().rotateX(-Math.PI/2).rotateZ(-s*.499);
      solid(glass,s*.851,3.743,-8.22,1.721,1.721,8.59,0x96b1b5,panes);
      box(s*1.59,3.274,-8.2,.155,.177,8.64,black);
      for(let j=0;j<=6;j++){
        const z=-4.06-1.38*j;
        rod(0,4.176,z,s*1.674,3.29,z,.055,black);
        if(j%2===0){
          box(s*1.491,1.633,z,.109,3.23,.11,black);
          obstacle(s*1.491,z,.112,.112,3.31);
          rod(s*1.491,2.49,z,s*.718,3.3,z,.047,black);
        }
      }
      for(let i=0;i<2;i++){
        const x=s*(1.6+i*1.72);
        box(x,1.131,2.61,.517,2.213,.527,brown,brick);
        box(x,2.252,2.61,.592,.109,.59,cream);
        profile([[x-.304,2.296],[x+.304,2.296],[x,2.419]],2.315,.591,cream);
        obstacle(x,2.61,.548,.566,2.38);
      }
      box(s*2.44,.984,2.61,1.72,1.86,.123,black);
      for(const y of [.15,1.78])box(s*2.453,y,2.61,1.694,.062,.159,cream);
      obstacle(s*2.44,2.61,1.72,.122,1.96);
    }
    box(0,3.417,.465,3.727,.515,.852,cream);
    overhang(0,3.657,.905,3.71,.24);
    label('MELVILLE GROVE',0,3.409,.933,2.547,.304,0x635948,false);
    profile([[-2,3.673],[2,3.673],[0,4.825]],.191,.655,cream);
    box(0,3.688,.585,3.949,.101,.837,lintel);
    for(const s of [-1,1])for(const [y,w,col] of [[4.182,.162,lintel],[4.252,.099,cream],[4.351,.082,cream]])
      piece(s*1.007,y,.72,2.346,w,.593,col,-s*.519);
    sign(-2.45,3.06,0,0,1.86);
  });
  // Railings stop at the brick piers. The separate highway guardrail
  // parallels the kerb and leaves a clear pavement in front of reception.
  rail([336.09,464.72],[335.01,478.23],1.08,true);
  for(const [a,b] of [[[345.91,400.16],[340.91,467.41]],[[340.34,474.24],[333.5,555.32]]]){
    run(a,b,w=>{
      const count=Math.ceil(w/2.42);
      for(let i=0;i<=count;i++){
        const u=i*w/count;
        box(u,.816,0,.071,1.55,.071,black);
        box(u,1.586,0,.104,.077,.104,black);
      }
      for(const h of [.234,1.224,1.392])box(w/2,h,0,w,.047,.052,black);
      for(let i=0;i<count*16;i++){
        const x=(i+.5)*w/(count*16);
        box(x,.795,0,.024,1.385,.035,black);
        piece(x,1.494,0,.063,.063,.039,black,.785);
      }
      box(w/2,.099,0,w,.172,.231,0x7b6554);
      obstacle(w/2,0,w,.148,1.55);
    });
  }
  for(const [a,b] of [[405,421],[427,441],[489,498],[532,553]])hedge(onGrove(a,11.6),onGrove(b,11.6),.67,.76);
}
