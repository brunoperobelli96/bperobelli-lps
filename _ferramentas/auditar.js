// Auditoria de tela e navegação. Roda numa página do próprio site (mesma origem).
// Uso: await AUDITAR(375) ou await AUDITAR(1280). Resultado em window.AUD[largura].
window.AUDITAR = async function (W, lista) {
  const H = W < 700 ? 812 : 900;
  if (!window.GUIAS) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/padrao/guias.js?x=' + Date.now(); s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  const slugs = lista || ['', ...window.GUIAS.map(g => g.slug), 'prompts-processos', 'minimal-club-black-friday'];
  const fr = document.createElement('iframe');
  fr.style.cssText = 'position:fixed;left:0;top:0;border:0;z-index:99999;background:#fff;width:' + W + 'px;height:' + H + 'px';
  document.body.appendChild(fr);
  const out = [], links = new Set();
  for (const slug of slugs) {
    const url = '/' + (slug ? slug + '/' : '');
    await new Promise(ok => { fr.onload = ok; fr.src = url + '?aud=' + Date.now(); });
    await new Promise(ok => setTimeout(ok, 900));
    const w = fr.contentWindow, d = fr.contentDocument, p = [];
    const vis = e => { const b = e.getBoundingClientRect(), s = w.getComputedStyle(e); return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
    // rolar a página inteira para disparar imagens preguiçosas e revelações
    const total = d.documentElement.scrollHeight;
    for (let y = 0; y < total; y += H) { w.scrollTo(0, y); await new Promise(ok => setTimeout(ok, 60)); }
    w.scrollTo(0, 0); await new Promise(ok => setTimeout(ok, 250));
    if (d.documentElement.scrollWidth > W + 1) p.push('rolagem lateral: ' + d.documentElement.scrollWidth);
    const h1 = d.querySelector('h1'); if (!h1 || !h1.textContent.trim()) p.push('sem h1');
    if (d.querySelectorAll('h1').length > 1) p.push('mais de um h1');
    if (!d.title.trim()) p.push('sem título da aba');
    if (!d.querySelector('meta[name=description]')) p.push('sem description');
    const img = [...d.images].filter(i => i.complete && !i.naturalWidth); if (img.length) p.push('imagem quebrada: ' + img.map(i => i.getAttribute('src')).join(', '));
    const semAlt = [...d.images].filter(i => !i.hasAttribute('alt')).length; if (semAlt) p.push('imagem sem alt: ' + semAlt);
    const casa = [...d.querySelectorAll('a[href]')].some(a => { const u = new URL(a.href); return u.origin === location.origin && u.pathname === '/'; });
    if (slug && !casa) p.push('sem link para a página inicial');
    const invis = [...d.querySelectorAll('main *, body > section *')].filter(e => e.children.length === 0 && e.textContent.trim().length > 20 && w.getComputedStyle(e).opacity === '0' && e.getBoundingClientRect().height > 0).length;
    if (invis) p.push('texto invisível (opacidade 0): ' + invis);
    for (const a of d.querySelectorAll('a[href]')) { const u = new URL(a.href); if (u.origin === location.origin && !u.searchParams.has('aud')) links.add(u.pathname); }
    if (W < 700) {
      const peq = [...d.querySelectorAll('a,button,summary,input,select')].filter(e => { if (!vis(e)) return false; const s = w.getComputedStyle(e); if (s.display === 'inline') return false; const b = e.getBoundingClientRect(); return b.height < 43.5 || b.width < 43.5; });
      if (peq.length) p.push('toque pequeno: ' + peq.slice(0, 4).map(e => (e.textContent.trim().slice(0, 18) || e.getAttribute('aria-label') || e.tagName) + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height)).join(' | '));
      const mi = [...d.querySelectorAll('p,li,span,small,b,a,button,td')].filter(e => vis(e) && e.children.length === 0 && e.textContent.trim().length > 2 && parseFloat(w.getComputedStyle(e).fontSize) < 11.5);
      if (mi.length) p.push('letra menor que 12px: ' + mi.length + ' (' + mi[0].textContent.trim().slice(0, 24) + ' ' + w.getComputedStyle(mi[0]).fontSize + ')');
      const inp = [...d.querySelectorAll('input,textarea,select')].filter(e => vis(e) && parseFloat(w.getComputedStyle(e).fontSize) < 16);
      if (inp.length) p.push('campo com letra menor que 16px (dá zoom no iPhone): ' + inp.length);
    } else {
      const larg = [...d.querySelectorAll('p')].filter(e => vis(e) && e.textContent.trim().length > 160 && e.getBoundingClientRect().width > 780);
      if (larg.length) p.push('linha de texto longa demais: ' + larg.length + ' (' + Math.round(larg[0].getBoundingClientRect().width) + 'px)');
      const esq = h1 ? Math.round(h1.getBoundingClientRect().left) : -1;
      if (esq === 0) p.push('título colado na borda');
    }
    out.push({ slug: slug || '(inicial)', alt: total, p });
  }
  fr.remove();
  // links internos: todos respondem?
  const mortos = [];
  await Promise.all([...links].map(async l => { try { const r = await fetch(l, { method: 'GET', cache: 'no-store' }); if (!r.ok) mortos.push(l + ' ' + r.status); } catch (e) { mortos.push(l + ' erro'); } }));
  (window.AUD = window.AUD || {})[W] = { paginas: out.length, comProblema: out.filter(o => o.p.length), links: links.size, mortos };
  return window.AUD[W];
};
'ok';
