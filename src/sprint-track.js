import {line} from './landmarks/line.js';

// Station zero is the intersection with the Hub entrance walk. Stations grow
// south, offsets east. Tie both ends to the mapped track (way 857746266).
export const axis=line([217.9,166.2],[330.4,176.3]);
export const at=axis.xy;
const c=Math.cos(axis.angle),s=-Math.sin(axis.angle);
export function station(x,z){return (z-166.2)*c-(x-217.9)*s}
export function offset(x,z){return (x-217.9)*c+(z-166.2)*s}
export const track={start:6.76,length:100,lane:1.22,half:1.68,from:3,to:111.6};
