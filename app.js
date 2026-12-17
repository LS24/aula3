import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getAnalytics,
  isSupported as isAnalyticsSupported,
  logEvent
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-analytics.js";
import {
  getMessaging,
  getToken,
  onMessage,
  isSupported as isMessagingSupported
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-messaging.js";
import { firebaseConfig, VAPID_KEY } from "./firebase-config.js";

// ================================
// Dados dos segmentos (estilo BAI)
// ================================
const SEGMENTS = {
  particulares: {
    tag: "Particulares",
    title: "Soluções pensadas para o seu dia a dia",
    subtitle: "Contas à ordem, cartões Multicaixa e Visa, poupanças flexíveis e crédito pessoal.",
    cardTier: "PARTICULARES • DÉBITO / VISA",
    products: [
      {
        badge: "Contas",
        name: "Conta à Ordem Digital",
        desc: "Movimente o seu dinheiro sem complicações, com transferências imediatas e acesso 24h.",
        highlight: "Abertura simplificada",
        details: "Inclui cartão de débito Multicaixa, extratos digitais e notificações push de movimentos."
      },
      {
        badge: "Cartões",
        name: "Cartão Pré-Pago & Crédito",
        desc: "Pagamentos seguros em lojas físicas, online e no estrangeiro com controlo total de limites.",
        highlight: "Pagamentos nacionais e internacionais",
        details: "Carregamento instantâneo, bloqueio temporário na app e proteção em compras online."
      },
      {
        badge: "Poupança",
        name: "Depósito a Prazo Crescente",
        desc: "Faça o seu dinheiro render com prazos flexíveis e reforços programados em Kwanzas.",
        highlight: "Prazos de 90 a 365 dias",
        details: "Capital garantido com visualização clara de vencimentos e juros acumulados."
      },
      {
        badge: "Crédito",
        name: "Crédito Pessoal & Habitação",
        desc: "Realize projetos pessoais, compre carro ou financie a casa própria com prestações ajustadas.",
        highlight: "Simulação online imediata",
        details: "Use o simulador abaixo para estimar a prestação mensal conforme montante e prazo."
      }
    ]
  },
  afluente: {
    tag: "Afluente",
    title: "Acompanhamento dedicado para o crescimento do seu património",
    subtitle: "Gestor dedicado, cartões Gold e soluções estruturadas de investimento e proteção.",
    cardTier: "AFLUENTE • GOLD",
    products: [
      {
        badge: "Atendimento",
        name: "Gestor de Conta Dedicado",
        desc: "Apoio personalizado para decisões de poupança, financiamento e planeamento familiar.",
        highlight: "Atendimento prioritário",
        details: "Canal direto com equipa especializada em soluções para clientes Afluente."
      },
      {
        badge: "Cartões",
        name: "Cartão Gold Internacional",
        desc: "Plafond diferenciado, seguro de viagem incluído e vantagens em parceiros selecionados.",
        highlight: "Assistência global 24h",
        details: "Ideal para viagens profissionais e pessoais com maior conforto e flexibilidade."
      },
      {
        badge: "Investimentos",
        name: "Depósitos Estruturados",
        desc: "Diversifique a sua poupança com soluções de rendimento progressivo e liquidez planeada.",
        highlight: "Rentabilidade competitiva",
        details: "Relatórios periódicos de desempenho e acompanhamento personalizado."
      },
      {
        badge: "Seguros",
        name: "Proteção Saúde & Multirriscos",
        desc: "Coberturas abrangentes para proteger a família, a habitação e as suas viagens.",
        highlight: "Planos modulares",
        details: "Contratação integrada com pagamento automático mensal ou anual."
      }
    ]
  },
  premium: {
    tag: "Premium",
    title: "Exclusividade, privacidade e gestão patrimonial à medida",
    subtitle: "Serviços bancários exclusivos para clientes que valorizam soluções sob medida.",
    cardTier: "PREMIUM • PLATINUM",
    products: [
      {
        badge: "Private",
        name: "Consultoria Patrimonial",
        desc: "Estratégias personalizadas para preservação e valorização de ativos financeiros.",
        highlight: "Espaços exclusivos",
        details: "Reuniões presenciais ou remotas com especialistas em gestão patrimonial."
      },
      {
        badge: "Cartões",
        name: "Cartão Platinum",
        desc: "Acesso a salas VIP em aeroportos, serviço concierge e coberturas premium de viagem.",
        highlight: "Benefícios exclusivos",
        details: "Controlo de segurança avançado com alertas instantâneos em cada transação."
      },
      {
        badge: "Investimento",
        name: "Obrigações & Fundos",
        desc: "Acesso a instrumentos de mercado de capitais e soluções de médio e longo prazo.",
        highlight: "Diversificação de carteira",
        details: "Acompanhamento de mercado e informação periódica dedicada."
      },
      {
        badge: "Financiamento",
        name: "Crédito Estruturado",
        desc: "Condições diferenciadas para projetos imobiliários e necessidades específicas.",
        highlight: "Análise célere",
        details: "Estruturação flexível de prazos e garantias conforme perfil."
      }
    ]
  },
  empresas: {
    tag: "Empresas",
    title: "Soluções corporativas para impulsionar o seu negócio",
    subtitle: "Gestão de tesouraria, pagamentos em lote, TPAs e apoio ao investimento produtivo.",
    cardTier: "EMPRESAS • CORPORATE",
    products: [
      {
        badge: "Tesouraria",
        name: "Portal Empresas Multi-Operador",
        desc: "Crie perfis com diferentes níveis de alçada para aprovação segura de pagamentos.",
        highlight: "Salários e fornecedores em lote",
        details: "Controlo completo de fluxo de caixa, extratos reconciliáveis e permissões granulares."
      },
      {
        badge: "Pagamentos",
        name: "TPA & Soluções de Cobrança",
        desc: "Aceite pagamentos Multicaixa no ponto de venda e simplifique a gestão de recebimentos.",
        highlight: "Liquidação rápida",
        details: "Ideal para comércio, serviços e redes de lojas com acompanhamento centralizado."
      },
      {
        badge: "Financiamento",
        name: "Linhas de Apoio à Produção",
        desc: "Crédito para expansão, modernização tecnológica e fundo de maneio empresarial.",
        highlight: "Prazos adaptados ao ciclo",
        details: "Soluções alinhadas com o crescimento de PMEs e grandes empresas."
      },
      {
        badge: "Comércio Externo",
        name: "Cartas de Crédito & Remessas",
        desc: "Operações documentárias e transferências internacionais com suporte especializado.",
        highlight: "Rede de correspondentes",
        details: "Acompanhamento completo de importações e exportações."
      }
    ]
  },
  institucional: {
    tag: "Institucional",
    title: "Solidez, governança e compromisso com a transformação digital",
    subtitle: "Transparência corporativa, inovação tecnológica e responsabilidade social.",
    cardTier: "INSTITUCIONAL • PORTAL DEMO",
    products: [
      {
        badge: "Governança",
        name: "Relatórios & Contas",
        desc: "Informação institucional organizada com foco em transparência e boas práticas.",
        highlight: "Indicadores públicos",
        details: "Secção ilustrativa inspirada na área de Relações com Investidores."
      },
      {
        badge: "Sustentabilidade",
        name: "Educação Financeira",
        desc: "Iniciativas de literacia financeira e inclusão digital para jovens e empreendedores.",
        highlight: "Impacto social",
        details: "Conteúdos educativos para uso responsável de crédito e poupança."
      },
      {
        badge: "Inovação",
        name: "Arquitetura Cloud & DevOps",
        desc: "Este portal de demonstração corre em Firebase Hosting com Analytics e Push Notifications.",
        highlight: "Deploy contínuo",
        details: "Desenvolvido em HTML, CSS e JS puros para o projeto Aula 1 — Roadmap DevOps."
      },
      {
        badge: "Carreiras",
        name: "Talento & Tecnologia",
        desc: "Oportunidades para profissionais de tecnologia, finanças e atendimento ao cliente.",
        highlight: "Cultura de excelência",
        details: "Área institucional demonstrativa."
      }
    ]
  }
};

const HERO_SLIDES = [
  {
    eyebrow: "Segmento Particulares • Soluções Digitais",
    title: "Confiança e inovação para acompanhar cada etapa da sua vida financeira.",
    desc: "Gira contas, cartões Multicaixa e Visa, poupanças e créditos com rapidez através de canais digitais modernos e seguros."
  },
  {
    eyebrow: "Simulador Online • Crédito à Medida",
    title: "Planeie o seu crédito habitação, automóvel ou pessoal em segundos.",
    desc: "Ajuste montante e prazo em Kwanzas no simulador interativo e visualize prestações estimadas com total clareza."
  },
  {
    eyebrow: "Portal Empresas • Gestão Corporativa",
    title: "Mais agilidade para a tesouraria, cobranças e crescimento da sua empresa.",
    desc: "Pagamentos a fornecedores, gestão de salários, TPAs e soluções de financiamento num só ecossistema digital."
  }
];

// ================================
// Utilitários de formatação
// ================================
const formatKz = (value) =>
  `${new Intl.NumberFormat("pt-PT", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value)} Kz`;

const formatKzInt = (value) =>
  `${new Intl.NumberFormat("pt-PT", {
    maximumFractionDigits: 0
  }).format(value)} Kz`;

// ================================
// Interface: Segmentos, Carrossel, Simulador, Câmbios e Modal
// ================================
const segmentButtons = document.querySelectorAll(".segment-tab");
const footerSegmentLinks = document.querySelectorAll("[data-footer-segment]");
const productsGrid = document.getElementById("products-grid");
const solutionsTag = document.getElementById("solutions-tag");
const solutionsTitle = document.getElementById("solutions-title");
const solutionsSubtitle = document.getElementById("solutions-subtitle");
const cardTier = document.getElementById("card-tier");

const heroEyebrow = document.getElementById("hero-eyebrow");
const heroTitle = document.getElementById("hero-title");
const heroDesc = document.getElementById("hero-desc");
const carouselDots = document.querySelectorAll(".carousel-dot");
const btnPrevSlide = document.getElementById("carousel-prev");
const btnNextSlide = document.getElementById("carousel-next");

const creditTypeEl = document.getElementById("credit-type");
const creditRateLabel = document.getElementById("credit-rate-label");
const creditAmountEl = document.getElementById("credit-amount");
const creditAmountLabel = document.getElementById("credit-amount-label");
const creditMonthsEl = document.getElementById("credit-months");
const creditMonthsLabel = document.getElementById("credit-months-label");
const simMonthly = document.getElementById("sim-monthly");
const simPrincipal = document.getElementById("sim-principal");
const simInterest = document.getElementById("sim-interest");
const simTotal = document.getElementById("sim-total");

const fxAmountEl = document.getElementById("fx-amount");
const fxCurrencyEl = document.getElementById("fx-currency");
const fxResultEl = document.getElementById("fx-result");

const modalBackdrop = document.getElementById("modal-backdrop");
const modalTitle = document.getElementById("modal-title");
const modalBody = document.getElementById("modal-body");
const modalClose = document.getElementById("modal-close");

const btnOpenDemoArea = document.getElementById("btn-open-demo-area");
const quickDemoArea = document.getElementById("quick-demo-area");
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

let currentSlide = 0;
let analytics = null;
let messaging = null;
let swRegistration = null;

function openModal(title, contentNode) {
  modalTitle.textContent = title;
  modalBody.replaceChildren(contentNode);
  modalBackdrop.hidden = false;
}

function closeModal() {
  modalBackdrop.hidden = true;
}

modalClose.addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", (event) => {
  if (event.target === modalBackdrop) {
    closeModal();
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !modalBackdrop.hidden) {
    closeModal();
  }
});

function openDemoAreaModal() {
  const wrapper = document.createElement("div");

  const notice = document.createElement("p");
  notice.style.marginTop = "0";
  notice.textContent =
    "Pré-visualização demonstrativa da área de cliente (dados 100% fictícios, sem recolha de senhas ou credenciais reais).";

  const box = document.createElement("div");
  box.className = "demo-account-box";

  const label = document.createElement("span");
  label.className = "status-item__label";
  label.textContent = "Conta à Ordem Demo • IBAN AO06 0040 0000 1234 5678 9012 3";

  const balance = document.createElement("div");
  balance.className = "demo-account-box__balance";
  balance.textContent = "1.485.250,00 Kz";

  const txList = document.createElement("ul");
  txList.className = "demo-tx-list";

  const transactions = [
    ["Transferência Recebida (Demo)", "+ 450.000,00 Kz"],
    ["Pagamento Serviços Energia", "- 18.500,00 Kz"],
    ["Compra Multicaixa Supermercado", "- 32.750,00 Kz"]
  ];

  for (const [desc, amount] of transactions) {
    const li = document.createElement("li");
    const left = document.createElement("span");
    left.textContent = desc;
    const right = document.createElement("strong");
    right.textContent = amount;
    li.append(left, right);
    txList.append(li);
  }

  box.append(label, balance, txList);
  wrapper.append(notice, box);

  openModal("Área Demo — BAI Directo (Simulação)", wrapper);
  if (analytics) {
    logEvent(analytics, "abrir_area_demo");
  }
}

btnOpenDemoArea.addEventListener("click", openDemoAreaModal);
quickDemoArea.addEventListener("click", openDemoAreaModal);

menuToggle.addEventListener("click", () => {
  navLinks.classList.toggle("is-open");
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => navLinks.classList.remove("is-open"));
});

function renderSegment(segmentKey) {
  const data = SEGMENTS[segmentKey] || SEGMENTS.particulares;

  segmentButtons.forEach((btn) => {
    const active = btn.dataset.segment === segmentKey;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
  });

  solutionsTag.textContent = data.tag;
  solutionsTitle.textContent = data.title;
  solutionsSubtitle.textContent = data.subtitle;
  cardTier.textContent = data.cardTier;

  productsGrid.replaceChildren();

  data.products.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";

    const badge = document.createElement("span");
    badge.className = "product-card__badge";
    badge.textContent = product.badge;

    const title = document.createElement("h3");
    title.textContent = product.name;

    const desc = document.createElement("p");
    desc.textContent = product.desc;

    const highlight = document.createElement("div");
    highlight.className = "product-card__highlight";
    highlight.textContent = product.highlight;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn--outline";
    btn.textContent = "Saber mais";
    btn.addEventListener("click", () => {
      const body = document.createElement("div");
      const p1 = document.createElement("p");
      p1.style.marginTop = "0";
      p1.textContent = product.desc;
      const p2 = document.createElement("p");
      p2.textContent = product.details;
      const cta = document.createElement("a");
      cta.href = "#simulador";
      cta.className = "btn btn--primary";
      cta.textContent = "Ir para o Simulador";
      cta.addEventListener("click", closeModal);
      body.append(p1, p2, cta);
      openModal(`${data.tag} — ${product.name}`, body);
    });

    card.append(badge, title, desc, highlight, btn);
    productsGrid.append(card);
  });

  if (analytics) {
    logEvent(analytics, "selecionar_segmento", { segmento: segmentKey });
  }
}

segmentButtons.forEach((btn) => {
  btn.addEventListener("click", () => renderSegment(btn.dataset.segment));
});

footerSegmentLinks.forEach((link) => {
  link.addEventListener("click", () => renderSegment(link.dataset.footerSegment));
});

function renderSlide(index) {
  currentSlide = (index + HERO_SLIDES.length) % HERO_SLIDES.length;
  const slide = HERO_SLIDES[currentSlide];

  heroEyebrow.textContent = slide.eyebrow;
  heroTitle.textContent = slide.title;
  heroDesc.textContent = slide.desc;

  carouselDots.forEach((dot, i) => {
    dot.classList.toggle("is-active", i === currentSlide);
  });
}

btnPrevSlide.addEventListener("click", () => renderSlide(currentSlide - 1));
btnNextSlide.addEventListener("click", () => renderSlide(currentSlide + 1));
carouselDots.forEach((dot) => {
  dot.addEventListener("click", () => renderSlide(Number(dot.dataset.slide)));
});

setInterval(() => {
  renderSlide(currentSlide + 1);
}, 7500);

function updateSimulator() {
  const annualRate = Number(creditTypeEl.value);
  const principal = Number(creditAmountEl.value);
  const months = Number(creditMonthsEl.value);
  const monthlyRate = annualRate / 100 / 12;

  const factor = Math.pow(1 + monthlyRate, months);
  const monthlyPayment = (principal * monthlyRate * factor) / (factor - 1);
  const totalPayment = monthlyPayment * months;
  const totalInterest = totalPayment - principal;

  creditRateLabel.textContent = `TAN ${annualRate.toFixed(1).replace(".", ",")}%`;
  creditAmountLabel.textContent = formatKzInt(principal);
  creditMonthsLabel.textContent = `${months} meses`;

  simMonthly.textContent = formatKz(monthlyPayment);
  simPrincipal.textContent = formatKzInt(principal);
  simInterest.textContent = formatKz(totalInterest);
  simTotal.textContent = formatKz(totalPayment);
}

creditTypeEl.addEventListener("change", updateSimulator);
creditAmountEl.addEventListener("input", updateSimulator);
creditMonthsEl.addEventListener("input", updateSimulator);

function updateConverter() {
  const amount = Math.max(0, Number(fxAmountEl.value) || 0);
  const rate = Number(fxCurrencyEl.value);
  fxResultEl.textContent = `≈ ${formatKz(amount * rate)}`;
}

fxAmountEl.addEventListener("input", updateConverter);
fxCurrencyEl.addEventListener("change", updateConverter);

// ================================
// Firebase Analytics & Cloud Messaging
// ================================
const envWarning = document.getElementById("env-warning");
const statusApp = document.getElementById("status-app");
const statusAnalytics = document.getElementById("status-analytics");
const statusSw = document.getElementById("status-sw");
const statusPermission = document.getElementById("status-permission");

const btnEnablePush = document.getElementById("btn-enable-push");
const btnCopyToken = document.getElementById("btn-copy-token");
const btnTestAnalytics = document.getElementById("btn-test-analytics");
const tokenOutput = document.getElementById("token-output");
const feedbackBox = document.getElementById("feedback");
const messagesList = document.getElementById("messages-list");
const emptyMessages = document.getElementById("empty-messages");

function setBadge(el, text, variant) {
  el.textContent = text;
  el.className = `badge badge--${variant}`;
}

function showFeedback(message, type = "info") {
  feedbackBox.textContent = message;
  feedbackBox.className = `feedback feedback--${type}`;
  feedbackBox.hidden = false;
}

function updatePermissionBadge() {
  if (!("Notification" in window)) {
    setBadge(statusPermission, "Não suportado", "error");
    return;
  }

  const perm = Notification.permission;
  if (perm === "granted") {
    setBadge(statusPermission, "Permitido", "ok");
  } else if (perm === "denied") {
    setBadge(statusPermission, "Bloqueado", "error");
  } else {
    setBadge(statusPermission, "Pendente", "warn");
  }
}

function addMessageCard(payload) {
  if (emptyMessages) {
    emptyMessages.hidden = true;
  }

  const title = payload.notification?.title || payload.data?.title || "Alerta BAI Digital (Demo)";
  const body = payload.notification?.body || payload.data?.body || "Mensagem recebida.";
  const time = new Date().toLocaleTimeString("pt-PT");

  const item = document.createElement("li");
  item.className = "message-item";

  const header = document.createElement("div");
  header.className = "message-item__header";

  const titleEl = document.createElement("strong");
  titleEl.textContent = title;

  const timeEl = document.createElement("span");
  timeEl.className = "message-item__time";
  timeEl.textContent = time;

  const bodyEl = document.createElement("p");
  bodyEl.className = "message-item__body";
  bodyEl.textContent = body;

  header.append(titleEl, timeEl);
  item.append(header, bodyEl);
  messagesList.prepend(item);
}

async function waitForActiveServiceWorker(registration) {
  if (registration.active) {
    return registration;
  }

  const worker = registration.installing || registration.waiting;
  if (!worker) {
    return registration;
  }

  await new Promise((resolve) => {
    worker.addEventListener("statechange", () => {
      if (worker.state === "activated") {
        resolve();
      }
    });
  });

  return registration;
}

async function fetchFcmToken() {
  if (!messaging || !swRegistration) {
    showFeedback("Messaging ou Service Worker ainda não está pronto.", "error");
    return;
  }

  try {
    btnEnablePush.disabled = true;
    btnEnablePush.textContent = "Gerando token...";

    const token = await getToken(messaging, {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: swRegistration
    });

    if (token) {
      tokenOutput.value = token;
      btnCopyToken.disabled = false;
      showFeedback("Token FCM gerado com sucesso! Pode testar envios no Firebase Console.", "ok");
    } else {
      showFeedback("Nenhum token retornado. Verifique a permissão de notificações.", "warn");
    }
  } catch (error) {
    console.error("Erro ao obter token FCM:", error);
    showFeedback(`Erro ao obter token FCM: ${error.message}`, "error");
  } finally {
    btnEnablePush.disabled = false;
    btnEnablePush.textContent = "Ativar Notificações e Gerar Token";
  }
}

async function initFirebase() {
  if (!window.isSecureContext || window.location.protocol === "file:") {
    envWarning.hidden = false;
  }

  const app = initializeApp(firebaseConfig);
  setBadge(statusApp, `Conectado (${firebaseConfig.projectId})`, "ok");

  try {
    if (await isAnalyticsSupported()) {
      analytics = getAnalytics(app);
      setBadge(statusAnalytics, "Ativo", "ok");
      btnTestAnalytics.disabled = false;
    } else {
      setBadge(statusAnalytics, "Indisponível", "warn");
    }
  } catch (error) {
    console.error("Erro ao iniciar Analytics:", error);
    setBadge(statusAnalytics, "Erro", "error");
  }

  updatePermissionBadge();

  try {
    const messagingSupported = await isMessagingSupported();
    if (!messagingSupported || !("serviceWorker" in navigator)) {
      setBadge(statusSw, "Não suportado", "error");
      return;
    }

    const registration = await navigator.serviceWorker.register("./firebase-messaging-sw.js");
    swRegistration = await waitForActiveServiceWorker(registration);
    setBadge(statusSw, "Registrado", "ok");

    messaging = getMessaging(app);
    btnEnablePush.disabled = false;

    onMessage(messaging, (payload) => {
      addMessageCard(payload);
      showFeedback("Nova notificação recebida em primeiro plano!", "ok");

      if (Notification.permission === "granted" && swRegistration) {
        const title = payload.notification?.title || payload.data?.title || "Alerta BAI Digital";
        const body = payload.notification?.body || payload.data?.body || "";
        swRegistration.showNotification(title, { body });
      }
    });

    if (Notification.permission === "granted") {
      await fetchFcmToken();
    }
  } catch (error) {
    console.error("Erro ao configurar Messaging / Service Worker:", error);
    setBadge(statusSw, "Erro no registro", "error");
  }
}

btnEnablePush.addEventListener("click", async () => {
  if (!("Notification" in window)) {
    showFeedback("Este navegador não suporta Notificações.", "error");
    return;
  }

  const permission = await Notification.requestPermission();
  updatePermissionBadge();

  if (permission === "granted") {
    await fetchFcmToken();
  } else if (permission === "denied") {
    showFeedback("Permissão bloqueada nas definições do navegador.", "error");
  } else {
    showFeedback("Permissão não concedida.", "warn");
  }
});

btnCopyToken.addEventListener("click", async () => {
  if (!tokenOutput.value) return;

  try {
    await navigator.clipboard.writeText(tokenOutput.value);
    showFeedback("Token FCM copiado para a área de transferência!", "ok");
  } catch {
    tokenOutput.select();
    document.execCommand("copy");
    showFeedback("Token copiado!", "ok");
  }
});

btnTestAnalytics.addEventListener("click", () => {
  if (!analytics) return;

  logEvent(analytics, "teste_evento_portal_bai_demo", {
    origem: "central_notificacoes",
    timestamp: Date.now()
  });

  showFeedback("Evento enviado ao Firebase Analytics com sucesso!", "ok");
});

// Inicialização da UI e Firebase
renderSegment("particulares");
renderSlide(0);
updateSimulator();
updateConverter();
initFirebase();
