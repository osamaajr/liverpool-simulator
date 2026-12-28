import {eastGarden} from './chemistry-walk-plan.js';

// South gable and east elevation of the CTL. The north link and entrance
// on the pedestrian spine are part of the existing Hall and Hub models.
export function teachingLabsEast(m){
  const {local,box,glass,contact,overhang,post,finish}=m;
  const ivory=0xe6ded3,dark=0x232933,aluminium=0x85888a,pi=Math.PI;
  local(...eastGarden.xy(0,0),eastGarden.angle,()=>{
    local(0,70.053,pi/2,()=>{
      const span=70.053;
      box(span/2,8.827,.044,span,17.69,.088,ivory);
      for(let i=1;i<48;i++)box(i*span/48,8.808,.091,.017,17.61,.023,0x948d84);
      for(let i=0;i<3;i++){
        const y=2.62+5.196*i,end=i?68.18:59.63,w=end-1.69;
        box(1.69+w/2,y,.122,w,2.833,.065,dark);
        const count=Math.round(w/.766),pitch=w/count;
        for(let j=0;j<count;j++){
          const x=1.69+pitch*(j+.5);
          box(x,y,.162,pitch-.045,2.723,.023,[0x303d44,0x44515a,0x35444a,0x23343d][(13*j+i)%4]);
          if((j+i*13)%17<3)box(x,y+.48,.18,pitch-.045,1.69,.018,0x776f68);
          glass(x,y,.201,pitch-.057,2.714,0x77848f);
          box(x-pitch/2,y,.316,.051,2.877,.419,dark);
          box(x-pitch/2,y,.529,.043,2.873,.026,0x646a6f);
        }
        for(const s of [-1,1])box(1.69+w/2,y+s*1.42,.317,w+.063,.072,.468,dark);
        overhang(1.69+w/2,y-1.468,.13,w,.532);
      }
      // Louvred service entrance where the resin path meets the Hub.
      box(63.873,2.104,.144,8.47,4.12,.103,dark);
      for(let i=0;i<37;i++)box(63.873,.209+i*.105,.217,8.461,.051,.107,0x757778);
      for(const x of [60.92,62.36,63.8,65.24,66.68])box(x,1.94,.284,.059,3.79,.062,dark);
      for(const x of [62.48,63.68]){
        box(x,1.22,.33,.036,.566,.092,aluminium);
        box(x,1.744,.328,.226,.252,.035,0xe3ba39);
      }
      box(span/2,16.244,.134,span,2.411,.206,0x454549);
      for(let j=0;j<18;j++)box(span/2,15.13+j*.131,.251,span,.051,.123,0x777779);
      box(span/2,17.62,.086,span,.158,.512,aluminium);
      contact(span/2,.138,.064,span,.71);
    });
    // Dark recessed base beneath the weathering steel end panel.
    local(-39.22,70.063,0,()=>{
      box(19.61,1.872,.237,39.18,3.703,.463,dark);
      for(let j=0;j<26;j++){
        const x=.766+j*1.505;
        glass(x,1.778,.492,1.445,3.4,0x81949c);
        box(x-.748,1.783,.502,.047,3.551,.105,0x4d5356);
      }
      for(let i=0;i<25;i++){
        const x=.786+i*1.568;
        box(x,10.536,.297,1.556,14.211,.588,i<11?0x5b5958:[0x88402e,0x923e2b,0x803a2b,0x884533][i%4]);
        for(let j=1;j<5;j++)box(x,3.441+j*2.832,.599,1.569,.023,.024,0x53352b);
      }
      overhang(19.61,3.412,.514,39,1.12);
    });
    finish('Central Teaching Labs · east garden fins and south gable',290);
    // Two ribbed white roofs and the long central rooflight. Keep the
    // two rectangular service pockets open to the raised plant below.
    function deck(x,v,w,d){
      box(x,17.881,v,w,.332,d,0xc8c6c1);
      for(let j=-d/2+.32;j<d/2;j+=.483)
        box(x,18.083,v+j,w,.086,.048,0xababaa);
      for(const s of [-1,1])box(x+s*(w/2-.127),18.087,v,.236,.22,d,0x91908c);
    }
    deck(-7.42,16.79,13.78,32.51);deck(-7.42,56.25,13.78,26.84);
    deck(-31.56,17.32,14.19,33.21);deck(-31.56,54.41,14.19,24.91);
    deck(-19.391,8.18,9.51,15.25);deck(-19.391,62.71,9.51,13.93);
    box(-19.39,17.992,35.71,9.97,.531,40.03,0x364147);
    for(let j=0;j<16;j++){
      const v=16.901+j*2.514;
      for(const x of [-21.8,-16.95])box(x,18.307,v,4.727,.105,2.443,j%4===1?0x597481:0x48626e);
      box(-19.39,18.401,v-1.234,9.951,.163,.107,aluminium);
    }
    for(const x of [-31.68,-7.19]){
      box(x,17.951,37.818,11.97,.427,7.38,0x505458);
      box(x,18.673,37.6,5.78,1.061,3.472,0x9c9b91);
      for(const s of [-1,1]){
        post(x+s*1.38,19.237,37.6,1.086,.082,0x383c40);
        post(x+s*1.38,19.313,37.6,.266,.094,aluminium);
        box(x+s*3.85,18.579,37.46,.69,.755,6.99,0xa3a59f);
      }
    }
    finish('Central Teaching Labs · ridged roofs and atrium glazing',314);
  });
}
