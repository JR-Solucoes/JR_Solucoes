{
const $ = s => document.querySelector(s), todos = s => document.querySelectorAll(s);
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const vezes = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
// Sorteio fixo: o desenho sai igual em toda visita.
const sorte = n => { const x = Math.sin(n * 91.7 + 3.1) * 43758.5; return x - Math.floor(x); };

// Interior de cada sabonete, em uma face de 240 x 300.
const desenhos = {
  ondas: t => vezes(6, i => { const y = 10 + i * 54;
    return `<path d="M-10 ${y}C50 ${y - 46} 80 ${y + 50} 135 ${y + 8}S215 ${y - 34} 250 ${y + 14}V${y + 30}C205 ${y - 8} 190 ${y + 34} 135 ${y + 30}S50 ${y - 14} -10 ${y + 22}Z" fill="${i % 2 ? "#fff" : t}" opacity="${i % 2 ? .5 : .75}"/>`; }),
  petalas: t => vezes(34, i => `<ellipse rx="13" ry="4.5" fill="${i % 3 ? t : "#FFF1B8"}" transform="translate(${sorte(i) * 240} ${sorte(i + 50) * 300}) rotate(${sorte(i + 99) * 180})"/>`),
  camadas: t => `<path d="M0 78C70 50 130 108 240 70V150C150 178 80 122 0 156Z" fill="#fff" opacity=".6"/><path d="M0 156C80 122 150 178 240 150V232C160 206 90 260 0 226Z" fill="${t}" opacity=".6"/><path d="M0 226C90 260 160 206 240 232V300H0Z" fill="${t}"/>`,
  graos: t => vezes(70, i => `<ellipse rx="${3 + sorte(i) * 5}" ry="${2 + sorte(i + 7) * 3}" fill="${i % 3 ? "#FFF6E2" : t}" transform="translate(${sorte(i + 20) * 240} ${sorte(i + 140) * 300}) rotate(${sorte(i + 60) * 180})"/>`),
  folhas: t => vezes(20, i => `<path d="M-24 0Q0 -10 24 0Q0 10 -24 0Z" fill="${t}" opacity="${.55 + sorte(i) * .45}" transform="translate(${sorte(i + 11) * 240} ${sorte(i + 70) * 300}) rotate(${sorte(i + 33) * 180})"/>`),
  marmore: t => vezes(6, i => { const x = i * 52 - 20;
    return `<path d="M${x} -5C${x + 80} 60 ${x - 50} 130 ${x + 30} 180S${x - 10} 260 ${x + 50} 305" fill="none" stroke="${t}" stroke-width="${3 + (i % 3) * 6}" opacity="${.35 + (i % 2) * .4}"/>`; }),
};
let n = 0;
const sabonete = s => { const id = "c" + n++, escuro = s.desenho === "marmore", miolo = (desenhos[s.desenho] || desenhos.ondas)(s.tom);
  return `<clipPath id="${id}"><rect width="240" height="300" rx="46"/></clipPath>
  <rect x="34" y="34" width="240" height="300" rx="46" fill="#4B0F2E" opacity=".16"/>
  ${vezes(12, i => `<rect x="${24 - i * 2}" y="${18 - i * 1.5}" width="240" height="300" rx="46" fill="${s.cor}"/>`)}
  <g fill="#4B0F2E" opacity=".34">${`<path fill-rule="evenodd" d="M240 46Q240 13 213 4L237 22Q264 34 264 64V272Q264 318 218 318H70Q46 318 34 306L10 288Q22 300 46 300H194Q240 300 240 254Z"/>`}</g>
  <g clip-path="url(#${id})"><rect width="240" height="300" fill="${s.cor}"/>${miolo}
  <path d="M0 0H240L0 210Z" fill="#fff" opacity=".13"/></g>
  <rect x="5" y="5" width="230" height="290" rx="41" fill="none" stroke="#fff" stroke-width="4" opacity=".5"/>
  <ellipse cx="120" cy="150" rx="86" ry="62" fill="${s.cor}"/><ellipse cx="120" cy="150" rx="86" ry="62" fill="none" stroke="#4B0F2E" stroke-width="3" opacity=".35"/>
  <path d="M36 164C48 190 82 212 120 212S192 190 204 164" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>
  <g font-family="'Yeseva One',Georgia,serif" font-size="33" text-anchor="middle">
  <g fill="${escuro ? "#1F1A24" : "#fff"}" opacity=".6"><text x="121" y="146">Bela</text><text x="121" y="179">Essência</text></g>
  <g fill="${escuro ? "#fff" : "#4B0F2E"}"><text x="120" y="144">Bela</text><text x="120" y="177">Essência</text></g></g>`; };

const bolha = (x, y, r) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#fff" opacity=".38"/><circle r="${r}" fill="none" stroke="#fff" stroke-width="2.5"/><path d="M${-r * .62} ${-r * .1}A${r * .64} ${r * .64} 0 0 1 ${-r * .1} ${-r * .62}" fill="none" stroke="#fff" stroke-width="${r * .15}" stroke-linecap="round"/></g>`;

// Capa: três sabonetes; a espuma está em style.css (.capa::after).
const [a, b, c] = [SABONETES[0], SABONETES[2], SABONETES[1]].map(s => s || SABONETES[0]);
$("#cena").innerHTML = `<circle cx="430" cy="390" r="330" fill="#FFD6D3"/>
  <g transform="translate(30 270) rotate(-13) scale(1.08)">${sabonete(a)}</g>
  <g transform="translate(478 222) rotate(12) scale(1.1)">${sabonete(c)}</g>
  <g transform="translate(222 170) rotate(-3) scale(1.4)">${sabonete(b)}</g>
  ${bolha(120, 190, 44)}${bolha(208, 92, 24)}${bolha(640, 110, 54)}${bolha(560, 50, 20)}${bolha(712, 208, 18)}${bolha(52, 300, 17)}`;

$("#aviso").hidden = !SITE.exemplo;
$("#lista").innerHTML = SABONETES.map(s => `<li style="background:${esc(s.fundo)}">${s.foto
  ? `<img src="${esc(s.foto)}" alt="Sabonete ${esc(s.nome)}" loading="lazy">`
  : `<svg viewBox="-8 -8 290 350" aria-hidden="true">${sabonete(s)}</svg>`}<h3>${esc(s.nome)}</h3><p>${esc(s.texto)}</p></li>`).join("");

// Barra inteira à esquerda e fatias já cortadas à direita.
const fatia = (x, w, id) => `<path d="M${x} 62L${x + 46} 22H${x + w + 46}L${x + w} 62Z" fill="#FBD0CB"/><path d="M${x + w} 62L${x + w + 46} 22V200L${x + w} 240Z" fill="#B85459"/>
  <clipPath id="${id}"><path d="M${x} 62H${x + w}V240H${x}Z"/></clipPath><g clip-path="url(#${id})"><rect x="${x}" y="62" width="${w}" height="178" fill="#EFA39B"/>
  <path d="M0 120${vezes(10, i => `Q${i * 120 + 30} 84 ${i * 120 + 60} 120T${i * 120 + 120} 120`)}V172${vezes(10, i => `Q${1170 - i * 120} 208 ${1140 - i * 120} 172T${1080 - i * 120} 172`)}Z" fill="#fff" opacity=".75"/>
  <path d="M0 196${vezes(10, i => `Q${i * 120 + 30} 172 ${i * 120 + 60} 196T${i * 120 + 120} 196`)}V240H0Z" fill="#C9605F"/></g>`;
$("#barra").innerHTML = `<path d="M0 240H1200V252H0Z" fill="#7A2A50"/>${[1070, 940, 810, 680].map((x, i) => fatia(x, 76, "f" + i)).join("")}${fatia(0, 560, "f9")}
  <path d="M614 4L660 -36V178L614 218Z" fill="#E6E1EA"/><path d="M614 4L622 -3V211L614 218Z" fill="#fff"/>`;

const insta = `https://www.instagram.com/${SITE.instagram}/`;
todos("[data-insta]").forEach(e => { e.href = insta; e.target = "_blank"; e.rel = "noopener"; });
$("[data-arroba]").textContent = "@" + SITE.instagram;
$("[data-direct]").href = `https://ig.me/m/${SITE.instagram}`;
if (SITE.whatsapp) { const z = $("[data-zap]"); z.hidden = false;
  z.href = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Olá! Vi o site da Bela Essência e quero saber mais sobre os sabonetes.")}`; }
}
