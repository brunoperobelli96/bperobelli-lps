# Como montar uma página de guia (padrão "Vitrine")

Toda página isca do site usa o mesmo motor: `padrao/guia.css` + `padrao/guia.js`.
A página só define o conteúdo em `window.GUIA`. Modelo completo: `configurar-chatgpt/index.html`.
Modelo curto (só comandos em sequência, ver "Formato curto"): `chatgpt-dinheiro-esquecido/index.html`.

Os comandos deste manual rodam de dentro da pasta do site (`bperobelli-lps`). "Site servido na máquina" quer dizer
`python3 -m http.server 8765` rodando nessa pasta, com o site em `http://localhost:8765/`.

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
<meta property="og:url" content="https://bperobelli.com.br/SLUG/">
<link rel="canonical" href="https://bperobelli.com.br/SLUG/">
<meta property="og:image" content="https://bperobelli.com.br/img/og.jpg">
<meta name="theme-color" content="#f6f1e8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700;800&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/padrao/guia.css?v=5">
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
<script src="/padrao/guia.js?v=5"></script>
</body>
</html>
```

A barra do topo (volta para a página inicial), o rodapé com as redes e o "Veja também" são montados pelo `guia.js`.
O `guia.js` também monta, sozinho: o bloco "Serviu para você?" (enviar o guia para alguém), o botão fixo que vira
"Enviar para alguém" quando tudo foi copiado, e a memória da página (o que a pessoa já copiou e os guias que abriu ficam
guardados no aparelho dela, em `localStorage`; a central usa isso para mostrar "Você abriu por último").
Troque SLUG pelo nome da pasta nas duas linhas do endereço oficial (`og:url` e `canonical`).
Embaixo de cada texto de copiar aparece "ou abra já escrito no ChatGPT ou no Claude" (as IAs vêm do `selo`). O motor esconde
esse link sozinho em página com selo de Claude Code, Cowork ou Claude Design, em página com comando de terminal, em códigos
curtos e em links. Se os prompts de uma página não são para o chat do ChatGPT ou do Claude, ponha `abrir: false` no `GUIA`.
Não escreva CSS nem JavaScript próprios na página. Se o conteúdo não couber no formato, avise em vez de improvisar.

## Campos de `window.GUIA`

| Campo | O que é |
|---|---|
| `selo` | Etiqueta pequena acima do título. A IA usada: `'ChatGPT'`, `'Claude'`, `'ChatGPT e Claude'`, ou o tema. |
| `termo` | Palavra usada nos botões de copiar: `'comando'` (padrão), `'prompt'`, `'código'`, `'pedido'`. |
| `titulo` | Título grande. Curto. Pode ter UM trecho em `<i>…</i>` (fica roxo e itálico). Termina com ponto. |
| `apoio` | Uma ou duas frases abaixo do título. |
| `fatos` | Até três etiquetas curtas, ex.: `['7 prompts', 'Funciona no plano gratuito', 'Leva 5 minutos']`. Só fatos que estão na página. |
| `pdf` | Nome do arquivo PDF na pasta da página (`'nome-curto-bperobelli.pdf'`). Ver "PDF" abaixo. |
| `pdfRotulo` | (opcional) texto do botão do PDF, se o padrão não servir. |
| `exemplo` | (opcional) `{titulo, img, w, h, alt, legenda}`: imagem de resultado real logo abaixo do topo. Só resultado de verdade, tirado da própria IA; nunca montado. |
| `secoes` | Lista de seções, na ordem em que aparecem. Ver abaixo. |
| `lugares` | (opcional) `{selo, titulo, itens: [['Nome', 'frase'], …]}`: grade de cartõezinhos informativos. |
| `cuidados` | (opcional) `{selo, titulo, apoio, itens: [['Nome', 'frase'], …]}`: lista de alertas. |
| `fontes` | (opcional) `[['Nome da fonte', 'https://…', 'observação'], …]`. |
| `frase` | (opcional) frase final em destaque, sem aspas (o motor põe). |

### Seção (`secoes[i]`)

```js
{ id: 'prompts',            // âncora (#prompts). Obrigatório. Em página que já existe, mantenha os ids: há links apontando para eles.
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

### Formato curto (só comandos em sequência)

Quando a página é uma lista só de comandos, estes campos entram no lugar de `secoes`. O motor monta com eles uma seção
única, com a âncora `#comandos` e a contagem na etiqueta ("3 comandos").

```js
comandosTitulo: 'Copie na ordem, na mesma conversa',  // título da seção
comandosApoio: 'Uma frase.',                          // opcional
modo: '<b>Antes de colar:</b> …',                     // opcional, caixa de aviso antes dos cartões
comandos: [ { titulo: '…', desc: '…', texto: '…' } ], // cartões, iguais aos de uma seção
nota: 'Observação final (HTML simples).',             // opcional
// OU, no lugar de `comandos`, os comandos separados em etapas:
grupos: [ { nome: 'Etapa', apoio: 'opcional', comandos: [ … ], extra: 'Aviso no fim da etapa (opcional).' } ],
```

Os outros campos de `GUIA` (`selo`, `titulo`, `apoio`, `fatos`, `pdf`, `exemplo`, `lugares`, `cuidados`, `fontes`) valem igual.
Se a página precisa de mais de uma seção, use `secoes`.

## Regras de conteúdo

1. **O que a pessoa veio buscar vem primeiro.** Se o vídeo prometeu prompts, a primeira seção são os prompts. Explicação ("como usar", "o que você recebe") vem depois, curta.
2. **Texto de copiar é sagrado.** Prompt, comando e código ficam idênticos ao original (sem aspas em volta). Não resuma, não "melhore".
3. **Links e imagens são preservados.** Em página que já existe, todo link externo e toda imagem continuam nela depois da mudança.
4. **Nada inventado.** Nenhum número, exemplo, promessa ou recurso que não esteja no conteúdo de origem: a própria página, quando ela já existe, ou o material que o Bruno mandou, em página nova.
5. **Voz do Bruno**: frases curtas, simples, diretas, segunda pessoa ("você"). Sem travessão (—). Sem construções do tipo "não é X, é Y" / "não X, mas Y". Sem jargão e sem palavras de IA ("desbloqueie", "potencialize", "mergulhe", "jornada", "revolucione", "poderoso"). Sem emoji.
6. **Nada de data ou "último vídeo"** nos títulos. Sem venda e sem captura de e-mail.
7. **Celular primeiro**: títulos curtos, parágrafos de até 3 linhas, no máximo ~6 seções.
8. Em strings JavaScript use aspas simples e escape `\'`; quebras de linha do texto de copiar viram `\n`. Use aspas curvas “ ” no texto visível.

## PDF

Toda página de guia tem PDF (menos a página de comandos, `100-comandos-slash-gpt`, que é a página única de todos os comandos: comando novo entra em `dados.js` dela, nunca numa lista separada). Depois de escrever a página:

```bash
node padrao/gerar-pdf.mjs <pasta-da-pagina> <endereço-sem-barras>
```

O arquivo sai com o nome que está em `GUIA.pdf`, dentro da pasta. Mudou o conteúdo, gere de novo.

## Fechamento obrigatório: alimentar a página central

A página inicial (`/index.html`) e o "Veja também" de cada guia leem tudo de `padrao/guias.js`. A página só está pronta quando a central sabe dela. **Este passo vem sempre com a página já escrita e antes do mapa do site, da imagem de compartilhamento e das checagens**, em página nova e em página alterada.

### Página nova

Ponha uma linha no topo de `GUIAS`, logo abaixo dos quatro com `destaque: true` (o mais novo aparece primeiro):

```js
{ slug: 'pasta-da-pagina', titulo: 'Título curto, sem ponto final',
  frase: 'Uma frase do que a pessoa leva.',
  palavra: 'PALAVRA', tema: 'trabalho', ia: 'ChatGPT', itens: '7 prompts', num: '7', busca: 'OUTRAS PALAVRAS' },
```

Como preencher, lendo a própria página (`window.GUIA`), sem inventar:

- `titulo` e `frase`: saem do `titulo` e do `apoio` da página, encurtados. Mesma promessa, mesma voz.
- `palavra`: a palavra que o vídeo manda comentar. Se a mesma página atende mais de um vídeo, as outras palavras vão em `busca`.
- `tema`: uma das chaves de `TEMAS` (no topo do arquivo). Escolha pelo que a pessoa quer resolver, não pela ferramenta. Tema novo só com o OK do Bruno.
- `temas` (opcional): outros assuntos em que o guia também deve aparecer, ex.: `temas: ['aprender']`. O guia entra na contagem e no filtro dos dois assuntos. Use pouco, só quando a pessoa procuraria o guia nos dois lugares.
- `destaque: true`: só nos quatro do "Comece por aqui". Quem decide quais são é o Bruno.
- `ia`: `'ChatGPT'`, `'Claude'`, `'ChatGPT e Claude'` ou vazio (lista de cursos, por exemplo). Igual ao `selo` da página.
- `itens` e `num`: contados na página (`'7 prompts'`, `'15 cursos'`). Têm de bater com os `fatos` e com o que a página entrega.
- `busca`: sinônimos e nomes que a pessoa digitaria e que não estão no título (ex.: `'EXCEL TABELA'`).

Antes de criar a página, procure na lista um guia com o mesmo tema e a mesma promessa. Se existir, a regra é juntar: o conteúdo novo entra na página que já existe e a palavra nova entra em `busca`. Duas páginas quase iguais confundem quem chega.

### Página alterada

Mudou o título, a promessa ou a quantidade de itens? Acerte a linha dela em `guias.js` na mesma hora. A linha não muda de lugar.

### Comando ou código novo

Não vira página. Entra em `100-comandos-slash-gpt/dados.js`, a página única dos comandos. Antes de pôr, procure pelo nome e pelo que ele faz: se já existe um comando que faz a mesma coisa, fica um nome só e o outro entra no campo `k` do que ficou (a busca e o link direto acham pelos dois). Depois acerte `itens` e `num` da linha `100-comandos-slash-gpt` em `guias.js` e suba o número de `dados.js?v=` no `index.html` dela.

### Conferir que a central recebeu

1. `python3 padrao/conferir.py <slug>` acusa erro se a página não tem linha em `guias.js`, se falta campo ou se o tema não existe, e avisa se o número da central é diferente do da página. Na página de comandos, confere o total, os repetidos e as imagens.
2. Com o site servido na máquina, abra `/?q=PALAVRA`: o guia tem de aparecer na busca da página inicial. Abra também a página inicial sem busca e veja o guia novo no topo da lista.
3. Depois de publicar, repita o `/?q=PALAVRA` no endereço de verdade.

Página que não é guia (parceria, kit) fica fora de `guias.js` de propósito e entra na lista `OUTRAS` do `404.html`.

## Mapa do site (Google)

Depois de pôr a página na central, rode `python3 padrao/mapa.py`. Ele reescreve `sitemap.xml` e `robots.txt` a partir do
`guias.js` e avisa se alguma página ficou sem o endereço oficial. Com `--acertar`, ele mesmo põe as duas linhas.

## Imagem de compartilhamento (a que aparece no WhatsApp e no direct)

Cada guia tem a sua, em `img/capas/<slug>.jpg` (1200 x 630): foto do Bruno, quantidade e IA, título e frase. Tudo sai do
`guias.js`; o trecho em itálico vem do `<i>` do título da página. Depois de pôr a página na central, rode
`node padrao/capas.mjs <slug>`: ele desenha a imagem e troca a linha `og:image` da página (a casca nasce apontando para a
imagem geral, `img/og.jpg`, e a checagem 1 reprova enquanto ela não for trocada). Mudou o título, a frase ou a quantidade
no `guias.js`? Rode de novo para a página. Sem nome de pasta, ele refaz todas. Página com imagem própria (a de comandos)
fica como está. Precisa do Google Chrome instalado e de internet (para as letras).

## Conferência antes de publicar (duas checagens)

1. `python3 padrao/conferir.py <slug>`: compara com a cópia em `_antigas/<slug>/index.html` (todo texto de copiar e todo link continuam na página) e aponta travessão e campos faltando. Página nova não tem cópia: ele avisa e confere o resto.
2. Tela de celular: com o site servido na máquina (porta 8765), abrir `/_ferramentas/checar-tela.html?paginas=<slug>,<slug>`. A ferramenta abre cada página em 375 px e confere rolagem de lado, tela montada, texto quebrado, toque menor que 44 px, imagens, PDF, links internos, âncoras e erro de JavaScript. Sem `?paginas=` ela confere todas as páginas de `padrao/guias.js`.

Para conferir tudo de uma vez: `python3 padrao/conferir.py --todas`. Só publica com as duas checagens limpas.

Texto de copiar que o Bruno mandou corrigir (acento, troca de palavra): anote em `padrao/textos-corrigidos.json`, com o motivo. A checagem 1 passa a aceitar só essa correção; qualquer outra diferença continua sendo erro. Antes de mexer, guarde a versão atual em `_antigas/<slug>/index-antes-da-correcao-AAAA-MM-DD.html`, sem apagar o `index.html` que já está lá.

## Outras coisas que o motor aceita

- `pdfAviso` em `GUIA`: frase curta que aparece embaixo do botão do PDF.
- `termo` no cartão: troca a palavra do botão só naquele cartão (por exemplo `termo: 'código'`).
- `compacto: true` na seção, quando o texto de copiar é igual ao título do cartão (listas longas de códigos): o cartão vira uma linha só, com o botão "Copiar" ao lado.
- No PDF entram o título, o texto de copiar, o `depois` e a descrição quando ela traz instrução (lista, passos ou texto longo).

## Link que saiu do ar na origem

Se um site de fora mudou de endereço, troque o link na página e anote o par antigo e novo em `padrao/links-trocados.json`. A checagem 1 passa a aceitar o novo no lugar do antigo.

## Página inicial

`/index.html` é a central: apresentação, os quatro destaques, os assuntos, a lista com busca e as redes. Ela lê tudo de `padrao/guias.js`, então não precisa mexer nela a cada guia novo.
`/?q=palavra` abre a central já com a busca feita. A página inicial antiga e a versão anterior de cada guia ficam em `_antigas/` (o site não serve pastas que começam com `_`).

## Página de erro e auditoria geral

- `404.html` (na raiz) é a página que aparece quando o endereço não existe. Ela usa `padrao/guias.js`: se o endereço só veio com letra trocada (maiúscula no lugar de minúscula, ponto no fim), leva direto para o guia certo; senão, sugere guias parecidos e mostra o botão da página inicial. Página nova fora da lista de guias entra na lista `OUTRAS` dentro dela.
- `_ferramentas/auditar.js` é a conferência geral de tela e navegação, nos tamanhos de celular e de computador. Com o servidor local ligado, abra a página inicial, carregue o arquivo e rode `await AUDITAR(375)` e `await AUDITAR(1280)`. Ela aponta rolagem lateral, imagem quebrada, botão pequeno, letra miúda, página sem volta para a inicial e link interno que não abre.
- O ícone da aba dos guias é posto pelo `guia.js` (o mesmo da página inicial).
