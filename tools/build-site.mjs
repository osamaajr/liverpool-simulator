import {createHash} from 'node:crypto';
import {copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'dist');
const archive = JSON.parse(readFileSync(new URL('./guide-images.json', import.meta.url), 'utf8'));
let bytes = 0, archived = 0, local = 0;

function publish(path) {
  const from = join(root, path);
  const to = join(output, path);
  mkdirSync(dirname(to), {recursive: true});
  copyFileSync(from, to);
  bytes += statSync(from).size;
}

function publishFolder(folder) {
  for (const entry of readdirSync(join(root, folder), {withFileTypes: true})) {
    const path = folder + '/' + entry.name;
    if (entry.isDirectory()) {
      publishFolder(path);
      continue;
    }
    if (!entry.isFile() || entry.name.startsWith('.')) throw new Error('Unexpected file: ' + path);
    if (path.startsWith('docs/images/')) {
      // Vercel checks local files before rewrites. Only a byte-identical
      // verified Blob copy may replace an image in the deployment.
      const hash = createHash('sha256').update(readFileSync(join(root, path))).digest('hex');
      if (archive[path] === hash) {
        archived++;
        continue;
      }
      local++;
    }
    publish(path);
  }
}

rmSync(output, {recursive: true, force: true});
for (const folder of ['src', 'vendor', 'data', 'docs/images']) publishFolder(folder);
for (const name of readdirSync(root)) {
  if (/^[^.].*\.(html|md)$/.test(name) || name === 'style.css' || name === 'LICENSE') publish(name);
}
console.log(`Site: ${bytes} bytes, ${archived} archived images, ${local} local images`);
