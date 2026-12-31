# JR Soluções Dev

Site de divulgação: sites, aplicativos, automações e serviços digitais. HTML, CSS e JavaScript puros, sem instalação.

## Mudar informações

- `config.js`: número do WhatsApp e último dia da promoção. Depois dessa data o site passa a mostrar sozinho o valor normal, R$ 250. Se mudar a data, troque também o "31/01/2027" escrito em `index.html`; se mudar o número, troque também os que aparecem em `index.html`.
- `index.html`: textos, preços, planos e exemplos.
- `style.css`: visual da página principal; as cores ficam na primeira linha.
- `base.css`: visual das páginas de `exemplos/`.
- `logo/`: logo em SVG, PNG e PDF.
- `exemplos/`: demonstrações de cardápio, painel e automação, com dados fictícios.
- `exemplos/lancheria.html`, `salao.html` e `acai.html`: sites com produto em 3D que acompanha a rolagem. Nome, textos e preços ficam em cada página; `exemplos/3d/` tem a parte comum. Ainda não aparecem na página principal.

## Contador de visitas

Cloudflare Web Analytics, instalado antes de `</body>` em `index.html` e nas páginas de `exemplos/`. Os números ficam em dash.cloudflare.com, em Web Analytics.

## Google Search Console

A linha `google-site-verification` no início de `index.html` comprova que o site é seu. Não apague.

## Publicar no GitHub Pages

Settings > Pages > Deploy from a branch > `main` > `/ (root)` > Save. Endereço: https://jr-solucoes.github.io/JR_Solucoes/

## Créditos

Fontes Funnel Display e Figtree (licenças em `fonts/`). As imagens das barbearias são capturas dos modelos em Modelo_barbearia, Modelo_barbearia2 e Modelo_barbearia3; as fotos são do Unsplash e do Pexels, com origem indicada nesses repositórios. A foto do bolo em `img/arte.jpg` é do Unsplash (`photo-1606890737304-57a1ca8a5b62`).

Os exemplos em 3D usam a biblioteca three.js (licença em `exemplos/3d/`) e as fontes Bowlby One, Bodoni Moda e Unbounded (licenças em `fonts/`). As fotos de `exemplos/fotos/` são do Unsplash: xis (`photo-1586190848861-99aa4a171e90`), fritas (`photo-1573080496219-bb080dd4f877`), milkshake (`photo-1572490122747-3968b75cc699`), combo (`photo-1594212699903-ec8a3eca50f5`), cabelo (`photo-1522337360788-8b13dee7a37e`), escova (`photo-1562322140-8baeececf3df`), unhas (`photo-1604654894610-df63bc536371`), maquiagem (`photo-1487412947147-5cebf100ffc2`), açaí (`photo-1615478503562-ec2d8aa0e24e`), morango (`photo-1464965911861-746a04b4bca6`), banana (`photo-1571771894821-ce9b6c11b08e`), mirtilo (`photo-1498557850523-fd3d118b962e`).
