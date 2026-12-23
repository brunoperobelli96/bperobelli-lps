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
const limpo = s => String(s || '').replace(/<[^>]+>/g, '');
const T = G.termo || 'comando';
const grupos = G.grupos || [{ comandos: G.comandos }];
let n = 0;
const corpo = grupos.map((g, gi) => {
  if (G.abas) n = 0;
  return `${g.nome ? `<h2>${G.abas ? '' : `Etapa ${gi + 1}: `}${esc(g.nome)}</h2>` : ''}` + g.comandos.map(c => `<div class="c"><h3><b>${++n}</b>${esc(c.titulo)}</h3>
    ${c.antes ? `<p class="antes">${esc(limpo(c.antes))}</p>` : ''}<pre>${esc(c.texto)}</pre></div>`).join('');
}).join('');
const doc = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>${esc(limpo(G.titulo))}</title>
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;700;800&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet">
<style>@page{size:A4;margin:20mm 18mm}*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Figtree',Helvetica,Arial,sans-serif;color:#1b1530;font-size:11pt;line-height:1.5}
.topo{font-size:9pt;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#5b2be0}
h1{font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:30pt;line-height:1.05;margin:8pt 0 10pt}
.apoio{color:#584f6e;font-size:12pt}.modo{margin-top:14pt;padding:10pt 12pt;border-left:3pt solid #5b2be0;background:#f6f1e8;font-size:10.5pt}
h2{font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:18pt;margin:22pt 0 2pt;break-after:avoid}
.c{margin-top:16pt;break-inside:avoid}h3{font-size:12.5pt;display:flex;gap:8pt;align-items:center}
h3 b{flex:none;width:20pt;height:20pt;border-radius:50%;background:#1b1530;color:#fff;font-size:10pt;display:grid;place-items:center}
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
execFileSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--virtual-time-budget=10000', `--print-to-pdf=${saida}`, 'file://' + tmp], { stdio: 'ignore' });
console.log('PDF:', saida);
