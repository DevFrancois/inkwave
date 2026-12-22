# App build: copies dist/ to app/ and minifies every JS/CSS file in place (same file layout, so relative imports keep working).
# Usage: python3 tools/build-dist.py && python3 tools/build-app.py   (needs esbuild: ESBUILD=/path/to/esbuild or `npm i esbuild`)
import os, shutil, subprocess, glob
ES = os.environ.get('ESBUILD') or shutil.which('esbuild') or '/tmp/esb/node_modules/.bin/esbuild'
if os.path.isdir('app'): shutil.rmtree('app')
shutil.copytree('dist', 'app')
before = after = 0
for f in glob.glob('app/**/*.js', recursive=True) + glob.glob('app/**/*.css', recursive=True):
    if f.endswith('personajes-b64.js'): continue
    before += os.path.getsize(f)
    subprocess.run([ES, f, '--minify', '--legal-comments=none', '--target=es2020', '--allow-overwrite', '--outfile=' + f, '--log-level=error'], check=True)
    after += os.path.getsize(f)
tot = sum(os.path.getsize(os.path.join(d, n)) for d, _, ns in os.walk('app') for n in ns)
print(f'code {before/1e6:.1f} MB -> {after/1e6:.1f} MB; app total {tot/1e6:.1f} MB')
