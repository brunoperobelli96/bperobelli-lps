#!/usr/bin/env python3
"""Checagem 1 das páginas de guia: compara a página nova com a cópia antiga em _antigas/<slug>/.
Uso: python3 padrao/conferir.py <slug> [<slug> ...]   (ou --todas)"""
import sys, re, html, json, os, subprocess
from html.parser import HTMLParser
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ALVO = re.compile(r'prompt-box|prompt-text|code-box|code-block|prompt-body-content|copy-text|skill-prompt-inner|^skill-block$|tool-prompt-inner|step-code|prompt-panel|^cod$|^prompt$|^code$|^texto$|^pedido-texto$', re.I)
# links que mudaram de endereço no site de origem: antigo -> novo (conferido que o novo abre)
TROCADOS = json.load(open(os.path.join(RAIZ, 'padrao', 'links-trocados.json'), encoding='utf8')) if os.path.exists(os.path.join(RAIZ, 'padrao', 'links-trocados.json')) else {}
IGNORA = re.compile(r'fonts\.g|cdnjs|instagram\.com/bperobelli|bperobelli\.com\.br/?$|w3\.org|schema\.org')

class Velha(HTMLParser):
    def __init__(s):
        super().__init__(convert_charrefs=True); s.pilha = []; s.textos = []; s.links = set(); s.imgs = set(); s.skip = 0; s.ids = set(); s.do_botao = set()
    def handle_starttag(s, t, a):
        a = dict(a)
        if t in ('script', 'style'): s.skip += 1
        if t == 'a' and (a.get('href') or '').startswith('http') and not IGNORA.search(a['href']): s.links.add(a['href'].strip())
        if t == 'img' and a.get('src') and not a['src'].startswith('data:'): s.imgs.add(a['src'])
        if a.get('id') and t in ('section', 'div', 'h2', 'h3', 'article', 'header'): s.ids.add(a['id'])
        for k in ('data-copy', 'data-prompt', 'data-text', 'data-clipboard-text'):
            if a.get(k) and len(a[k]) > 30: s.textos.append(a[k]); s.do_botao.add(norm(a[k]))
        if t in ('br', 'img', 'input', 'meta', 'link', 'hr'): return
        alvo = t == 'pre' or any(ALVO.search(c) for c in (a.get('class') or '').split())
        s.pilha.append([t, alvo, []])
    def handle_endtag(s, t):
        if t in ('script', 'style'): s.skip -= 1
        while s.pilha:
            tt, alvo, buf = s.pilha.pop()
            if alvo:
                txt = ''.join(buf)
                if len(txt.strip()) > 30: s.textos.append(txt)
            if tt == t: break
    def handle_data(s, d):
        if s.skip: return
        for p in s.pilha:
            if p[1]: p[2].append(d)

def norm(t):
    t = html.unescape(t)
    t = re.sub(r'[“”"\'‘’`´]', '', t)
    t = re.sub(r'\\n|\\t', ' ', t)
    t = re.sub(r'[\s\u00a0]+', ' ', t)
    return t.strip().lower()

def guia_json(slug):
    js = "const fs=require('fs');const h=fs.readFileSync(process.argv[1],'utf8');const m=h.match(/window\\.GUIA\\s*=\\s*(\\{[\\s\\S]*?\\});\\s*<\\/script>/);if(!m){console.log('null');process.exit()}const G=new Function('return '+m[1])();console.log(JSON.stringify(G))"
    r = subprocess.run(['node', '-e', js, os.path.join(RAIZ, slug, 'index.html')], capture_output=True, text=True)
    if r.returncode: return None, r.stderr.strip().splitlines()[-1] if r.stderr.strip() else 'erro'
    return json.loads(r.stdout), None

def itens_de(G):
    for s in G.get('secoes') or []:
        partes = [a['itens'] for a in s['abas']] if s.get('abas') else [s.get('itens') or []]
        for itens in partes:
            for c in itens: yield s, c
    for g in G.get('grupos') or ([{'comandos': G['comandos']}] if G.get('comandos') else []):
        for c in g['comandos']: yield g, c

def conferir(slug):
    erros, avisos = [], []
    nova = os.path.join(RAIZ, slug, 'index.html'); velha = os.path.join(RAIZ, '_antigas', slug, 'index.html')
    src = open(nova, encoding='utf8').read()
    G, err = guia_json(slug)
    if err or G is None: return [f'window.GUIA não abre: {err or "não encontrado"}'], []
    for campo in ('selo', 'titulo', 'apoio'):
        if not G.get(campo): erros.append(f'falta GUIA.{campo}')
    if not (G.get('secoes') or G.get('comandos') or G.get('grupos')): erros.append('sem seções')
    for s in G.get('secoes') or []:
        if not s.get('id'): erros.append(f'seção sem id: {s.get("titulo")}')
        if not s.get('titulo'): avisos.append(f'seção sem título: {s.get("id")}')
    for s, c in itens_de(G):
        if not c.get('tipo') and not c.get('titulo'): erros.append('cartão sem título')
        for im in ([c['img']] if c.get('img') else []) + (c.get('imgs') or []) + ([c] if c.get('tipo') == 'imagem' else []):
            if not os.path.exists(os.path.join(RAIZ, slug, im['src'])): erros.append(f'imagem não existe: {im["src"]}')
    if G.get('exemplo') and not os.path.exists(os.path.join(RAIZ, slug, G['exemplo']['img'])): erros.append('imagem do exemplo não existe')
    if G.get('pdf') and not os.path.exists(os.path.join(RAIZ, slug, G['pdf'])): erros.append(f'PDF não gerado: {G["pdf"]}')
    if not G.get('pdf'): avisos.append('sem PDF')
    for obrig in ('/padrao/guia.css?v=4', '/padrao/guia.js?v=4', 'id="tela"', 'class="barra"', 'class="rodape"', 'og:image', 'viewport'):
        if obrig not in src: erros.append(f'casca incompleta: falta {obrig}')
    if re.search(r'<style|gsap|jspdf', src): erros.append('página tem CSS/JS próprio ou biblioteca antiga')
    # voz: travessão e clichês fora dos textos de copiar
    visivel = json.dumps({k: v for k, v in G.items()}, ensure_ascii=False)
    for s, c in itens_de(G):
        if c.get('texto'): visivel = visivel.replace(json.dumps(c['texto'], ensure_ascii=False), '""')
    if '—' in visivel or ' – ' in visivel: erros.append(f'travessão no texto visível ({visivel.count("—") + visivel.count(" – ")}x)')
    for m in re.finditer(r'(desbloque|potencializ|mergulh|jornada|revolucion|alavanc|game.?changer|poderos)\w*', visivel, re.I): avisos.append(f'palavra de IA: {m.group(0)}')
    for m in re.finditer(r'[Nn]ão (é|são|se trata)[^.!?]{3,60}[,;:] (é|são|mas|e sim)\b', visivel): avisos.append(f'"não é X, é Y": {m.group(0)[:70]}')
    if os.path.exists(velha):
        v = Velha(); vsrc = open(velha, encoding='utf8').read(); v.feed(vsrc)
        for m in re.finditer(r'(?:prompt|text|texto|code|cmd|copy)\s*:\s*(`[^`]{40,}`|"(?:[^"\\]|\\.){40,}"|\'(?:[^\'\\]|\\.){40,}\')', vsrc): v.textos.append(m.group(1)[1:-1])
        # compara com os textos de copiar já abertos (sem as barras de escape do código) e com a página inteira
        alvo = norm(' \n '.join(c['texto'] for _, c in itens_de(G) if c.get('texto'))) + ' ' + norm(src)
        # página antiga que copiava de data-copy: o que valia era o texto do botão; o da tela podia ser um resumo
        n_tela = len({norm(t) for t in v.textos} - v.do_botao)
        so_resumo = bool(v.do_botao) and n_tela <= len(v.do_botao) and all(b in alvo for b in v.do_botao)
        novos = sorted({norm(c['texto']) for _, c in itens_de(G) if c.get('texto')}, key=len, reverse=True)
        vistos = set()
        for t in v.textos:
            n = norm(t)
            if n in vistos or len(n) < 30: continue
            vistos.add(n)
            if n not in alvo:
                # bloco antigo que juntava rótulo, descrição e o texto de copiar: vale o texto de copiar, que tem de estar inteiro na nova
                resto, dentro = n, 0
                for nv in novos:
                    if len(nv) >= 6 and nv in resto: resto = resto.replace(nv, ' '); dentro += 1
                if dentro and len(resto) < max(400, len(n) * .6): continue
                # tolera diferença pequena: confere por pedaços
                pedacos = [n[i:i + 60] for i in range(0, max(len(n) - 59, 1), 60)]
                achou = sum(p in alvo for p in pedacos) / len(pedacos)
                if achou < .8 and so_resumo and n not in v.do_botao: avisos.append(f'resumo que aparecia na tela saiu (o botão copiava a versão completa, que está na nova): {t.strip()[:50]}')
                else: (avisos if achou >= .8 else erros).append(f'texto de copiar {"quase igual" if achou >= .8 else "FALTANDO"} ({int(achou * 100)}%): {t.strip()[:70]}')
        for l in sorted(v.links):
            if l not in src and html.escape(l) not in src and l.rstrip('/') not in src and TROCADOS.get(l, '\0') not in src: erros.append(f'link faltando: {l}')
        for im in sorted(v.imgs):
            if os.path.basename(im) not in src: erros.append(f'imagem da página antiga fora da nova: {im}')
        n_copia = sum(1 for s, c in itens_de(G) if c.get('texto'))
        print(f'  antiga: {len(vistos)} textos de copiar, {len(v.links)} links, {len(v.imgs)} imagens | nova: {n_copia} cartões de copiar')
    else: avisos.append('sem cópia antiga para comparar')
    return erros, avisos

if __name__ == '__main__':
    slugs = sys.argv[1:]
    if slugs == ['--todas']:
        slugs = sorted(d for d in os.listdir(RAIZ) if os.path.exists(os.path.join(RAIZ, d, 'index.html')) and 'window.GUIA' in open(os.path.join(RAIZ, d, 'index.html'), encoding='utf8').read() and not d.startswith('_'))
    ruim = 0
    for s in slugs:
        print(s)
        e, a = conferir(s)
        for x in e: print('  ERRO:', x)
        for x in a: print('  aviso:', x)
        if not e: print('  OK')
        ruim += bool(e)
    sys.exit(1 if ruim else 0)
