"use strict";
/* Aba Hoje: o que fazer agora, a meta do dia e o gráfico de envios e fechamentos.
   Tudo sai dos contatos salvos neste celular, sem consultar o Google. */
let vistaGrafico = ler("grafico", "semanas");
const inicioDoDia = (t = Date.now()) => new Date(t).setHours(0, 0, 0, 0);
const enviado = (c) => !["conferir", "semzap"].includes(c.status);
const quandoFechou = (c) => c.fechou || c.quando;

// Os seis últimos períodos, do mais antigo ao atual. A semana começa na segunda-feira.
function periodos(vista, agora = new Date()) {
  const lista = [];
  for (let i = 5; i >= 0; i--) {
    const segunda = agora.getDate() - ((agora.getDay() + 6) % 7);
    const de = vista === "meses" ? new Date(agora.getFullYear(), agora.getMonth() - i, 1) : new Date(agora.getFullYear(), agora.getMonth(), segunda - 7 * i);
    const ate = vista === "meses" ? new Date(de.getFullYear(), de.getMonth() + 1, 1) : new Date(de.getFullYear(), de.getMonth(), de.getDate() + 7);
    const nome = vista === "meses" ? de.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "") : de.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
    const conta = (regra, data) => Object.values(contatos).filter((c) => regra(c) && data(c) >= +de && data(c) < +ate).length;
    lista.push({ nome, enviadas: conta(enviado, (c) => c.quando), fechadas: conta((c) => c.status === "fechou", quandoFechou) });
  }
  return lista;
}

function desenharGrafico() {
  for (const b of document.querySelectorAll("#vista button")) b.setAttribute("aria-pressed", b.dataset.vista === vistaGrafico);
  const lista = periodos(vistaGrafico), maior = Math.max(1, ...lista.map((p) => Math.max(p.enviadas, p.fechadas)));
  const barra = (n, classe) => {
    const i = el("i", { className: classe });
    i.style.height = n ? Math.max(4, (n / maior) * 100) + "%" : "0";
    return el("span", {}, n ? el("small", { textContent: n }) : null, i);
  };
  $("#grafico").replaceChildren(...lista.map((p) => el("li", {},
    el("div", { className: "par", ariaHidden: "true" }, barra(p.enviadas, "env"), barra(p.fechadas, "fec")),
    el("b", { textContent: p.nome, ariaHidden: "true" }),
    el("span", { className: "oculto", textContent: `${vistaGrafico === "meses" ? "Mês" : "Semana de"} ${p.nome}: ${p.enviadas} enviadas e ${p.fechadas} fechadas` }))));
  const todos = Object.values(contatos), envios = todos.filter(enviado).length, fechou = todos.filter((c) => c.status === "fechou").length;
  $("#resumo-grafico").textContent = !envios ? "O gráfico começa quando você enviar a primeira oferta."
    : !fechou ? `${envios} ${envios === 1 ? "enviada" : "enviadas"} no total. Quando um cliente fechar, marque Fechou em Contatos.`
      : `No total: ${fechou} de ${envios} fecharam (${Math.round((fechou / envios) * 100)}%).`;
}

function desenharHoje() {
  const meta = ler("meta", 10), hoje = inicioDoDia(), feitas = Object.values(contatos).filter((c) => enviado(c) && c.quando >= hoje).length;
  const hora = new Date().getHours(), falta = Math.max(0, meta - feitas);
  $("#saudacao").textContent = `${hora < 12 ? "Bom dia" : hora < 18 ? "Boa tarde" : "Boa noite"}! ${falta ? `${falta === 1 ? "Falta 1 oferta" : `Faltam ${falta} ofertas`} hoje` : "Meta do dia cumprida"}`;
  $("#meta-arco").style.strokeDashoffset = 220 - 220 * Math.min(1, feitas / meta);
  $("#meta-texto").textContent = `${feitas} de ${meta} enviadas`;
  const conferir = Object.values(contatos).filter((c) => c.status === "conferir" || c.retornoAberto).length;
  $("#meta-dica").textContent = conferir ? `${conferir} sem confirmar o envio, em Contatos` : "Conta as ofertas que você confirmou";
  $("#n-espera").textContent = esperandoRobo ?? "";
  $("#t-espera").textContent = esperandoRobo === null ? "Entrar no robô para ver quem espera" : esperandoRobo === 1 ? "pessoa esperando você" : "pessoas esperando você";
  const retorno = Object.values(contatos).filter(precisaRetorno).length;
  $("#n-retorno").textContent = retorno;
  desenharGrafico();
  const proximas = achados.filter((e) => !contatos[e.id]).slice(0, 3), u = ler("ultima", null);
  $("#proximas").replaceChildren(...(proximas.length ? proximas.map((e) => {
    const b = el("button", { type: "button", className: "botao", textContent: "Ver" });
    b.addEventListener("click", () => { irPara("buscar"); document.getElementById("e-" + e.id)?.scrollIntoView({ block: "center" }); });
    return el("article", { className: "empresa linha" }, avatar(e.displayName?.text, e.id), el("div", {}, el("h3", { textContent: e.displayName?.text || "Empresa sem nome" }), el("p", { className: "dados", textContent: tipoDeSite(e.websiteUri) === "proprio" ? "Tem site" : tipoDeSite(e.websiteUri) === "rede" ? "Só rede social ou link" : "Sem site" })), b);
  }) : [(() => {
    const b = el("button", { type: "button", className: "botao largo", textContent: u?.ramo ? `Buscar ${u.ramo.toLowerCase()} em ${u.cidade}` : "Buscar empresas" });
    b.addEventListener("click", () => { irPara("buscar"); if (u?.ramo) formBusca.requestSubmit(); });
    return b;
  })()]));
  $("#fonte-hoje").hidden = !proximas.length;
}

$("#vista").addEventListener("click", (ev) => {
  const v = ev.target.dataset.vista;
  if (v) { vistaGrafico = v; gravar("grafico", v); desenharGrafico(); }
});
$("#ir-espera").addEventListener("click", () => irPara("robo"));
$("#ir-retorno").addEventListener("click", () => { filtro = "retornar"; extras = semExtras(); irPara("contatos"); });
irPara(ler("chave", "") ? "hoje" : "ajustes");
