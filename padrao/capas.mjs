// Gera a imagem de compartilhamento (a que aparece quando o link é enviado no WhatsApp ou no direct) de cada guia.
// Sai de padrao/guias.js: foto do Bruno, quantidade e IA, título e frase do guia. Fica em img/capas/<pasta>.jpg (1200 x 630).
// Uso: node padrao/capas.mjs                 gera a de todos os guias e liga cada página à sua imagem
//      node padrao/capas.mjs pasta1 pasta2   só as dessas páginas
//      node padrao/capas.mjs --teste=/uma/pasta [pastas]   só desenha, nessa pasta, sem mexer no site
// Página que já tem imagem própria (og:image diferente da geral e da gerada aqui) fica como está.
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, existsSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://bperobelli.com.br', GERAL = SITE + '/img/og.jpg';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const w = {}; new Function('window', readFileSync(join(RAIZ, 'padrao/guias.js'), 'utf8'))(w);
const TESTE = (process.argv.find(a => a.startsWith('--teste=')) || '').slice(8);
const pedidos = process.argv.slice(2).filter(a => !a.startsWith('--'));
const guias = w.GUIAS.filter(g => !pedidos.length || pedidos.includes(g.slug));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tmp = mkdtempSync(join(tmpdir(), 'capas-'));
const SAIDA = TESTE || join(RAIZ, 'img/capas'); mkdirSync(SAIDA, { recursive: true });

// O trecho em itálico do título vem da própria página (GUIA.titulo), quando ele também está no título da central.
const realce = (g, html) => {
  const m = html.match(/\n\s*titulo:\s*(['"`])((?:\\.|(?!\1).)*)\1/), i = m && m[2].match(/<i>(.*?)<\/i>/);
  const t = esc(g.titulo); if (!i) return t;
  const alvo = esc(i[1].replace(/\\(.)/g, '$1')), p = t.toLowerCase().indexOf(alvo.toLowerCase());
  return p < 0 ? t : t.slice(0, p) + '<i>' + t.slice(p, p + alvo.length) + '</i>' + t.slice(p + alvo.length);
};

// palavra com hífen (raio-x, e-mail, Wi-Fi) não quebra no meio
const junto = t => t.replace(/[^\s<>]+-[^\s<>]+/g, '<span class="junto">$&</span>');

const pagina = (g, titulo) => `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8">
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@500;600;800&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1200px;height:630px;overflow:hidden;background:#f6f1e8;color:#1b1530;font-family:'Figtree',Helvetica,Arial,sans-serif}
.foto{position:absolute;left:70px;top:60px;width:420px;height:510px;border-radius:38px;object-fit:cover}
.txt{position:absolute;left:556px;right:66px;top:60px;bottom:60px;display:flex;flex-direction:column;justify-content:center}
.selo{font-size:21px;font-weight:800;letter-spacing:.13em;text-transform:uppercase;color:#5b2be0;white-space:nowrap}
h1{font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-size:100px;line-height:1.02;letter-spacing:-.01em;margin:20px 0 22px;text-wrap:balance}
h1 i{color:#5b2be0}
.frase{font-size:27px;font-weight:500;line-height:1.32;color:#584f6e;text-wrap:pretty}
.nome{margin-top:30px;font-family:'Instrument Serif',Georgia,serif;font-size:36px;line-height:1}
.nome i{color:#5b2be0}
.junto{white-space:nowrap}
</style></head><body>
<img class="foto" src="file://${join(RAIZ, 'img/bruno.webp')}" alt="">
<div class="txt"><p class="selo">${esc([g.itens, g.ia].filter(Boolean).join(' · '))}</p><h1>${titulo}</h1><p class="frase">${junto(esc(g.frase || ''))}</p><p class="nome">Bruno <i>Perobelli</i></p></div>
<script>
document.fonts.ready.then(() => {
  const h = document.querySelector('h1'), s = document.querySelector('.selo'), t = document.querySelector('.txt');
  let f = 100; while (f > 44 && (t.scrollHeight > t.clientHeight || h.scrollWidth > h.clientWidth)) h.style.fontSize = (f -= 2) + 'px';
  let k = 21; while (k > 14 && s.scrollWidth > t.clientWidth) s.style.fontSize = (k -= .5) + 'px';
  document.title = 'pronto ' + f;
});
</script></body></html>`;

let feitas = 0, puladas = [];
for (const g of guias) {
  const arq = join(RAIZ, g.slug, 'index.html'); if (!existsSync(arq)) { puladas.push(g.slug + ' (sem página)'); continue; }
  let html = readFileSync(arq, 'utf8');
  const minha = `${SITE}/img/capas/${g.slug}.jpg`, og = (html.match(/<meta property="og:image" content="([^"]+)">/) || [])[1];
  if (og && og !== GERAL && og !== minha) { puladas.push(g.slug + ' (tem imagem própria)'); continue; }
  const fonte = join(tmp, g.slug + '.html'), png = join(tmp, g.slug + '.png'), jpg = join(SAIDA, g.slug + '.jpg');
  writeFileSync(fonte, pagina(g, junto(realce(g, html).replace(/(\d) (?=[^<\s])/g, '$1&nbsp;')))); // número não se separa da palavra seguinte
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1200,630',
    `--user-data-dir=${join(tmp, 'chrome')}`, '--virtual-time-budget=8000', `--screenshot=${png}`, 'file://' + fonte], { stdio: 'ignore' });
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '84', png, '--out', jpg], { stdio: 'ignore' });
  // liga a página à imagem dela (e diz o tamanho, para o WhatsApp mostrar grande já no primeiro envio)
  if (!TESTE && og !== minha) {
    html = html.replace(/<meta property="og:image" content="[^"]+">\n(<meta property="og:image:(width|height)"[^\n]*\n)*/,
      `<meta property="og:image" content="${minha}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n`);
    writeFileSync(arq, html);
  }
  feitas++;
}
rmSync(tmp, { recursive: true, force: true });
console.log(`${feitas} imagens em ${TESTE || 'img/capas/'}` + (puladas.length ? `; ficaram como estavam: ${puladas.join(', ')}` : ''));
