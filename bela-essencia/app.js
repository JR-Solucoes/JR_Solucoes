{
const $ = s => document.querySelector(s);
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
$("#lista").innerHTML = SABONETES.map(s => `<li><img src="${esc(s.foto)}" alt="Sabonetes: ${esc(s.nome)}" loading="lazy"><h3>${esc(s.nome)}</h3><p>${esc(s.texto)}</p></li>`).join("");
$("#aromas ul").innerHTML = AROMAS.map(a => `<li><img src="${esc(a.foto)}" alt="Sabonete embalado, aroma ${esc(a.nome)}" loading="lazy"><h3>${esc(a.nome)}</h3></li>`).join("");

document.querySelectorAll("[data-insta]").forEach(e => { e.href = `https://www.instagram.com/${SITE.instagram}/`; e.target = "_blank"; e.rel = "noopener"; });
$("[data-arroba]").textContent = "@" + SITE.instagram;
document.querySelectorAll("[data-direct]").forEach(e => { e.href = `https://ig.me/m/${SITE.instagram}`; });
if (SITE.whatsapp) { const z = $("[data-zap]"); z.hidden = false;
  z.href = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Olá! Vi o site da Bela Essência e quero saber mais sobre os sabonetes.")}`; }
}
