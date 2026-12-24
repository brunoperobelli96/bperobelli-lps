// Gera o PDF de uma página de guia a partir do window.GUIA dela.
// Uso: node padrao/gerar-pdf.mjs <pasta-da-pagina> <endereco-final-sem-barras>
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
const [pasta, slug] = process.argv.slice(2);
const html = readFileSync(join(pasta, 'index.html'), 'utf8');
const m = html.match(/window\.GUIA\s*=\s*(\{[\s\S]*?\});\s*<\/script>/);
const G = new Function('return ' + m[1])();
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;' }[c]));
const limpo = s => String(s || '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const limpoLinhas = s => String(s || '').replace(/<\/(p|li|div)>|<br\s*\/?>/g, '\n').replace(/<li>/g, '• ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\n{2,}/g, '\n').trim();
// Em cartão com texto de copiar, a descrição curta ("o que faz") fica fora do PDF; a que traz instrução (lista, passos, texto longo) entra.
const instrucao = d => /<(ol|ul|li|br)\b/i.test(d) || limpo(d).length > 160;
const item = (c, n) => c.tipo === 'titulo' ? `<h2 class="sub">${c.rotulo ? esc(c.rotulo) + ': ' : ''}${esc(c.titulo)}</h2>`
  : c.tipo === 'aviso' || c.tipo === 'texto' ? `<p class="nota">${esc(limpoLinhas(c.html))}</p>`
  : c.tipo === 'lista' || c.tipo === 'cuidados' ? c.itens.map(i => `<p class="nota"><strong>${esc(i[0])}.</strong> ${esc(limpo(i[1]))}</p>`).join('')
  : c.tipo ? '' : `<div class="c"><h3><b>${n}</b><span>${c.rotulo ? `<small>${esc(c.rotulo)}</small>` : ''}${esc(c.titulo)}</span></h3>
    ${c.caminho ? `<p class="desc">${esc(c.caminho.join(' › '))}</p>` : ''}${c.tags && c.tags.length ? `<p class="etq">${esc(c.tags.join(' · '))}</p>` : ''}${c.desc && (c.texto == null || instrucao(c.desc)) ? `<p class="desc">${esc(limpoLinhas(c.desc))}</p>` : ''}
    ${c.antes ? `<p class="antes">${esc(limpo(c.antes))}</p>` : ''}${c.texto != null ? `<pre>${esc(c.texto)}</pre>` : ''}${c.depois ? `<p class="antes">${esc(limpo(c.depois))}</p>` : ''}
    ${c.url ? `<p class="link">${esc(c.botao || 'Abrir')}: <a href="${esc(c.url)}">${esc(c.url)}</a></p>` : ''}</div>`;
const lote = itens => { let n = 0; return itens.map(c => item(c, c.tipo ? 0 : ++n)).join(''); };
let corpo;
if (G.secoes) corpo = G.secoes.map(s => `${s.titulo ? `<h2>${esc(limpo(s.titulo))}</h2>` : ''}${s.apoio ? `<p class="desc">${esc(limpo(s.apoio))}</p>` : ''}${s.modo ? `<div class="modo">${esc(limpo(s.modo))}</div>` : ''}`
  + (s.abas ? s.abas.map(a => `<h2 class="sub">${esc(a.nome)}</h2>` + lote(a.itens)).join('') : lote(s.itens || []))
  + (s.fim ? `<p class="nota">${esc(limpoLinhas(s.fim))}</p>` : '')).join('');
else {
  const grupos = G.grupos || [{ comandos: G.comandos }];
  let n = 0;
  corpo = grupos.map((g, gi) => {
    if (G.abas) n = 0;
    return `${g.nome ? `<h2>${G.abas ? '' : `Etapa ${gi + 1}: `}${esc(g.nome)}</h2>` : ''}` + g.comandos.map(c => item(c, ++n)).join('');
  }).join('');
}
const doc = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>${esc(limpo(G.titulo))}</title>
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;700;800&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet">
<style>@page{size:A4;margin:20mm 18mm}*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Figtree',Helvetica,Arial,sans-serif;color:#1b1530;font-size:11pt;line-height:1.5}
.topo{font-size:9pt;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#5b2be0}
h1{font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:30pt;line-height:1.05;margin:8pt 0 10pt}
.apoio{color:#584f6e;font-size:12pt}.modo{margin-top:14pt;padding:10pt 12pt;border-left:3pt solid #5b2be0;background:#f6f1e8;font-size:10.5pt}
h2{font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:18pt;margin:22pt 0 2pt;break-after:avoid}
.c{margin-top:16pt;break-inside:avoid}h3{font-size:12.5pt;display:flex;gap:8pt;align-items:center}h3 small{display:block;font-size:8pt;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#5b2be0}
.sub{font-size:14pt;margin-top:16pt}.desc{font-size:10pt;color:#584f6e;margin-top:5pt;white-space:pre-line}.nota{font-size:10pt;color:#584f6e;margin-top:10pt;white-space:pre-line}.link{font-size:9.5pt;margin-top:6pt;word-break:break-all}.link a{color:#5b2be0}
h3 b{flex:none;width:20pt;height:20pt;border-radius:50%;background:#1b1530;color:#fff;font-size:10pt;display:grid;place-items:center}
.etq{font-size:9pt;font-weight:700;color:#1b1530;margin-top:5pt}
.antes{font-size:9.5pt;font-weight:600;color:#a8540a;margin-top:6pt}
pre{margin-top:8pt;background:#f1ebdf;border-radius:8pt;padding:11pt 12pt;font-family:'JetBrains Mono',Menlo,monospace;font-size:9.5pt;line-height:1.55;white-space:pre-wrap;word-break:break-word}
.fim{break-before:page;height:250mm;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}
.fim b{font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:44pt}.fim p{color:#584f6e;margin-top:10pt;font-size:12pt}
.fim small{display:block;max-width:120mm;margin-top:60pt;font-size:8.5pt;line-height:1.5;color:#7d7590}</style></head><body>
<div class="topo">@bperobelli · Guia gratuito</div><h1>${esc(limpo(G.titulo))}</h1><p class="apoio">${esc(limpo(G.apoio))}</p>
${G.modo ? `<div class="modo">${esc(limpo(G.modo))}</div>` : ''}${corpo}
<div class="fim"><b>@bperobelli</b><p>Os guias novos saem primeiro no Instagram.</p><p>bperobelli.com.br/${slug}</p>
<small>${esc(G.pdfAviso || 'Material gratuito e independente, feito para ensinar. As respostas da IA mudam de pessoa para pessoa e podem ter erros. Confira as informações importantes em fontes oficiais antes de agir. ChatGPT e Claude são marcas dos seus donos e não têm vínculo com este material.')}</small></div>
</body></html>`;
const tmp = join(mkdtempSync(join(tmpdir(), 'guia-pdf-')), 'pdf.html');
writeFileSync(tmp, doc);
const saida = resolve(pasta, G.pdf);
execFileSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--disable-gpu', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'guia-chrome-'))}`, '--no-pdf-header-footer', '--virtual-time-budget=10000', `--print-to-pdf=${saida}`, 'file://' + tmp], { stdio: 'ignore' });
console.log('PDF:', saida);
