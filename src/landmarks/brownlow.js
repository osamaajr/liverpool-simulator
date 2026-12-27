import {exterior} from './exterior.js';
import {brownlowArt} from './brownlow-art.js';
import {hillFront} from './brownlow-plan.js';
import {mechanical,activeLab} from './active-lab.js';
import {hillFurniture} from './brownlow-stops.js';
import {walker} from './walker.js';
import {engineeringWest} from './engineering-west.js';
import {engineeringRoofs} from './engineering-roofs.js';

export function brownlowFrontage(T,buildings){
  const mat=brownlowArt(T),m=exterior(T,buildings,mat);
  m.orient(hillFront);
  mechanical(T,m,mat);
  walker(T,m,mat);
  activeLab(m,mat);
  m.finish('Brownlow Hill · Walker and Mechanical Engineering');
  engineeringRoofs(T,m,mat);
  hillFurniture(T,m,mat);
  m.finish('Brownlow Hill · cathedral and university stops',210);
  engineeringWest(T,m,mat,buildings);
  return m.root;
}
