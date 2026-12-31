{
const $ = s => document.querySelector(s);
const parado = matchMedia('(prefers-reduced-motion:reduce)').matches;
const TAU = Math.PI * 2;

// Clareia (k>0) ou escurece (k<0) uma cor #rrggbb
const tom = (hex, k) => '#' + [1, 3, 5].map(i => {
  const v = parseInt(hex.slice(i, i + 2), 16);
  return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)).toString(16).padStart(2, '0');
}).join('');

// Receita: lista de pontos na ordem em que são crochetados (raio 1 = borda da peça).
const receita = (() => {
  const pontos = [], PETALAS = 10, VOLTAS = 12, R0 = .05, R1 = .8, h = (R1 - R0) / VOLTAS;
  for (let v = 0; v < VOLTAS; v++) {
    const r = R0 + v * h, meio = r + h / 2;
    const porPetala = Math.max(2, Math.round(TAU * meio / (PETALAS * .03)));
    const n = porPetala * PETALAS, da = TAU / n;
    const largura = meio < .3 ? .4 : .4 - (meio - .3) * .62;
    for (let i = 0; i < n; i++) {
      const fase = Math.abs((i % porPetala + .5) / porPetala - .5);
      const cheio = v < 2 || v === VOLTAS - 1 || fase < largura;
      if (cheio || i % 2 === 0) pontos.push({ a: i * da, b: i * da, r, s: r + h, da: cheio ? da : da * 2 });
    }
  }
  const CONCHAS = 32, passo = TAU / CONCHAS;
  for (let c = 0; c < CONCHAS; c++) for (let j = 0; j < 7; j++) {
    const t = (j - 3) / 3;
    pontos.push({ a: c * passo + t * passo * .16, b: c * passo + t * passo * .44, r: R1 + .005, s: R1 + .16 - t * t * .06, da: passo * .15, borda: 1 });
  }
  return pontos;
})();

class Croche {
  constructor(el) { this.el = el; [this.cs, this.cf] = el.querySelectorAll('canvas'); this.feitos = 0; }
  limpar() {
    this.px = Math.round(this.el.clientWidth * Math.min(devicePixelRatio || 1, 2));
    for (const c of [this.cs, this.cf]) c.width = c.height = this.px;
    this.feitos = 0;
  }
  ponto(p) {
    const R = this.px / 2, xy = (a, r) => [R + Math.cos(a) * r * R * .99, R + Math.sin(a) * r * R * .99];
    const [x0, y0] = xy(p.a, p.r), [x1, y1] = xy(p.b, p.s), cor = p.borda ? this.borda : this.fio;
    const e0 = xy(p.b - p.da / 2, p.s), e1 = xy(p.b + p.da / 2, p.s), m = xy(p.b, p.s + .008);
    const traco = (c, cor, w, dx = 0) => {
      c.lineCap = 'round'; c.strokeStyle = cor; c.lineWidth = w * R;
      c.beginPath(); c.moveTo(x0 + dx, y0 + dx); c.lineTo(x1 + dx, y1 + dx);
      c.moveTo(e0[0] + dx, e0[1] + dx); c.quadraticCurveTo(m[0] + dx, m[1] + dx, e1[0] + dx, e1[1] + dx); c.stroke();
    };
    traco(this.cs.getContext('2d'), '#1d0a0e', .026);
    const f = this.cf.getContext('2d');
    traco(f, tom(cor, -.3), .025);
    traco(f, cor, .018);
    traco(f, tom(cor, .45), .005, -.004 * R);
    // laçadas atravessadas na haste
    f.strokeStyle = tom(cor, -.2); f.lineWidth = .004 * R; f.beginPath();
    const ux = (y1 - y0) * .16, uy = (x0 - x1) * .16;
    for (const t of [.35, .62]) {
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      f.moveTo(x - ux, y - uy); f.lineTo(x + ux + (x1 - x0) * .15, y + uy + (y1 - y0) * .15);
    }
    f.stroke();
  }
  ate(n) { while (this.feitos < Math.min(n, receita.length)) this.ponto(receita[this.feitos++]); }
}

/* Abertura: a toalhinha se crocheta sozinha */
{
  const palco = $('#palco'), peca = new Croche(palco), total = receita.length;
  peca.fio = '#fff3e8'; peca.borda = '#b9cfc9';
  const agulha = $('#agulha'), novelo = $('#novelo'), fio = $('#fioSolto');
  let largura = 0, visivel = true, prog = parado ? 1 : .3, antes = 0, fim = 0, hx = 0, hy = 0, pronto = false;
  const medir = () => { largura = palco.clientWidth; peca.limpar(); peca.ate(prog * total); };

  const cena = t => {
    const L = largura, p = receita[Math.min(total - 1, Math.max(0, peca.feitos - 1))];
    // terminada a peça, a agulha descansa na borda
    let ax = L / 2 + Math.cos(p.b) * p.s * L / 2, ay = L / 2 + Math.sin(p.b) * p.s * L / 2;
    if (prog >= 1) { ax = L * .56; ay = L * .5; } else ay += Math.sin(t / 55) * 5;
    const k = hx && !parado ? (prog >= 1 ? .05 : .35) : 1;
    hx += (ax - hx) * k; hy += (ay - hy) * k;
    const e = L / 620, nx = L * .1, ny = L * .8;
    agulha.setAttribute('transform', `translate(${hx} ${hy}) scale(${e * 1.15})`);
    novelo.setAttribute('transform', `translate(${nx} ${ny}) rotate(${prog * 1500}) scale(${e * 1.25})`);
    fio.setAttribute('d', `M${nx + 40 * e} ${ny - 40 * e}C${L * .3} ${ny + L * .16 + Math.sin(t / 420) * 12},${(nx + hx) / 2} ${hy + L * .12},${hx} ${hy}`);
    fio.setAttribute('stroke-width', 5 * e);
    if (prog >= 1 && !fim) fim = t;
    pronto = parado || (fim && t - fim > 3000);
  };
  const quadro = t => {
    if (!visivel) { antes = 0; return; }
    const dt = antes ? Math.min(50, t - antes) : 16; antes = t;
    if (prog < 1) { prog = Math.min(1, prog + dt / 13000); peca.ate(prog * total); }
    cena(t);
    if (!pronto) requestAnimationFrame(quadro);
  };
  medir(); requestAnimationFrame(quadro);
  const tamanho = new ResizeObserver(() => { if (palco.clientWidth !== largura) { medir(); hx = 0; cena(performance.now()); } });
  tamanho.observe(palco);
  const olho = new IntersectionObserver(([e]) => {
    const v = e.isIntersecting; if (v && !visivel && !pronto) requestAnimationFrame(quadro); visivel = v;
  });
  olho.observe(palco);
}

/* Monte a sua peça */
{
  const tipos = [['sousplat', 'Sousplat', 'sousplat', 'sousplats'], ['centro', 'Centro de mesa', 'centro de mesa', 'centros de mesa'], ['descanso', 'Descanso de panela', 'descanso de panela', 'descansos de panela']];
  const cores = [['cru', '#f6ead9'], ['branco', '#fdfdfb'], ['rosa', '#e3a19f'], ['vermelho', '#b3202e'], ['verde', '#2f6b4a'], ['azul', '#8ba3c7'], ['marrom', '#a8775a'], ['dourado', '#cfa24a']];
  const est = { tipo: 'sousplat', fio: 'cru', borda: 'rosa', qtd: 4 };
  $('#tipos').innerHTML = tipos.map(([id, nome]) => `<label><input type="radio" name="tipo" id="t-${id}" value="${id}" ${id === est.tipo ? 'checked' : ''}><span>${nome}</span></label>`).join('');
  for (const [alvo, g] of [['#fios', 'fio'], ['#bordas', 'borda']])
    $(alvo).innerHTML = cores.map(([n, c]) => `<label title="${n}"><input type="radio" name="${g}" id="${g}-${n}" value="${n}" aria-label="${n}" ${n === est[g] ? 'checked' : ''}><span style="background:${c}"></span></label>`).join('');

  const el = $('#peca'), peca = new Croche(el), hex = n => cores.find(c => c[0] === n)[1];
  let vez = 0, largura = 0;
  const tecer = anima => {
    const minha = ++vez; largura = el.clientWidth;
    peca.fio = hex(est.fio); peca.borda = hex(est.borda); peca.limpar();
    if (parado || !anima) return peca.ate(Infinity);
    let ini;
    const q = t => {
      if (minha !== vez) return;
      ini ??= t; const k = Math.min(1, (t - ini) / 1300);
      peca.ate(k * receita.length); if (k < 1) requestAnimationFrame(q);
    };
    requestAnimationFrame(q);
  };
  const texto = () => {
    const [, , um, varios] = tipos.find(t => t[0] === est.tipo);
    el.className = 'peca ' + est.tipo;
    $('#qtd').value = est.qtd;
    $('#msg').textContent = `Oi! Vi o site e queria encomendar ${est.qtd} ${est.qtd > 1 ? varios : um} de crochê, com fio ${est.fio} e borda ${est.borda}. Pode me passar o valor e o prazo?`;
  };
  $('#form').addEventListener('change', e => { est[e.target.name] = e.target.value; texto(); tecer(true); });
  $('#form').addEventListener('submit', e => e.preventDefault());
  $('#menos').onclick = () => { est.qtd = Math.max(1, est.qtd - 1); texto(); };
  $('#mais').onclick = () => { est.qtd = Math.min(50, est.qtd + 1); texto(); };
  $('#copiar').onclick = async () => {
    try { await navigator.clipboard.writeText($('#msg').textContent); $('#aviso').textContent = 'Mensagem copiada. Agora é só abrir o direct e colar.'; }
    catch { getSelection().selectAllChildren($('#msg')); $('#aviso').textContent = 'Não deu para copiar sozinho. O texto está selecionado: copie e cole no direct.'; }
  };
  texto(); tecer(false);
  const tamanho = new ResizeObserver(() => { if (el.clientWidth !== largura) tecer(false); });
  tamanho.observe(el);
  const olho = new IntersectionObserver(([e]) => { if (e.isIntersecting) { olho.disconnect(); tecer(true); } }, { threshold: .4 });
  olho.observe(el);
}

/* O novelo rola e desenrola o fio conforme a rolagem */
{
  const guia = $('#guia'), bola = $('#rolando'), caixa = bola.parentElement;
  const comp = guia.getTotalLength(); let pedido = 0;
  const mover = () => {
    pedido = 0;
    const r = caixa.getBoundingClientRect(), k = parado ? 1 : Math.min(1, Math.max(.04, (innerHeight * .95 - r.top) / (innerHeight * .6)));
    const p = guia.getPointAtLength(comp * k * .97);
    guia.style.strokeDashoffset = 1 - k * .97;
    bola.style.transform = `translate(${p.x / 1200 * r.width}px,${p.y / 200 * r.height}px) rotate(${k * 900}deg)`;
  };
  const pedir = () => { pedido ||= requestAnimationFrame(mover); };
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); mover();
}
}
