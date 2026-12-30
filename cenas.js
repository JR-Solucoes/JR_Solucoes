{
  // Links do WhatsApp e fim da promoção: os dados ficam em config.js.
  document.querySelectorAll("[data-zap]").forEach((a) => {
    a.href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(a.dataset.zap)}`;
    a.target = "_blank";
    a.rel = "noopener";
  });
  if (new Date() > new Date(`${CONFIG.fimPromocao}T23:59:59-03:00`)) {
    document.querySelectorAll("[data-promo]").forEach((e) => (e.hidden = true));
    document.querySelectorAll("[data-pos-promo]").forEach((e) => (e.hidden = false));
  }

  const parado = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const palco = document.querySelector(".palco");
  const todos = (s) => [...palco.querySelectorAll(s)];
  const pecas = todos(".peca"), palavras = todos(".palavra"), sopros = todos(".sopro"), falas = todos(".fala"), pontos = todos(".pontos button");
  const faixas = [...document.querySelectorAll(".faixa")]; // a cor de cada cena vem da faixa do mesmo serviço
  const pausa = palco.querySelector(".pausa");
  const total = pecas.length;
  let atual = -1, tocando = !parado, naTela = true, relogio, pronto;

  // Lugar de cada peça na órbita conforme a distância até o centro: [x, y, tamanho, opacidade]
  const lugares = {
    0: [0, 0, 1, 1], 1: [32, -7, 0.4, 1], "-1": [-32, -7, 0.4, 1],
    2: [21, -23, 0.2, 1], "-2": [-21, -23, 0.2, 1], 3: [0, -20, 0.1, 0],
  };
  const agendar = () => {
    clearTimeout(relogio);
    if (tocando && naTela && !document.hidden) relogio = setTimeout(() => ir(atual + 1), 5500);
  };
  const ir = (n) => {
    const novo = (n + total) % total;
    if (novo === atual) return agendar();
    const antes = atual;
    atual = novo;
    pecas.forEach((p, i) => {
      let d = (i - atual + total) % total;
      if (d > total / 2) d -= total;
      const [x, y, e, o] = lugares[d];
      p.style.cssText = `--px:${x};--py:${y};--e:${e};--o:${o}`;
      p.className = `peca ${d === 0 ? "centro" : Math.abs(d) === 1 ? "lado" : "tras"}`;
      p.tabIndex = Math.abs(d) === 1 ? 0 : -1;
    });
    palavras.forEach((p, i) => { p.classList.toggle("ativa", i === atual); p.classList.toggle("saiu", i === antes); });
    falas.forEach((f, i) => f.classList.toggle("ativa", i === atual));
    sopros.forEach((s, i) => { s.classList.toggle("ativa", i === atual); s.classList.remove("pronto"); });
    pontos.forEach((b, i) => (i === atual ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
    const { cor, tinta } = faixas[atual].dataset;
    for (const e of [palco, document.querySelector(".topo")]) { e.style.setProperty("--cor", cor); e.style.setProperty("--tinta", tinta); }
    clearTimeout(pronto);
    pronto = setTimeout(() => sopros[atual].classList.add("pronto"), 1050);
    agendar();
  };
  const tocar = (sim) => {
    tocando = sim;
    pausa.textContent = sim ? "Pausar" : "Continuar";
    agendar();
  };
  const mexer = (n) => { tocar(false); ir(n); };

  pausa.hidden = parado;
  pausa.addEventListener("click", () => tocar(!tocando));
  palco.querySelectorAll(".anda").forEach((b) => b.addEventListener("click", () => mexer(atual + Number(b.dataset.passo))));
  pontos.forEach((b, i) => b.addEventListener("click", () => mexer(i)));
  palco.addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowRight") mexer(atual + 1);
    if (ev.key === "ArrowLeft") mexer(atual - 1);
  });

  // Arrastar troca de cena; um toque na peça do lado também.
  let inicio = null, arrastou = false;
  palco.addEventListener("pointerdown", (ev) => { inicio = ev.clientX; arrastou = false; palco.classList.add("puxando"); });
  addEventListener("pointerup", (ev) => {
    palco.classList.remove("puxando");
    if (inicio === null) return;
    const d = ev.clientX - inicio;
    inicio = null;
    if (Math.abs(d) > 45) { arrastou = true; mexer(atual + (d < 0 ? 1 : -1)); }
  });
  addEventListener("pointercancel", () => { inicio = null; palco.classList.remove("puxando"); });
  palco.addEventListener("click", (ev) => { if (arrastou) { ev.preventDefault(); ev.stopPropagation(); arrastou = false; } }, true);
  palco.addEventListener("dragstart", (ev) => ev.preventDefault());
  pecas.forEach((p, i) => p.addEventListener("click", () => { if (i !== atual) mexer(i); }));

  if (!parado) {
    // Os objetos soltos acompanham o mouse, e a palavra de fundo das faixas anda com a rolagem.
    palco.addEventListener("pointermove", (ev) => {
      if (ev.pointerType !== "mouse") return;
      palco.style.setProperty("--mx", (0.5 - ev.clientX / innerWidth) * 2);
      palco.style.setProperty("--my", (0.5 - ev.clientY / innerHeight) * 2);
    });
    addEventListener("scroll", () => faixas.forEach((f, i) => {
      const r = f.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) f.querySelector(".fundo").style.setProperty("--anda", `${(r.top + r.height / 2 - innerHeight / 2) * (i % 2 ? -0.25 : 0.25)}px`);
    }), { passive: true });
  }
  document.addEventListener("visibilitychange", agendar);
  new IntersectionObserver(([e]) => { naTela = e.isIntersecting; agendar(); }, { threshold: 0.3 }).observe(palco);
  ir(0);
}
