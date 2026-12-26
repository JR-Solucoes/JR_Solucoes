const linkZap = (texto) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`;

document.querySelectorAll("[data-zap]").forEach((a) => {
  a.href = linkZap(a.dataset.zap);
  a.target = "_blank";
  a.rel = "noopener";
});

// Depois do último dia, a promoção some sozinha do site.
if (new Date() > new Date(`${CONFIG.fimPromocao}T23:59:59-03:00`)) {
  document.querySelectorAll("[data-promo]").forEach((e) => (e.hidden = true));
  document.querySelectorAll("[data-pos-promo]").forEach((e) => (e.hidden = false));
}

document.getElementById("pedido").addEventListener("submit", (ev) => {
  ev.preventDefault();
  const d = new FormData(ev.target);
  const detalhes = d.get("detalhes").trim();
  const texto = `Olá! Meu nome é ${d.get("nome").trim()}.\nProcuro: ${d.get("servico")}.` + (detalhes ? `\n${detalhes}` : "");
  window.location.href = linkZap(texto);
});

// Destaca no menu a parte da página que está na tela. Sites tem três partes, com abas próprias.
const menu = document.querySelector(".menu");
const abas = document.querySelector(".abas");
const partes = [...document.querySelectorAll("section")];
let parteAtual;
const destacarLink = (lista, hash) => {
  let atual = null;
  lista.querySelectorAll("a").forEach((l) => {
    if (l.hash === hash) (atual = l).setAttribute("aria-current", "true");
    else l.removeAttribute("aria-current");
  });
  return atual;
};
const marcarMenu = () => {
  const atual = partes.filter((s) => s.getBoundingClientRect().top < innerHeight * 0.45).pop() || null;
  if (atual === parteAtual) return;
  parteAtual = atual;
  const hash = atual ? `#${atual.id}` : "";
  abas.hidden = !destacarLink(abas, hash);
  const link = destacarLink(menu, abas.hidden ? hash : "#promocao");
  if (link) menu.scrollTo({ left: link.offsetLeft - menu.clientWidth / 2 + link.offsetWidth / 2 });
  else if (!atual) menu.scrollTo({ left: 0 });
};
addEventListener("scroll", marcarMenu, { passive: true });
marcarMenu();

// A fita de sites da abertura anda para o lado conforme a página desce.
const fita = document.querySelector(".fita");
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const andar = () => {
    const sobra = fita.scrollWidth - innerWidth;
    fita.style.transform = `translateX(${-Math.min(scrollY * 0.6, sobra)}px)`;
  };
  addEventListener("scroll", andar, { passive: true });
  andar();
}

// Carrosséis de exemplos: andam sozinhos enquanto estão na tela e param quando a pessoa mexe.
const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelectorAll(".trilho").forEach((trilho) => {
  const parte = trilho.closest("section");
  const tarefas = [...trilho.children];
  const pausa = parte.querySelector(".pausa");
  let tarefaAtual = -1, tocando = !semMovimento, naTela = false, relogio;

  const agendar = () => {
    clearTimeout(relogio);
    if (tocando && naTela) relogio = setTimeout(() => irPara(tarefaAtual + 1), 7000);
  };
  const destacar = (n) => {
    if (n === tarefaAtual) return;
    tarefaAtual = n;
    tarefas.forEach((t, i) => t.classList.toggle("ativa", i === n));
    agendar();
  };
  const irPara = (n) => {
    const i = (n + tarefas.length) % tarefas.length;
    trilho.scrollTo({ left: tarefas[i].offsetLeft - tarefas[0].offsetLeft, behavior: semMovimento ? "auto" : "smooth" });
  };
  const tocar = (sim) => {
    tocando = sim;
    pausa.textContent = sim ? "Pausar" : "Continuar";
    agendar();
  };
  const maisPerto = () => {
    // no fim da rolagem, o último exemplo é sempre o atual
    if (trilho.scrollLeft + trilho.clientWidth >= trilho.scrollWidth - 4) return tarefas.length - 1;
    const d = tarefas.map((t) => Math.abs(t.offsetLeft - tarefas[0].offsetLeft - trilho.scrollLeft));
    return d.indexOf(Math.min(...d));
  };
  trilho.classList.add("anima");
  parte.querySelector(".controle").hidden = false;
  pausa.hidden = semMovimento;
  trilho.addEventListener("scroll", () => destacar(maisPerto()), { passive: true });
  trilho.addEventListener("pointerdown", () => tocar(false));
  trilho.addEventListener("focusin", () => tocar(false));
  trilho.addEventListener("wheel", (ev) => { if (Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) tocar(false); }, { passive: true });
  pausa.addEventListener("click", () => tocar(!tocando));
  parte.querySelectorAll(".anda").forEach((b) => b.addEventListener("click", () => {
    tocar(false);
    irPara(tarefaAtual + Number(b.dataset.passo));
  }));
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => {
      naTela = e.isIntersecting;
      if (naTela && tarefaAtual < 0) destacar(0);
      agendar();
    }, { threshold: 0.35 }).observe(trilho);
  } else {
    destacar(0);
  }
});

// Animações: cada item aparece quando entra na tela, em sequência dentro do grupo.
const grupos = ["section h2, section .intro", ".mosaico > *", ".vitrine li", ".planos > li", ".trilho", ".servicos li", ".passos li", "details", "form"];
const surgir = (e) => {
  e.classList.add("visivel");
  // devolve o elemento ao estado normal para não atrapalhar outros efeitos
  setTimeout(() => e.classList.remove("surge", "lado", "visivel"), 1200);
};
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const obs = new IntersectionObserver((entradas) => {
    entradas.filter((x) => x.isIntersecting).forEach((x, i) => {
      x.target.style.setProperty("--espera", `${Math.min(i, 5) * 0.08}s`);
      surgir(x.target);
      obs.unobserve(x.target);
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(grupos.join(",")).forEach((e) => {
    if (e.getBoundingClientRect().top < innerHeight) return; // já está na tela
    e.classList.add("surge");
    if (e.matches(".servicos li")) e.classList.add("lado");
    obs.observe(e);
  });
  // navegação por teclado: nunca deixar o foco em algo invisível
  document.addEventListener("focusin", (ev) => {
    const e = ev.target.closest(".surge");
    if (e) surgir(e);
  });
}
