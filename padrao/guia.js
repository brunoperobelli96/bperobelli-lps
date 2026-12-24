/* Padrão "Vitrine" — páginas de guia. Cada página define window.GUIA e este arquivo monta a tela.
   Manual completo do formato: padrao/LEIA-ME.md.
   Formato curto (antigo, continua valendo): GUIA.comandos = lista, ou GUIA.grupos = [{nome, apoio, comandos}],
   com GUIA.abas = true para caminhos alternativos.
   Formato completo: GUIA.secoes = [{id, nav, selo, titulo, apoio, modo, itens | abas:[{nome, itens}]}].
   Cada item é um cartão {titulo, rotulo, desc, caminho, img, antes, texto, depois, tags, url, botao}
   ou um bloco {tipo:'titulo'|'aviso'|'texto'|'imagem'|'lista'|'cuidados', ...}. */
(function () {
  const G = window.GUIA, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const T = G.termo || 'comando', plural = t => t + 's';
  const REDES = { instagram: 'https://www.instagram.com/bperobelli/', tiktok: 'https://www.tiktok.com/@bruno.perobelli', youtube: 'https://www.youtube.com/@bperobelli_ia' };

  /* formato curto vira uma seção só */
  let secoes = G.secoes;
  if (!secoes) {
    const grupos = G.grupos || [{ comandos: G.comandos }];
    const total = G.abas ? grupos[0].comandos.length : grupos.reduce((a, g) => a + g.comandos.length, 0);
    const sec = { id: 'comandos', selo: total + ' ' + (total > 1 ? plural(T) : T), titulo: G.comandosTitulo, apoio: G.comandosApoio, modo: G.modo };
    const corpo = g => [...g.comandos, ...(g.extra ? [{ tipo: 'aviso', html: g.extra }] : [])];
    if (G.abas) sec.abas = grupos.map(g => ({ nome: g.nome, apoio: g.apoio, itens: corpo(g) }));
    else sec.itens = grupos.flatMap((g, gi) => [...(g.nome ? [{ tipo: 'titulo', rotulo: 'Etapa ' + (gi + 1), titulo: g.nome, desc: g.apoio }] : g.apoio ? [{ tipo: 'texto', html: g.apoio }] : []), ...corpo(g)]);
    if (G.nota) sec.fim = G.nota;
    secoes = [sec];
  }

  /* numera os cartões e separa os que têm texto para copiar */
  const todos = [];
  secoes.forEach((s, si) => {
    const partes = s.abas ? s.abas.map((a, ai) => [a.itens, ai]) : [[s.itens || [], -1]];
    partes.forEach(([itens, ai]) => { let n = 0; itens.forEach(c => {
      if (c.tipo) return;
      c._n = ++n;
      if (c.texto != null) { c._k = todos.length; c._si = si; c._ai = ai; c._t = c.termo || s.termo || T; todos.push(c); }
    }); });
  });
  const umaSecao = new Set(todos.map(c => c._si)).size <= 1;
  /* a página lembra da pessoa: o que ela já copiou e os guias que abriu ficam guardados no aparelho dela (nada sai dali) */
  const mem = { ler: k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    gravar: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const chave = 'guia-' + location.pathname, AQUI = location.pathname.split('/').filter(Boolean)[0] || '';
  const feitos = new Set((mem.ler(chave) || []).filter(k => k < todos.length)), abaDe = mem.ler(chave + '-abas') || {};
  /* "abra já escrito": link que abre o ChatGPT ou o Claude com o texto na caixa, sem enviar (testado em 24/12/2026).
     Não aparece em página do Claude Code, do Cowork ou do Claude Design (o prompt não é para o chat), em página com comando
     de terminal, em códigos curtos, em links, nem com GUIA.abrir = false. */
  const TERMINAL = /^\s*(npx|npm|pnpm|pip3?|uvx?|curl|git|brew|cd|python[\d.]*|node|irm|winget|\/plugin)\s|^\s*\{|^[A-Z_]+=\S/;
  const ABRIR = G.abrir !== false && !/Claude Code|Cowork|Claude Design/.test(G.selo || '') && !todos.some(c => TERMINAL.test(String(c.texto)));
  const IAS = [['ChatGPT', 'https://chatgpt.com/?prompt='], ['Claude', 'https://claude.ai/new?q=']].filter(i => String(G.selo || '').includes(i[0]));
  const iasDe = (c, s) => !ABRIR || s.compacto || /^(código|link|modelo de pasta)$/.test(c._t) ? []
    : IAS.filter(i => (i[1] + encodeURIComponent(c.texto)).length <= 6000 /* até 6.100 o ChatGPT abriu com o texto inteiro */
      && (!/ChatGPT|Claude/.test(s.abas && c._ai >= 0 ? s.abas[c._ai].nome : '') || s.abas[c._ai].nome.includes(i[0])));
  const abaAtiva = si => Math.min(+abaDe[si] || 0, (secoes[si].abas || [0]).length - 1);
  const visiveis = () => todos.filter(c => c._ai < 0 || c._ai === abaAtiva(c._si));

  const figura = (i, cls) => `<figure class="${cls}"><a href="${esc(i.src || i.img)}" target="_blank" rel="noopener" aria-label="Abrir a imagem em tamanho grande"><img src="${esc(i.src || i.img)}" alt="${esc(i.alt)}"${i.w ? ` width="${i.w}" height="${i.h}"` : ''} loading="lazy" decoding="async"></a>${i.legenda ? `<figcaption>${i.legenda}</figcaption>` : ''}</figure>`;
  const cartao = (c, s) => {
    const longo = c.texto != null && String(c.texto).length > 700;
    return `<article class="cmd${c.texto == null ? ' passo' : ''}${c.texto != null && String(c.texto).trim() === String(c.titulo).trim() ? ' igual' : ''}"${c.id || c._k != null ? ` id="${esc(c.id || 'c' + c._k)}"` : ''}${c._k != null ? ` data-c="${c._k}"` : ''}>
    <div class="cmd-topo">${s.numerar === false ? '' : `<span class="cmd-n">${c._n}</span>`}<div>${c.rotulo ? `<small class="cmd-r">${esc(c.rotulo)}</small>` : ''}<h3>${esc(c.titulo)}</h3></div></div>
    ${c.caminho ? `<p class="caminho">${c.caminho.map(p => `<span>${esc(p)}</span>`).join('<i aria-hidden="true">›</i>')}</p>` : ''}
    ${c.desc ? `<div class="cmd-desc">${c.desc}</div>` : ''}${(c.imgs || (c.img ? [c.img] : [])).map(i => figura(i, 'cmd-img')).join('')}${c.antes ? `<p class="cmd-antes">${c.antes}</p>` : ''}
    ${c.texto != null ? `<pre${longo ? ' class="longo"' : ''}>${esc(c.texto)}</pre>${longo ? '<button class="ver" type="button" aria-expanded="false">Ver o texto inteiro</button>' : ''}
    <button class="bt bt-1" type="button" data-k="${c._k}"></button>${iasDe(c, s).length ? `<p class="abrir">ou abra já escrito no ${iasDe(c, s).map(i => `<a href="${esc(i[1] + encodeURIComponent(c.texto))}" target="_blank" rel="noopener" data-abrir="${c._k}">${i[0]}</a>`).join(' ou ')}</p>` : ''}` : ''}${c.depois ? `<p class="cmd-depois">${c.depois}</p>` : ''}
    ${c.tags ? `<ul class="tags">${c.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
    ${c.url ? `<a class="bt bt-2 ir" href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.botao || 'Abrir')} <span aria-hidden="true">↗</span></a>` : ''}</article>`;
  };
  const bloco = (c, s) => !c.tipo ? cartao(c, s)
    : c.tipo === 'titulo' ? `<h3 class="grupo-t"${c.id ? ` id="${esc(c.id)}"` : ''}>${c.rotulo ? `<span>${esc(c.rotulo)}</span>` : ''}${esc(c.titulo)}</h3>${c.desc ? `<p class="grupo-a">${c.desc}</p>` : ''}`
    : c.tipo === 'aviso' ? `<div class="aviso">${c.html}</div>`
    : c.tipo === 'texto' ? `<div class="prosa">${c.html}</div>`
    : c.tipo === 'imagem' ? figura(c, 'exemplo')
    : c.tipo === 'video' ? `<figure class="exemplo"><video controls playsinline preload="none"${c.poster ? ` poster="${esc(c.poster)}"` : ''}${c.w ? ` width="${c.w}" height="${c.h}"` : ''}>${c.webm ? `<source src="${esc(c.webm)}" type="video/webm">` : ''}<source src="${esc(c.mp4)}" type="video/mp4"></video>${c.legenda ? `<figcaption>${c.legenda}</figcaption>` : ''}</figure>`
    : c.tipo === 'lista' ? `<ul class="lista">${c.itens.map(i => `<li><b>${esc(i[0])}</b>${i[1] ? `<span>${i[1]}</span>` : ''}</li>`).join('')}</ul>`
    : c.tipo === 'cuidados' ? `<ul class="cuidados">${c.itens.map(i => `<li><i>!</i><div><b>${esc(i[0])}</b><span>${i[1]}</span></div></li>`).join('')}</ul>` : '';
  const secao = (s, si) => `<section class="sec${s.compacto ? ' compacto' : ''}" id="${esc(s.id || 's' + si)}">${s.selo ? `<small>${esc(s.selo)}</small>` : ''}${s.titulo ? `<h2>${s.titulo}</h2>` : ''}${s.apoio ? `<p>${s.apoio}</p>` : ''}
    ${s.modo ? `<div class="modo">${s.modo}</div>` : ''}
    ${s.abas ? `<div class="abas" role="tablist">${s.abas.map((a, ai) => `<button role="tab" type="button" data-sec="${si}" data-aba="${ai}">${esc(a.nome)}</button>`).join('')}</div>
      ${s.abas.map((a, ai) => `<div class="grupo" data-sec="${si}" data-g="${ai}">${a.apoio ? `<p class="grupo-a">${a.apoio}</p>` : ''}${a.itens.map(c => bloco(c, s)).join('')}</div>`).join('')}`
      : (s.itens || []).map(c => bloco(c, s)).join('')}
    ${s.fim ? `<div class="aviso">${s.fim}</div>` : ''}</section>`;

  const indice = secoes.filter(s => s.id && (s.nav || s.selo));
  const rotuloPdf = G.pdfRotulo || (todos.length ? `Baixar todos os ${plural(T)} em PDF` : 'Baixar este guia em PDF');
  $('#tela').innerHTML = `
    <section class="hero"><small>${esc(G.selo)}</small><h1>${G.titulo}</h1><p>${G.apoio}</p>
      ${G.fatos ? `<ul class="fatos">${G.fatos.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
      ${G.pdf ? `<a class="bt bt-2 pdf" href="${esc(G.pdf)}" download><span aria-hidden="true">↓</span> ${esc(rotuloPdf)}</a>` : ''}</section>
    ${indice.length >= 2 ? `<nav class="indice" aria-label="Nesta página">${indice.map(s => `<a href="#${esc(s.id)}">${esc(s.nav || s.selo)}</a>`).join('')}</nav>` : ''}
    ${G.exemplo ? `<section class="sec"><small>${esc(G.exemplo.selo || 'Resultado real')}</small><h2>${G.exemplo.titulo}</h2>${figura(G.exemplo, 'exemplo')}</section>` : ''}
    ${secoes.map(secao).join('')}
    ${G.lugares ? `<section class="sec"><small>${esc(G.lugares.selo)}</small><h2>${G.lugares.titulo}</h2>${bloco({ tipo: 'lista', itens: G.lugares.itens })}</section>` : ''}
    ${G.cuidados ? `<section class="sec"><small>${esc(G.cuidados.selo)}</small><h2>${G.cuidados.titulo}</h2>${G.cuidados.apoio ? `<p>${G.cuidados.apoio}</p>` : ''}${bloco({ tipo: 'cuidados', itens: G.cuidados.itens })}</section>` : ''}
    ${G.fontes ? `<section class="sec"><small>Fontes</small><h2>De onde saiu cada informação</h2>
      <ul class="fontes">${G.fontes.map(f => `<li><a href="${esc(f[1])}" target="_blank" rel="noopener">${esc(f[0])}</a>${f[2] ? ' ' + esc(f[2]) : ''}</li>`).join('')}</ul></section>` : ''}
    ${G.frase ? `<p class="frase">“${esc(G.frase)}”</p>` : ''}
    <section class="fecho"><div><b>Serviu para você?</b><span>Mande para alguém que também vai usar.</span></div><button class="bt bt-2" type="button" data-enviar>Enviar</button></section>
    <div id="mais"><a class="mais" href="/#guias"><small>Veja também</small><b>Todos os guias gratuitos de ChatGPT e Claude ›</b></a></div>`;

  /* Caminho de volta para a página central: nome no topo, três guias no fim e redes no rodapé */
  const barra = $('.barra');
  if (barra) barra.innerHTML = '<a href="/"><span aria-hidden="true">‹</span>&nbsp;Bruno Perobelli · todos os guias</a><span>Guia gratuito</span>';
  const rodape = $('.rodape');
  if (rodape) rodape.innerHTML = `<p>Os guias novos saem primeiro nas minhas redes.</p>
    <div class="redes"><a class="bt bt-2" href="${REDES.instagram}" target="_blank" rel="noopener">Instagram</a><a class="bt bt-2" href="${REDES.tiktok}" target="_blank" rel="noopener">TikTok</a><a class="bt bt-2" href="${REDES.youtube}" target="_blank" rel="noopener">YouTube</a></div>
    <a class="inicio" href="/">Página inicial · todos os guias ›</a>
    <small>Guia gratuito · Bruno Perobelli · IA do jeito simples</small>`;
  /* ícone da aba: o mesmo da página inicial, em todo guia que não trouxer o seu */
  if (!document.querySelector('link[rel~="icon"]')) { const ic = document.createElement('link'); ic.rel = 'icon'; ic.href = '/img/bruno-instagram.webp'; document.head.appendChild(ic); }
  const lista = document.createElement('script'); lista.src = '/padrao/guias.js?v=5';
  lista.onload = () => {
    const todosG = window.GUIAS || [], aqui = location.pathname.split('/').filter(Boolean)[0];
    const eu = todosG.find(g => g.slug === aqui), outros = todosG.filter(g => g.slug !== aqui);
    const noTema = (g, k) => g.tema === k || (g.temas || []).includes(k), vistos = mem.ler('guias-vistos') || {};
    /* dois dos mais fortes (window.FORTES) e um do mesmo assunto; de preferência, os que a pessoa ainda não abriu */
    const novo = g => !vistos[g.slug], primeiro = l => [...l.filter(novo), ...l.filter(g => !novo(g))];
    const fortes = primeiro((window.FORTES || []).map(s => outros.find(g => g.slug === s)).filter(Boolean));
    const irmaos = primeiro(outros.filter(g => eu && noTema(g, eu.tema)));
    const irmao = irmaos.find(g => !fortes.slice(0, 2).includes(g));
    const ordem = [...fortes.slice(0, 2), ...(irmao ? [irmao] : []), ...fortes, ...irmaos, ...outros];
    const tres = ordem.filter((g, i) => ordem.indexOf(g) === i).slice(0, 3);
    if (!tres.length) return;
    $('#mais').innerHTML = `<section class="outros"><small>Veja também</small>
      ${tres.map(g => `<a href="/${g.slug}/"><b>${esc(g.titulo)}</b><span>${esc(g.itens)} · ${esc(g.ia)}</span><i aria-hidden="true">›</i></a>`).join('')}
      <a class="todos" href="/#guias">Ver todos os guias ›</a></section>`;
  };
  document.head.appendChild(lista);

  if (!todos.length) document.body.classList.add('sem-fixo');
  else {
    const fixo = document.createElement('div'); fixo.className = 'fixo';
    fixo.innerHTML = '<div><button class="bt bt-1" id="prox" type="button"></button><span id="conta"></span><button class="denovo" id="denovo" type="button" hidden>Recomeçar</button></div>';
    document.body.appendChild(fixo);
  }

  let avisoT;
  function aviso(msg) {
    let el = $('#aviso');
    if (!el) { el = document.createElement('div'); el.id = 'aviso'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = msg; el.classList.add('on'); clearTimeout(avisoT); avisoT = setTimeout(() => el.classList.remove('on'), 2600);
  }
  const proximo = () => visiveis().find(c => !feitos.has(c._k));
  const nome = c => !umaSecao || visiveis().length === 1 ? `Copiar ${c._t}` : `Copiar ${c._t} ${c._n}`;
  function pintar() {
    secoes.forEach((s, si) => { if (!s.abas) return; const at = abaAtiva(si);
      $$(`.grupo[data-sec="${si}"]`).forEach(g => g.hidden = +g.dataset.g !== at);
      $$(`[data-aba][data-sec="${si}"]`).forEach(b => { const on = +b.dataset.aba === at; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }); });
    if (!todos.length) return;
    const v = visiveis(), p = proximo();
    todos.forEach(c => { const a = $(`[data-c="${c._k}"]`), f = feitos.has(c._k);
      a.classList.toggle('feito', f); a.classList.toggle('vez', !!p && c._k === p._k);
      const curto = a.classList.contains('igual') && !!a.closest('.compacto');
      $('[data-k]', a).textContent = curto ? (f ? '✓ Copiado' : 'Copiar') : f ? '✓ Copiado. Copiar de novo' : nome(c);
      if (curto) $('[data-k]', a).setAttribute('aria-label', (f ? 'Copiado. Copiar de novo ' : 'Copiar ') + c.texto); });
    $('#prox').textContent = !p ? 'Enviar para alguém' : umaSecao ? nome(p) : `Copiar o próximo ${p._t}`;
    $('#conta').textContent = `${v.filter(c => feitos.has(c._k)).length}/${v.length}`;
    $('#conta').hidden = !p; $('#denovo').hidden = !!p;
  }
  const anotar = () => { if (!AQUI) return; const v = mem.ler('guias-vistos') || {}; const vi = visiveis(); v[AQUI] = { t: Date.now(), f: vi.filter(c => feitos.has(c._k)).length, n: vi.length }; mem.gravar('guias-vistos', v); };
  const guardar = () => { mem.gravar(chave, [...feitos]); mem.gravar(chave + '-abas', abaDe); anotar(); };
  anotar();
  function copiar(c, abrindo) {
    const ok = () => { feitos.add(c._k); guardar(); pintar();
      aviso(abrindo ? 'Abrindo. O texto também foi copiado.' : proximo() ? 'Copiado. Cole na sua IA e volte para o próximo.' : 'Copiado. Agora cole na sua IA.'); };
    const velho = () => { const ta = document.createElement('textarea'); ta.value = c.texto; ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (e) { aviso('Não deu para copiar. Selecione o texto e copie.'); } ta.remove(); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(c.texto).then(ok, velho); else velho();
  }
  $('#tela').addEventListener('click', e => {
    const b = e.target.closest('[data-k]'); if (b) return copiar(todos[+b.dataset.k]);
    if (e.target.closest('[data-enviar]')) return enviar();
    const ab = e.target.closest('[data-abrir]'); if (ab) return copiar(todos[+ab.dataset.abrir], true); /* copia também, para a pessoa colar se a IA abrir vazia */
    const a = e.target.closest('[data-aba]'); if (a) { abaDe[a.dataset.sec] = +a.dataset.aba; guardar(); return pintar(); }
    const v = e.target.closest('.ver'); if (v) { const pre = v.previousElementSibling, ab = pre.classList.toggle('aberto');
      v.textContent = ab ? 'Mostrar menos' : 'Ver o texto inteiro'; v.setAttribute('aria-expanded', ab); }
  });
  /* enviar o guia: a folha de compartilhar do aparelho; onde ela não existe, o WhatsApp */
  function enviar() {
    const url = location.origin + location.pathname, titulo = document.title.split(' | ')[0];
    if (navigator.share) return navigator.share({ title: titulo, text: titulo, url }).catch(() => {});
    window.open('https://wa.me/?text=' + encodeURIComponent(titulo + ' ' + url), '_blank', 'noopener');
  }
  if (todos.length) {
    $('#prox').addEventListener('click', () => { const p = proximo(); if (!p) return enviar();
      copiar(p); $(`[data-c="${p._k}"]`).scrollIntoView({ block: 'center' }); });
    $('#denovo').addEventListener('click', () => { visiveis().forEach(c => feitos.delete(c._k)); guardar(); pintar(); $(`[data-c="${visiveis()[0]._k}"]`).scrollIntoView({ block: 'center' }); });
  }
  pintar();

  /* link direto para uma parte da página (ex.: /pagina/#codigos) */
  if (location.hash.length > 1) { let alvo; try { alvo = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) {}
    if (alvo) { const g = alvo.closest('.grupo[hidden]'); if (g) { abaDe[g.dataset.sec] = +g.dataset.g; pintar(); } setTimeout(() => alvo.scrollIntoView(), 60); } }
})();
