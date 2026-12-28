// Shared across the Teaching Hub and Crown Place landscape scheme.
export function courtFurniture(T,model){
  const {local,solid,box,rod,profile,post,obstacle,sit,contact}=model;
  const pi=Math.PI,steel=0x344041,coal=0x283334,stone=0xd5d1c8,ivory=0xf0ece1;
  // Stone seats have a recessed plinth, slatted back and tapered end cheeks.
  function seat(x,z,yaw,w,back,slats=0xe5e2dc){
    local(x,z,yaw,()=>{
      box(0,.093,0,w-.31,.183,.544,0x615e58);
      box(0,.279,0,w,.335,.757,stone);
      box(0,.46,0,w+.026,.063,.775,ivory);
      for(const s of [-1,1]){
        box(s*(w*.5-.329),.3,.381,.012,.391,.016,0x9d9c98);
        if(back){
          const u=s*(w/2-.101);
          local(u,0,pi/2,()=>profile([[-.213,.49],[.313,.49],[.313,.799],[.026,.799]],-.09,.18,stone));
        }
      }
      if(back)for(let j=0;j<3;j++)box(0,.559+.116*j,-.155-j*.049,w-.229,.098,.083,slats);
      obstacle(0,0,w,.762,.496);
      sit(0,.492,.14,w-.32);
      if(back)obstacle(0,-.213,w,.17,.847);
      contact(0,.049,-.41,w+.12,1.34);
    });
  }
  const lantern=new T.CylinderGeometry(.239,.137,.369,12);
  function lamp(x,z,h=5.37){
    post(x,.39,z,.103,.763,steel);post(x,h/2,z,.056,h,coal);
    post(x,h-.04,z,.163,.213,steel);
    solid(lantern,x,h+.209,z,1,1,1,0xe3e5d9);
    post(x,h+.418,z,.263,.084,steel);
    post(x,h+.479,z,.19,.073,0x495252);
    for(let j=0;j<4;j++){
      const c=Math.cos(j*pi/2),s=Math.sin(j*pi/2);
      rod(x+.138*c,h+.008,z+.138*s,x+.239*c,h+.401,z+.239*s,.012,steel);
    }
    const base=model.matrix.elements[13];
    obstacle(x,z,.16,.16,base+h,base);
  }
  return {seat,lamp};
}
