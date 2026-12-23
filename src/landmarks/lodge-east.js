// Oliver Lodge's east elevation, looking across the sand from the drive.
// Work along one continuous line from Oxford Street so that the pitches
// do not restart at the seams between the three roof footprints.
export function lodgeEast(T,m,mat,common,width){
  const {box,rod,face,solid,post,overhang,contact,obstacle}=m;
  const {office,lab,louvres}=mat.art;
  const brick=common.brick.clone();
  brick.userData.tileSize=[4.72,2.56];
  const buff=0xabb0b2,frame=0x637269,aluminium=0x9b9c95,shade=0x282d2e;
  const cube=new T.BoxGeometry(),axis=new T.Vector3(1,0,0);
  const slope=new T.Quaternion().setFromAxisAngle(axis,.779);
  const vent=new T.Quaternion().setFromAxisAngle(axis,-.34);
  const jamb=(x,y,z,w,h,d,tint=buff)=>box(x,y,z,w,h,d,tint,brick);

  // Seamed metal hoods below the spandrels, with a dark slot under
  // each folded lip. The outer edge is lower than the wall fixing.
  function hood(x,y,w){
    box(x,y-.06,.24,w,.32,.34,shade);
    solid(cube,x,y,.44,w,.066,.784,0x968375,mat.paint,null,slope);
    for(let i=0;i<=6;i++)solid(cube,x+w*(i/6-.5),y+.027,.464,.021,.046,.784,0x70635a,mat.paint,null,slope);
    box(x,y-.267,.726,w+.028,.069,.071,aluminium);
    overhang(x,y-.28,.235,w,.494);
  }
  function bay(left,w,k){
    const x=left+w/2,door=k===1;
    jamb(left-.31,5.02,.204,.623,10.02,.548);
    box(left-.54,5.03,.486,.049,10.04,.052,0xb9aea0);
    obstacle(left-.31,.225,.622,.512,10.03);
    if(k%2===1){
      post(left-.14,4.948,.529,.047,9.87,0x4e4b45);
      for(let j=0;j<5;j++)box(left-.14,.41+j*2.211,.49,.123,.058,.168,frame);
    }
    jamb(x,4.97,.027,w,9.98,.162,0x979b9a);
    const pitch=w/4;
    for(let j=0;j<3;j++){
      const bottom=.827+3.135*j,h=1.886,mid=bottom+h*.5;
      const entry=j===0&&door;
      box(x,mid,.152,w,h+.079,.085,shade);
      for(let i=0;i<4;i++){
        const u=left+pitch*(i+.5);
        const blind=(i+2*k+3*j)%7;
        const tile=blind<2?lab[(k+j+i)%6]:office[blind+1];
        face(u,mid,.206,pitch-.036,h-.02,tile,blind<2?0xb1b8ae:0xc9d5c2);
        box(u-pitch/2,mid,.214,.049,h,.095,frame);
        if(!entry&&((i+3*k+j*2)%9===2)){
          box(u,bottom+h-.244,.235,pitch-.064,.416,.032,0x263137);
          solid(cube,u,bottom+h-.244,.327,pitch-.086,.447,.021,0x697d77,mat.paint,null,vent);
          box(u,bottom+h-.461,.401,pitch-.074,.04,.049,aluminium);
        }
        if(j>0||entry){
          const y=entry?.422:bottom-.254;
          box(u,y,.191,pitch-.033,entry?.718:.454,.084,entry?0x89928b:0x526b61);
          box(u-pitch/2,y,.213,.048,entry?.724:.464,.089,frame);
        }
      }
      for(const y of [bottom,bottom+h-.478,bottom+h])
        box(x,y,.223,w,.061,.09,frame);
      box(x,bottom-.027,.282,w+.016,.044,.126,aluminium);
      if(j<2)hood(x,bottom+h+.403,w);
    }
    if(door){
      // Paired service doors, flush with the narrow strip of flags.
      for(const sign of [-1,1]){
        const u=x+sign*.563;
        box(u,1.253,.32,1.117,2.366,.095,frame);
        face(u,1.677,.371,1.012,1.334,lab[3],0x9daaa2);
        box(u,.536,.369,1.009,.824,.028,0x818b83);
        box(x+sign*.117,1.136,.421,.029,.381,.077,shade);
      }
      obstacle(x,.243,2.25,.334,2.43);
    }
    if(k<5||k===8){
      box(left+.194,2.176,.328,.228,.379,.125,shade);
      box(left+.194,2.184,.413,.192,.325,.067,0xeee7d4);
    }
    box(x,.18,.156,w,.24,.192,0x594f47);
    contact(x,.062,.167,w,.486);
  }
  function block(a,b,n,start){
    const step=(b-a)/n,w=b-a,centre=(a+b)/2;
    for(let i=0;i<n;i++)bay(a+i*step+.617,step-.617,start+i);
    // The brick apron stands proud of the lower windows and wraps the ends.
    box(centre,9.823,.52,w,.146,1.119,0x443e3a);
    jamb(centre,10.464,.536,w,1.176,1.1,0x949398);
    box(centre,11.072,.585,w+.032,.106,1.09,0x504a42);
    overhang(centre,9.755,.52,w,1.137);
    const panes=Math.round(w/1.378);
    box(centre,11.994,.42,w,1.848,1.07,shade);
    for(let i=0;i<panes;i++){
      const u=a+(i+.5)*w/panes;
      face(u,12,.971,w/panes-.04,1.748,office[(i*3+start)%10],0xc4d5d1);
      box(u-w/(2*panes),12,1.003,.047,1.794,.131,frame);
      if(i%4===1)box(u,12.39,1.009,w/panes,.051,.069,frame);
    }
    box(centre,12.985,.516,w+.024,.218,1.171,0x454138);
  }
  block(0,27.88,5,0);
  // Tall glazed slot between the two projecting upper floors. A solid
  // stair pier and vertical ducts mark the head of the garden path.
  box(28.88,6.438,.087,2,12.875,.207,shade);
  for(let j=0;j<8;j++){
    const y=.881+1.54*j;
    face(28.943,y,.206,1.632,1.473,lab[j%3],0x718482);
    box(28.898,y-.759,.23,1.808,.048,.093,frame);
  }
  for(const x of [28.115,28.724,29.336,29.804])box(x,6.48,.253,.062,12.8,.123,frame);
  jamb(30.902,6.611,.488,2.094,13.192,1.145);
  box(30.902,13.235,.48,2.161,.094,1.216,0x5e5852);
  obstacle(30.902,.517,2.09,1.081,13.25);
  block(31.946,width,5,5);
  const n=15,span=width-42.18;
  box(width-span/2,14.429,.042,span,2.845,.431,shade);
  for(let i=0;i<n;i++){
    const x=width-(i+.5)*span/n;
    face(x,14.642,.272,span/n-.053,1.978,office[i%10],0xb7cccf);
    box(x+span/n/2,14.68,.302,.062,2.201,.088,frame);
  }
  box(width-span/2,15.989,.202,span,.671,.562,0x746552);
  m.finish('Oliver Lodge · east laboratory bays and stair pier',246);
}
