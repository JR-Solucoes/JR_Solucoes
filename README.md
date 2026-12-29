# JR Soluções Dev

Site de divulgação: sites, aplicativos, automações e serviços digitais. HTML, CSS e JavaScript puros, sem instalação.

## Mudar informações

- `config.js`: número do WhatsApp e último dia da promoção. Depois dessa data o site passa a mostrar sozinho o valor normal, R$ 250. Se mudar a data, troque também o "31/01/2027" escrito em `index.html`; se mudar o número, troque também os que aparecem em `index.html`.
- `index.html`: textos, preços, planos e exemplos.
- `style.css`: visual da página principal; as cores ficam na primeira linha.
- `base.css`: visual das páginas de `exemplos/`.
- `montar.js`: parte "Veja como ficaria o seu site". Os ramos, com textos, preços de exemplo e cores, ficam no começo do arquivo. O visual dos quatro modelos fica em `previa.css`.
- `logo/`: logo em SVG, PNG e PDF.
- `exemplos/`: demonstrações de cardápio, painel, cobrança (`automacao.html`) e orçamento de cobertura (`orcamento.html`), com dados fictícios. Os preços e as distâncias do orçamento ficam no começo do script da página.

## Instagram

Em `instagram/`: imagens em `posts/`, os vídeos e os textos em `legendas.md`. Para mudar uma arte, edite `fonte/posts.html` ou os arquivos `fonte/video-*.html` e rode `node gerar-posts.js` ou `node gerar-video.js divulgacao` (ou `automacao`; precisa do Playwright, e os vídeos também usam o ffmpeg).

## Aplicativo Clientes JR

Pasta `clientes/`: busca empresas no Google (Places API), sugere um serviço e prepara a mensagem de WhatsApp. Não tem servidor nem contador de visitas.

- `clientes/mensagens.js`: textos das mensagens e qual serviço combina com cada ramo. O preço do site segue a data de `config.js`.
- `clientes/clientes.js`: busca, contatos e limites de uso.
- A chave do Google e os contatos ficam só no celular. Nunca coloque a chave neste repositório, que é público.

## Contador de visitas

Cloudflare Web Analytics, instalado antes de `</body>` em `index.html` e nas páginas de `exemplos/`. Os números ficam em dash.cloudflare.com, em Web Analytics.

## Google Search Console

A linha `google-site-verification` no início de `index.html` comprova que o site é seu. Não apague.

## Publicar no GitHub Pages

Settings > Pages > Deploy from a branch > `main` > `/ (root)` > Save. Endereço: https://jr-solucoes.github.io/JR_Solucoes/

## Créditos

Fontes Funnel Display e Figtree (licenças em `fonts/`). As imagens das barbearias são capturas dos modelos em Modelo_barbearia, Modelo_barbearia2 e Modelo_barbearia3; as fotos são do Unsplash e do Pexels, com origem indicada nesses repositórios. A foto do bolo em `img/arte.jpg` é do Unsplash (`photo-1606890737304-57a1ca8a5b62`).

Fotos de `img/previa/`, todas do Unsplash: lancheria (`photo-1568901346375-23c9450c58cd`), padaria (`photo-1606890737304-57a1ca8a5b62`), salao (`photo-1522337360788-8b13dee7a37e`), barbearia (`photo-1585747860715-2ba37e788b70`), loja (`photo-1441984904996-e0b6ba687e04`), oficina (`photo-1619642751034-765dfdf7c58e`), pet (`photo-1516734212186-a967f81ad0d7`), academia (`photo-1534438327276-14e5300c3a48`), clinica (`photo-1629909613654-28e377c37b09`), obra (`photo-1504307651254-35680f356dfd`), outro (`photo-1556740738-b6a63e27c4df`).
