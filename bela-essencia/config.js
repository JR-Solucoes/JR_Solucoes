// Dados do site da Bela Essência. Mude aqui, sem mexer no resto.
const SITE = {
  instagram: "bela.essencia.oficial",
  whatsapp: "",        // 55 + DDD + número, só dígitos. Vazio = o botão não aparece.
  exemplo: true,       // true mostra o aviso de que os sabonetes são exemplos. Troque para false com os dados reais.
};

// Para usar uma foto no lugar do desenho, salve o arquivo nesta pasta e escreva o nome em "foto".
// Desenhos disponíveis: ondas, petalas, camadas, graos, folhas, marmore
const SABONETES = [
  { nome: "Lavanda",         texto: "Floral e calmo, com ondas lilases.",       desenho: "ondas",   cor: "#B9A2DC", tom: "#7D62B0", fundo: "#E4D9F5", foto: "" },
  { nome: "Calêndula",       texto: "Pétalas douradas espalhadas na massa.",    desenho: "petalas", cor: "#F8C95C", tom: "#DE7D13", fundo: "#FFE9B0", foto: "" },
  { nome: "Argila rosa",     texto: "Cor natural da argila, em camadas.",       desenho: "camadas", cor: "#EFA39B", tom: "#C9605F", fundo: "#FAD3CD", foto: "" },
  { nome: "Aveia e mel",     texto: "Flocos de aveia e aroma adocicado.",       desenho: "graos",   cor: "#E9CFA0", tom: "#A9753A", fundo: "#F6E6CB", foto: "" },
  { nome: "Capim-limão",     texto: "Cítrico e fresco, com folhas à vista.",    desenho: "folhas",  cor: "#C5D989", tom: "#5F8A35", fundo: "#E5F0C4", foto: "" },
  { nome: "Carvão e hortelã", texto: "Mármore escuro com perfume mentolado.",   desenho: "marmore", cor: "#5B5560", tom: "#E9E4EA", fundo: "#D9D3DC", foto: "" },
];
