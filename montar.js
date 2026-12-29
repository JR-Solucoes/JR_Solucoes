// Prévia do site: o visitante escolhe ramo, nome, local e modelo, e vê como ficaria.
// Cores de cada ramo: c = principal (com texto branco), v = viva (sobre fundo escuro), e = escura, t = clara.
// itens = [serviço, descrição, preço de exemplo]. foto (opcional) = imagem da abertura; sem ela, aparece o desenho.
const RAMOS = {
  lancheria: { foto: "img/previa/lancheria.jpg", nome: "Lancheria ou restaurante", curto: "Restaurante e lanches", c: "#B3261E", v: "#FFC22E", e: "#24100C", t: "#FFF0DC",
    frase: "Lanche feito na hora, do seu jeito.", texto: "Ingredientes frescos, porção caprichada e entrega rápida. Peça pelo WhatsApp e retire no balcão ou receba em casa.", acao: "Fazer pedido", lista: "Cardápio",
    itens: [["X-salada", "Hambúrguer, queijo, alface e tomate", "R$ 22"], ["X-bacon", "Hambúrguer, queijo e bacon crocante", "R$ 27"], ["Porção de fritas", "Serve duas pessoas", "R$ 24"], ["Suco natural", "Laranja, limão ou abacaxi", "R$ 10"]],
    icone: '<path d="M10 28c0-10 9-16 22-16s22 6 22 16zM8 36c5 0 5 4 10 4s5-4 10-4 5 4 10 4 5-4 10-4 4 4 8 4M10 46h44c0 5-3 8-8 8H18c-5 0-8-3-8-8zM24 20h1M34 18h1M42 22h1"/>' },
  padaria: { foto: "img/previa/padaria.jpg", nome: "Padaria ou confeitaria", curto: "Padaria e confeitaria", c: "#9A4A12", v: "#F6B95A", e: "#2B170B", t: "#FBF0E1",
    frase: "Pão quentinho e bolo com gosto de casa.", texto: "Fornadas durante todo o dia e encomendas de bolos, doces e salgados para a sua festa.", acao: "Encomendar", lista: "Produtos",
    itens: [["Pão de fermentação natural", "Casca crocante, miolo macio", "R$ 18"], ["Bolo de chocolate", "Encomende com um dia de antecedência", "R$ 75"], ["Cento de salgados", "Escolha até quatro sabores", "R$ 80"], ["Café passado", "Para tomar aqui ou levar", "R$ 6"]],
    icone: '<path d="M12 30h40v20a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4zM12 38c5 0 5 5 10 5s5-5 10-5 5 5 10 5 5-5 10-5M22 30V20M32 30V20M42 30V20M22 13v1M32 13v1M42 13v1"/>' },
  salao: { foto: "img/previa/salao.jpg", nome: "Salão de beleza ou estética", curto: "Beleza e estética", c: "#A32858", v: "#FF9FBE", e: "#2C0F1D", t: "#FCEBF1",
    frase: "Seu momento de se cuidar.", texto: "Cabelo, unhas e estética com hora marcada e atendimento atencioso, do começo ao fim.", acao: "Marcar horário", lista: "Serviços",
    itens: [["Corte e escova", "Com lavagem e finalização", "R$ 90"], ["Coloração", "Avaliação do fio antes de começar", "R$ 160"], ["Manicure e pedicure", "Material esterilizado", "R$ 60"], ["Limpeza de pele", "Sessão de uma hora", "R$ 120"]],
    icone: '<path d="M32 10c12 0 16 9 16 17s-6 15-16 15-16-7-16-15 4-17 16-17zM32 42v14M24 56h16M24 32c0-9 4-14 8-14"/>' },
  barbearia: { foto: "img/previa/barbearia.jpg", nome: "Barbearia", curto: "Barbearia", c: "#8A4B14", v: "#F0A04B", e: "#17120E", t: "#F5EEE4",
    frase: "Corte no capricho, barba na régua.", texto: "Escolha o serviço, marque seu horário pelo WhatsApp e chegue sem fila.", acao: "Marcar horário", lista: "Serviços",
    itens: [["Corte", "Máquina ou tesoura", "R$ 45"], ["Barba", "Toalha quente e navalha", "R$ 35"], ["Corte e barba", "O pacote completo", "R$ 70"], ["Corte infantil", "Até 10 anos", "R$ 35"]],
    icone: '<circle cx="18" cy="46" r="7"/><circle cx="46" cy="46" r="7"/><path d="M22 40 44 10M42 40 20 10"/>' },
  loja: { foto: "img/previa/loja.jpg", nome: "Loja de roupas ou acessórios", curto: "Moda e acessórios", c: "#5B34A8", v: "#C9B0FF", e: "#1A1230", t: "#F1ECFB",
    frase: "Peças novas toda semana.", texto: "Moda para o dia a dia e para ocasiões especiais. Reserve pelo WhatsApp e prove na loja.", acao: "Ver novidades", lista: "Destaques",
    itens: [["Vestidos", "Do P ao GG", "R$ 129"], ["Camisas", "Algodão, várias cores", "R$ 89"], ["Calças jeans", "Modelagem reta e larga", "R$ 149"], ["Bolsas e acessórios", "Para completar o visual", "R$ 59"]],
    icone: '<path d="M22 12 8 20l5 11 6-3v26h26V28l6 3 5-11-14-8c-2 5-5 7-10 7s-8-2-10-7z"/>' },
  oficina: { foto: "img/previa/oficina.jpg", nome: "Oficina ou estética automotiva", curto: "Serviços automotivos", c: "#0F5A8C", v: "#FFD028", e: "#101A22", t: "#E9F1F6",
    frase: "Seu carro pronto, sem surpresa no preço.", texto: "Você recebe o orçamento antes do serviço e acompanha tudo pelo WhatsApp.", acao: "Pedir orçamento", lista: "Serviços",
    itens: [["Troca de óleo e filtros", "Feita na hora", "R$ 180"], ["Freios", "Revisão, pastilhas e discos", "Orçamento"], ["Suspensão", "Diagnóstico completo", "Orçamento"], ["Alinhamento e balanceamento", "As quatro rodas", "R$ 120"]],
    icone: '<path d="M8 44V32l6-2 6-13h24l6 13 6 2v12zM14 30h36"/><circle cx="18" cy="46" r="6"/><circle cx="46" cy="46" r="6"/>' },
  pet: { foto: "img/previa/pet.jpg", nome: "Pet shop ou veterinária", curto: "Cuidado para pets", c: "#0B6B5C", v: "#7CE3C6", e: "#0C2420", t: "#E5F5F0",
    frase: "Carinho e cuidado para o seu pet.", texto: "Banho, tosa e tudo o que ele precisa em um só lugar. Marque pelo WhatsApp.", acao: "Agendar banho", lista: "Serviços",
    itens: [["Banho", "Porte pequeno e médio", "R$ 50"], ["Banho e tosa", "Tosa higiênica ou completa", "R$ 90"], ["Consulta veterinária", "Com hora marcada", "R$ 130"], ["Ração e acessórios", "Entrega no bairro", "Consulte"]],
    icone: '<ellipse cx="14" cy="28" rx="5" ry="7"/><ellipse cx="26" cy="17" rx="5" ry="7"/><ellipse cx="38" cy="17" rx="5" ry="7"/><ellipse cx="50" cy="28" rx="5" ry="7"/><path d="M32 30c8 0 15 9 15 16 0 5-4 8-8 7-5-1-9-1-14 0-4 1-8-2-8-7 0-7 7-16 15-16z"/>' },
  academia: { foto: "img/previa/academia.jpg", nome: "Academia ou personal", curto: "Treino e saúde", c: "#C2340A", v: "#FF8A4C", e: "#141414", t: "#FBEDE7",
    frase: "Comece hoje. O resto vem com treino.", texto: "Acompanhamento de perto, para quem está começando e para quem quer ir além.", acao: "Agendar aula", lista: "Planos e aulas",
    itens: [["Plano mensal", "Musculação livre", "R$ 110"], ["Funcional", "Turmas pequenas", "R$ 130"], ["Personal", "Treino individual", "R$ 80"], ["Avaliação física", "Com plano de treino", "R$ 60"]],
    icone: '<path d="M20 32h24M14 18h6v28h-6zM44 18h6v28h-6zM8 25h6v14H8zM50 25h6v14h-6z"/>' },
  clinica: { foto: "img/previa/clinica.jpg", nome: "Clínica ou consultório", curto: "Saúde e bem-estar", c: "#1D5FA8", v: "#9CCBFF", e: "#0D2038", t: "#EAF2FB",
    frase: "Atendimento com calma e atenção.", texto: "Consultas com hora marcada em um espaço confortável. Tire suas dúvidas e agende pelo WhatsApp.", acao: "Agendar consulta", lista: "Atendimentos",
    itens: [["Primeira consulta", "Conversa e avaliação inicial", "Consulte"], ["Acompanhamento", "Retornos com hora marcada", "Consulte"], ["Atendimento online", "Por chamada de vídeo", "Consulte"], ["Convênios", "Veja se atendemos o seu", "Consulte"]],
    icone: '<path d="M32 54C14 42 8 33 8 24a12 12 0 0 1 24-3 12 12 0 0 1 24 3c0 9-6 18-24 30zM32 26v14M25 33h14"/>' },
  obra: { foto: "img/previa/obra.jpg", nome: "Construção, reforma ou manutenção", curto: "Construção e reforma", c: "#8F4A00", v: "#FFB400", e: "#1D1B18", t: "#F7F0E4",
    frase: "Sua obra bem feita, do início ao fim.", texto: "Construção, reforma e reparos com visita, orçamento por escrito e prazo combinado.", acao: "Pedir orçamento", lista: "Serviços",
    itens: [["Reformas", "Cozinha, banheiro e ampliações", "Orçamento"], ["Pintura", "Interna e externa", "Orçamento"], ["Elétrica e hidráulica", "Instalação e reparos", "Orçamento"], ["Telhados", "Conserto e troca", "Orçamento"]],
    icone: '<path d="M8 30 32 11l24 19M14 26v28h36V26M26 54V38h12v16"/>' },
  outro: { foto: "img/previa/outro.jpg", nome: "Outro ramo", curto: "Seu ramo", c: "#2F4A9E", v: "#A9BCFF", e: "#131A33", t: "#ECEFFA",
    frase: "Bom serviço, perto de você.", texto: "Conheça o que fazemos, tire suas dúvidas e peça um orçamento direto pelo WhatsApp.", acao: "Chamar no WhatsApp", lista: "Serviços",
    itens: [["Serviço principal", "Uma frase sobre ele", "R$ 100"], ["Segundo serviço", "Uma frase sobre ele", "R$ 80"], ["Serviço sob medida", "Conforme o que você precisa", "Orçamento"], ["Atendimento a domicílio", "Com hora marcada", "Consulte"]],
    icone: '<path d="M10 26v28h44V26M6 26l6-14h40l6 14zM18 26c0 8 14 8 14 0 0 8 14 8 14 0M26 54V40h12v14"/>' },
};
const MODELOS = { impacto: "Impacto", vitrine: "Vitrine", classico: "Clássico", direto: "Direto" };

(() => {
  const form = document.getElementById("montador");
  const janela = document.getElementById("previa");
  const limpar = (t) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const campo = (n) => form.elements[n];

  campo("ramo").innerHTML = Object.entries(RAMOS).map(([id, r]) => `<option value="${id}">${r.nome}</option>`).join("");

  const escolhas = () => ({
    nome: campo("nome").value.trim(),
    local: campo("local").value.trim(),
    ramo: campo("ramo").value,
    qual: campo("ramo").value === "outro" ? campo("qual").value.trim() : "",
    modelo: campo("modelo").value,
  });

  const montar = (e) => {
    const r = RAMOS[e.ramo];
    const nome = limpar(e.nome || "Seu Negócio"), local = limpar(e.local || "Sua cidade");
    const ramo = limpar(e.qual || r.curto);
    const desenho = `<svg viewBox="0 0 64 64" aria-hidden="true">${r.icone}</svg>`;
    const foto = `<div class="foto">${r.foto ? `<img src="${r.foto}" alt="">` : desenho}</div>`;
    const botao = `<button type="button" class="bt" data-aviso>${r.acao}</button>`;
    const marca = `<p class="logo"><i>${desenho}</i><span>${nome}</span></p>`;
    const abertura = {
      impacto: `<div class="ab">${foto}<div class="tx"><p class="onde">${ramo} · ${local}</p><h1 class="${nome.length > 16 ? "longo" : ""}">${nome}</h1><p class="fr">${r.frase}</p>${botao}</div></div>`,
      vitrine: `<div class="ab"><div class="tx"><h1>${r.frase}</h1><p class="fr">${r.texto}</p>${botao}<p class="onde">${local}</p></div>${foto}</div>`,
      classico: `<div class="ab"><div class="tx"><h1>${nome}</h1><p class="onde">${ramo} · ${local}</p></div>${foto}<div class="tx"><p class="fr">${r.frase}</p>${botao}</div></div>`,
      direto: `<div class="ab"><div class="tx"><h1>${r.frase}</h1>${botao}</div>${foto}<div class="q1"><b>Aberto de segunda a sábado</b><span>Das 9h às 19h</span></div><div class="q2"><b>${local}</b><span>Toque para ver o mapa</span></div></div>`,
    }[e.modelo];
    const lista = `<section id="lista"><h2>${r.lista}</h2><ul class="itens">${r.itens.map(([n, d, p]) => `<li><div><h3>${n}</h3><p>${d}</p></div><strong>${p}</strong></li>`).join("")}</ul></section>`;
    const sobre = `<section id="sobre"><h2>Sobre nós</h2><p>${r.texto}</p></section>`;
    const fotos = `<section id="fotos"><h2>Fotos</h2><div class="gal"><p>Seu espaço</p><p>Seu trabalho</p><p>Sua equipe</p></div></section>`;
    const contato = `<section id="contato"><div><h2>Venha nos visitar</h2><dl><dt>Endereço</dt><dd>${local}</dd><dt>Horário</dt><dd>Segunda a sábado, das 9h às 19h</dd><dt>WhatsApp</dt><dd>(00) 90000-0000</dd></dl>${botao}</div><div class="mapa"><b>${nome}</b></div></section>`;
    const menu = `<nav><a href="#lista">${r.lista}</a><a href="#sobre">Sobre</a><a href="#fotos">Fotos</a><a href="#contato">Contato</a></nav>`;
    return `<header>${marca}${menu}</header>${abertura}${lista}${sobre}${fotos}${contato}<footer>${nome} · ${local}</footer>
      <button type="button" class="zap" data-aviso aria-label="WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.300-4A8 8 0 1 1 8.200 18.900zM9 9c0 3.500 2.500 6 6 6"/></svg></button><p class="aviso" role="status"></p>`;
  };

  // Cada quadro mostra o site no tamanho real de computador ou celular, reduzido para caber.
  const criarQuadro = (raiz, telaInicial) => {
    const palco = raiz.querySelector(".palco"), quadro = raiz.querySelector("iframe");
    let tela = telaInicial, relogio;
    const ajustar = () => {
      const { clientWidth: L, clientHeight: A } = palco;
      if (!L) return;
      const celular = tela === "celular";
      const largura = celular ? 390 : 1280;
      const escala = celular ? Math.min(1, L / 390, A / 640) : Math.min(1, L / 1280);
      quadro.style.width = `${largura}px`;
      quadro.style.height = `${A / escala}px`;
      quadro.style.left = `${Math.max(0, (L - largura * escala) / 2)}px`;
      quadro.style.transform = `scale(${escala})`;
      raiz.querySelectorAll("[data-tela]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tela === tela));
    };
    const mostrar = () => {
      const d = quadro.contentDocument;
      if (!d || !d.getElementById("folha")) return; // ainda carregando
      const e = escolhas(), r = RAMOS[e.ramo];
      d.body.className = e.modelo;
      ["c", "v", "e", "t"].forEach((k) => d.body.style.setProperty(`--${k}`, r[k]));
      d.body.innerHTML = montar(e);
    };
    quadro.addEventListener("load", () => {
      const d = quadro.contentDocument;
      d.addEventListener("click", (ev) => {
        const a = ev.target.closest("a");
        if (a) {
          ev.preventDefault();
          d.querySelector(a.getAttribute("href")).scrollIntoView({ behavior: "smooth" });
        } else if (ev.target.closest("[data-aviso]")) {
          const aviso = d.querySelector(".aviso");
          aviso.textContent = "No site pronto, este botão abre o seu WhatsApp.";
          clearTimeout(relogio);
          relogio = setTimeout(() => (aviso.textContent = ""), 3500);
        }
      });
      // Esc também fecha quando o foco está dentro da prévia
      d.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && janela.open) janela.close(); });
      mostrar();
    });
    quadro.srcdoc = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><base href="${limpar(new URL(".", location.href).href)}"><link id="folha" rel="stylesheet" href="previa.css"></head><body></body></html>`;
    raiz.querySelectorAll("[data-tela]").forEach((b) => b.addEventListener("click", () => { tela = b.dataset.tela; ajustar(); }));
    new ResizeObserver(ajustar).observe(palco);
    return {
      mostrar,
      abrir: () => {
        tela = innerWidth < 760 ? "celular" : "computador";
        ajustar();
        mostrar();
        quadro.contentWindow.scrollTo(0, 0);
      },
    };
  };
  const aoVivo = criarQuadro(document.querySelector(".ao-vivo"), "computador");
  const cheia = criarQuadro(janela, "computador");

  const atualizar = () => {
    const outro = campo("ramo").value === "outro";
    campo("qual").closest("label").hidden = !outro;
    campo("qual").disabled = !outro;
    aoVivo.mostrar();
  };
  form.addEventListener("input", atualizar);
  atualizar();

  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const e = escolhas();
    // só espaços não contam como resposta
    for (const n of ["nome", "local", "qual"]) {
      if (campo(n).disabled || e[n]) continue;
      campo(n).value = "";
      campo(n).reportValidity();
      return;
    }
    janela.querySelector("h2").textContent = `Prévia: ${e.nome}`;
    janela.querySelector(".pedir").href = linkZap(`Olá! Montei uma prévia no site da JR Soluções Dev e quero fazer o meu site.\nNegócio: ${e.nome}\nRamo: ${e.qual || RAMOS[e.ramo].nome}\nLocal: ${e.local}\nModelo: ${MODELOS[e.modelo]}`);
    janela.showModal();
    cheia.abrir();
  });
  janela.querySelector(".fechar").addEventListener("click", () => janela.close());
})();
