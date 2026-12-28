// Short, dry impact sounds generated locally. A modelled cavity resonance
// gives the racket a hollow pop, wire and glass have a longer, brighter tail.
const materials={
  strike:[188,740,.088,.27],floor:[118,355,.059,.16],glass:[375,1380,.12,.15],
  mesh:[782,2180,.086,.1],net:[100,276,.045,.075]
};
export function padelSound(){
  let context,muted=false;
  function enable(){
    if(!window.AudioContext||muted)return;
    try{
      context??=new AudioContext();
      if(context.state==='suspended')context.resume().catch(()=>{});
    }catch{ /* Browser audio may be unavailable. */ }
  }
  enable();
  function play(material,ball,power=.45){
    if(muted||context?.state!=='running'||!materials[material])return;
    const [base,ring,length,volume]=materials[material];
    const buffer=context.createBuffer(2,Math.round(context.sampleRate*length),context.sampleRate);
    const left=buffer.getChannelData(0),right=buffer.getChannelData(1);
    const amp=volume*(.7+.6*power)*(.78+ball.z*.022),pan=ball.x*.11;
    for(let i=0;i<left.length;i++){
      const t=i/context.sampleRate,w=2*Math.PI*t*(.95+.13*power);
      const noise=(Math.random()*2-1)*Math.exp(-t*340);
      const body=Math.sin(w*base)+.48*Math.sin(w*ring);
      const value=amp*(noise+body*Math.exp(-6*t/length));
      left[i]=value*(1-pan);right[i]=value*(1+pan);
    }
    const source=context.createBufferSource();
    source.buffer=buffer;
    source.connect(context.destination);
    source.start();
  }
  return {play,toggle(){muted=!muted;enable();return muted},stop(){context?.close().catch(()=>{})}};
}
