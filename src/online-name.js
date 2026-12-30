// Public names last for one connection. The eight-digit ID still owns all
// messages and movement, and is the only identity needed by legacy clients.
const nameLimit=16;
export const invalidName=`Choose another name. Start with a letter or number and use up to ${nameLimit} characters. Spaces, apostrophes, _ and - are allowed.`;
export const takenName='That username is in use. Try another or leave it blank to join as a guest.';

export function username(value){
  if(typeof value!=='string'||value.length>96)return null;
  const name=value.normalize('NFKC').replace(/ +/g,' ').trim();
  if(!name)return '';
  if([...name].length>nameLimit||!/^[\p{L}\p{Nd}][\p{L}\p{M}\p{Nd} '_’-]*$/u.test(name)||
     /\p{Default_Ignorable_Code_Point}/u.test(name))return null;
  // Don't allow player text to impersonate an automatic guest tag or the UI.
  if(/^(?:guest ?[a-f0-9]{4}|you|system|server|admin|moderator)$/i.test(name))return null;
  return name;
}

export function displayName(id,name){
  return username(name)||'Guest '+id.slice(0,4).toUpperCase();
}
