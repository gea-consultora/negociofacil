"""Prueba de humo de la interfaz, sin servidor: la API se simula. Uso: python3 tests/ui_smoke.py [carpeta_capturas]"""
import json, sys, mimetypes, pathlib
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
import os
WWW = pathlib.Path(os.environ.get('WWW') or pathlib.Path(__file__).resolve().parent.parent / 'www')
OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/smoke'); OUT.mkdir(parents=True, exist_ok=True)
ME = {'id':'u1','uk':'u1','email':'prueba@ejemplo.com','role':'owner','admin':True,'premium':{'on':True,'tier':'plus'}}
BIZ = {'name':'Óptica Visión Clara','type':'optica','cur':'Q'}
VIEWS = ['home','pos','inv','cotiz','cuentas','opt','hc','caja','rep','ger','vdia','mov','ajustes','catl','pedidos','blank','ia','manual']
SHOTS = ['home','pos','inv','cotiz','opt','caja','ajustes']

# quita guías, hojas emergentes y avisos para que las capturas muestren la pantalla
LIMPIAR = """()=>{if(!document.getElementById('t-css')){const s=document.createElement('style');s.id='t-css';s.textContent='.driver-popover,.driver-overlay,.toast,#toast{display:none!important}';document.head.appendChild(s)}
  document.querySelectorAll('[data-a="close"]').forEach(b=>b.click());document.body.classList.remove('driver-active','driver-fade')}"""

def handler(route):
    u = urlsplit(route.request.url); path = u.path
    if u.hostname not in ('app.test', 'dioptrikgt.com'): return route.abort()
    if path.startswith('/api/'):
        body = ME if path == '/api/me' else {'docs': {'biz': BIZ}} if path == '/api/docs' else {}
        return route.fulfill(json=body)
    f = WWW / ('index.html' if path in ('/', '/app') else path.lstrip('/'))
    if f.is_file():
        return route.fulfill(body=f.read_bytes(), content_type=mimetypes.guess_type(f.name)[0] or 'application/octet-stream')
    route.fulfill(status=404, body='')

def run():
    res = {}
    with sync_playwright() as p:
        b = p.chromium.launch()
        for name, vp in (('escritorio', (1366, 820)), ('movil', (390, 844))):
            ctx = b.new_context(viewport={'width': vp[0], 'height': vp[1]}, service_workers='block')
            ctx.add_init_script("localStorage.setItem('nf_token','t');localStorage.setItem('nf_email','prueba@ejemplo.com')")
            ctx.route('**/*', handler)
            pg = ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            pg.goto('http://app.test/app'); pg.wait_for_timeout(1500)
            demo = pg.evaluate("demoRun({name:'Óptica Visión Clara'})"); pg.wait_for_timeout(500)
            views = {}
            for v in VIEWS:
                n = len(errs)
                chars = pg.evaluate("v=>{try{go(v)}catch(e){return 'ERROR '+e.message}return document.getElementById('app').innerText.length}", v)
                pg.wait_for_timeout(250)
                wide = pg.evaluate("document.documentElement.scrollWidth - innerWidth")
                views[v] = {'texto': chars, 'desborde': max(0, wide), 'errores': errs[n:]}
                pg.evaluate(LIMPIAR)
                if v in SHOTS: pg.screenshot(path=str(OUT / f'{name}-{v}.png'), full_page=(v=='home'))
            # permisos de empleado, color propio de la óptica y modo oscuro
            extra = pg.evaluate("""()=>{const r=document.documentElement,css=k=>getComputedStyle(r).getPropertyValue(k).trim();
              const o={pri:css('--pri'),red:css('--red'),bg:css('--bg')};
              S.biz.brand={p:'#7a1fa2'};applyBrand();o.priOptica=css('--pri');delete S.biz.brand;applyBrand();o.priVuelve=css('--pri');
              r.setAttribute('data-dark','1');o.priOscuro=css('--pri');o.bgOscuro=css('--bg');go('home');return o}""")
            pg.wait_for_timeout(300); pg.evaluate(LIMPIAR); pg.screenshot(path=str(OUT / f'{name}-oscuro.png'))
            extra['permisos'] = pg.evaluate("""()=>{const keep=ME;S.biz.perms={e1:['vender']};ME={uk:'e1',role:'staff'};
              const o=[permOk('pos'),permOk('inv'),permOk('caja')];ME=keep;delete S.biz.perms;return o}""")
            extra['zonas'] = pg.evaluate("()=>{go('home');return [...document.querySelectorAll('.dh-zn')].map(z=>z.dataset.z)}")
            extra['zonas_vendedor'] = pg.evaluate("()=>{const k=ME;S.biz.perms={e1:['vender']};ME={uk:'e1',id:k.id,role:'staff',premium:k.premium};render();const o={z:[...document.querySelectorAll('.dh-zn')].map(z=>z.dataset.z),crec:[...document.querySelectorAll('.dh-gr small')].map(x=>x.textContent),saldo:document.getElementById('app').innerText.includes('Saldo por cobrar')};ME=k;delete S.biz.perms;render();return o}")
            res[name] = {'demo': demo, 'vistas': views, 'extra': extra, 'errores': errs}
            ctx.close()
        b.close()
    (OUT / 'resultado.json').write_text(json.dumps(res, ensure_ascii=False, indent=1))
    for d, r in res.items():
        print(d, 'demo', r['demo'], 'errores', len(r['errores']), r['errores'][:3])
        print(' ', {v: (x['texto'], x['desborde']) for v, x in r['vistas'].items()})
        print(' ', r['extra'])

run()
