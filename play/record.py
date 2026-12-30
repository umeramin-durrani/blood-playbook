"""Plants one bug per level, runs the real `blood test`, and saves what it printed. Needs Blood v0.0.25."""
import json, os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from levels import LEVELS

HERE = os.path.dirname(os.path.abspath(__file__))
SETS = {'templates': sys.argv[1], 'login': os.path.join(HERE, 'login')}

def test(folder):
    r = subprocess.run(['blood', 'test'], cwd=folder, capture_output=True, text=True)
    return r.returncode, r.stdout + r.stderr

def play(level):
    with tempfile.TemporaryDirectory() as tmp:
        d = shutil.copytree(SETS[level['set']], os.path.join(tmp, 'code'))
        path = os.path.join(d, level['file'] + '.blood')
        good = open(path).read()
        assert good.count(level['good']) == 1, level['file']
        bad = good.replace(level['good'], level['bad'])
        open(path, 'w').write(bad)
        code, out = test(d)
        summary = out.strip().split('\n')[-1]
        assert code != 0 and ' failed=0' not in summary and 'refused=0' in summary, (level['file'], out)
        return {**level, 'source': bad, 'clean': good, 'output': out}

with ThreadPoolExecutor(4) as pool:
    clean = {k: test(v)[1].strip().split('\n')[-1] for k, v in SETS.items()}
    levels = list(pool.map(play, LEVELS))
json.dump({'clean': clean, 'levels': levels}, open(os.path.join(HERE, 'recorded.json'), 'w'), indent=1)
print(clean)
for l in levels: print('#####', l['file']); print(l['output'])
