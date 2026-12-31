// Palco 3D usado pelos exemplos: o produto muda de posição, cor de fundo e forma conforme a rolagem.
import * as THREE from "./three.min.js";
import { RoomEnvironment } from "./RoomEnvironment.js";
export { THREE };

export const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const ruido = (x, y, z = 0) =>
  (Math.sin(x * 1.7 + y * 2.3 + z) + Math.sin(x * 3.1 - y * 1.3 + z * 2.1) * 0.6 + Math.sin(y * 4.3 + x * 2.2 - z * 1.7) * 0.4) / 2;

// Sorteio com semente fixa: o desenho sai igual em toda visita.
export const sorteio = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

export function textura(largura, altura, desenhar) {
  const c = document.createElement("canvas");
  c.width = largura;
  c.height = altura;
  desenhar(c.getContext("2d"), largura, altura);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Move cada ponto de uma forma e recalcula a luz.
export function deformar(geo, fn) {
  const p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    fn(v, i);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

const misturar = (a, b, t) => a + (b - a) * t;

/* quadros: um por .cap, com fundo, x, y, esc, rx, ry, rz e outros números que a cena quiser usar.
   Em tela em pé, "cel" troca os valores do quadro. criar(grupo) devolve atualizar(estado, tempo, dt). */
export function montar({ quadros, criar, etiquetas }) {
  const historia = document.querySelector(".historia");
  const fixo = historia.querySelector(".fixo");
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    historia.classList.add("sem3d");
    historia.style.backgroundColor = quadros[0].fundo;
    return;
  }
  fixo.prepend(renderer.domElement);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const cena = new THREE.Scene();
  cena.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  cena.environmentIntensity = 0.55;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.z = 10;
  const sol = new THREE.DirectionalLight("#fff4e2", 2.6);
  sol.position.set(-3.5, 6, 5);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 16 });
  sol.shadow.normalBias = 0.03;
  cena.add(sol);

  const grupo = new THREE.Group();
  cena.add(grupo);
  const atualizar = criar(grupo);
  const marcas = (etiquetas?.() || []).map((m) => {
    const el = document.createElement("span");
    el.className = "marca3d";
    el.textContent = m.texto;
    fixo.append(el);
    return { ...m, el };
  });

  let largura = 0, altura = 0, emPe = false, preparados = [];
  const medir = () => {
    largura = fixo.clientWidth;
    altura = fixo.clientHeight;
    emPe = largura / altura < 0.85;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(largura, altura, false);
    camera.aspect = largura / altura;
    camera.updateProjectionMatrix();
    preparados = quadros.map((q) => {
      const { cel, fundo, ...n } = q;
      return { ...n, ...(emPe ? cel : { x: n.x * Math.min(1, camera.aspect / 1.6) }), cor: new THREE.Color(fundo) };
    });
  };
  new ResizeObserver(medir).observe(fixo);
  medir();

  const caps = [...historia.querySelectorAll(".cap")];
  const estado = {}, fundo = new THREE.Color(), ponto = new THREE.Vector3();
  let atual = null, antes = 0;
  const alvo = () => {
    const meio = innerHeight / 2;
    let i = 0;
    const centros = caps.map((c) => { const r = c.getBoundingClientRect(); return r.top + r.height / 2; });
    while (i < centros.length - 2 && centros[i + 1] < meio) i++;
    return i + Math.min(1, Math.max(0, (meio - centros[i]) / (centros[i + 1] - centros[i])));
  };
  const quadro = (agora) => {
    const dt = Math.min(0.05, (agora - antes) / 1000);
    antes = agora;
    const p = alvo();
    atual = atual === null || semMovimento ? p : misturar(atual, p, 1 - Math.exp(-dt * 7));
    const i = Math.min(preparados.length - 2, Math.floor(atual));
    let t = Math.min(1, Math.max(0, (atual - i - 0.12) / 0.76));
    t = t * t * (3 - 2 * t);
    const a = preparados[i], b = preparados[i + 1];
    for (const k in a) if (k !== "cor") estado[k] = misturar(a[k], b[k], t);
    historia.style.backgroundColor = `#${fundo.lerpColors(a.cor, b.cor, t).getHexString()}`;
    const tempo = semMovimento ? 0 : agora / 1000;
    grupo.position.set(estado.x, estado.y + Math.sin(tempo * 1.1) * 0.04, 0);
    grupo.scale.setScalar(estado.esc);
    grupo.rotation.set(estado.rx, estado.ry + Math.sin(tempo * 0.5) * 0.12, estado.rz || 0);
    atualizar(estado, tempo, dt);
    renderer.render(cena, camera);
    for (const m of marcas) {
      m.obj.getWorldPosition(ponto);
      ponto.x += (m.lado || 1.4) * estado.esc;
      ponto.y += (m.sobe || 0) * estado.esc;
      ponto.project(camera);
      m.el.style.opacity = estado.rot || 0;
      m.el.style.transform = `translate(${(ponto.x + 1) / 2 * largura}px, ${(1 - ponto.y) / 2 * altura}px) translateY(-50%)`;
    }
  };
  new IntersectionObserver(([e]) => {
    antes = performance.now();
    renderer.setAnimationLoop(e.isIntersecting ? quadro : null);
  }).observe(historia);
}
