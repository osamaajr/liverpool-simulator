// Plan centres, finished heights and headings in the campus reference
// frame. Each group sits on an individual uninterrupted roof plane.
// Leave the hospital courts, bridges, stair wells and gardens open.
import {roofPlant} from './roof-plant.js';

export function campusRoofs(T,buildings){
  const {site,block,trim,plant,vent,duct,light,solar,gable,lantern,headhouse,finish,root}=roofPlant(T,buildings);

  // University Square. The Reilly wing steps down onto the larger
  // Mountford Hall. The retail strip is a separate, much lower roof.
  site(83.5,106,18.54,3.82,()=>{
    gable(-2.64,-.27,13.87,26.75,1.48,0x494e59);
    light(6.63,-1,2.83,21.57,.48);
    vent(6.73,11.47,1.96);
  });
  site(66.69,91.35,18.54,3.82,()=>{
    light(-.6,0,8.63,2.68,.32);
    duct(-4.67,2.8,4.52,2.8,.54,.19);
  });
  site(70.4,159.5,13.51,3.82,()=>{
    // Shallow standing seams, raised edge and two different deck levels.
    block(1.67,6.62,17.96,34.17,0,.295,0x55595b);
    trim(1.67,6.62,18.05,34.26,.54,0x95918b);
    for(let i=0;i<18;i++)block(1.67+(.5+i-9)*.985,6.62,.051,33.78,.293,.055,0x777978);
    for(const x of [-5.74,4.52]){
      block(x,-16.17,8.94,9.81,0,.95,0x79736e);
      block(x,-16.17,9.18,10.03,.95,.16,0xb1b1a8);
      light(x,-16.17,5.53,3.94,1.17);
    }
    duct(-9.9,-23.44,8.49,-23.44,1.09);
    duct(-9.9,-23.44,-9.9,-5.82,.91);
    light(-9.85,8.29,1.87,19.24);
    plant(-9.81,21.43,2,true,.95);
    vent(8.92,21.87,1.36,1.6,.78);
  });
  site(44.76,153.27,3.56,3.82,()=>{
    duct(3.07,-10.68,3.07,9.96,.76);
    for(const z of [-10,-4,8])plant(-.12,z,2);
    light(-2.94,1.98,2.49,6.95);
  });
  site(46.51,130.84,6.8,3.82,()=>{
    plant(2,0,3,true);
    duct(-2.3,-5.63,-2.3,4.83);
    duct(-2.3,4.83,3.47,4.83);
  });
  // 502 and the Foundation Building on Brownlow Hill.
  site(58.16,195.65,10.65,4.02,()=>{
    duct(-21,-2.87,16,-2.87,.67,.2);
    for(let j=0;j<4;j++)vent(-19+j*3.67,.4,1.94,2.38);
    for(let j=0;j<3;j++)vent(9+j*3.67,-.37,1.94,2.38);
  });
  site(58.01,208.42,10.65,4.02,()=>{
    light(-8,0,14.43,2.87);
    light(9,0,14.43,2.87);
  });
  site(-12.45,71.77,18.94,-6.2,()=>solar(0,0,48.36,3.97));
  site(-15.41,81.65,18.94,-6.2,()=>solar(0,0,55.15,3.62));
  site(28.34,88.47,22.59,-6.2,()=>{
    trim(0,0,16.1,17.64);
    solar(.09,3.58,12.77,5.36);
    plant(-2.51,-3.11,3);
    duct(2.14,-3,5.34,-3);
    duct(5.34,-3,5.34,-6.34);
  });
  finish('Roof decks · Guild, 502 and Foundation');

  // Harold Cohen Library. A broad west roof, paired runs of glazing
  // over the reading room and the narrower flat plant deck to the east.
  site(93.69,-30.5,14.44,-4.48,()=>{
    trim(-5.09,0,29.78,34.32,.27,0xb3ae9e);
    gable(-12.84,0,13.4,33.74,.42,0x55575c);
    for(const sign of [-1,1]){
      light(-3.61,sign*11.77,1.78,7.42,.35);
      light(.85,sign*11.77,3.53,7.42,.38);
      light(.85,sign*5.87,3.42,1.49,.34);
      plant(-3.63,sign*5.92,2,false,.68);
      block(-4.18,sign*3.32,2.36,3.08,0,.13,0x666b6f);
    }
    duct(-4.79,-6.86,-4.79,6.88,.272,.113);
    block(15.01,.14,9.57,37.38,0,.14,0x595c61);
    trim(15.05,.14,9.92,37.79,.38,0xafa898);
    for(const x of [10.71,19.38]){
      for(let i=0;i<=18;i++)block(x,-18.07+i*2.02,.063,.064,.14,.983,0x969fa5);
      for(const y of [.664,1.102])block(x,.11,.073,36.45,y,.071,0x939c9d);
    }
    for(const z of [-15.2,15.42]){
      headhouse(15.14,z,7.21,3.17,1.418);
      duct(11.54,z,11.54,z*.707,.492,.36);
    }
    headhouse(14.78,-.21,5.33,4.64,1.71);
    plant(16.84,4.56,2,true,.775);
    for(const z of [-11.01,-6.9,8.75,12.18])for(const x of [13.71,16.89])
      light(x,z,1.04,1.16,.393);
  });
  site(42.83,-2.07,18.9,-4.22,()=>{
    lantern(-.34,-4.86,3.88);
    block(1,9,7.24,5.86,0,1.76,0xa0998c);
    block(1,9,7.5,6.14,1.76,.17,0xcac4b8);
    vent(1.5,9,2.2,1.33,1.94);
    light(-.14,-15.54,7.56,2.1);
    duct(5.89,-13.68,5.89,12.33,.61);
  });
  // Alsop and Mathematics, split at the change of level.
  for(const [x,z,h] of [[146.06,63.09,10.22],[143.74,76.45,9.53]])
    site(x,z,h,4.55,()=>light(0,0,22.16,2.34,.23));
  site(127.26,66.11,8.54,4.55,()=>{
    for(let j=-2;j<=2;j++)vent(1.6,j*3.77,.97,1.16,.34);
  });
  site(132.77,123.61,8.87,4.41,()=>{
    plant(-5,-5,2);
    plant(1,-5,2);
    duct(-7,-2.7,5.86,-2.7);
    duct(5.86,-2.7,5.86,5.8);
    light(-2,4,8.28,2.21);
  });
  site(114.94,117.47,8.92,4.41,()=>light(0,0,2.34,17.66,.28));
  site(130.83,149.55,6.37,4.41,()=>{
    block(0,0,14.48,9.15,.01,.095,0x788051);
    trim(0,0,14.76,9.42,.2,0xb2b0a3);
  });
  site(192.12,142.57,10,5.05,()=>{
    trim(0,0,34.2,18.54);
    for(const x of [-11.5,0,11.5])light(x,1.7,7.3,2.21);
    plant(-11.42,-5.72,3);
    duct(-7.2,-5.72,12.47,-5.72);
  });
  site(191.16,236.18,4.979,4.65,()=>{
    solar(.81,-.5,16.77,9.65);
    duct(-9.59,-6.46,-9.59,6.31,.63);
  });
  site(181.67,268.2,35.26,5.13,()=>plant(0,0,2));
  site(257.1,158.15,12.31,5.2,()=>{
    for(const x of [-18,-7.5,3])plant(x,-2.8,3);
    duct(-21,.47,19.74,.47,1.22);
    duct(19.74,.47,19.74,-4,1.22);
    for(const x of [-12,8])light(x,4,12.41,2.56);
  });
  site(275.21,149.5,12.31,5.2,()=>light(0,0,14.5,2.48));
  finish('Roof decks · Ashton, Cohen, teaching and research wings');
  // Pembroke Place and West Derby Street. These are the upper hospital
  // decks, not the street-level record or a bounding box over the atria.
  for(const [x,z,count] of [[303.48,-221.3,4],[202.77,-235.13,3],[330.41,-210.3,3]]){
    site(x,z,48.455,4.72,()=>{
      plant(-10,0,count,false,1.16);
      duct(-5,0,3.4,0,1.24);
      light(9.2,0,8.48,3.28,.87);
    });
  }
  site(267.22,-204.48,46.325,4.72,()=>{
    duct(-1.5,-11,-1.5,7,1.06);
    plant(.55,7,3,true);
    light(1.25,-4.38,1.93,9.4);
  });
  site(247.69,-195.65,48.66,37,()=>light(0,0,18.75,2.76,.47));
  site(277.6,-229.96,48.455,4.72,()=>plant(0,0,4,true,1.21));
  // Lower terraces between the wards. Keep the deep wells clear.
  for(const [x,z,a] of [[246.65,-219.72,4.72],[289.89,-181.28,4.72]]){
    site(x,z,15.11,a,()=>{
      light(-1.5,-2.48,16.13,2.95);
      light(-1.5,2.48,16.13,2.95);
    });
  }
  site(324.37,-231.37,15.11,4.72,()=>duct(-29,0,26,0,1.46));
  site(336.6,-184.96,15.11,4.72,()=>{
    plant(1.13,4.44,4,true,1.3);
    duct(-2.38,-8,-2.38,7,.99);
  });
  // Clatterbridge has a long service block on the uppermost setback.
  site(141.12,-253.08,38.38,-7.6,()=>{
    for(const x of [-8,0,8])plant(x,0,3,false,1.2);
    trim(0,0,27,8.45,.46);
  });
  site(150.51,-235.67,37.4,-7.6,()=>{
    light(4.93,3.53,21.2,3.22);
    duct(-14,-5.34,14,-5.34,1.13);
    duct(-14,-5.34,-14,4);
    plant(-10,3.1,3,true);
    for(const x of [-4,4,12])vent(x,-2.25,2.33,1.45,.92);
  });
  site(116.94,-249.1,37.4,-7.6,()=>{
    duct(1,-13,1,13,1.38);
    duct(1,-13,6.23,-13);
    for(const z of [-6,5])plant(-3.21,z,4,true,1.2);
    light(5,2.6,3,15.5);
  });
  site(143.72,-265.79,37.4,-7.6,()=>light(0,0,27,2.6));
  site(184.18,-159,24.28,23.14,()=>{
    plant(-3,0,2,false,1.32);
    duct(1,0,7,0);
  });
  site(215.02,-109.66,24.28,23.14,()=>light(0,0,2.58,9.79));
  // Clinical buildings have differently oriented roof returns.
  site(137.22,-93.43,19.95,-4.41,()=>{
    plant(-1.89,-9,3,true);
    plant(-1.89,3,3,true);
    duct(1.8,-13,1.8,13);
    duct(1.8,13,-2.26,13);
  });
  site(71.45,-81.33,16.26,-4.41,()=>light(0,0,4.18,19.44));
  site(81.12,-170.59,16.26,-4.41,()=>plant(0,0,4));
  site(324.51,-50.3,18.14,4.88,()=>{
    duct(-8,1.87,7.97,1.87);
    plant(4,-1.4,3);
  });
  site(277.13,-118.33,18.14,4.88,()=>light(0,0,12.86,3.63));
  site(334.79,-61.97,18.14,4.88,()=>duct(0,-5,0,6,1.13));
  site(278.67,-101.14,18.14,4.88,()=>duct(-10,0,10,0));
  finish('Roof decks · Royal, Clatterbridge and clinical buildings');

  // London Road, Dentistry and the west approach.
  site(-36.09,-359.8,14.76,5.62,()=>{
    duct(-2.02,-31.39,-2.02,31.39,.92);
    for(const z of [-25,0,25])light(1,z,2.59,13.7);
  });
  site(-29.01,-334.74,14.76,5.62,()=>plant(0,0,4,true));
  site(-24.59,-384.79,14.76,5.62,()=>plant(0,0,4,true));
  site(-18.73,-266.08,18.93,7.13,()=>{
    for(const x of [-15,0,15])light(x,0,10.43,2.24);
  });
  site(-191.22,-108.04,10.34,-7.37,()=>solar(0,0,10.84,7.8));
  site(-200.56,-176.4,15.38,-7.37,()=>solar(0,0,9.44,7.8));
  site(-187.46,-151.12,13.15,-7.37,()=>solar(0,0,10.49,4.25));
  finish('Roof decks · London Road, Dentistry and Dover Court');

  // Brownlow Hill, Oxford Street and the southern campus.
  for(const [x,z] of [[102.96,12.73],[104.38,28.67]])
    site(x,z,23.898,-5.09,()=>solar(0,0,37.56,3.41));
  site(232.75,-2.12,8.1,-5.31,()=>{
    plant(0,7.9,3,true);
    light(0,-4.35,2.82,12.3);
  });
  // Keep the existing vents and central spine above the lab bays.
  site(231.36,308.41,16.3,5.13,()=>{
    light(-5,0,4,11.45);
    plant(4,-3,3);
    duct(5,0,5,5);
  });
  site(224.28,350.92,12.93,6,()=>{
    plant(-10,0,2);
    duct(-6,0,3,0);
    light(8.23,0,6,2.51);
  });
  // Preserve Yoko Ono's screened extract run and long central light.
  site(297.71,439.99,18.64,3.87,()=>{
    for(let k=-8;k<=8;k++)block(k*1.13,0,.053,26.78,.001,.086,0x717376);
    for(const s of [-1,1])block(.15,s*13.46,19.82,.185,0,.124,0x884a39);
  });
  site(294.44,403.18,18.64,3.87,()=>{
    for(let k=-9;k<=9;k++)block(k*1.13,0,.053,14.9,.001,.085,0x727479);
  });
  // At Sydney Jones the drum and two banks of raised collectors remain
  // unobstructed. Keep the plant to the rear of the Grove wing.
  for(const [x,z] of [[226.45,409.67],[206.29,407.77]]){
    site(x,z,14.95,5.37,()=>{
      duct(.3,-31,.3,31,.46,.14);
      for(const v of [-27,-13,0,13,27])vent(-.71,v,.72,1.62,.29);
    });
  }
  site(245.73,501.12,13.95,5.37,()=>{
    duct(-16.77,-3,14.76,-3,.81);
    for(const x of [-12,-4,4,12])vent(x,1,2.32,2.96,.68);
  });
  site(240.43,488.07,16.05,5.37,()=>{
    for(const x of [-12,0,12])light(x,0,9.46,3.76,.25);
  });
  site(247.86,478.47,13.95,5.37,()=>duct(-17,0,16,0));
  site(154.52,517.53,21.4,5.58,()=>light(0,0,11.62,2.35));
  finish('Roof decks · Brownlow Hill, Oxford Street and Sydney Jones');

  site(234.42,548.44,10.37,3.97,()=>{
    light(0,0,2.92,32.11,.34);
    vent(0,18.54,1.23,1.56);
  });
  site(265.45,541.82,10.37,3.97,()=>solar(0,0,7.96,18.6));
  site(250.38,531.5,10.37,3.97,()=>duct(-7.4,0,7.4,0));
  site(273.95,542.16,10.37,3.97,()=>{
    for(const z of [-9,-3,3,9])vent(0,z,1.81);
  });
  // Low roofs around Myrtle Street and the western edge of the campus.
  site(-54.03,547.29,15.31,17.64,()=>{
    for(const z of [-10,0,10])light(0,z,8.7,3.43);
  });
  site(-30.34,556.92,15.31,17.64,()=>duct(0,-21,0,21,1.28));
  site(-190.24,584.64,17.9,17.16,()=>{
    for(const x of [-19,0,19])light(x,-.84,11.58,4.36,.49);
    duct(-23,-10,23,-10,1.14);
    plant(18,9.57,4,false,1.19);
    plant(-18,9.57,4,false,1.19);
  });
  finish('Roof decks · Management School and Myrtle Street');
  // Smaller stair and service enclosures on the long residential roofs.
  // In particular, don't span the lower shared terrace at Great Newton.
  for(const [x,z,h] of [[-229.37,-195.57,8.71],[-253.98,-178.47,9.5]])
    site(x,z,h,-8.01,()=>{
      headhouse(.38,-9.11,4.36,3.07);
      duct(1.73,-7.42,1.73,9.8,.54,.16);
      for(const v of [-2.5,4,10.5])vent(-1.64,v,.96,1.32,.46);
    });
  site(-246.95,-207.48,10.34,-8.01,()=>light(0,0,6.95,2.72));
  site(-69.01,-387.51,10.65,6.87,()=>{
    headhouse(0,10,7.19,5.29);
    duct(-1.65,7,-1.65,-11,1.13);
    plant(2.44,-11,3,true);
    plant(2.44,-2.67,3,true);
  });
  site(-351.25,-381.68,4.11,-14.91,()=>{
    for(const z of [-25,0,25]){
      headhouse(-5.5,z,5.49,6.1);
      light(4.92,z,5.61,10.42);
    }
    duct(-11.52,-34,-11.52,34,.81);
  });
  site(-408.23,-370.5,17.59,-17.1,()=>{
    for(const z of [-22,17])headhouse(-1,z,6.65,5.48);
    for(let i=-4;i<=4;i++)vent(4.86,i*8,.95,1.03,.42);
  });
  site(-138.89,-163.23,12.07,3.56,()=>light(0,0,3.47,7.09));
  finish('Roof decks · Great Newton and western approaches');

  for(const [x,z] of [[-124.78,682.92],[-112.67,651.42]])
    site(x,z,16.12,21.03,()=>{
      for(const u of [-24,24])headhouse(u,-.54,4.89,3.4,1.76);
      for(let i=-2;i<=2;i++)vent(i*6.2,1.31,1.16,1.18,.43);
    });
  site(44.27,580.26,10.62,4.45,()=>{
    plant(0,-6,3);
    duct(-1,-4,-1,8,.89);
  });
  site(103.11,581.33,10.62,4.45,()=>light(0,0,2.71,15.17));
  site(74.87,580.14,12.83,4.45,()=>headhouse(0,0,5.61,3.41));
  finish('Roof decks · Philharmonic Court and Rathbone');
  return root;
}
