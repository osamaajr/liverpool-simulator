export function line(a,b) {
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;
  return {len,angle:Math.atan2(-dz,dx),xy:(x,z)=>[a[0]+x*dx-z*dz,a[1]+x*dz+z*dx]};
}
