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
