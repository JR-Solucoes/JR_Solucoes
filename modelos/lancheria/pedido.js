// Os preços ficam no index.html, em data-preco de cada item do cardápio.
{
  const $ = (id) => document.getElementById(id);
  const reais = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const itens = new Map([...document.querySelectorAll("[data-item]")].map((e) => [e.dataset.item, { e, preco: Number(e.dataset.preco), qtd: 0 }]));
  const escolhidos = () => [...itens].filter(([, i]) => i.qtd);
  const total = () => escolhidos().reduce((s, [, i]) => s + i.qtd * i.preco, 0);

  let naAbertura = true;
  const mostrar = () => {
    const n = escolhidos().reduce((s, [, i]) => s + i.qtd, 0);
    itens.forEach((i) => (i.e.querySelector("output").textContent = i.qtd));
    // Na abertura, o pedido aparece no botão do topo; depois dela, na barra de baixo
    $("sacola").hidden = !n || naAbertura;
    $("atalho").textContent = n ? `Ver pedido (${n})` : "Montar pedido";
    document.body.classList.toggle("com-pedido", n > 0);
    $("resumo").textContent = `${n} ${n === 1 ? "item" : "itens"}, ${reais(total())}`;
    $("lista").replaceChildren(...escolhidos().map(([nome, i]) => {
      const li = document.createElement("li"), a = document.createElement("span"), b = document.createElement("span");
      a.textContent = `${i.qtd}x ${nome}`;
      b.textContent = reais(i.qtd * i.preco);
      li.append(a, b);
      return li;
    }));
    $("total").textContent = reais(total());
    $("mensagem").replaceChildren();
  };
  const somar = (nome, d) => { const i = itens.get(nome); i.qtd = Math.max(0, i.qtd + d); mostrar(); };

  itens.forEach((i, nome) => i.e.addEventListener("click", (ev) => { const b = ev.target.closest("[data-d]"); if (b) somar(nome, Number(b.dataset.d)); }));
  document.querySelectorAll("[data-somar]").forEach((b) => b.addEventListener("click", () => {
    somar(b.dataset.somar, 1);
    b.textContent = "Adicionado";
    setTimeout(() => (b.textContent = "Adicionar"), 1200);
  }));
  document.querySelectorAll("[data-preco-de]").forEach((e) => (e.textContent = reais(itens.get(e.dataset.precoDe).preco)));

  new IntersectionObserver(([e]) => { naAbertura = e.isIntersecting; $("sacola").hidden = naAbertura || !escolhidos().length; }, { rootMargin: "-45% 0px 0px" }).observe(document.querySelector(".palco"));
  $("sacola").addEventListener("click", () => $("pedido").showModal());
  $("atalho").addEventListener("click", (ev) => { if (escolhidos().length) { ev.preventDefault(); $("pedido").showModal(); } });
  $("fechar").addEventListener("click", () => $("pedido").close());
  $("pedido").addEventListener("click", (ev) => { if (ev.target === $("pedido")) $("pedido").close(); });
  $("entrega").addEventListener("change", () => {
    const casa = $("entrega").value === "Entregar em casa";
    $("campo-endereco").hidden = !casa;
    $("endereco").required = casa;
  });
  $("dados").addEventListener("input", () => $("mensagem").replaceChildren());
  $("dados").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const obs = $("observacao").value.trim(), casa = $("entrega").value === "Entregar em casa";
    const texto = [`Olá! Sou ${$("nome").value.trim()} e quero pedir:`, ...escolhidos().map(([n, i]) => `${i.qtd}x ${n}`), `Total: ${reais(total())}`, casa ? `Entregar em: ${$("endereco").value.trim()}` : $("entrega").value, `Pagamento: ${$("pagamento").value}`, ...(obs ? [`Observação: ${obs}`] : [])].join("\n");
    // No site do cliente, troque as linhas abaixo por:
    // location.href = `https://wa.me/55DDDNUMERO?text=${encodeURIComponent(texto)}`;
    const m = document.createElement("p"), o = document.createElement("p");
    m.className = "mensagem"; m.textContent = texto;
    o.className = "obs"; o.textContent = "No site real, esta mensagem abre no WhatsApp da lancheria.";
    $("mensagem").replaceChildren(m, o);
    o.scrollIntoView({ block: "end" });
  });
  mostrar();
}
