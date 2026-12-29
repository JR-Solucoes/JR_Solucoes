// Regras do app: qual serviço oferecer e o que escrever. Mude os textos aqui.
const normal = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/_/g, " ");

// Até o último dia da promoção (config.js) a mensagem cita R$ 80; depois, R$ 250.
function precoSite(agora = new Date()) {
  const [a, m, d] = CONFIG.fimPromocao.split("-");
  return agora <= new Date(`${CONFIG.fimPromocao}T23:59:59-03:00`)
    ? `O site básico está por R$ 80 em pedidos feitos até ${d}/${m}/${a}.`
    : "O site básico custa R$ 250.";
}

// oferta: segunda parte da primeira mensagem. pergunta: como ela termina.
const SERVICOS = {
  site: {
    nome: "Site básico",
    oferta: () => `Faço sites que apresentam o negócio de forma profissional, com serviços, fotos, preços e mapa. O cliente encontra tudo em um só lugar e chama vocês no WhatsApp com um toque, sem precisar perguntar o básico. ${precoSite()}`,
    pergunta: "Posso enviar um exemplo, sem compromisso?",
  },
  cardapio: {
    nome: "Cardápio com QR Code",
    oferta: () => "Faço cardápio digital com QR Code: o cliente vê os produtos, monta o pedido e já sabe o total, tudo pelo celular. Vocês atendem mais rápido e mudam itens e preços sem precisar imprimir de novo.",
    pergunta: "Posso enviar um exemplo para vocês testarem?",
  },
  agenda: {
    nome: "Agendamento de horários",
    oferta: () => "Faço agenda online: o cliente vê os horários livres, marca sozinho pelo celular e recebe a confirmação. Vocês não precisam parar o atendimento para responder mensagens e procurar uma vaga.",
    pergunta: "Hoje vocês marcam os horários um por um pelo WhatsApp?",
  },
  estoque: {
    nome: "Aplicativo de estoque e vendas",
    oferta: () => "Faço aplicativos sob medida para controlar estoque e vendas pelo celular. Cada venda dá baixa no produto, o total do dia sai somado e um aviso mostra o que está acabando, sem caderno nem conta no fim do dia.",
    pergunta: "Hoje vocês controlam isso em caderno, planilha ou sistema?",
  },
  lembretes: {
    nome: "Lembretes de pagamento",
    oferta: () => "Faço uma automação que avisa cada cliente pelo WhatsApp antes de a mensalidade vencer e mostra quem já pagou. Vocês economizam tempo e não precisam cobrar um por um.",
    pergunta: "Hoje vocês fazem esses avisos um por um?",
  },
  orcamento: {
    nome: "Orçamento automático",
    oferta: () => "Faço uma automação que monta orçamentos sozinha: vocês definem os valores base e editam quando quiserem. O cliente informa o que precisa e o orçamento sai calculado na hora, sem vocês precisarem parar o trabalho para fazer um por um.",
    pergunta: "Posso mostrar como funciona?",
  },
  respostas: {
    nome: "Respostas automáticas no WhatsApp",
    oferta: () => "Faço automações de WhatsApp que agilizam o dia a dia: elas respondem as perguntas mais comuns, anotam o pedido e já passam o orçamento, com valores base que vocês definem e editam. O cliente é atendido até fora do horário, sem vocês precisarem parar o trabalho para responder.",
    pergunta: "Posso mostrar como funciona?",
  },
  planilha: {
    nome: "Planilhas e painéis",
    oferta: () => "Faço planilhas e painéis sob medida que juntam vendas, despesas e metas em uma tela só. Vocês lançam os dados, e os totais e gráficos se atualizam sozinhos, sem horas montando relatório.",
    pergunta: "Posso enviar um exemplo, sem compromisso?",
  },
  google: {
    nome: "Perfil da Empresa no Google",
    oferta: () => "Eu organizo o Perfil da Empresa no Google, com horário, fotos, telefone e link corretos. Quem procura vocês no Maps encontra a informação certa e já consegue ligar, chamar ou traçar a rota.",
    pergunta: "Posso mostrar o que dá para melhorar no perfil de vocês?",
  },
  artes: {
    nome: "Artes para redes sociais",
    oferta: () => "Faço artes profissionais para Instagram e WhatsApp, como posts, promoções, avisos e tabelas de preço. Vocês recebem tudo pronto para publicar, com a cara do negócio, sem perder tempo montando.",
    pergunta: "Posso enviar um exemplo, sem compromisso?",
  },
};

// Primeiro ramo que combinar vence. Vale para empresas que já têm site.
const RAMOS = [
  [/auto ?pecas|loja|store|shop(?!.*pet)|boutique|mercad|market|farmac|pharmacy|papelaria|otica|calcad|roupa|moveis|ferragem|material de construcao|agropecuaria|floricultura|joalheria/, "estoque", /pet ?shop|pet store|barber|coffee/],
  [/restaurante?|pizz|lanch|hamburg|burger|padaria|bakery|confeitaria|doceria|sorvet|acai|cafe|coffee|bares|\bbar\b|churrasc|sushi|marmit|comida|food|bistro|pastel|gastro/, "cardapio"],
  [/barbe|barber|salao|cabel|hair|beleza|beauty|estetic|manicure|unha|nail|spa\b|massag|depila|tatua|tattoo|clinic|dent|odonto|medic|doctor|psicolog|fisio|nutri|veterin|\bpet|oficina|mecanic|car repair|lava ?(jato|car)|car wash|otorrino|quadra/, "agenda"],
  [/academia|gym|fitness|escola|school|curso|crossfit|pilates|yoga|danca|idioma|creche|condominio|provedor/, "lembretes"],
  [/pint(or|ura)|pedreir|constru|eletric|encan|hidraul|marcen|serralh|vidrac|gesso|telhad|reforma|jardin|mudanca|frete|grafica|evento|buffet|fotograf|dedetiz|refrigera|ar condicionado|limpeza/, "orcamento"],
  [/contab|contador|account|escritorio financeiro|transportadora|distribuidora|industria|fabrica/, "planilha"],
];

function servicoDoRamo(ramo, tipoGoogle) {
  for (const texto of [normal(ramo), normal(tipoGoogle)])
    for (const [regra, servico, exceto] of RAMOS)
      if (texto && regra.test(texto) && !(exceto && exceto.test(texto))) return servico;
  return "respostas";
}

const REDES = /(^|\.)(instagram|facebook|fb|linktr|linktree|wa|whatsapp|tiktok|ifood|beacons|bio|goomer|anota|youtube|x|twitter)\.(com|com\.br|ee|me|link|ai|app|net)$/;

// "sem" site, só "rede" social ou site "proprio"
function tipoDeSite(url) {
  if (!url) return "sem";
  try { return REDES.test(new URL(url).hostname) ? "rede" : "proprio"; } catch { return "sem"; }
}

// No Android abre direto no WhatsApp Business, onde está o número do robô; o wa.me poderia abrir no pessoal.
const noAndroid = /Android/.test(globalThis.navigator?.userAgent || "");
const linkZap = (numero, texto) => noAndroid
  ? `intent://send?phone=${numero}${texto ? "&text=" + encodeURIComponent(texto) : ""}#Intent;scheme=whatsapp;package=com.whatsapp.w4b;end`
  : `https://wa.me/${numero}${texto ? "?text=" + encodeURIComponent(texto) : ""}`;

// Número para o link do WhatsApp. fixo: true quando não é celular, que pode não ter WhatsApp.
function numeroZap(empresa) {
  const site = empresa.websiteUri || "";
  if (/(wa\.me|whatsapp\.com)\//.test(site)) {
    const achado = site.match(/(?:wa\.me\/|phone=)\+?(55\d{10,11})(?!\d)/);
    if (achado) return { numero: achado[1], fixo: false };
  }
  const n = (empresa.internationalPhoneNumber || "").replace(/\D/g, "");
  if (/^55[1-9]\d9\d{8}$/.test(n)) return { numero: n, fixo: false };
  if (/^55[1-9]\d[2-5]\d{7}$/.test(n)) return { numero: n, fixo: true };
  return null;
}

function sugerirServico(empresa, ramo) {
  return tipoDeSite(empresa.websiteUri) === "proprio" ? servicoDoRamo(ramo, empresa.primaryType) : "site";
}

// O link vai antes da pergunta, para a mensagem terminar convidando a pessoa a responder.
const MEU_SITE = "Se quiser conhecer o meu trabalho antes de responder, este é o meu site:\nhttps://jr-solucoes.github.io/JR_Solucoes/";

function criarMensagem({ empresa, servico, apresentacao, versao = 0, temSite = false }) {
  const nome = empresa.displayName?.text || "a empresa de vocês";
  const s = SERVICOS[servico];
  const site = temSite ? "proprio" : tipoDeSite(empresa.websiteUri);
  let gancho = [
    `Encontrei o perfil de vocês no Google (${nome}).`,
    `Vi ${nome} no Google Maps e quis fazer contato.`,
    `Estava procurando empresas do ramo e cheguei em ${nome}.`,
  ][versao % 3];
  if (servico === "site" && site === "sem") gancho += " Não achei um site no perfil.";
  if (servico === "site" && site === "rede") gancho += " Vi que o link do perfil não leva para um site próprio.";
  const ola = ["Olá!", "Oi, tudo bem?", "Olá, tudo bem?"][versao % 3];
  return `${ola} ${apresentacao}\n\n${gancho}\n\n${s.oferta()}\n\n${MEU_SITE}\n\n${s.pergunta} Caso não seja do interesse de vocês, é só me avisar. Obrigado pela atenção!`;
}

function criarRetorno({ servico, apresentacao }) {
  const s = SERVICOS[servico] || SERVICOS.site;
  return `Olá! ${apresentacao}\n\nMandei uma mensagem há alguns dias sobre ${s.nome.replace(/^./, (l) => l.toLowerCase())} e queria saber se faz sentido para vocês.\n\n${MEU_SITE}\n\nPosso enviar um exemplo, sem compromisso. Se não for o momento, sem problemas. Fico à disposição!`;
}

// Sem site primeiro; depois quem tem celular e melhor avaliação.
function pontos(e) {
  const zap = numeroZap(e);
  const site = { sem: 200, rede: 150, proprio: 0 }[tipoDeSite(e.websiteUri)];
  const contato = zap ? (zap.fixo ? 0 : 40) : -1000;
  return site + contato + (e.rating || 0) * Math.log10(1 + (e.userRatingCount || 0));
}
