# JR Soluções Dev

Site de divulgação: sites, aplicativos, automações e serviços digitais. HTML, CSS e JavaScript puros, sem instalação.

## Mudar informações

- `config.js`: número do WhatsApp e último dia da promoção. Depois dessa data o site passa a mostrar sozinho o valor normal, R$ 250. Se mudar a data, troque também o "31/01/2027" escrito em `index.html` e `cenas.html`; se mudar o número, troque também os que aparecem em `index.html`.
- `index.html`: textos, preços, planos e exemplos.
- `style.css`: visual da página principal; as cores ficam na primeira linha.
- `base.css`: visual das páginas de `exemplos/`.
- `cenas.html`: vitrine animada em que cada serviço vira uma cena. Textos e cores (`data-cor` e `--cor`) ficam nesse arquivo; o visual em `cenas.css`, o movimento em `cenas.js` e as peças em `img/cenas/`. Usa o número e a data de `config.js`.
- `logo/`: logo em SVG, PNG e PDF.
- `exemplos/`: demonstrações de cardápio, painel e automação, com dados fictícios.

## Contador de visitas

Cloudflare Web Analytics, instalado antes de `</body>` em `index.html` e nas páginas de `exemplos/`. Os números ficam em dash.cloudflare.com, em Web Analytics.

## Google Search Console

A linha `google-site-verification` no início de `index.html` comprova que o site é seu. Não apague.

## Publicar no GitHub Pages

Settings > Pages > Deploy from a branch > `main` > `/ (root)` > Save. Endereço: https://jr-solucoes.github.io/JR_Solucoes/

## Créditos

Fontes Funnel Display e Figtree (licenças em `fonts/`). As imagens das barbearias são capturas dos modelos em Modelo_barbearia, Modelo_barbearia2 e Modelo_barbearia3; as fotos são do Unsplash e do Pexels, com origem indicada nesses repositórios. A foto do bolo em `img/arte.jpg` é do Unsplash (`photo-1606890737304-57a1ca8a5b62`).

Em `img/cenas/`, os aparelhos e objetos foram renderizados em 3D para a JR, e os alimentos são fotos do Unsplash recortadas: hambúrguer (`photo-1571091718767-18b5b1457add`), hambúrguer da foto instantânea (`photo-1586190848861-99aa4a171e90`), tomate (`photo-1592924357228-91a4daadcfea`), cebola (`photo-1618512496248-a07fe83aa8cb`) e manjericão (`photo-1618375569909-3c8616cf7733`).
