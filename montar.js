// Prévia do site: o visitante escolhe ramo, nome, local e modelo, e vê como ficaria.
// Cores de cada ramo: c = principal (com texto branco), v = viva (sobre fundo escuro), e = escura, t = clara.
// itens = [nome, descrição, preço de exemplo]. As fotos ficam em img/previa/: ramo-h (abertura), ramo-1 a ramo-4 (itens) e ramo-a (ambiente).
const RAMOS = {
  lancheria: { nome: "Lancheria ou restaurante", curto: "Restaurante e lanches", c: "#B3261E", v: "#FFC22E", e: "#1C0D09", t: "#FBEBDD",
    frase: "Lanche feito na hora, do seu jeito.", texto: "Ingredientes frescos, porção caprichada e entrega rápida. Peça pelo WhatsApp e retire no balcão ou receba em casa.",
    acao: "Fazer pedido", lista: "Cardápio", final: "Bateu a fome?", fatos: ["Entrega no bairro", "Retirada no balcão", "Pix e cartão"],
    itens: [["X-salada", "Hambúrguer, queijo, alface e tomate", "R$ 22"], ["X-bacon", "Hambúrguer, queijo e bacon crocante", "R$ 27"], ["Fritas da casa", "Porção para duas pessoas", "R$ 24"], ["Suco natural", "Laranja espremida na hora", "R$ 10"]] },
  padaria: { nome: "Padaria ou confeitaria", curto: "Padaria e confeitaria", c: "#8F4312", v: "#F6B95A", e: "#21130B", t: "#F7EADB",
    frase: "Pão quentinho e bolo com gosto de casa.", texto: "Fornadas durante todo o dia e encomendas de bolos e doces para a sua festa. Avise pelo WhatsApp e deixamos separado.",
    acao: "Encomendar", lista: "Da nossa cozinha", final: "Saiu do forno.", fatos: ["Fornadas o dia todo", "Encomendas para festas", "Pix e cartão"],
    itens: [["Pão integral", "Casca crocante, miolo macio", "R$ 18"], ["Bolo de chocolate", "Encomende na véspera", "R$ 95"], ["Cupcakes", "Caixa com quatro", "R$ 32"], ["Café com leite", "Para tomar aqui ou levar", "R$ 9"]] },
  salao: { nome: "Salão de beleza ou estética", curto: "Beleza e estética", c: "#A32858", v: "#FFA3C1", e: "#260D19", t: "#FAE6ED",
    frase: "Um tempo só para você.", texto: "Cabelo, unhas, pele e massagem com hora marcada e atendimento atencioso, do começo ao fim.",
    acao: "Marcar horário", lista: "Serviços", final: "Hoje é seu dia.", fatos: ["Com hora marcada", "Material esterilizado", "Pix e cartão"],
    itens: [["Corte e escova", "Com lavagem e finalização", "R$ 90"], ["Unhas", "Esmaltação e unhas decoradas", "R$ 60"], ["Limpeza de pele", "Sessão de uma hora", "R$ 120"], ["Massagem", "Relaxante, com óleos", "R$ 130"]] },
  barbearia: { nome: "Barbearia", curto: "Barbearia", c: "#8A4B14", v: "#F0A04B", e: "#14100C", t: "#F1E8DC",
    frase: "Corte no capricho, barba na régua.", texto: "Escolha o serviço, marque seu horário pelo WhatsApp e chegue sem fila.",
    acao: "Marcar horário", lista: "Serviços", final: "Sua vez na cadeira.", fatos: ["Com hora marcada", "Toalha quente", "Pix e cartão"],
    itens: [["Corte", "Máquina ou tesoura", "R$ 45"], ["Barba", "Toalha quente e navalha", "R$ 35"], ["Corte e barba", "O pacote completo", "R$ 70"], ["Produtos", "Pomadas, óleos e balms", "R$ 40"]] },
  loja: { nome: "Loja de roupas ou acessórios", curto: "Moda e acessórios", c: "#7A1F3D", v: "#F2B8C6", e: "#1D0D14", t: "#F4E9E8",
    frase: "Vista o que combina com você.", texto: "Moda para o dia a dia e para ocasiões especiais. Reserve pelo WhatsApp e prove na loja.",
    acao: "Ver novidades", lista: "Destaques", final: "Chegou coleção nova.", fatos: ["Do P ao GG", "Reserva pelo WhatsApp", "Parcele no cartão"],
    itens: [["Vestidos", "Para festa e para o dia", "R$ 189"], ["Camisetas", "Algodão, várias cores", "R$ 59"], ["Jeans", "Modelagem reta e larga", "R$ 149"], ["Bolsas", "Para completar o visual", "R$ 129"]] },
  oficina: { nome: "Oficina ou estética automotiva", curto: "Serviços automotivos", c: "#1B4F8F", v: "#FFD028", e: "#0B0F16", t: "#E6ECF3",
    frase: "Seu carro pronto, sem surpresa no preço.", texto: "Você recebe o orçamento antes do serviço e acompanha tudo pelo WhatsApp.",
    acao: "Pedir orçamento", lista: "Serviços", final: "Pronto para rodar.", fatos: ["Orçamento antes", "Nacionais e importados", "Pix e cartão"],
    itens: [["Troca de óleo", "Com filtros, feita na hora", "R$ 180"], ["Freios e rodas", "Revisão, pastilhas e discos", "Orçamento"], ["Polimento", "Brilho e proteção da pintura", "R$ 350"], ["Lavagem completa", "Por dentro e por fora", "R$ 80"]] },
  pet: { nome: "Pet shop ou veterinária", curto: "Cuidado para pets", c: "#0B6B5C", v: "#8BE8CF", e: "#0A1F1B", t: "#E2F1EA",
    frase: "Carinho e cuidado para o seu pet.", texto: "Banho, tosa, consulta e tudo o que ele precisa em um só lugar. Marque pelo WhatsApp.",
    acao: "Agendar banho", lista: "Serviços", final: "Ele merece.", fatos: ["Cães e gatos", "Com hora marcada", "Pix e cartão"],
    itens: [["Banho", "Porte pequeno e médio", "R$ 50"], ["Banho e tosa", "Tosa higiênica ou completa", "R$ 90"], ["Consulta", "Veterinária com hora marcada", "R$ 130"], ["Brinquedos", "E também ração e coleiras", "R$ 35"]] },
  academia: { nome: "Academia ou personal", curto: "Treino e saúde", c: "#B8330C", v: "#FF8A4C", e: "#0E1214", t: "#F3ECE7",
    frase: "Comece hoje. O resto vem com treino.", texto: "Acompanhamento de perto, para quem está começando e para quem quer ir além.",
    acao: "Agendar aula", lista: "Planos e aulas", final: "Bora treinar?", fatos: ["Turmas de manhã e à noite", "Professor sempre por perto", "Pix e cartão"],
    itens: [["Musculação", "Plano mensal, horário livre", "R$ 110"], ["Funcional", "Turmas pequenas", "R$ 130"], ["Aulas em grupo", "Alongamento e pilates solo", "R$ 120"], ["Personal", "Treino individual, por aula", "R$ 80"]] },
  clinica: { nome: "Clínica ou consultório", curto: "Saúde e bem-estar", c: "#1D5FA8", v: "#A9D3FF", e: "#0B1B30", t: "#E7F0F8",
    frase: "Atendimento com calma e atenção.", texto: "Consultas com hora marcada em um espaço confortável. Tire suas dúvidas e agende pelo WhatsApp.",
    acao: "Agendar consulta", lista: "Atendimentos", final: "Cuide-se hoje.", fatos: ["Com hora marcada", "Presencial e online", "Fácil de chegar"],
    itens: [["Primeira consulta", "Conversa e avaliação inicial", "Consulte"], ["Acompanhamento", "Retornos com hora marcada", "Consulte"], ["Exames", "Coleta e orientação", "Consulte"], ["Odontologia", "Avaliação e limpeza", "Consulte"]] },
  obra: { nome: "Construção, reforma ou manutenção", curto: "Construção e reforma", c: "#8F4A00", v: "#FFB938", e: "#12151A", t: "#F1ECE3",
    frase: "Sua casa do jeito que você imaginou.", texto: "Construção, reforma e reparos com visita, orçamento por escrito e prazo combinado.",
    acao: "Pedir orçamento", lista: "Serviços", final: "Vamos construir?", fatos: ["Visita sem compromisso", "Orçamento por escrito", "Prazo combinado"],
    itens: [["Reformas", "Salas, cozinhas e ampliações", "Orçamento"], ["Pintura", "Interna e externa", "Orçamento"], ["Elétrica", "Instalação e reparos", "Orçamento"], ["Banheiros", "Projeto, piso e hidráulica", "Orçamento"]] },
  outro: { nome: "Outro ramo", curto: "Seu ramo", c: "#A5341F", v: "#FFB59E", e: "#1A1412", t: "#F4EAE4",
    frase: "Bom atendimento, perto de você.", texto: "Conheça o que fazemos, tire suas dúvidas e peça um orçamento direto pelo WhatsApp.",
    acao: "Falar com a gente", lista: "Serviços", final: "Vamos conversar?", fatos: ["Atendimento atencioso", "Orçamento sem compromisso", "Pix e cartão"],
    itens: [["Atendimento na loja", "Venha conhecer", "R$ 100"], ["Atendimento online", "Por chamada de vídeo", "R$ 80"], ["Sob encomenda", "Conforme o que você precisa", "Orçamento"], ["Para empresas", "Condições especiais", "Orçamento"]] },
};
// Outras cores que o visitante pode escolher. Sem escolha, valem as cores do ramo.
const CORES = {
  azul: { nome: "Azul", c: "#1B4F9C", v: "#9CC8FF", e: "#0A1424", t: "#E6EEF8" },
  verde: { nome: "Verde", c: "#1D6B3A", v: "#A8E6A1", e: "#0C1F13", t: "#E6F2E6" },
  vermelho: { nome: "Vermelho", c: "#C2182B", v: "#FFB3AB", e: "#22090D", t: "#FCE9E8" },
  roxo: { nome: "Roxo", c: "#5B34A8", v: "#CDB6FF", e: "#170F2B", t: "#EFEAFA" },
  rosa: { nome: "Rosa", c: "#B02A68", v: "#FFA9CB", e: "#280D1A", t: "#FBE7EF" },
  preto: { nome: "Preto e dourado", c: "#2B2B2B", v: "#E9C46A", e: "#0F0F0F", t: "#EFEDE8" },
};
const MODELOS = { impacto: "Impacto", vitrine: "Vitrine", classico: "Clássico", direto: "Direto" };

(() => {
  const versao = new URL(document.currentScript.src).search; // a mesma do index.html, para o visual da prévia vir junto
  const form = document.getElementById("montador");
  const janela = document.getElementById("previa");
  const parado = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const limpar = (t) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const campo = (n) => form.elements[n];

  campo("ramo").innerHTML = Object.entries(RAMOS).map(([id, r]) => `<option value="${id}">${r.nome}</option>`).join("");

  // As cores aparecem no formulário e também na prévia aberta; o formulário guarda a escolha.
  const paleta = (e) => CORES[e.cor] || RAMOS[e.ramo];
  const amostras = (grupo) => [["ramo", "Cores do ramo"], ...Object.entries(CORES).map(([id, k]) => [id, k.nome])]
    .map(([id, nome]) => `<label title="${nome}"><input type="radio" name="${grupo}" value="${id}" aria-label="${nome}"${id === "ramo" ? " checked" : ""}><i></i></label>`).join("");
  form.querySelector(".cores").innerHTML = amostras("cor");
  janela.querySelector(".cores").innerHTML = amostras("cor-previa");
  janela.querySelector("select").innerHTML = Object.entries(MODELOS).map(([id, nome]) => `<option value="${id}">${nome}</option>`).join("");

  const escolhas = () => ({
    nome: campo("nome").value.trim(),
    local: campo("local").value.trim(),
    ramo: campo("ramo").value,
    qual: campo("ramo").value === "outro" ? campo("qual").value.trim() : "",
    modelo: campo("modelo").value,
    cor: campo("cor").value,
  });

  // Textos digitados pelo visitante: trocados sem remontar a página, para a prévia não piscar.
  const N = "<span data-n></span>", L = "<span data-l></span>", R = "<span data-r></span>";
  const zap = '<svg class="iz" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';

  const montar = (e) => {
    const r = RAMOS[e.ramo];
    const foto = (k, classe = "") => `<img class="${classe}" src="img/previa/${e.ramo}-${k}.webp" alt="">`;
    const bt = (t = r.acao, c = "") => `<button type="button" class="bt ${c}" data-aviso="zap">${zap}${t}</button>`;
    const mapa = '<button type="button" class="bm" data-aviso="mapa">Como chegar</button>';
    const topo = (nav) => `<header><p class="logo">${N}</p><nav>${nav.map(([h, t]) => `<a href="#${h}">${t}</a>`).join("")}</nav>${bt()}</header>`;
    const links = [["lista", r.lista], ["casa", "Sobre"], ["contato", "Contato"]];
    const fatos = `<ul class="fatos">${r.fatos.map((f) => `<li>${f}</li>`).join("")}</ul>`;
    const itens = (f) => r.itens.map(([n, d, p], i) => f(n, d, p, i + 1)).join("");
    const dados = `<dl><div><dt>Endereço</dt><dd>${L}</dd></div><div><dt>Horário</dt><dd>Segunda a sábado,<br>das 9h às 19h</dd></div><div><dt>WhatsApp</dt><dd>(00) 90000-0000</dd></div></dl>`;
    const fim = `<footer><span>${N}</span><span>${L}</span></footer><button type="button" class="zap" data-aviso="zap" aria-label="WhatsApp">${zap}</button><p class="aviso" role="status"></p>`;

    return {
      impacto: () => `${topo(links)}
        <div class="capa">${foto("h", "fundo")}<div class="pe"><p class="fr">${r.frase}</p><p class="onde">${R}<br>${L}</p></div><h1 data-ajuste="nome"></h1></div>
        ${fatos}
        <section id="lista"><h2>${r.lista}</h2><ul class="linhas">${itens((n, d, p, i) => `<li>${foto(i)}<h3>${n}</h3><p>${d}</p><strong>${p}</strong></li>`)}</ul></section>
        <section id="casa" class="cena">${foto("a", "fundo")}<p>${r.texto}</p></section>
        <section id="contato"><h2 data-ajuste="fixo"><span>${r.final}</span></h2><div class="acoes">${bt()}${mapa}</div>${dados}</section>${fim}`,

      vitrine: () => `${topo(links)}
        <div class="capa"><div class="tx"><p class="onde">${R} · ${L}</p><h1>${r.frase}</h1><p class="fr">${r.texto}</p><div class="acoes">${bt()}<a href="#lista">${r.lista}</a></div></div>
          <div class="arte">${foto("h", "g")}${foto(2, "p")}<div class="oferta">${foto(1)}<p>${r.itens[0][0]}<strong>${r.itens[0][2]}</strong></p></div></div></div>
        ${fatos}
        <section id="lista"><h2>${r.lista}</h2><ul class="cards">${itens((n, d, p, i) => `<li><div class="im">${foto(i)}<strong>${p}</strong></div><h3>${n}</h3><p>${d}</p></li>`)}</ul></section>
        <section id="casa">${foto("a")}<div><h2>É simples assim</h2><ol><li><b>Escolha</b><span>Veja o que combina com você.</span></li><li><b>Chame no WhatsApp</b><span>A mensagem já abre pronta para enviar.</span></li><li><b>Combine o resto</b><span>Dia, horário e pagamento, sem complicação.</span></li></ol></div></section>
        <section id="contato"><div class="painel"><div><h2>${r.final}</h2><div class="acoes">${bt()}${mapa}</div></div>${foto(3)}</div>${dados}</section>${fim}`,

      classico: () => `<header><nav>${links.map(([h, t]) => `<a href="#${h}">${t}</a>`).join("")}</nav></header>
        <div class="capa"><h1 data-ajuste="nome"></h1><p class="onde">${R}, ${L}</p><div class="triptico">${foto(1)}${foto("h", "arco")}${foto(2)}</div><p class="fr">${r.frase}</p><p class="tx">${r.texto}</p>${bt()}</div>
        <section id="lista">${foto(3)}<div><h2>${r.lista}</h2><ul>${itens((n, d, p) => `<li><div><h3>${n}</h3><i></i><strong>${p}</strong></div><p>${d}</p></li>`)}</ul>${bt(r.acao, "vazado")}</div></section>
        <section id="casa"><h2>${r.final}</h2><div class="par">${foto(4)}${foto("a")}</div></section>
        <section id="contato">${foto("h", "fundo")}<div class="cartao"><h2>${N}</h2>${dados}<div class="acoes">${bt()}${mapa}</div></div></section>${fim}`,

      direto: () => `${topo([["lista", r.lista], ["contato", "Contato"]])}
        <div class="capa"><div class="b1"><h1>${r.frase}</h1><div class="acoes">${bt()}</div></div><div class="b2">${foto("h")}</div><div class="b4">${foto(4)}</div><div class="b5"><b>${L}</b>${mapa}</div></div>
        <section id="lista"><div><h2>${r.lista}</h2><p class="dica">Toque para escolher. A mensagem se escreve sozinha.</p><ul>${itens((n, d, p, i) => `<li><button type="button" data-item="${i - 1}" aria-pressed="${i === 1}">${foto(i)}<span><b>${n}</b>${d}</span><strong>${p}</strong><i></i></button></li>`)}</ul></div>
          <aside><p class="de">WhatsApp de ${N}</p><p class="msg"></p>${bt("Enviar no WhatsApp")}</aside></section>
        <section id="contato"><div class="c1">${foto("a", "fundo")}<h2>${r.final}</h2></div><div class="c2">${dados}</div><div class="c3">${fatos}</div></section>${fim}`,
    }[e.modelo]();
  };

  // Cada quadro mostra o site no tamanho real de computador ou celular, reduzido para caber.
  const criarQuadro = (raiz, telaInicial) => {
    const palco = raiz.querySelector(".palco"), quadro = raiz.querySelector("iframe");
    let tela = telaInicial, relogio, montado = "", vigia, iniciado = false, aoCarregar;
    const doc = () => { const d = quadro.contentDocument; return d && d.getElementById("folha") ? d : null; };

    // Nome grande: ocupa a largura da tela, em uma ou duas linhas.
    const encaixar = () => {
      const d = doc();
      if (!d) return;
      d.querySelectorAll("[data-ajuste]").forEach((h) => {
        h.style.fontSize = "100px";
        const linhas = [...h.children];
        const cabe = (h.clientWidth / Math.max(...linhas.map((s) => s.offsetWidth))) * 98;
        const alto = (quadro.contentWindow.innerHeight * 0.52) / linhas.length;
        h.style.fontSize = `${Math.min(cabe, alto, d.body.className.includes("classico") ? 190 : 420)}px`;
      });
    };
    const ajustar = () => {
      const { clientWidth: larg, clientHeight: alt } = palco;
      if (!larg) return;
      const celular = tela === "celular";
      // quem já está no celular vê o site na largura toda da tela, sem bordas
      const cheio = celular && larg < 600;
      const base = cheio ? Math.max(360, larg) : celular ? 390 : 1280;
      const escala = celular && !cheio ? Math.min(1, alt / 640) : Math.min(1, larg / base);
      // em telas maiores que 1280 o site ocupa a largura toda, como no navegador
      const largura = celular ? base : Math.max(base, larg);
      quadro.style.width = `${largura}px`;
      quadro.style.height = `${alt / escala}px`;
      quadro.style.left = `${Math.max(0, (larg - largura * escala) / 2)}px`;
      quadro.style.transform = `scale(${escala})`;
      raiz.querySelectorAll("[data-tela]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tela === tela));
      encaixar();
    };
    const escreverMensagem = (d, e) => {
      const msg = d.querySelector(".msg");
      if (!msg) return;
      const r = RAMOS[e.ramo];
      const sel = [...d.querySelectorAll('[data-item][aria-pressed="true"]')].map((b) => r.itens[b.dataset.item]);
      const valores = sel.map((i) => Number(i[2].replace("R$ ", "")));
      const total = valores.reduce((s, v) => s + v, 0);
      msg.textContent = sel.length
        ? `Olá! Tenho interesse em:\n${sel.map((i) => `• ${i[0]}`).join("\n")}${Number.isNaN(total) ? "" : `\nTotal: R$ ${total}`}`
        : "Olá! Quero tirar uma dúvida.";
    };
    const mostrar = () => {
      const d = doc();
      if (!d) return; // ainda carregando
      const e = escolhas(), r = RAMOS[e.ramo], chave = `${e.ramo} ${e.modelo}`;
      if (chave !== montado) {
        montado = chave;
        d.body.className = e.modelo;
        d.body.innerHTML = montar(e);
      }
      ["c", "v", "e", "t"].forEach((k) => d.body.style.setProperty(`--${k}`, paleta(e)[k]));
      const nome = e.nome || "Seu Negócio";
      const por = (s, t) => d.querySelectorAll(s).forEach((x) => (x.textContent = t));
      por("[data-n]", nome);
      por("[data-l]", e.local || "Sua cidade");
      por("[data-r]", e.qual || r.curto);
      const palavras = nome.split(/\s+/), larga = quadro.contentWindow.innerWidth > 760;
      const quantas = nome.length <= (larga && e.modelo === "impacto" ? 18 : 11) ? 1 : !larga && nome.length > 20 ? 3 : 2;
      // divide o nome nas linhas mais parecidas em tamanho
      const dividir = (ps, n) => {
        if (n === 1 || ps.length === 1) return [ps.join(" ")];
        const maior = (ls) => Math.max(...ls.map((l) => l.length));
        return ps.slice(1).map((_, k) => [ps.slice(0, k + 1).join(" "), ...dividir(ps.slice(k + 1), n - 1)]).sort((a, b) => maior(a) - maior(b))[0];
      };
      d.querySelectorAll('[data-ajuste="nome"]').forEach((h) => {
        h.innerHTML = dividir(palavras, quantas).map((l) => `<span>${limpar(l)}</span>`).join(" ");
      });
      escreverMensagem(d, e);
      encaixar();
    };
    // Na tela cheia, cada parte entra conforme a pessoa desce a página.
    const animar = () => {
      const d = doc(), w = quadro.contentWindow;
      if (vigia) vigia.disconnect();
      if (!d || parado || !w.IntersectionObserver) return;
      vigia = new w.IntersectionObserver((xs) => xs.filter((x) => x.isIntersecting).forEach((x) => { x.target.classList.remove("oculto"); vigia.unobserve(x.target); }), { rootMargin: "0px 0px -8% 0px" });
      d.querySelectorAll("section > *, section li").forEach((x) => {
        if (x.classList.contains("fundo")) return;
        x.classList.add("entra", "oculto");
        vigia.observe(x);
      });
      d.body.classList.remove("abre");
      void d.body.offsetWidth; // recomeça a animação de abertura
      d.body.classList.add("abre");
    };
    quadro.addEventListener("load", () => {
      const d = quadro.contentDocument;
      d.addEventListener("click", (ev) => {
        const a = ev.target.closest("a"), item = ev.target.closest("[data-item]"), botao = ev.target.closest("[data-aviso]");
        if (a) {
          ev.preventDefault();
          d.querySelector(a.getAttribute("href")).scrollIntoView({ behavior: parado ? "auto" : "smooth" });
        } else if (item) {
          item.setAttribute("aria-pressed", item.getAttribute("aria-pressed") !== "true");
          escreverMensagem(d, escolhas());
        } else if (botao) {
          const aviso = d.querySelector(".aviso");
          aviso.textContent = botao.dataset.aviso === "mapa" ? "No site pronto, este botão abre o mapa com o seu endereço." : "No site pronto, este botão abre o seu WhatsApp.";
          clearTimeout(relogio);
          relogio = setTimeout(() => (aviso.textContent = ""), 3500);
        }
      });
      // Esc também fecha quando o foco está dentro da prévia
      d.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && janela.open) janela.close(); });
      mostrar();
      if (aoCarregar) aoCarregar();
      if (d.fonts) d.fonts.addEventListener("loadingdone", encaixar);
    });
    // as fotos só começam a baixar quando a prévia vai ser vista
    const iniciar = () => {
      if (iniciado) return;
      iniciado = true;
      quadro.srcdoc = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><base href="${limpar(new URL(".", location.href).href)}"><link id="folha" rel="stylesheet" href="previa.css${versao}"></head><body></body></html>`;
    };
    raiz.querySelectorAll("[data-tela]").forEach((b) => b.addEventListener("click", () => { tela = b.dataset.tela; ajustar(); mostrar(); }));
    new ResizeObserver(ajustar).observe(palco);
    const abrir = () => {
      tela = innerWidth < 760 ? "celular" : "computador";
      montado = "";
      ajustar();
      if (!doc()) {
        aoCarregar = () => { aoCarregar = null; animar(); };
        return iniciar();
      }
      mostrar();
      quadro.contentWindow.scrollTo(0, 0);
      animar();
    };
    return { iniciar, mostrar, abrir };
  };
  const areaAoVivo = document.querySelector(".ao-vivo");
  const aoVivo = criarQuadro(areaAoVivo, "computador");
  new IntersectionObserver((xs, o) => {
    if (!xs.some((x) => x.isIntersecting)) return;
    aoVivo.iniciar();
    o.disconnect();
  }, { rootMargin: "700px 0px" }).observe(areaAoVivo);
  const cheia = criarQuadro(janela, "computador");

  const atualizar = () => {
    const outro = campo("ramo").value === "outro";
    campo("qual").closest("label").hidden = !outro;
    campo("qual").disabled = !outro;
    // a primeira amostra mostra as cores do ramo escolhido
    document.querySelectorAll(".cores input").forEach((i) => {
      const k = CORES[i.value] || RAMOS[campo("ramo").value];
      i.nextElementSibling.style.background = `linear-gradient(135deg, ${k.c} 50%, ${k.v} 50%)`;
    });
    aoVivo.mostrar();
  };
  form.addEventListener("input", atualizar);
  atualizar();

  const prepararPedido = () => {
    const e = escolhas();
    janela.querySelector(".pedir").href = linkZap(`Olá! Montei uma prévia no site da JR Soluções Dev e quero fazer o meu site.\nNegócio: ${e.nome}\nRamo: ${e.qual || RAMOS[e.ramo].nome}\nLocal: ${e.local}\nModelo: ${MODELOS[e.modelo]}\nCores: ${CORES[e.cor] ? CORES[e.cor].nome : "as sugeridas para o ramo"}\nO que quero mudar: `);
  };
  // Trocas feitas com a prévia aberta
  janela.querySelector(".mudar").addEventListener("change", (ev) => {
    campo(ev.target.name === "cor-previa" ? "cor" : "modelo").value = ev.target.value;
    atualizar();
    cheia.mostrar();
    prepararPedido();
  });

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
    prepararPedido();
    janela.querySelector("select").value = e.modelo;
    janela.querySelector(`.cores [value="${e.cor}"]`).checked = true;
    janela.showModal();
    cheia.abrir();
  });
  janela.querySelector(".fechar").addEventListener("click", () => janela.close());
})();
