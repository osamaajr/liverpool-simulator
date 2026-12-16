"""Bundle the local site for file:// use. Requires esbuild in PATH."""
import base64
import os
import pathlib
import subprocess

root = pathlib.Path(__file__).resolve().parent.parent
os.chdir(root)
def read(file):
    return pathlib.Path(file).read_text(encoding='utf8')

js = subprocess.check_output([
    'esbuild', 'src/main.js', '--bundle', '--minify', '--format=iife',
    '--alias:three/addons/utils/BufferGeometryUtils.js=./vendor/BufferGeometryUtils.js',
    '--alias:three=./vendor/three.module.min.js'
], text=True)
css = read('style.css')
for font in ('vendor/ui.woff2', 'vendor/title.woff2'):
    css = css.replace(font, 'data:font/woff2;base64,' + base64.b64encode(pathlib.Path(font).read_bytes()).decode())
html = read('index.html')
html = html[:html.index('<link rel="stylesheet"')] + '<style>' + css + '</style>' + html[html.index('</head>'):]
credits = '\n'.join(read(f) for f in ('LICENSE', 'vendor/three-LICENSE', 'vendor/barlow-LICENSE'))
html = html[:html.index('<script type="module"')] + '<!--\n'+credits+'\n-->\n'
data = read('data/liverpool.json').replace('<',r'\u003c')
html += '<script>window.campusData='+data+';\n'+js.replace('</script',r'<\/script')+'</script></body></html>'
pathlib.Path('Liverpool Simulator.html').write_text(html,encoding='utf8')
