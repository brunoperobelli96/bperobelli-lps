/* Padrão "Vitrine" — páginas de guia. Cada página define window.GUIA e este arquivo monta a tela.
   GUIA.comandos = lista simples, ou GUIA.grupos = [{nome, apoio, comandos}] (etapas em sequência).
   GUIA.abas = true faz dos grupos caminhos alternativos (ex.: "No ChatGPT" / "No Claude"). */
(function () {
  const G = window.GUIA, $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const T = G.termo || 'comando', Ts = T + 's';
  const grupos = G.grupos || [{ comandos: G.comandos }];
  const todos = [];
  grupos.forEach((g, gi) => g.comandos.forEach((c, i) => todos.push({ ...c, gi, k: todos.length, n: G.abas ? i + 1 : todos.length + 1 })));
  const chave = 'guia-' + location.pathname;
  let feitos, aba = 0;
  try { feitos = new Set(JSON.parse(sessionStorage.getItem(chave) || '[]')); aba = +sessionStorage.getItem(chave + '-aba') || 0; } catch (e) { feitos = new Set(); }
  const visiveis = () => G.abas ? todos.filter(c => c.gi === aba) : todos;

  const cartao = c => `<article class="cmd" id="c${c.k}"><div class="cmd-topo"><span class="cmd-n">${c.n}</span><h3>${esc(c.titulo)}</h3></div>
    ${c.desc ? `<p class="cmd-desc">${c.desc}</p>` : ''}${c.antes ? `<p class="cmd-antes">${c.antes}</p>` : ''}<pre>${esc(c.texto)}</pre>
    <button class="bt bt-1" data-k="${c.k}"></button>${c.depois ? `<p class="cmd-depois">${c.depois}</p>` : ''}</article>`;

  $('#tela').innerHTML = `
    <section class="hero"><small>${esc(G.selo)}</small><h1>${G.titulo}</h1><p>${G.apoio}</p>
      <ul class="fatos">${G.fatos.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
      ${G.pdf ? `<a class="bt bt-2 pdf" href="${G.pdf}" download>↓ Baixar todos os ${Ts} em PDF</a>` : ''}</section>
    ${G.exemplo ? `<section class="sec"><small>Resultado real</small><h2>${G.exemplo.titulo}</h2>
      <figure class="exemplo"><img src="${G.exemplo.img}" alt="${esc(G.exemplo.alt)}" width="${G.exemplo.w}" height="${G.exemplo.h}"><figcaption>${G.exemplo.legenda}</figcaption></figure></section>` : ''}
    <section class="sec" id="comandos"><small>${visiveis().length} ${visiveis().length > 1 ? Ts : T}</small><h2>${G.comandosTitulo}</h2><p>${G.comandosApoio}</p>
      ${G.modo ? `<div class="modo">${G.modo}</div>` : ''}
      ${G.abas ? `<div class="abas" role="tablist">${grupos.map((g, i) => `<button role="tab" data-aba="${i}">${esc(g.nome)}</button>`).join('')}</div>` : ''}
      ${grupos.map((g, gi) => `<div class="grupo" data-g="${gi}">
        ${g.nome && !G.abas ? `<h3 class="grupo-t"><span>Etapa ${gi + 1}</span>${esc(g.nome)}</h3>` : ''}${g.apoio ? `<p class="grupo-a">${g.apoio}</p>` : ''}
        ${todos.filter(c => c.gi === gi).map(cartao).join('')}${g.extra ? `<div class="aviso">${g.extra}</div>` : ''}</div>`).join('')}
      ${G.nota ? `<div class="aviso">${G.nota}</div>` : ''}</section>
    ${G.lugares ? `<section class="sec"><small>${esc(G.lugares.selo)}</small><h2>${G.lugares.titulo}</h2>
      <ul class="lista">${G.lugares.itens.map(i => `<li><b>${esc(i[0])}</b><span>${esc(i[1])}</span></li>`).join('')}</ul></section>` : ''}
    ${G.cuidados ? `<section class="sec"><small>${esc(G.cuidados.selo)}</small><h2>${G.cuidados.titulo}</h2>${G.cuidados.apoio ? `<p>${G.cuidados.apoio}</p>` : ''}
      <ul class="cuidados">${G.cuidados.itens.map(i => `<li><i>!</i><div><b>${esc(i[0])}</b><span>${i[1]}</span></div></li>`).join('')}</ul></section>` : ''}
    ${G.fontes ? `<section class="sec"><small>Fontes</small><h2>De onde saiu cada informação</h2>
      <ul class="fontes">${G.fontes.map(f => `<li><a href="${f[1]}" target="_blank" rel="noopener">${esc(f[0])}</a>${f[2] ? ' ' + esc(f[2]) : ''}</li>`).join('')}</ul></section>` : ''}
    ${G.frase ? `<p class="frase">“${esc(G.frase)}”</p>` : ''}
    <a class="mais" href="/100-comandos-slash-gpt/"><small>Veja também</small><b>Mais de 240 comandos secretos do ChatGPT e do Claude, com exemplo ›</b></a>`;

  const fixo = document.createElement('div'); fixo.className = 'fixo';
  fixo.innerHTML = '<div><button class="bt bt-1" id="prox"></button><span id="conta"></span></div>';
  document.body.appendChild(fixo);

  let avisoT;
  function aviso(msg) {
    let el = $('#aviso');
    if (!el) { el = document.createElement('div'); el.id = 'aviso'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = msg; el.classList.add('on'); clearTimeout(avisoT); avisoT = setTimeout(() => el.classList.remove('on'), 2600);
  }
  const proximo = () => visiveis().find(c => !feitos.has(c.k));
  function pintar() {
    const v = visiveis(), p = proximo(), um = v.length === 1;
    if (G.abas) {
      document.querySelectorAll('.grupo').forEach(g => g.hidden = +g.dataset.g !== aba);
      document.querySelectorAll('[data-aba]').forEach(b => { const on = +b.dataset.aba === aba; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    }
    todos.forEach(c => { const a = $('#c' + c.k), f = feitos.has(c.k);
      a.classList.toggle('feito', f); a.classList.toggle('vez', !!p && c.k === p.k);
      $('.bt', a).textContent = f ? '✓ Copiado. Copiar de novo' : um ? `Copiar ${T}` : `Copiar ${T} ${c.n}`; });
    $('#prox').textContent = !p ? 'Tudo copiado. Recomeçar' : um ? `Copiar ${T}` : `Copiar ${T} ${p.n}`;
    $('#conta').textContent = `${v.filter(c => feitos.has(c.k)).length}/${v.length}`;
  }
  const guardar = () => { try { sessionStorage.setItem(chave, JSON.stringify([...feitos])); sessionStorage.setItem(chave + '-aba', aba); } catch (e) {} };
  function copiar(c) {
    const ok = () => { feitos.add(c.k); guardar(); pintar();
      aviso(proximo() ? `Copiado. Cole na sua IA e volte para o próximo.` : 'Copiado. Agora cole na sua IA.'); };
    const velho = () => { const ta = document.createElement('textarea'); ta.value = c.texto; ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (e) { aviso('Não deu para copiar. Selecione o texto e copie.'); } ta.remove(); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(c.texto).then(ok, velho); else velho();
  }
  $('#tela').addEventListener('click', e => {
    const b = e.target.closest('[data-k]'); if (b) return copiar(todos[+b.dataset.k]);
    const a = e.target.closest('[data-aba]'); if (a) { aba = +a.dataset.aba; guardar(); pintar(); }
  });
  $('#prox').addEventListener('click', () => { const p = proximo();
    if (!p) { visiveis().forEach(c => feitos.delete(c.k)); guardar(); pintar(); $('#comandos').scrollIntoView(); return; }
    copiar(p); $('#c' + p.k).scrollIntoView({ block: 'center' }); });
  pintar();
})();
