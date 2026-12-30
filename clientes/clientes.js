"use strict";
const API = "https://places.googleapis.com/v1/places";
const CAMPOS = ["id", "displayName", "formattedAddress", "primaryType", "businessStatus", "googleMapsUri", "rating", "userRatingCount", "websiteUri", "nationalPhoneNumber", "internationalPhoneNumber"];
// Abaixo das faixas grátis mensais do Google (1.000, 1.000 e 5.000).
const LIMITES = { busca: 900, detalhe: 900, nome: 4500 };
const ROTULO_USO = { busca: "Consultas de busca", detalhe: "Contatos abertos", nome: "Nomes carregados" };
const STATUS = { conferir: "Confirmar envio", enviado: "Enviado", respondeu: "Respondeu", fechou: "Fechou", sem: "Sem interesse", semzap: "Sem WhatsApp" };
const DIAS_RETORNO = 3;
const POR_VEZ = 10;

const $ = (s) => document.querySelector(s);
const ler = (k, padrao) => { try { return JSON.parse(localStorage.getItem("clientesjr:" + k)) ?? padrao; } catch { return padrao; } };
const gravar = (k, v) => localStorage.setItem("clientesjr:" + k, JSON.stringify(v));

// O Google não permite guardar os dados das empresas: só o código (id) vai para
// o celular, junto com o que é seu (status, datas, anotações e a busca feita).
const contatos = ler("contatos", {});
const salvarContatos = () => gravar("contatos", contatos);
const apresentacao = () => ler("apresentacao", "Aqui é da JR Soluções Dev, de Sapiranga/RS.");
const memoria = new Map(); // dados do Google, só enquanto o app está aberto

function el(tag, props = {}, ...filhos) {
  const { data, ...resto } = props;
  const e = Object.assign(document.createElement(tag), resto);
  Object.assign(e.dataset, data);
  e.append(...filhos.filter((f) => f != null));
  return e;
}
function avisar(alvo, texto, erro = false) {
  const p = $(alvo);
  p.textContent = texto;
  p.classList.toggle("erro", erro);
}

/* Google */
const mesAtual = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}`; };
function usoDoMes() {
  const u = ler("uso", null);
  return u?.mes === mesAtual() ? u : { mes: mesAtual(), busca: 0, detalhe: 0, nome: 0 };
}
function contar(tipo) {
  const u = usoDoMes();
  if (u[tipo] >= LIMITES[tipo]) throw new Error("O app parou para não passar da faixa grátis do Google neste mês. Volta a funcionar no dia 1º.");
  u[tipo]++;
  gravar("uso", u);
}
async function google(caminho, campos, corpo) {
  const chave = ler("chave", "");
  if (!chave) throw new Error("Falta a chave do Google. Abra Ajustes e veja como criar.");
  contar(corpo ? "busca" : campos.length > 2 ? "detalhe" : "nome");
  let r;
  try {
    r = await fetch(API + caminho, {
      method: corpo ? "POST" : "GET",
      headers: { "X-Goog-Api-Key": chave, "X-Goog-FieldMask": campos.join(","), ...(corpo && { "Content-Type": "application/json" }) },
      body: corpo && JSON.stringify(corpo),
    });
  } catch { throw new Error("Sem conexão com o Google. Confira a internet e tente de novo."); }
  if (r.ok) return r.json();
  const { error = {} } = await r.json().catch(() => ({}));
  const motivo = error.details?.find((d) => d.reason)?.reason || "";
  if (motivo === "API_KEY_INVALID") throw new Error("O Google não reconheceu a chave. Confira em Ajustes.");
  if (motivo === "API_KEY_HTTP_REFERRER_BLOCKED") throw new Error("A chave não aceita este site. No Google, confira a restrição de sites da chave.");
  if (motivo === "SERVICE_DISABLED" || motivo === "API_KEY_SERVICE_BLOCKED") throw new Error("A Places API (New) não está ativa para esta chave. Confira os passos 3 e 6 do guia em Ajustes.");
  if (motivo === "BILLING_DISABLED") throw new Error("O faturamento não está ligado ao projeto no Google. Confira o passo 2 do guia em Ajustes.");
  if (r.status === 429) throw new Error("O limite de consultas no Google foi atingido. Tente mais tarde ou amanhã.");
  if (r.status === 404) throw Object.assign(new Error("Esta empresa não está mais no Google."), { sumiu: true });
  throw new Error(`O Google recusou o pedido (${r.status}). ${error.message || ""}`.trim());
}

// Liga o contato à conversa do robô. O telefone é dado do Google e não fica salvo: guardamos só um código curto,
// feito do DDD e dos 8 últimos números (o WhatsApp às vezes omite o 9). Vazio: a empresa não tem número.
function codigoTel(numero) {
  const n = /^55(\d\d)9?(\d{8})$/.exec(numero || "");
  if (!n) return "";
  let h = 2166136261;
  for (const d of n[1] + n[2]) h = Math.imul(h ^ d.charCodeAt(0), 16777619);
  return ((h ^ (h >>> 15)) >>> 6).toString(36);
}
function ligarTelefone(e) {
  const c = contatos[e.id], tel = codigoTel(numeroZap(e)?.numero);
  if (c && c.tel !== tel) { c.tel = tel; salvarContatos(); }
}

/* Cartão da empresa, usado na busca e em Contatos */
function selo(texto, classe = "") { return el("span", { className: classe, textContent: texto }); }
const CORES = ["#D2F94C", "#C9D1FF", "#FFC9A8", "#A8F0DC", "#FFD3EC"];
function avatar(nome, id) {
  const letras = (nome || "?").split(/[^\p{L}\p{N}]+/u).filter((p) => p.length > 2 || /^\d/.test(p)).slice(0, 2).map((p) => p[0].toUpperCase()).join("") || "?";
  const a = el("span", { className: "avatar", textContent: letras, ariaHidden: "true" });
  a.style.background = CORES[[...id].reduce((s, c) => s + c.charCodeAt(0), 0) % CORES.length];
  return a;
}
function linkSeguro(url, texto) {
  return /^https?:\/\//i.test(url || "") ? el("a", { href: url, target: "_blank", rel: "noopener noreferrer", textContent: texto }) : null;
}

function conteudoEmpresa(e, { ramo, cidade, retorno = false, naBusca = true, aoMudar = () => {} }) {
  const caixa = el("div");
  const zap = numeroZap(e);
  ligarTelefone(e);
  // "Já tem site" é uma marca sua: vale mais que o perfil do Google e fica salva com o contato.
  let temSite = !!contatos[e.id]?.temSite;
  const site = tipoDeSite(e.websiteUri);
  let servico = contatos[e.id]?.servico || sugerirServico(e, ramo);
  let versao = [...e.id].reduce((s, c) => s + c.charCodeAt(0), 0) % 3;

  const seloSite = site === "proprio" ? null : selo("Tem site, conferido por você");
  caixa.append(
    el("p", { className: "dados", textContent: [e.nationalPhoneNumber || "Sem telefone", e.formattedAddress].filter(Boolean).join(" | ") }),
    el("div", { className: "selos" },
      seloSite,
      site === "sem" ? selo("Sem site", "bom") : site === "rede" ? selo("Só rede social ou link", "bom") : selo("Tem site"),
      e.rating ? selo(`Nota ${e.rating.toLocaleString("pt-BR")} (${e.userRatingCount || 0})`) : null,
      zap?.fixo ? selo("Fixo: pode não ter WhatsApp", "alerta") : null,
      zap ? null : selo("Sem número para WhatsApp", "alerta")));

  const texto = el("textarea", { maxLength: 2000 });
  const escolha = el("select", {}, ...Object.entries(SERVICOS).map(([id, s]) => el("option", { value: id, textContent: s.nome, selected: id === servico })));
  const abrir = zap && el("a", { className: "botao", target: "_blank", rel: "noopener", textContent: noAndroid ? "Abrir WhatsApp Business" : "Abrir WhatsApp" });
  if (abrir && noAndroid) abrir.removeAttribute("target");
  const ligarLink = () => { if (abrir) abrir.href = linkZap(zap.numero, texto.value); };
  const escrever = () => {
    texto.value = retorno ? criarRetorno({ servico, apresentacao: apresentacao() }) : criarMensagem({ empresa: e, servico, apresentacao: apresentacao(), versao, temSite });
    ligarLink();
    oferta.textContent = retorno ? "Segunda mensagem" : "Oferecer: " + SERVICOS[servico].nome;
  };
  texto.addEventListener("input", ligarLink);
  escolha.addEventListener("change", () => { servico = escolha.value; if (contatos[e.id]) { contatos[e.id].servico = servico; salvarContatos(); } escrever(); });

  const oferta = el("p", { className: "oferta" });
  const copiar = el("button", { type: "button", className: "botao claro", textContent: "Copiar" });
  copiar.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(texto.value); copiar.textContent = "Copiado"; }
    catch { texto.select(); copiar.textContent = "Texto selecionado"; }
    setTimeout(() => (copiar.textContent = "Copiar"), 1800);
  });

  const confere = el("div");
  const perguntar = () => confere.replaceChildren(perguntaEnvio(e.id, retorno, () => { confere.replaceChildren(estadoAtual(e.id)); aoMudar(); }, semZap));
  // Fica salva em Contatos só para não voltar nas buscas. Dá para desfazer na hora.
  const semZap = () => {
    const antes = contatos[e.id] && { ...contatos[e.id] };
    marcarSemZap(e.id, { ramo, cidade });
    const desfazer = el("button", { type: "button", className: "botao claro", textContent: "Desfazer" });
    desfazer.addEventListener("click", () => {
      if (antes && antes.status !== "conferir") contatos[e.id] = antes; else delete contatos[e.id];
      salvarContatos();
      confere.replaceChildren();
    });
    confere.replaceChildren(el("div", { className: "conferir" }, "Salvo como Sem WhatsApp. Esta empresa não aparece mais nas buscas.", el("div", { className: "acoes" }, desfazer)));
    aoMudar();
  };
  abrir?.addEventListener("click", () => {
    const hoje = Date.now();
    if (retorno) contatos[e.id].retornoAberto = hoje;
    else contatos[e.id] = Object.assign(contatos[e.id] || {}, { status: contatos[e.id]?.status || "conferir", quando: contatos[e.id]?.quando || hoje, servico, ramo, cidade, ...(temSite && { temSite }) });
    salvarContatos();
    ligarTelefone(e);
    $("#folha").close();
    perguntar();
    confere.scrollIntoView({ block: "center" });
  });

  const links = el("div", { className: "links" }, linkSeguro(e.googleMapsUri, "Ver no Google Maps"), site === "sem" ? null : linkSeguro(e.websiteUri, "Abrir site"));
  if (e.nationalPhoneNumber) links.append(el("a", { href: "tel:" + (e.internationalPhoneNumber || e.nationalPhoneNumber).replace(/[^\d+]/g, ""), textContent: "Ligar" }));
  if (naBusca) {
    const nao = el("button", { type: "button", textContent: "Não tem WhatsApp" });
    nao.addEventListener("click", semZap);
    links.append(nao);
  }
  if (site !== "proprio") {
    // Abre a pesquisa comum do Google: não usa a chave nem gasta consultas.
    const pesquisa = `${e.displayName?.text || ""} ${cidade || ""} site`;
    const achei = el("button", { type: "button" });
    const marcar = () => {
      achei.textContent = temSite ? "Não tem site" : "Já tem site";
      seloSite.hidden = !temSite;
      if (seloSite.nextElementSibling) seloSite.nextElementSibling.hidden = temSite;
      oferta.textContent = "Oferecer: " + SERVICOS[servico].nome;
    };
    achei.addEventListener("click", () => {
      temSite = !temSite;
      servico = escolha.value = temSite ? servicoDoRamo(ramo, e.primaryType) : "site";
      if (contatos[e.id]) { Object.assign(contatos[e.id], { temSite, servico }); salvarContatos(); }
      escrever();
      marcar();
    });
    marcar();
    caixa.append(el("div", { className: "links" }, linkSeguro("https://www.google.com/search?q=" + encodeURIComponent(pesquisa.trim()), "Conferir se tem site"), achei));
  }
  const extras = el("div", { className: "links" });
  if (!retorno) {
    const outra = el("button", { type: "button", textContent: "Outra versão do texto" });
    outra.addEventListener("click", () => { versao++; escrever(); });
    extras.append(outra);
  }
  // A mensagem fica recolhida: abre em uma folha por cima da tela.
  const ver = el("button", { type: "button", className: "botao largo", textContent: retorno ? "Ver segunda mensagem" : "Ver mensagem" });
  ver.addEventListener("click", () => {
    const fechar = el("button", { type: "button", className: "botao claro", textContent: "Fechar" });
    fechar.addEventListener("click", () => $("#folha").close());
    $("#folha-nome").textContent = e.displayName?.text || "Empresa sem nome";
    $("#folha-corpo").replaceChildren(...(retorno ? [] : [el("label", {}, "Serviço para oferecer", escolha)]), el("label", {}, retorno ? "Segunda mensagem" : "Mensagem", texto), extras, el("div", { className: "acoes" }, ...[abrir, copiar, fechar].filter(Boolean)));
    $("#folha").showModal();
    $("#folha").scrollTop = 0;
  });
  caixa.append(links, ...(retorno ? [] : [oferta]), ver, confere);
  escrever();
  return caixa;
}

function estadoAtual(id) {
  return el("p", { className: "conferir", textContent: contatos[id] ? "Salvo em Contatos: " + STATUS[contatos[id].status] : "Certo, não ficou marcado como enviado." });
}

function marcarSemZap(id, busca) {
  const c = contatos[id] = Object.assign(contatos[id] || { quando: Date.now(), ...busca }, { status: "semzap" });
  delete c.retornoAberto; delete c.fechou;
  salvarContatos();
}

function perguntaEnvio(id, retorno, depois, semZap) {
  const responder = (texto, classe, acao) => {
    const b = el("button", { type: "button", className: "botao " + classe, textContent: texto });
    b.addEventListener("click", () => { acao(); salvarContatos(); depois(); });
    return b;
  };
  return el("div", { className: "conferir" }, "Você enviou a mensagem?", el("div", { className: "acoes" },
    responder("Sim, enviei", "", () => {
      if (retorno) { contatos[id].retorno = Date.now(); delete contatos[id].retornoAberto; }
      else if (contatos[id].status === "conferir") Object.assign(contatos[id], { status: "enviado", quando: Date.now() });
    }),
    responder("Não enviei", "claro", () => {
      if (retorno) delete contatos[id].retornoAberto;
      else if (contatos[id]?.status === "conferir") delete contatos[id];
    }),
    (() => {
      const b = el("button", { type: "button", className: "botao claro", textContent: "Não tem WhatsApp" });
      b.addEventListener("click", semZap);
      return b;
    })()));
}

/* Buscar */
let achados = [], mostrados = 0, buscaFeita = {};

function mostrarResultados(quantos) {
  for (const e of achados.slice(mostrados, mostrados + quantos))
    $("#resultados").append(el("article", { className: "empresa", id: "e-" + e.id }, el("div", { className: "titulo" }, avatar(e.displayName?.text, e.id), el("h2", { textContent: e.displayName?.text || "Empresa sem nome" })), conteudoEmpresa(e, buscaFeita)));
  mostrados = Math.min(mostrados + quantos, achados.length);
  $("#mais-resultados").hidden = mostrados >= achados.length;
  $("#mais-resultados").textContent = `Mostrar mais (${achados.length - mostrados})`;
}

const formBusca = $("#busca");
const ultima = ler("ultima", { ramo: "", cidade: "Sapiranga, RS", qtd: 20 });
for (const k in ultima) if (formBusca.elements[k]) formBusca.elements[k].value = ultima[k];

formBusca.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const d = new FormData(formBusca);
  const ramo = d.get("ramo").trim(), cidade = d.get("cidade").trim(), qtd = Number(d.get("qtd"));
  if (!ramo || !cidade) return avisar("#aviso-busca", "Preencha o ramo e a cidade.", true);
  gravar("ultima", { ramo, cidade, qtd });
  buscaFeita = { ramo, cidade };
  achados = []; mostrados = 0;
  $("#resultados").replaceChildren();
  $("#mais-resultados").hidden = $("#fonte-busca").hidden = true;
  const botao = formBusca.querySelector("button");
  botao.disabled = true;
  avisar("#aviso-busca", "Buscando no Google...");

  // Lê até 60 empresas (3 consultas) para escolher as melhores.
  const todas = new Map();
  let falha = "", pagina;
  try {
    for (let i = 0; i < 3; i++) {
      const r = await google(":searchText", [...CAMPOS.map((c) => "places." + c), "nextPageToken"],
        { textQuery: `${ramo} em ${cidade}`, languageCode: "pt-BR", regionCode: "BR", pageSize: 20, ...(pagina && { pageToken: pagina }) });
      for (const e of r.places || []) todas.set(e.id, e);
      pagina = r.nextPageToken;
      if (!pagina) break;
    }
  } catch (e) { falha = e.message; }
  botao.disabled = false;
  if (falha && !todas.size) return avisar("#aviso-busca", falha, true);

  const abertas = [...todas.values()].filter((e) => !e.businessStatus || e.businessStatus === "OPERATIONAL");
  achados = abertas.filter((e) => !contatos[e.id]).sort((a, b) => pontos(b) - pontos(a));
  achados.forEach((e) => memoria.set(e.id, e));
  const repetidas = abertas.length - achados.length;
  mostrarResultados(qtd);
  $("#fonte-busca").hidden = !achados.length;
  let t = achados.length ? `${mostrados} ${mostrados === 1 ? "empresa" : "empresas"}, com as sem site primeiro.` : "Nenhuma empresa nova nesta busca. Tente outra cidade, um bairro ou outro nome para o ramo.";
  if (repetidas) t += ` ${repetidas} já ${repetidas === 1 ? "está" : "estão"} em Contatos e não ${repetidas === 1 ? "aparece" : "aparecem"} aqui.`;
  if (achados.length && achados.length < qtd) t += " O Google não trouxe mais. Para achar outras, busque por bairro.";
  if (falha) t += " A busca parou no meio: " + falha;
  avisar("#aviso-busca", t);
});
$("#mais-resultados").addEventListener("click", () => mostrarResultados(POR_VEZ));

/* Contatos */
let filtro = null, contatosVisiveis = POR_VEZ, desenho = 0;
const precisaRetorno = (c) => c.status === "enviado" && !c.retorno && Date.now() - c.quando >= DIAS_RETORNO * 864e5;
const FILTROS = {
  todos: ["Todos", () => true],
  retornar: ["Chamar de novo", precisaRetorno],
  ...Object.fromEntries(Object.entries(STATUS).map(([k, nome]) => [k, [nome, (c) => c.status === k]])),
};
// Filtros extras: valem junto com a situação. O nome da empresa não entra, porque o Google não deixa guardar.
const PERIODOS = { 7: "Últimos 7 dias", 30: "Últimos 30 dias", 90: "Últimos 90 dias" };
const EXTRAS = {
  ramo: ["Ramo", "Todos os ramos", (c) => chaveTexto(c.ramo), (c) => c.ramo],
  cidade: ["Cidade", "Todas as cidades", (c) => chaveTexto(c.cidade), (c) => c.cidade],
  servico: ["Serviço oferecido", "Todos os serviços", (c) => c.servico || "", (c) => SERVICOS[c.servico]?.nome],
};
const chaveTexto = (t) => (t || "").trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const semExtras = () => ({ ramo: "", cidade: "", servico: "", dias: "", ordem: "recentes" });
let extras = semExtras();
const passa = (c, x = extras) => Object.entries(EXTRAS).every(([k, [, , chave]]) => !x[k] || chave(c) === x[k]) && (!x.dias || Date.now() - c.quando <= x.dias * 864e5);
const ativos = () => ["ramo", "cidade", "servico", "dias"].filter((k) => extras[k]);
function nomeExtra(k) {
  if (k === "dias") return PERIODOS[extras.dias];
  const [, , chave, nome] = EXTRAS[k];
  return nome(Object.values(contatos).find((c) => chave(c) === extras[k]) || {}) || extras[k];
}
function trocarFiltro(mudar) { mudar(); contatosVisiveis = POR_VEZ; desenharContatos(); }
const dia = (t) => new Date(t).toLocaleDateString("pt-BR");

function desenharFiltros() {
  const lista = Object.values(contatos).filter((c) => passa(c)), n = ativos().length;
  const mais = el("button", { type: "button", id: "mais-filtros" }, el("strong", {}, icone("M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4")), el("span", { textContent: n ? `Filtros (${n})` : "Mais filtros" }));
  mais.addEventListener("click", abrirFiltros);
  $("#filtros").replaceChildren(...Object.entries(FILTROS).map(([k, [nome, regra]]) => {
    const total = lista.filter(regra).length;
    const b = el("button", { type: "button", className: total ? "" : "vazio" }, el("strong", { textContent: total }), el("span", { textContent: nome }));
    b.setAttribute("aria-pressed", k === filtro);
    b.addEventListener("click", () => trocarFiltro(() => { filtro = k; }));
    return b;
  }), mais);
  const tirar = ativos().map((k) => {
    const b = el("button", { type: "button", ariaLabel: `Tirar o filtro ${nomeExtra(k)}` }, nomeExtra(k), icone("M6 6l12 12M18 6L6 18", 16));
    b.addEventListener("click", () => trocarFiltro(() => { extras[k] = ""; }));
    return b;
  });
  if (tirar.length > 1) {
    const b = el("button", { type: "button", className: "limpar", textContent: "Limpar" });
    b.addEventListener("click", () => trocarFiltro(() => { extras = semExtras(); }));
    tirar.push(b);
  }
  $("#ativos").replaceChildren(...tirar);
}
function icone(d, t = 24) {
  const NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
  for (const [k, v] of Object.entries({ width: t, height: t, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 2.2, "stroke-linecap": "round", "aria-hidden": "true" })) s.setAttribute(k, v);
  p.setAttribute("d", d);
  s.append(p);
  return s;
}

function abrirFiltros() {
  const escolhas = { ...extras }, todos = Object.values(contatos);
  const ver = el("button", { type: "button", className: "botao" }), limpar = el("button", { type: "button", className: "botao claro", textContent: "Limpar" });
  const contar = () => {
    const n = todos.filter((c) => FILTROS[filtro][1](c) && passa(c, escolhas)).length;
    ver.textContent = n ? `Ver ${n} ${n === 1 ? "contato" : "contatos"}` : "Nenhum contato";
  };
  const campo = (k, rotulo, opcoes) => {
    const s = el("select", {}, ...opcoes.map(([v, t]) => el("option", { value: v, textContent: t, selected: String(v) === String(escolhas[k]) })));
    s.addEventListener("change", () => { escolhas[k] = s.value; contar(); });
    return el("label", {}, rotulo, s);
  };
  const campos = Object.entries(EXTRAS).map(([k, [rotulo, nenhum, chave, nome]]) => {
    const grupos = new Map();
    for (const c of todos) if (chave(c)) grupos.set(chave(c), { nome: grupos.get(chave(c))?.nome || nome(c) || chave(c), n: (grupos.get(chave(c))?.n || 0) + 1 });
    return campo(k, rotulo, [["", nenhum], ...[...grupos].sort((a, b) => b[1].n - a[1].n).map(([v, g]) => [v, `${g.nome} (${g.n})`])]);
  });
  ver.addEventListener("click", () => { $("#folha").close(); trocarFiltro(() => { extras = escolhas; }); });
  limpar.addEventListener("click", () => { $("#folha").close(); trocarFiltro(() => { extras = semExtras(); }); });
  $("#folha-nome").textContent = "Filtrar contatos";
  $("#folha-corpo").replaceChildren(...campos,
    campo("dias", "Data do contato", [["", "Qualquer data"], ...Object.entries(PERIODOS)]),
    campo("ordem", "Ordem", [["recentes", "Mais recentes primeiro"], ["antigos", "Mais antigos primeiro"]]),
    el("div", { className: "acoes" }, ver, limpar));
  contar();
  $("#folha").showModal();
  $("#folha").scrollTop = 0;
}

function cartaoContato(id) {
  const c = contatos[id];
  const titulo = el("h2", { textContent: memoria.get(id)?.displayName?.text || "Carregando nome..." });
  const situacao = el("select", {}, ...Object.entries(STATUS).map(([k, n]) => el("option", { value: k, textContent: n, selected: k === c.status })));
  situacao.addEventListener("change", () => { c.status = situacao.value; if (c.status === "fechou") c.fechou = Date.now(); else delete c.fechou; salvarContatos(); desenharFiltros(); });
  const nota = el("input", { value: c.nota || "", maxLength: 300, placeholder: "Ex.: ligar na sexta" });
  nota.addEventListener("change", () => { c.nota = nota.value.trim(); salvarContatos(); });
  const area = el("div");
  const datas = `${c.ramo || "Contato"} | ${c.cidade || ""} | ${dia(c.quando)}${c.retorno ? " | segunda mensagem em " + dia(c.retorno) : ""}`;
  const cartao = el("article", { className: "empresa" }, titulo, el("p", { className: "dados", textContent: datas }));

  if (c.status === "conferir" || c.retornoAberto) cartao.append(perguntaEnvio(id, !!c.retornoAberto, desenharContatos, () => { marcarSemZap(id); desenharContatos(); }));

  const abrir = el("button", { type: "button", className: "botao claro", textContent: precisaRetorno(c) ? "Preparar segunda mensagem" : "Ver dados e mensagem" });
  abrir.addEventListener("click", async () => {
    abrir.disabled = true;
    try {
      let e = memoria.get(id);
      if (!e?.formattedAddress) { e = { ...(await google("/" + encodeURIComponent(id) + "?languageCode=pt-BR&regionCode=BR", CAMPOS)), id }; memoria.set(id, e); }
      titulo.textContent = e.displayName?.text || "Empresa sem nome";
      area.replaceChildren(conteudoEmpresa(e, { ramo: c.ramo, cidade: c.cidade, retorno: precisaRetorno(c), naBusca: false, aoMudar: () => { situacao.value = c.status; desenharFiltros(); } }));
      abrir.hidden = true;
    } catch (erro) { area.replaceChildren(el("p", { className: "aviso erro", textContent: erro.message })); abrir.disabled = false; }
  });
  const apagar = el("button", { type: "button", textContent: "Apagar contato" });
  apagar.addEventListener("click", () => {
    if (!confirm("Apagar este contato? A empresa poderá aparecer de novo nas buscas.")) return;
    delete contatos[id]; salvarContatos(); desenharContatos();
  });
  cartao.append(el("label", {}, "Situação", situacao), el("label", {}, "Anotação", nota), el("div", { className: "acoes" }, abrir), area, el("div", { className: "links" }, apagar));
  return { id, titulo, cartao };
}

async function desenharContatos() {
  const vez = ++desenho;
  filtro ??= Object.values(contatos).some(precisaRetorno) ? "retornar" : "todos"; // abre no que pede ação
  desenharFiltros();
  const ids = Object.keys(contatos).filter((id) => FILTROS[filtro][1](contatos[id]) && passa(contatos[id])).sort((a, b) => (contatos[b].quando - contatos[a].quando) * (extras.ordem === "antigos" ? -1 : 1));
  const cartoes = ids.slice(0, contatosVisiveis).map(cartaoContato);
  $("#lista-contatos").replaceChildren(...cartoes.map((c) => c.cartao));
  $("#mais-contatos").hidden = ids.length <= contatosVisiveis;
  $("#fonte-contatos").hidden = !ids.length;
  avisar("#aviso-contatos", ids.length ? "" : !Object.keys(contatos).length ? "Quando você abrir o WhatsApp de uma empresa, ela aparece aqui." : ativos().length ? "Nenhum contato com estes filtros. Tire um deles para ver mais." : filtro === "retornar" ? `Ninguém para chamar de novo. Quem não responder em ${DIAS_RETORNO} dias aparece aqui.` : "Nenhum contato nesta situação.");
  for (const { id, titulo } of cartoes) {
    if (memoria.has(id)) continue;
    if (vez !== desenho) return;
    try {
      const e = await google("/" + encodeURIComponent(id) + "?languageCode=pt-BR&regionCode=BR", ["id", "displayName"]);
      memoria.set(id, { ...e, id });
      titulo.textContent = e.displayName?.text || "Empresa sem nome";
    } catch (erro) {
      titulo.textContent = "Nome não carregado";
      avisar("#aviso-contatos", erro.message, true);
    }
  }
}
$("#mais-contatos").addEventListener("click", () => { contatosVisiveis += POR_VEZ; desenharContatos(); });

/* Ajustes */
const formAjustes = $("#ajustes");
function desenharAjustes() {
  formAjustes.elements.chave.value = ler("chave", "");
  formAjustes.elements.apresentacao.value = apresentacao();
  formAjustes.elements.meta.value = ler("meta", 10);
  $("#guia").open = !ler("chave", "");
  const u = usoDoMes();
  $("#uso").replaceChildren(...Object.keys(LIMITES).map((k) => el("li", {}, el("span", { textContent: ROTULO_USO[k] }), el("b", { textContent: `${u[k]} de ${LIMITES[k].toLocaleString("pt-BR")}` }))));
}
formAjustes.addEventListener("submit", (ev) => {
  ev.preventDefault();
  gravar("meta", Math.min(50, Math.max(1, Math.round(Number(formAjustes.elements.meta.value)) || 10)));
  gravar("chave", formAjustes.elements.chave.value.trim());
  const a = formAjustes.elements.apresentacao.value.trim();
  if (a) gravar("apresentacao", a); else localStorage.removeItem("clientesjr:apresentacao");
  desenharAjustes();
  avisar("#aviso-ajustes", "Salvo.");
});
$("#exportar").addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify({ app: "clientesjr", contatos }, null, 1)], { type: "application/json" }));
  el("a", { href: url, download: `contatos-jr-${new Date().toISOString().slice(0, 10)}.json` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  avisar("#aviso-copia", "Cópia salva nos downloads. A chave do Google não vai junto.");
});
$("#importar").addEventListener("change", async (ev) => {
  const arquivo = ev.target.files[0];
  if (!arquivo) return;
  try {
    const c = JSON.parse(await arquivo.text());
    if (c.app !== "clientesjr" || typeof c.contatos !== "object" || !c.contatos) throw 0;
    const validos = Object.entries(c.contatos).filter(([, v]) => v && STATUS[v.status] && Number.isFinite(v.quando) && (!v.servico || Object.hasOwn(SERVICOS, v.servico)));
    let novos = 0;
    for (const [id, v] of validos) if (!Object.hasOwn(contatos, id)) { contatos[id] = v; novos++; }
    salvarContatos();
    avisar("#aviso-copia", `Contatos restaurados: ${novos}. Os que já estavam no celular não mudaram.`);
  } catch { avisar("#aviso-copia", "Este arquivo não é uma cópia do app.", true); }
  ev.target.value = "";
});

/* Telas */
function irPara(tela) {
  for (const b of document.querySelectorAll(".abas button")) {
    const ativa = b.dataset.tela === tela;
    ativa ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current");
    $("#tela-" + b.dataset.tela).hidden = !ativa;
  }
  if (tela === "hoje") desenharHoje();
  if (tela === "contatos") desenharContatos();
  if (tela === "robo") desenharRobo();
  if (tela === "ajustes") desenharAjustes();
  scrollTo(0, 0);
}
document.querySelector(".abas").addEventListener("click", (ev) => { const t = ev.target.closest("button")?.dataset.tela; if (t) irPara(t); });
navigator.storage?.persist?.();
