"""Zapíše do index.html otisky souborů stránky, aby prohlížeč po aktualizaci nemíchal staré soubory s novými.
Spustit před každým nahráním: python3 zdroj/verze.py [složka stránky]"""
import hashlib, json, pathlib, re, sys

web = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).parent.parent)
otisk = lambda f: hashlib.sha256(f.read_bytes()).hexdigest()[:8]
stranka = web / 'index.html'
s = stranka.read_text()
mapa = re.search(r'(<script type="importmap">)(.*?)(</script>)', s, re.S)
importy = {k: v for k, v in json.loads(mapa[2])['imports'].items() if not k.startswith('./')}
importy |= {f'./{f.name}': f'./{f.name}?v={otisk(f)}' for f in sorted(web.glob('*.js'))}
s = s[:mapa.start(2)] + json.dumps({'imports': importy}, separators=(',', ':')) + s[mapa.end(2):]
s, n = re.subn(r'fabia-model\.json(\?v=\w+)?', f'fabia-model.json?v={otisk(web / "fabia-model.json")}', s)
assert n == 1, n
stranka.write_text(s)
print('verze zapsány,', len(importy), 'souborů')
