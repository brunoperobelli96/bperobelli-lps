#!/usr/bin/env python3
"""Mapa do site para o Google: escreve sitemap.xml e robots.txt a partir da lista de guias (padrao/guias.js)
e confere se cada página diz qual é o seu endereço oficial (link canonical + og:url).

Uso (de dentro da pasta do site):
  python3 padrao/mapa.py            escreve sitemap.xml e robots.txt e avisa de página sem endereço oficial
  python3 padrao/mapa.py --acertar  além disso, põe o endereço oficial nas páginas que não têm
Rodar sempre que uma página nova entrar na central."""
import json, re, subprocess, sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SITE = 'https://bperobelli.com.br'


def guias():
    js = "global.window={};require(process.argv[1]);console.log(JSON.stringify(window.GUIAS.map(g=>g.slug)))"
    return json.loads(subprocess.run(['node', '-e', js, str(RAIZ / 'padrao' / 'guias.js')], capture_output=True, text=True, check=True).stdout)


def mudou_em(caminho):
    """Dia da última mudança publicada (git). Sem histórico, fica sem data."""
    r = subprocess.run(['git', 'log', '-1', '--format=%cs', '--', caminho], cwd=RAIZ, capture_output=True, text=True)
    return r.stdout.strip()


def endereco_oficial(slug, acertar):
    """Devolve '' se está certo, ou o que falta."""
    arq = RAIZ / slug / 'index.html'
    src = arq.read_text(encoding='utf-8')
    url = f'{SITE}/{slug}/'
    certo = f'<link rel="canonical" href="{url}">'
    if certo in src:
        return ''
    if 'rel="canonical"' in src:
        return 'endereço oficial diferente do esperado'
    if not acertar:
        return 'sem endereço oficial (rode com --acertar)'
    linhas = (f'<meta property="og:url" content="{url}">\n' if 'og:url' not in src else '') + certo + '\n'
    novo, n = re.subn(r'(<meta property="og:type"[^>]*>\n)', lambda m: m.group(1) + linhas, src, count=1)
    if not n:
        novo, n = re.subn(r'</head>', lambda m: linhas + '</head>', src, count=1)
    if not n:
        return 'não achei onde pôr o endereço oficial'
    arq.write_text(novo, encoding='utf-8')
    return ''


def main():
    acertar = '--acertar' in sys.argv
    slugs = guias()
    faltas = []
    for s in slugs:
        if not (RAIZ / s / 'index.html').exists():
            faltas.append(f'{s}: está na central e a pasta não existe')
            continue
        f = endereco_oficial(s, acertar)
        if f:
            faltas.append(f'{s}: {f}')
    paginas = [('', 'index.html')] + [(s + '/', s + '/index.html') for s in slugs if (RAIZ / s / 'index.html').exists()]
    xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for caminho, arq in paginas:
        dia = mudou_em(arq)
        xml.append(f'  <url><loc>{SITE}/{caminho}</loc>' + (f'<lastmod>{dia}</lastmod>' if dia else '') + '</url>')
    xml.append('</urlset>')
    (RAIZ / 'sitemap.xml').write_text('\n'.join(xml) + '\n', encoding='utf-8')
    (RAIZ / 'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n', encoding='utf-8')
    print(f'sitemap.xml com {len(paginas)} endereços; robots.txt escrito')
    for f in faltas:
        print('  FALTA', f)
    sys.exit(1 if faltas else 0)


if __name__ == '__main__':
    main()
