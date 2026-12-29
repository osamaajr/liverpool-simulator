import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {basename, dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {readPack} from './reflection-pack.mjs';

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

// The public Worker subdomain is optional. Authentication is confined to
// Wrangler at deploy time. The site and Worker share one allowed origin.
function onlineMeta(){
  const subdomain=process.env.CAMPUS_WORKERS_SUBDOMAIN;
  if(!subdomain)return '';
  const {name,vars}=JSON.parse(readFileSync(join(root,'wrangler.json'),'utf8'));
  const origin=vars.GAME_ORIGIN;
  const endpoint='wss://'+name+'.'+subdomain+'.workers.dev/campus';
  const hostPart=/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
  if(!hostPart.test(name)||!hostPart.test(subdomain)||!origin.startsWith('https://')||new URL(origin).origin!==origin){
    throw Error('Invalid public campus origin or Workers subdomain');
  }
  return '\n<meta id="campus-online" data-origin="'+origin+'" data-endpoint="'+endpoint+'">';
}

// Keep the source tree addressable for guides and local development. Only
// the hosted entry point needs to avoid hundreds of module fetches.
async function publishGame() {
  const index = readFileSync(join(root, 'index.html'), 'utf8');
  const source = 'src="./src/main.js"';
  if (!index.includes(source)) throw new Error('Missing game entry in index.html');
  const {outputFiles, metafile} = await build({
    absWorkingDir: root, entryPoints: ['src/main.js'], bundle: true,
    format: 'esm', minify: true, external: ['three'], metafile: true,
    outdir: output, entryNames: 'campus-[hash]', write: false
  });
  const [game] = outputFiles;
  if (outputFiles.length !== 1) throw new Error('Unexpected game assets');
  writeFileSync(game.path, game.contents);
  let preload = '<link rel="preload" href="./data/liverpool.json" as="fetch" crossorigin>';
  const pack = readPack();
  if (pack) {
    writeFileSync(join(output, pack.name), pack.bytes);
    bytes += pack.bytes.length;
    // Start this optional request after the game script and WebGL are ready.
    // Competing with the map and entry script hurts slower connections.
    preload += `\n<meta id="campus-reflections" name="campus-reflections" content="./${pack.name}" data-integrity="${pack.integrity}">`;
    console.log(`Reflections: ${pack.bytes.length} bytes`);
  } else {
    console.warn('Rendering reflections at startup. Run npm run bake:reflections to refresh the hosted pack.');
  }
  const html = index.replace(source, 'src="./' + basename(game.path) + '"')
    .replace('</head>', preload + onlineMeta() + '\n</head>');
  writeFileSync(join(output, 'index.html'), html);
  bytes += game.contents.length + Buffer.byteLength(html);
  const inputs = Object.values(metafile.inputs);
  const original = inputs.reduce((n, input) => n + input.bytes, 0);
  console.log(`Game: ${inputs.length} modules (${original} bytes) bundled into ${game.contents.length} bytes`);
}

rmSync(output, {recursive: true, force: true});
for (const folder of ['src', 'vendor', 'data', 'docs/images']) publishFolder(folder);
await publishGame();
for (const name of readdirSync(root)) {
  if (name === 'index.html') continue;
  if (/^[^.].*\.(html|md)$/.test(name) || name === 'style.css' || name === 'LICENSE') publish(name);
}
console.log(`Site: ${bytes} bytes, ${archived} archived images, ${local} local images`);
