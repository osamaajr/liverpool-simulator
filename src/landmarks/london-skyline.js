import {line} from './exterior.js';

// Buildings beyond the Greek Street boundary frame the westbound view.
// These OSM corners are in world coordinates. The road bends away from
// the Pembroke tangent at Hart Street and again before Seymour Street.
export function londonSkyline(T,m,{brick},{wall,pane,heightAt}){
  const {box,solid,orient,post,slab,matrix,profile,finish,rod}=m;
  const trim=0xe5d9c4,iron=0x36393c,cream=0xf1e6ca,red=0x9d4936;
  const buildings=[
    [12.65,red,[[-451.3,-288.2],[-474.1,-292.6],[-467.6,-277.2],[-452.4,-282.5],[-446.5,-276]]],
    [16.78,0xad624a,[[-474.1,-292.6],[-479.2,-293.9],[-484.4,-290.3],[-484.2,-286],[-477.5,-273.3],[-467.6,-277.2]]],
    [9.69,0xb9825e,[[-516.7,-296.6],[-544.4,-298.3],[-545,-283.9],[-520.6,-276]]],
    [11.91,0xcbb698,[[-544.4,-298.3],[-562.7,-299.4],[-563.3,-278.1],[-546.6,-277.2]]],
    [10.31,0xb56148,[[-562.7,-299.4],[-582.9,-301],[-583.6,-279],[-563.3,-278.1]]],
    [15.47,0xb56d54,[[-467.1,-322.3],[-411.2,-327],[-419.2,-352.4],[-450.3,-344.8],[-471.6,-351.1]]],
    [12.81,0xbdafa2,[[-495.5,-321.5],[-467.1,-322.3],[-472.5,-337],[-485.9,-336.6],[-495.7,-359.7],[-508.7,-354.4]]],
    [18.1,0x938579,[[-536,-321.2],[-526.5,-323.9],[-524.5,-326.7],[-529.7,-338.9],[-536.5,-338.7]]],
    [15.03,0x93a5ad,[[-567.7,-320.7],[-536,-321.2],[-536.5,-337.5],[-567.9,-336.8]]],
    [17.67,0xb6866d,[[-609.9,-320.2],[-575.7,-320.6],[-575.7,-338.9],[-612.5,-337.7]]]
  ];
  for(const [i,[h,c,r]] of buildings.entries()){
    const base=heightAt(...r[0]);
    matrix.identity().setPosition(0,base,0);
    slab(r,h-.12,h+2,c);slab(r,h,.132,iron);
    for(const [a,b] of [[0,1],[r.length-1,0],[1,2]]){
      const f=line(r[a],r[b]),len=f.len,n=Math.max(1,Math.round(len/3.47));
      orient(f);matrix.elements[13]=base;
      wall(len,h-.078,c,i<2||i===5);
      const trimColour=i===5?0xcc9b82:trim;
      box(len/2,h-.239,.176,len+.14,.318,.416,trimColour);
      box(len/2,1.231,.127,len,5.411,.218,i===0?0x55413a:iron);
      for(let j=0;j<n;j++){
        const x=(j+.5)*len/n;
        pane(x,1.712,len/n-.38,2.86,.211,iron,j%5===0);
        for(let y=h-2.01;y>4.41;y-=3.143){
          pane(x,y,1.728,1.967,.139,iron,j%4===0);
          box(x,y-1.077,.143,1.972,.131,.32,trimColour);
        }
        box(x,3.516,.32,len/n-.08,.923,.312,i===5?0x5f7a81:j%2?0x8b3830:iron);
      }
    }
  }
  // Pale rusticated ground storey, round-headed upper windows and
  // octagonal clock at the corner of the former furnishings showroom.
  const y=heightAt(-451.3,-288.2),disc=new T.CircleGeometry(1,32),arch=new T.CircleGeometry(1,18,0,Math.PI);
  const tower=new T.CylinderGeometry(1,1,1,8),dome=new T.SphereGeometry(1,12,8);
  for(const [p,q,n] of [[[-451.3,-288.2],[-462.8,-290.42],3],[[-447.04,-276.5],[-451.3,-288.2],2]]){
    const f=line(p,q),w=f.len;
    orient(f);matrix.elements[13]=y;
    box(w/2,7.778,-1.854,w,16.529,4.312,red,brick);
    box(w/2,1.947,.399,w,5.636,.233,trim);
    for(const h of [4.866,8.956,13.525,15.922])box(w/2,h,.471,w+.141,.324,.693,h<5?trim:0x7c392f);
    for(let j=0;j<n;j++){
      const x=(j+.5)*w/n;
      for(const h of [2.034,6.966,10.762,14.764])pane(x,h,2.236,h>14?1.42:2.641,.547,trim);
      solid(arch,x,11.902,.716,1.37,1.487,1,0x70382d);
      solid(arch,x,11.902,.742,1.093,1.14,1,0x62707a);
      for(const k of [-1,1])box(x+k*.441,9.34,.767,.065,7.17,.08,trim);
      box(x-w/(2*n),8.31,.481,.347,16.27,.739,0x8d4535);
      for(let k=0;k<9;k++)box(x-w/(2*n),.266+k*.513,.581,.689,.46,.777,trim);
    }
    profile([[w/2-3,16],[w/2,19.9],[w/2+3,16]],-1.12,1.98,red);
    for(const k of [-1,1])solid(disc,w/2+k*.729,17,.91,.412,.428,1,iron);
  }
  matrix.identity().setPosition(-451.97,y,-287.11);
  solid(tower,0,10.84,0,1.524,21.671,1.524,red);
  for(const h of [4.701,8.901,13.649,17.1,21.627])solid(tower,0,h,0,1.816,.389,1.816,h<5?trim:0x733529);
  solid(dome,0,21.673,0,1.743,1.686,1.743,0x696b61);
  post(0,23.457,0,.117,1.073,iron);
  for(let i=0;i<4;i++)m.local(0,0,Math.PI/8+i*Math.PI/2,()=>{
    solid(disc,0,19.531,1.512,1.219,1.219,1,iron);
    solid(disc,0,19.531,1.524,1.043,1.043,1,cream);
    for(let j=0;j<12;j++){
      const x=Math.cos(j*Math.PI/6),v=Math.sin(j*Math.PI/6);
      rod(x*.786,19.531+v*.786,1.552,x*.973,19.531+v*.973,1.552,.043,iron);
    }
    rod(0,19.531,1.564,-.443,19.936,1.564,.059,iron);rod(0,19.531,1.566,.703,19.784,1.566,.051,iron);
  });
  finish('Hart Street · clock tower and London Road skyline',302);
}
