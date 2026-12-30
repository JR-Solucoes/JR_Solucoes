"use strict";
/* Aba Robô: o dia a dia do atendimento automático. Preços e respostas continuam no painel completo. */
const ROBO = "https://vendas-whatsapp.jrsolucoesdev.workers.dev/app/";
const SITUACAO = { novo: "Novo", confirmado: "Fechou", recusado: "Não fechou" };

async function robo(caminho, corpo) {
  let r;
  try {
    r = await fetch(ROBO + caminho, {
      method: corpo ? "POST" : "GET",
      headers: { Authorization: "Bearer " + ler("robo", ""), ...(corpo && { "Content-Type": "application/json" }) },
      body: corpo && JSON.stringify(corpo),
    });
  } catch { throw new Error("Sem conexão com o robô. Confira a internet e tente de novo."); }
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && caminho !== "entrar") sairDoRobo();
  if (!r.ok) throw new Error(j.erro || "O robô não respondeu. Tente de novo.");
  return j;
}
function sairDoRobo() {
  localStorage.removeItem("clientesjr:robo");
  $("#robo-dados").hidden = true;
  $("#robo-entrar").hidden = false;
  marcarEspera(null);
}
let esperandoRobo = null; // null: ainda não entrou no robô
function marcarEspera(n) {
  esperandoRobo = n;
  Object.assign($("#robo-num"), { textContent: n || "", hidden: !n, ariaLabel: `${n} esperando você` });
  if (!$("#tela-hoje").hidden) desenharHoje();
}
const hora = (ms) => new Date(ms).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
// 555180616350 vira (51) 8061-6350
const telefone = (t) => /^55\d{10,11}$/.test(t) ? `(${t.slice(2, 4)}) ${t.slice(4, -4)}-${t.slice(-4)}` : /^\d+$/.test(t) ? "+" + t : "Telefone não visível";
function botao(texto, fazer, claro = true) {
  const b = el("button", { type: "button", className: "botao" + (claro ? " claro" : ""), textContent: texto });
  b.addEventListener("click", async () => {
    b.disabled = true;
    try { await fazer(); } catch (erro) { avisar("#aviso-robo", erro.message, true); }
    b.disabled = false;
  });
  return b;
}
// Telefone com ponto é um código do WhatsApp, sem número: a resposta sai direto pelo aplicativo.
function conversar(tel) {
  if (!/^\d+$/.test(tel)) return el("p", { className: "dica", textContent: "Procure esta conversa no WhatsApp Business para responder." });
  const a = el("a", { className: "botao", href: linkZap(tel, ""), textContent: "Abrir conversa" });
  if (!noAndroid) Object.assign(a, { target: "_blank", rel: "noopener" });
  return a;
}
/* Nome da empresa: a conversa do robô só traz o telefone, então procuramos em Contatos quem tem o mesmo número. */
let procurando = false;
const contatoDoTel = (tel) => { const cod = codigoTel(tel); return cod && Object.keys(contatos).find((id) => contatos[id].tel === cod); };
const nomeDoTel = (tel) => memoria.get(contatoDoTel(tel))?.displayName?.text;
function mostrarNomes() {
  let algum = false;
  for (const h of document.querySelectorAll("#robo-dados h2[data-tel]")) {
    const nome = nomeDoTel(h.dataset.tel);
    if (!nome) continue;
    algum = true;
    h.textContent = nome;
    h.nextElementSibling.textContent = h.dataset.dados;
  }
  $("#fonte-robo").hidden = !algum;
}
async function buscarNomes(telefones) {
  mostrarNomes();
  if (procurando || !ler("chave", "")) return;
  procurando = true;
  const pedir = (id, campos) => google("/" + encodeURIComponent(id) + "?languageCode=pt-BR&regionCode=BR", campos);
  const falta = () => telefones.some((t) => codigoTel(t) && !contatoDoTel(t));
  try {
    // Contatos antigos ainda não têm o código do telefone. Cada um é consultado uma vez só, até 30 por vez.
    const antigos = Object.keys(contatos).filter((id) => contatos[id].tel === undefined && contatos[id].status !== "semzap").sort((a, b) => contatos[b].quando - contatos[a].quando).slice(0, 30);
    for (const id of antigos) {
      if (!falta()) break;
      try {
        const e = memoria.get(id)?.formattedAddress ? memoria.get(id) : { ...(await pedir(id, ["id", "displayName", "internationalPhoneNumber", "websiteUri"])), id };
        memoria.set(id, e);
        ligarTelefone(e);
      } catch (erro) {
        if (!erro.sumiu) throw erro;
        if (contatos[id]) { contatos[id].tel = ""; salvarContatos(); }
      }
      mostrarNomes();
    }
    for (const id of new Set(telefones.map(contatoDoTel).filter(Boolean))) {
      if (memoria.has(id)) continue;
      try { memoria.set(id, { ...(await pedir(id, ["id", "displayName"])), id }); } catch (erro) { if (!erro.sumiu) throw erro; }
      mostrarNomes();
    }
  } catch { /* sem o nome, a tela segue com o telefone */ }
  procurando = false;
}

const mudar = async (caminho, corpo, aviso) => { await robo(caminho, corpo); await desenharRobo(aviso); };

async function desenharRobo(aviso = "") {
  if (!ler("robo", "")) { avisar("#aviso-robo", ""); return sairDoRobo(); }
  $("#robo-entrar").hidden = true;
  if ($("#robo-dados").hidden) avisar("#aviso-robo", "Carregando...");
  let d;
  try { d = await robo("dados"); } catch (erro) { return avisar("#aviso-robo", erro.message, true); }
  avisar("#aviso-robo", aviso);
  marcarEspera(d.espera.length);
  $("#robo-dados").hidden = false;
  $("#robo-espera").replaceChildren(...(d.espera.length ? d.espera.map((x) => el("article", { className: "empresa" },
    el("h2", { textContent: telefone(x.telefone), data: { tel: x.telefone, dados: `${telefone(x.telefone)} | ${hora(x.ultima)}` } }),
    el("p", { className: "dados", textContent: hora(x.ultima) }),
    el("div", { className: "selos" }, selo(x.espera)),
    el("p", { className: "fala", textContent: x.texto }),
    el("div", { className: "acoes" }, conversar(x.telefone), botao("Devolver ao robô", () => mudar("devolver", { telefone: x.telefone }, "Pronto. O robô responde a partir da próxima mensagem desta pessoa."))),
  )) : [el("p", { className: "dica", textContent: "Ninguém esperando agora." })]));
  $("#robo-pedidos").replaceChildren(...(d.pedidos.length ? d.pedidos.map((x) => el("article", { className: "empresa" },
    el("h2", { textContent: x.nome || "Interessado", data: { tel: x.telefone, dados: [x.nome, telefone(x.telefone), hora(x.criado)].filter(Boolean).join(" | ") } }),
    el("p", { className: "dados", textContent: `${telefone(x.telefone)} | ${hora(x.criado)}` }),
    el("div", { className: "selos" }, selo(SITUACAO[x.situacao] || x.situacao, x.situacao === "confirmado" ? "bom" : "")),
    x.detalhe ? el("p", { className: "fala", textContent: x.detalhe }) : null,
    el("div", { className: "acoes" }, conversar(x.telefone), ...(x.situacao === "novo" ? ["confirmado", "recusado"] : ["novo"]).map((s) => botao(s === "novo" ? "Reabrir" : SITUACAO[s], () => mudar("pedido", { id: x.id, situacao: s }, s === "confirmado" ? "Situação salva. Para contar no gráfico, marque Fechou também em Contatos." : "Situação salva.")))),
  )) : [el("p", { className: "dica", textContent: "Quem pedir um serviço ao robô aparece aqui." })]));
  buscarNomes([...d.espera, ...d.pedidos].map((x) => x.telefone));
  const c = d.consumo, linha = (a, b) => el("li", {}, el("span", { textContent: a }), el("b", { textContent: b }));
  $("#robo-situacao").replaceChildren(
    linha("Atendimento", !d.ativo ? "Desligado" : c.pausado ? "Pausado pelo limite" : "Ligado"),
    linha("Mensagens grátis no mês", `${c.enviadas.toLocaleString("pt-BR")} de ${c.gratis.toLocaleString("pt-BR")}`),
    ...(c.decisao === "seguir" ? [linha("Depois das grátis", "Autorizado")] : []));
  const acoes = [botao(d.ativo ? "Desligar robô" : "Ligar robô", async () => { if (!d.ativo || confirm("Desligar o robô? Quem chamar fica esperando você.")) await mudar("ativo", { ativo: !d.ativo }, d.ativo ? "Robô desligado." : "Robô ligado."); })];
  if (c.decisao === "seguir") acoes.push(botao("Parar nas grátis", () => mudar("limite", { decisao: "parar" }, "O robô vai parar no limite grátis.")));
  else if (c.pausado || c.enviadas >= c.avisar) acoes.push(botao("Autorizar mensagens pagas", async () => { if (confirm("Continuar depois das grátis? Cada mensagem a mais custa cerca de R$ 0,035.")) await mudar("limite", { decisao: "seguir" }, "Autorizado até o fim do mês."); }));
  $("#robo-acoes").replaceChildren(...acoes);
}

$("#robo-entrar").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const campo = ev.target.elements.senha, b = ev.target.querySelector("button");
  b.disabled = true;
  try {
    const { chave } = await robo("entrar", { senha: campo.value });
    gravar("robo", chave);
    campo.value = "";
    await desenharRobo();
  } catch (erro) { avisar("#aviso-robo", erro.message, true); }
  b.disabled = false;
});
$("#robo-sair").addEventListener("click", () => { sairDoRobo(); avisar("#aviso-robo", "Você saiu."); });
// Ao abrir o app ou voltar para ele, atualiza a lista e o número na aba.
const atualizarRobo = () => { if (ler("robo", "") && !document.hidden) desenharRobo(); };
document.addEventListener("visibilitychange", atualizarRobo);
atualizarRobo();
