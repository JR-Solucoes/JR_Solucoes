# JR Soluções Dev

Site de divulgação: sites, aplicativos, automações e serviços digitais. HTML, CSS e JavaScript puros, sem instalação.

## Mudar informações

- `config.js`: número do WhatsApp e último dia da promoção. Depois dessa data o site passa a mostrar sozinho o valor normal, R$ 250. Se mudar a data, troque também o "31/01/2027" escrito em `index.html` e `cenas.html`; se mudar o número, troque também os que aparecem em `index.html`.
- `index.html`: textos, preços, planos e exemplos.
- `style.css`: visual da página principal; as cores ficam na primeira linha.
- `capa.css`: visual da abertura animada da página principal. Textos e cores de cada cena (`data-cor`) ficam em `index.html`, as peças em `img/cenas/` e o movimento em `modelos/palco.js`.
- `base.css`: visual das páginas de `exemplos/`.
- `cenas.html`: vitrine animada em que cada serviço vira uma cena. Textos e cores (`data-cor` e `--cor`) ficam nesse arquivo; o visual em `cenas.css`, o movimento em `cenas.js` e as peças em `img/cenas/`. Usa o número e a data de `config.js`.
- `modelos/lancheria/` e `modelos/barbearia/`: modelos de site, abertos pela parte de exemplos do `index.html` (capturas em `img/lancheria.jpg` e `img/barbearia4.jpg`), com a abertura em cenas, marcas e preços fictícios. Textos, preços e cores ficam no `index.html` de cada um; o visual e o movimento comuns, em `modelos/palco.css` e `modelos/palco.js`. O pedido (`pedido.js`) e o agendamento (`agenda.js`) mostram a mensagem pronta; para abrir o WhatsApp do cliente, siga o comentário dentro desses arquivos.
- `montar.js`: parte "Veja como ficaria o seu site". Os ramos, com textos, preços de exemplo e cores, ficam no começo do arquivo, junto com as outras cores que o visitante pode escolher. O visual dos quatro modelos fica em `previa.css`.
- `logo/`: logo em SVG, PNG e PDF.
- `exemplos/`: demonstrações de cardápio, painel, cobrança (`automacao.html`) e orçamento de cobertura (`orcamento.html`), com dados fictícios. Os preços e as distâncias do orçamento ficam no começo do script da página.

## Instagram

Em `instagram/`: imagens em `posts/`, os vídeos e os textos em `legendas.md`. Para mudar uma arte, edite `fonte/posts.html` ou os arquivos `fonte/video-*.html` e rode `node gerar-posts.js` ou `node gerar-video.js divulgacao` (ou `automacao`; precisa do Playwright, e os vídeos também usam o ffmpeg).

## Aplicativo Clientes JR

Pasta `clientes/`: busca empresas no Google (Places API), sugere um serviço e prepara a mensagem de WhatsApp. Não tem servidor nem contador de visitas.

- `clientes/mensagens.js`: textos das mensagens e qual serviço combina com cada ramo. O preço do site segue a data de `config.js`.
- `clientes/clientes.js`: busca, contatos e limites de uso.
- A chave do Google e os contatos ficam só no celular. Nunca coloque a chave neste repositório, que é público.

## Ao publicar mudanças

Se mexer em `style.css`, `previa.css`, `config.js`, `app.js` ou `montar.js`, troque o número depois de `?v=` nas quatro linhas de `index.html` (pode ser a data; na segunda mudança do dia, acrescente `-2`). Assim o celular de quem já visitou busca os arquivos novos junto com a página.

## Contador de visitas

Cloudflare Web Analytics, instalado antes de `</body>` em `index.html` e nas páginas de `exemplos/` e `modelos/`. Os números ficam em dash.cloudflare.com, em Web Analytics.

## Google Search Console

A linha `google-site-verification` no início de `index.html` comprova que o site é seu. Não apague.

## Publicar no GitHub Pages

Settings > Pages > Deploy from a branch > `main` > `/ (root)` > Save. Endereço: https://jr-solucoes.github.io/JR_Solucoes/

## Créditos

Fontes Funnel Display e Figtree (licenças em `fonts/`). As imagens das barbearias são capturas dos modelos em Modelo_barbearia, Modelo_barbearia2 e Modelo_barbearia3; as fotos são do Unsplash e do Pexels, com origem indicada nesses repositórios. A foto do bolo em `img/arte.jpg` é do Unsplash (`photo-1606890737304-57a1ca8a5b62`).

Em `img/cenas/`, os aparelhos e objetos foram renderizados em 3D para a JR, e os alimentos são fotos do Unsplash recortadas: hambúrguer (`photo-1571091718767-18b5b1457add`), hambúrguer da foto instantânea (`photo-1586190848861-99aa4a171e90`), tomate (`photo-1592924357228-91a4daadcfea`), cebola (`photo-1618512496248-a07fe83aa8cb`) e manjericão (`photo-1618375569909-3c8616cf7733`).

Em `modelos/`, tábuas, molhos e objetos de barbearia foram renderizados em 3D para a JR. Os alimentos e os ambientes são fotos do Unsplash: hambúrgueres (`photo-1571091718767-18b5b1457add`, `photo-1586190848861-99aa4a171e90`, `photo-1572802419224-296b0aeee0d9`), batata frita (`photo-1630384060421-cb20d0e0649d`), milk-shake e morango (`photo-1579954115545-a95591f28bfc`), suco, limão e maracujá (`photo-1621506289937-a8e4df240d0b`), laranja (`photo-1613478223719-2ab802602423`), salão (`photo-1585747860715-2ba37e788b70`), degradê (`photo-1622286342621-4bd786c2447c`) e barba (`photo-1532710093739-9470acff878f`). Tomate, cebola e manjericão são os mesmos de `img/cenas/`. Fontes Bowlby One e Abril Fatface (licenças em `modelos/fontes/`).
Fotos de `img/previa/`, todas do Unsplash, na ordem abertura, itens 1 a 4 e ambiente (o código vem depois de `photo-`):

- lancheria: `1594212699903-ec8a3eca50f5`, `1571091718767-18b5b1457add`, `1586190848861-99aa4a171e90`, `1573080496219-bb080dd4f877`, `1600271886742-f049cd451bba`, `1555396273-367ea4eb4db5`
- padaria: `1555507036-ab1f4038808a`, `1549931319-a545dcf3bc73`, `1578985545062-69928b1d9587`, `1486427944299-d1955d23e34d`, `1509042239860-f550ce710b93`, `1517433670267-08bbd4be890f`
- salao: `1487412947147-5cebf100ffc2`, `1580618672591-eb180b1a973f`, `1604654894610-df63bc536371`, `1570172619644-dfd03ed5d881`, `1544161515-4ab6ce6db874`, `1521590832167-7bcbfaa6381f`
- barbearia: `1596728325488-58c87691e9af`, `1622286342621-4bd786c2447c`, `1532710093739-9470acff878f`, `1605497788044-5a32c7078486`, `1621605815971-fbc98d665033`, `1585747860715-2ba37e788b70`
- loja: `1483985988355-763728e1935b`, `1595777457583-95e059d581b8`, `1489987707025-afc232f7ea0f`, `1541099649105-f69ad21f3246`, `1584917865442-de89df76afd3`, `1567401893414-76b7b1e5a7a5`
- oficina: `1492144534655-ae79c964c9d7`, `1487754180451-c456f719a1fc`, `1613214149922-f1809c99b414`, `1632823469850-2f77dd9c7f93`, `1520340356584-f9917d1eea6f`, `1625047509248-ec889cbff17f`
- pet: `1548199973-03cce0bbc87b`, `1516734212186-a967f81ad0d7`, `1543466835-00a7907e9de1`, `1628009368231-7bb7cfcb0def`, `1591946614720-90a587da4a36`, `1450778869180-41d0601e046e`
- academia: `1517836357463-d25dfeac3438`, `1583454110551-21f2fa2afe61`, `1599058917212-d750089bc07e`, `1518611012118-696072aa579a`, `1581009146145-b5ef050c2e1e`, `1571902943202-507ec2618e8f`
- clinica: `1573497019940-1c28c88b4f3e`, `1576091160399-112ba8d25d1d`, `1666214280557-f1b5022eb634`, `1527613426441-4da17471b66d`, `1606811841689-23dfddce3e95`, `1629909613654-28e377c37b09`
- obra: `1600585154340-be6161a56a0c`, `1600607687939-ce8a6c25118c`, `1562259949-e8e7689d7828`, `1621905251189-08b45d6a269e`, `1584622650111-993a426fbf0a`, `1589939705384-5185137a7f0f`
- outro: `1556740738-b6a63e27c4df`, `1556742049-0cfed4f6a45d`, `1497215728101-856f4ea42174`, `1556745757-8d76bdb6984b`, `1600880292203-757bb62b4baf`, `1497366754035-f200968a6e72`

Fontes da prévia, com licença SIL OFL em `fonts/`: Big Shoulders, Red Hat Display e Bodoni Moda.
