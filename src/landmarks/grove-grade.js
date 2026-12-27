// Environment Agency 1 m composite DTM, road centre samples relative to
// Brownlow Hill / Grove Street (51.1 m ODN). Interpolate across the kerbs
// to exclude vehicles, the elevated school grounds and the hospital roof.
const grove=[[-425,11],[-330,9.65],[-300,8.5],[-280,7.78],[-240,6.30],
  [-220,5.47],[-200,4.61],[-180,3.91],[-155,2.98],[-140,2.61],
  [-123,2.32],[-110,2.35],[-95,2.18],[-78,1.65],[-60,1.22],[-40,1.03],
  [-22,.89],[0,.52],[15,.215],[25,0]];
const vernon=[[385,0],[395,.49],[418,1.76],[450,3.52],[505,6.95],[555,9.66]];
const derby=[[270,-1.51],[280,-1.27],[295,-.85],[315,.27],[340,1.69],[355,2.29]];
function profile(p,x){
  if(x<=p[0][0])return p[0][1];
  for(let j=1;j<p.length;j++){
    const [b,B]=p[j];
    if(x>b)continue;
    const [a,A]=p[j-1];
    return A+(B-A)*(x-a)/(b-a);
  }
  return p.at(-1)[1];
}
const mix=(a,b,t)=>a+(b-a)*t;
function blend(a,b,x){
  const u=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return u*u*(3-2*u);
}
export function groveLevel(x,z,original){
  if(x<=270||z>=25)return original;
  const rise=profile(grove,z);
  // Hold the two laboratory sites level. The ground rises across the
  // grass strip, and flattens under the pavement before the signals.
  const bank=rise*blend(340,350-Math.min(0,z)*.062,x);
  const approach=mix(original,profile(derby,x)+rise-2.34,blend(270,295,x));
  const west=mix(approach,rise,blend(345,365,x));
  let h=mix(bank,west,blend(-85,-110-(350-x)*.35,z));
  if(x<340&&z> -100)h=0;
  if(x>365){
    // Keep the glass thresholds level while the through route climbs.
    // The A5047 curves away around the north side of the hotel.
    const square=mix(.68,0,blend(-5,15,z))*(1-blend(426,439,x)*blend(-7,4,z));
    const slab=mix(1.87,square,blend(-50,-27,z));
    const t=z-.155*(x-395);
    const uphill=profile(vernon,x);
    const outer=mix(2.33+uphill,rise+uphill*.68,blend(-125,-213,t));
    h=mix(rise,mix(slab,outer,blend(-78,-96,t)),blend(376,393,x));
  }
  // Continue the last measured crest through North View, easing back
  // to the existing ground along the Irvine Street approach.
  if(x>540)h=mix(h,11.99*blend(25,-75,z),blend(540,578,x)*blend(-199,-123,z));
  return mix(original,h,blend(-540,-390,z)*blend(815,700,x));
}
