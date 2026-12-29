import {appearance, options, ranges} from './appearance.js';

// Version 1 uses fixed slots. Append new choices to the end of each options
// list. Changing an existing index or slot requires a new protocol version.
const version = 1;
const fields = [
  'height', 'build', 'shoulders', 'skin', 'face', 'nose', 'brows', 'eyes',
  'freckles', 'hair', 'hairColour', 'beard', 'highlights', 'streakColour',
  'matchBeard', 'beardColour', 'wrist', 'metal', 'socks', 'shoeTrim', 'headwear',
  'hatColour', 'glasses', 'frames', 'earrings', 'jacket', 'top', 'sleeves',
  'pants', 'bottom', 'shoes', 'shoeColour', 'bag', 'bagColour'
];

export function encodeLook(input) {
  const style = appearance(input);
  const packet = [version];
  for (const key of fields) {
    const value = style[key];
    if (options[key]) packet.push(options[key].indexOf(value));
    else if (typeof value === 'string') packet.push(parseInt(value.slice(1), 16));
    else packet.push(Number(value));
  }
  return packet;
}

// Unlike the local save importer, reject a malformed frame in its entirety.
export function decodeLook(packet) {
  if (!Array.isArray(packet) || packet.length !== fields.length + 1 || packet[0] !== version) return null;
  const style = appearance();
  for (const [index, key] of fields.entries()) {
    const value = packet[index + 1];
    if (!Number.isInteger(value)) return null;
    if (ranges[key]) {
      const [min, max] = ranges[key];
      if (value < min || value > max) return null;
      style[key] = value;
    } else if (options[key]) {
      if (value < 0 || value >= options[key].length) return null;
      style[key] = options[key][value];
    } else if (typeof style[key] === 'boolean') {
      if (value !== 0 && value !== 1) return null;
      style[key] = Boolean(value);
    } else {
      if (value < 0 || value > 0xffffff) return null;
      style[key] = '#' + value.toString(16).padStart(6, '0');
    }
  }
  return style;
}
