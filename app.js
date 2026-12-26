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

// Animações: cada item aparece quando entra na tela, em sequência dentro do grupo.
const grupos = ["section h2, section .intro", ".lista li", ".vitrine li", ".planos tr", ".antes li", ".servicos li", ".passos li", "details", "form > *"];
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
    if (e.matches(".antes li, .passos li")) e.classList.add("lado");
    obs.observe(e);
  });
  // navegação por teclado: nunca deixar o foco em algo invisível
  document.addEventListener("focusin", (ev) => {
    const e = ev.target.closest(".surge");
    if (e) surgir(e);
  });
}
