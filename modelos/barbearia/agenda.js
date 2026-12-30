// Os preços e tempos ficam no index.html, em data-preco e data-minutos de cada serviço.
{
  // Horário de funcionamento por dia da semana (0 = domingo). Dia sem horário fica fechado.
  const funcionamento = { 2: [9, 20], 3: [9, 20], 4: [9, 20], 5: [9, 20], 6: [9, 17] };
  const $ = (id) => document.getElementById(id);
  const reais = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const servicos = [...document.querySelectorAll("#servicos input")];
  const marcados = () => servicos.filter((s) => s.checked);
  const somar = (campo) => marcados().reduce((s, e) => s + Number(e.dataset[campo]), 0);
  const escolhido = (nome) => document.querySelector(`input[name="${nome}"]:checked`);

  const ficha = (nome, valor, texto, menor) => {
    const l = document.createElement("label"), i = document.createElement("input"), s = document.createElement("span");
    Object.assign(i, { type: "radio", name: nome, value: valor, required: true });
    s.textContent = texto;
    if (menor) { const p = document.createElement("small"); p.textContent = menor; s.append(p); }
    l.append(i, s);
    return l;
  };

  // Próximos seis dias em que a barbearia abre
  const dias = [];
  for (let d = new Date(); dias.length < 6; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    const f = funcionamento[d.getDay()];
    if (!f) continue;
    const hoje = d.toDateString() === new Date().toDateString();
    if (hoje && new Date().getHours() >= f[1] - 2) continue;
    dias.push({ d, f, hoje });
  }
  $("dias").append(...dias.map(({ d }, i) => ficha("dia", i, d.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", ""), d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }))));

  // Só oferece horários em que o serviço termina antes de fechar
  const horarios = () => {
    const { f, hoje } = dias[Number(escolhido("dia").value)], antes = escolhido("hora")?.value, lista = [];
    const agora = new Date().getHours() + new Date().getMinutes() / 60;
    for (let h = f[0]; h + Math.max(somar("minutos"), 30) / 60 <= f[1]; h++) if (!hoje || h > agora) lista.push(`${h}h`);
    $("horas").replaceChildren(...lista.map((h) => ficha("hora", h, h)));
    const mesmo = [...$("horas").querySelectorAll("input")].find((i) => i.value === antes);
    if (mesmo) mesmo.checked = true;
  };
  const mostrar = () => {
    const n = marcados().length;
    $("tempo").textContent = n ? `${n} ${n === 1 ? "serviço" : "serviços"}, ${somar("minutos")} min` : "Escolha um serviço";
    $("total").textContent = n ? reais(somar("preco")) : "";
    $("enviar").disabled = !n;
    $("mensagem").replaceChildren();
  };

  servicos.forEach((s) => s.addEventListener("change", () => {
    // O combo já inclui corte e barba
    const combo = "Combo corte e barba", dentro = ["Corte", "Degradê", "Barba"];
    if (s.checked && s.value === combo) servicos.forEach((o) => { if (dentro.includes(o.value)) o.checked = false; });
    if (s.checked && dentro.includes(s.value)) servicos.find((o) => o.value === combo).checked = false;
    if (s.checked && s.value === "Corte") servicos.find((o) => o.value === "Degradê").checked = false;
    if (s.checked && s.value === "Degradê") servicos.find((o) => o.value === "Corte").checked = false;
    horarios();
    mostrar();
  }));
  $("dias").addEventListener("change", horarios);
  $("marcar").addEventListener("input", () => $("mensagem").replaceChildren());
  document.querySelectorAll("[data-escolher]").forEach((b) => b.addEventListener("click", () => {
    const s = servicos.find((o) => o.value === b.dataset.escolher);
    if (!s.checked) s.click();
    $("agendar").scrollIntoView();
  }));
  document.querySelectorAll("[data-preco-de]").forEach((e) => (e.textContent = reais(Number(servicos.find((s) => s.value === e.dataset.precoDe).dataset.preco))));

  $("marcar").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const { d } = dias[Number(escolhido("dia").value)];
    const quando = d.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "2-digit" });
    const texto = [`Olá! Sou ${$("nome").value.trim()} e quero agendar:`, ...marcados().map((s) => s.value), `${quando}, às ${escolhido("hora").value}`, `Total: ${reais(somar("preco"))}`].join("\n");
    // No site do cliente, troque as linhas abaixo por:
    // location.href = `https://wa.me/55DDDNUMERO?text=${encodeURIComponent(texto)}`;
    const m = document.createElement("p"), o = document.createElement("p");
    m.className = "mensagem"; m.textContent = texto;
    o.className = "obs"; o.textContent = "No site real, esta mensagem abre no WhatsApp da barbearia, que confirma o horário.";
    $("mensagem").replaceChildren(m, o);
  });
  $("dias").querySelector("input").checked = true;
  horarios();
  mostrar();
}
