"""Turns recorded.json and the two WebAssembly files into the scripts the page loads."""
import base64, json, os, re
here = os.path.dirname(os.path.abspath(__file__)); at = lambda *p: os.path.join(here, *p)

def shown(source):
    """The part a player reads: no namespace, no fakes, no tests."""
    cut = min(i for i in (source.find('\n' + w) for w in ('layer ', 'test ', 'fn sample', '/// Accepts exactly', '/// In a test')) if i > 0) if re.search(r'\n(layer |test |fn sample)', source) else len(source)
    return re.sub(r'^namespace .*\n+', '', source[:cut]).rstrip().split('\n')

def failures(output):
    """Only what failed, word for word. Backtraces and stack dumps are left out."""
    kept, block = [], []
    lines = output.strip().split('\n')
    for line in lines[1:-1] + ['end (depth']:
        if ' (depth ' in line or line == 'end (depth':
            if any(x.startswith('  fail') for x in block): kept += block
            block, skip = [line], False
            continue
        if line.strip() in ('backtrace:', 'stack:'): skip = True; continue
        if skip and line.startswith('  ') and not line.startswith('  rerun'): continue
        if line.strip() and not line.startswith('  rerun'): block.append(line)
    return '\n'.join(kept + [lines[-1]])

data = json.load(open(at('recorded.json')))
levels = []
for l in data['levels']:
    code = shown(l['source'])
    fixed = set(shown(l['clean']))
    hits = [i for i, line in enumerate(code) if line not in fixed or any(line.strip().startswith(a) for a in l['also'])]
    assert hits, l['file']
    good = [x.strip() for x in shown(l['clean']) if x not in code]
    if not good: good = ['Delete this line. A shipped order has no cancel step.']
    if l['also']: good = [x.strip() for x in l['good'].split('\n')]
    levels.append(dict(id=l['file'], set=l['set'], title=l['title'], rule=l['rule'], why=l['why'], saw=l['saw'],
                       code=code, hits=hits, fix=good, output=failures(l['output'])))
    print(l['file'], len(code), hits, good)
open(at('levels.js'), 'w').write('// Made by build.py from recorded.json. Do not edit by hand.\nconst LEVELS = ' + json.dumps(levels, indent=1, ensure_ascii=False) + '\n')
b = lambda f: base64.b64encode(open(at(f), 'rb').read()).decode()
open(at('login-wasm.js'), 'w').write(f'// Made by build.py. The login rules, compiled from Blood to WebAssembly. RULES is the tested version, BROKEN has the four planted bugs.\nconst RULES = "{b("login/login.wasm")}"\nconst BROKEN = "{b("login-broken.wasm")}"\n')
