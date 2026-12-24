# Como montar uma página de guia (padrão "Vitrine")

Toda página isca do site usa o mesmo motor: `padrao/guia.css` + `padrao/guia.js`.
A página só define o conteúdo em `window.GUIA`. Modelo completo e comentado: `configurar-chatgpt/index.html`.
Modelo curto (só comandos em sequência): `chatgpt-dinheiro-esquecido/index.html`.

## Casca da página (copie igual, troque só o que está em MAIÚSCULAS)

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>TITULO SEM ENFEITE | Bruno Perobelli</title>
<meta name="description" content="UMA OU DUAS FRASES, ATÉ 160 LETRAS">
<meta property="og:title" content="TITULO SEM ENFEITE">
<meta property="og:description" content="UMA FRASE CURTA">
<meta property="og:type" content="website">
<meta property="og:image" content="https://bperobelli.com.br/img/og.jpg">
<meta name="theme-color" content="#f6f1e8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700;800&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/padrao/guia.css?v=4">
</head>
<body>
<div class="pagina">
  <header class="barra"><a href="/">Bruno Perobelli</a><span>Guia gratuito</span></header>
  <main id="tela"></main>
  <footer class="rodape"><a class="bt bt-2" href="https://www.instagram.com/bperobelli/" target="_blank" rel="noopener">Seguir @bperobelli</a></footer>
</div>
<script>
window.GUIA = { ... };
</script>
<script src="/padrao/guia.js?v=4"></script>
</body>
</html>
```

A barra do topo (volta para a página inicial), o rodapé com as redes e o "Veja também" são montados pelo `guia.js`.
Não escreva CSS nem JavaScript próprios na página. Se o conteúdo não couber no formato, avise em vez de improvisar.

## Campos de `window.GUIA`

| Campo | O que é |
|---|---|
| `selo` | Etiqueta pequena acima do título. A IA usada: `'ChatGPT'`, `'Claude'`, `'ChatGPT e Claude'`, ou o tema. |
| `termo` | Palavra usada nos botões de copiar: `'comando'` (padrão), `'prompt'`, `'código'`, `'pedido'`. |
| `titulo` | Título grande. Curto. Pode ter UM trecho em `<i>…</i>` (fica roxo e itálico). Termina com ponto. |
| `apoio` | Uma ou duas frases abaixo do título. |
| `fatos` | Três etiquetas curtas, ex.: `['7 prompts', 'Funciona no plano gratuito', 'Leva 5 minutos']`. Só fatos que estão na página. |
| `pdf` | Nome do arquivo PDF na pasta da página (`'nome-curto-bperobelli.pdf'`). Ver "PDF" abaixo. |
| `pdfRotulo` | (opcional) texto do botão do PDF, se o padrão não servir. |
| `exemplo` | (opcional) `{titulo, img, w, h, alt, legenda}`: imagem de resultado real logo abaixo do topo. Só se a página antiga já tinha a imagem. |
| `secoes` | Lista de seções, na ordem em que aparecem. Ver abaixo. |
| `lugares` | (opcional) `{selo, titulo, itens: [['Nome', 'frase'], …]}`: grade de cartõezinhos informativos. |
| `cuidados` | (opcional) `{selo, titulo, apoio, itens: [['Nome', 'frase'], …]}`: lista de alertas. |
| `fontes` | (opcional) `[['Nome da fonte', 'https://…', 'observação'], …]`. |
| `frase` | (opcional) frase final em destaque, sem aspas (o motor põe). |

### Seção (`secoes[i]`)

```js
{ id: 'prompts',            // âncora (#prompts). Obrigatório. Preserve os ids que a página antiga usava em links.
  nav: 'Os prompts',        // nome curto no índice de botões do topo (até ~18 letras)
  selo: 'Prompts prontos',  // etiqueta pequena
  titulo: 'Cole direto no ChatGPT',
  apoio: 'Uma frase.',      // opcional
  modo: '<b>Antes de colar:</b> …', // opcional, caixa de aviso antes dos cartões
  termo: 'código',          // opcional, troca o termo só nesta seção
  numerar: false,           // opcional: esconde a bolinha com número (listas sem ordem, como ferramentas)
  compacto: true,           // opcional: cartões menores, para listas longas de códigos curtos (20+)
  itens: [ … ],             // cartões e blocos
  // OU, para caminhos alternativos (ex.: ChatGPT x Claude, celular x computador):
  abas: [ { nome: 'No ChatGPT', apoio: '…', itens: [ … ] }, { nome: 'No Claude', itens: [ … ] } ],
  fim: 'Observação final da seção (HTML simples).' }
```

### Cartão (item sem `tipo`)

```js
{ titulo: 'Descubra minhas habilidades ocultas', // obrigatório, texto puro
  rotulo: 'Dia 1 · Google',   // opcional, etiqueta pequena acima do título
  caminho: ['Configurações', 'Personalização'],  // opcional, caminho de menus
  desc: 'Frase ou HTML simples (<p>, <ul><li>, <b>, <a>, <code>).', // opcional
  img: { src: 'img/x.webp', w: 800, h: 400, alt: '…', legenda: '…' }, // opcional (ou imgs: [ … ])
  antes: 'Aviso curto antes do texto (ex.: troque o que está entre colchetes).', // opcional
  texto: 'O texto que a pessoa copia, IGUAL ao original, com quebras de linha \n',  // opcional: se existir, o cartão ganha botão de copiar
  depois: 'Observação curta depois do botão.',  // opcional
  tags: ['~45 min', 'Sem código'],              // opcional
  url: 'https://…', botao: 'Acessar curso',     // opcional: botão de link
  id: 'modelo-base' }                           // opcional: âncora própria
```

Um cartão com `texto` é um comando/prompt para copiar. Sem `texto`, é um passo ou um item de lista (curso, ferramenta).
Um cartão pode ter `texto` e `url` juntos (ferramenta com prompt de exemplo).
Se um item tem vários prompts, cada prompt vira um cartão, com `rotulo` dizendo de quem é.

### Blocos (itens com `tipo`)

```js
{ tipo: 'titulo', rotulo: 'Etapa 1', titulo: 'Suas fotos', desc: 'opcional', id: 'opcional' } // subtítulo dentro da seção
{ tipo: 'texto', html: '<p>Parágrafo explicativo.</p>' }
{ tipo: 'aviso', html: '<b>Atenção:</b> …' }
{ tipo: 'imagem', src: 'img/x.webp', w: 800, h: 400, alt: '…', legenda: '…' }
{ tipo: 'video', mp4: 'img/x.mp4', webm: 'img/x.webm', poster: 'img/x.jpg', w: 720, h: 1280, legenda: '…' }
{ tipo: 'lista', itens: [['Nome', 'frase'], …] }      // grade 2 em 2 de cartõezinhos
{ tipo: 'cuidados', itens: [['Nome', 'frase'], …] }   // lista com "!"
```

## Regras de conteúdo

1. **O que a pessoa veio buscar vem primeiro.** Se o vídeo prometeu prompts, a primeira seção são os prompts. Explicação ("como usar", "o que você recebe") vem depois, curta.
2. **Texto de copiar é sagrado.** Prompt, comando e código ficam idênticos ao original (sem aspas em volta). Não resuma, não "melhore".
3. **Links e imagens são preservados.** Todo link externo e toda imagem da página antiga continuam na nova.
4. **Nada inventado.** Nenhum número, exemplo, promessa ou recurso que não estivesse na página antiga.
5. **Voz do Bruno**: frases curtas, simples, diretas, segunda pessoa ("você"). Sem travessão (—). Sem construções do tipo "não é X, é Y" / "não X, mas Y". Sem jargão e sem palavras de IA ("desbloqueie", "potencialize", "mergulhe", "jornada", "revolucione", "poderoso"). Sem emoji.
6. **Nada de data ou "último vídeo"** nos títulos. Sem venda e sem captura de e-mail.
7. **Celular primeiro**: títulos curtos, parágrafos de até 3 linhas, no máximo ~6 seções.
8. Em strings JavaScript use aspas simples e escape `\'`; quebras de linha do texto de copiar viram `\n`. Use aspas curvas “ ” no texto visível.

## PDF

Toda página de guia tem PDF (menos a página de 246 comandos). Depois de escrever a página:

```bash
node padrao/gerar-pdf.mjs <pasta-da-pagina> <endereço-sem-barras>
```

O arquivo sai com o nome que está em `GUIA.pdf`, dentro da pasta. Mudou o conteúdo, gere de novo.

## Página nova = linha nova na página central

A página inicial (`/index.html`) lista os guias a partir de `padrao/guias.js`.
**Toda página nova precisa de uma linha no topo de `GUIAS`**, com `slug`, `titulo`, `frase`, `palavra` (a do vídeo), `tema`, `ia`, `itens`, `num`, `data`.
Sem essa linha a página não aparece na central nem no "Veja também" dos outros guias.

## Conferência antes de publicar (duas checagens)

1. `python3 padrao/conferir.py <slug>`: compara com a cópia em `_antigas/<slug>/` (todo texto de copiar e todo link continuam na página nova) e aponta travessão e campos faltando.
2. Abrir no celular (375 px): sem rolagem de lado, sem erro no console, imagens carregando, botões de copiar funcionando.
