// Node does not apply the browser's import map when loading game modules.
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';

const index = new URL('../index.html', import.meta.url);
const html = readFileSync(index, 'utf8');
const match = html.match(/<script\s+type=["']importmap["']\s*>([\s\S]*?)<\/script>/i);
if (!match) throw new Error('Missing import map in index.html');
const {imports} = JSON.parse(match[1]);

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (Object.hasOwn(imports, specifier)) {
      return nextResolve(new URL(imports[specifier], index).href, context);
    }
    return nextResolve(specifier, context);
  }
});
