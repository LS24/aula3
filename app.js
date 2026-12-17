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

// Elementos da interface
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

let analytics = null;
let messaging = null;
let swRegistration = null;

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

  const title = payload.notification?.title || payload.data?.title || "Nova notificação";
  const body = payload.notification?.body || payload.data?.body || "Mensagem sem corpo de texto.";
  const time = new Date().toLocaleTimeString("pt-BR");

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

  if (payload.data && Object.keys(payload.data).length > 0) {
    const pre = document.createElement("pre");
    pre.className = "message-item__data";
    pre.textContent = JSON.stringify(payload.data, null, 2);
    item.append(pre);
  }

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
    showFeedback("Messaging ou Service Worker não está pronto.", "error");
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
      console.log("FCM Token:", token);
      showFeedback("Token FCM gerado com sucesso! Copie e teste no Firebase Console.", "ok");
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

async function init() {
  // Verifica se está rodando via HTTP/localhost (não file://)
  if (!window.isSecureContext || window.location.protocol === "file:") {
    envWarning.hidden = false;
  }

  // 1. Inicializa o Firebase App
  const app = initializeApp(firebaseConfig);
  setBadge(statusApp, `Conectado (${firebaseConfig.projectId})`, "ok");

  // 2. Inicializa o Firebase Analytics
  try {
    if (await isAnalyticsSupported()) {
      analytics = getAnalytics(app);
      setBadge(statusAnalytics, "Ativo", "ok");
      btnTestAnalytics.disabled = false;
    } else {
      setBadge(statusAnalytics, "Não suportado neste ambiente", "warn");
    }
  } catch (error) {
    console.error("Erro ao iniciar Analytics:", error);
    setBadge(statusAnalytics, "Erro", "error");
  }

  // 3. Atualiza status da permissão de notificações
  updatePermissionBadge();

  // 4. Inicializa Service Worker e Firebase Cloud Messaging
  try {
    const messagingSupported = await isMessagingSupported();
    if (!messagingSupported || !("serviceWorker" in navigator)) {
      setBadge(statusSw, "Não suportado", "error");
      showFeedback(
        "Firebase Cloud Messaging requer HTTPS ou http://localhost em um navegador compatível.",
        "warn"
      );
      return;
    }

    // Registra o SW usando caminho relativo para funcionar em subpastas do XAMPP
    const registration = await navigator.serviceWorker.register("./firebase-messaging-sw.js");
    swRegistration = await waitForActiveServiceWorker(registration);
    setBadge(statusSw, "Registrado", "ok");

    messaging = getMessaging(app);
    btnEnablePush.disabled = false;

    // Listener de mensagens recebidas com a aba aberta (foreground)
    onMessage(messaging, (payload) => {
      console.log("Mensagem recebida em foreground:", payload);
      addMessageCard(payload);
      showFeedback("Nova notificação recebida em primeiro plano!", "ok");

      // Também exibe notificação do sistema caso permitido
      if (Notification.permission === "granted" && swRegistration) {
        const title = payload.notification?.title || payload.data?.title || "Nova notificação";
        const body = payload.notification?.body || payload.data?.body || "";
        swRegistration.showNotification(title, { body });
      }
    });

    // Se o usuário já concedeu permissão antes, carrega o token automaticamente
    if (Notification.permission === "granted") {
      await fetchFcmToken();
    }
  } catch (error) {
    console.error("Erro ao configurar Messaging / Service Worker:", error);
    setBadge(statusSw, "Erro no registro", "error");
    showFeedback(`Erro ao registrar Service Worker: ${error.message}`, "error");
  }
}

// Eventos de clique
btnEnablePush.addEventListener("click", async () => {
  if (!("Notification" in window)) {
    showFeedback("Este navegador não suporta a API de Notificações.", "error");
    return;
  }

  const permission = await Notification.requestPermission();
  updatePermissionBadge();

  if (permission === "granted") {
    await fetchFcmToken();
  } else if (permission === "denied") {
    showFeedback(
      "Permissão negada. Libere as notificações clicando no ícone ao lado da URL no navegador.",
      "error"
    );
  } else {
    showFeedback("Permissão não concedida.", "warn");
  }
});

btnCopyToken.addEventListener("click", async () => {
  if (!tokenOutput.value) return;

  try {
    await navigator.clipboard.writeText(tokenOutput.value);
    showFeedback("Token copiado para a área de transferência!", "ok");
  } catch {
    tokenOutput.select();
    document.execCommand("copy");
    showFeedback("Token copiado!", "ok");
  }
});

btnTestAnalytics.addEventListener("click", () => {
  if (!analytics) return;

  logEvent(analytics, "teste_evento_aula1", {
    origem: "pagina_inicial_xampp",
    timestamp: Date.now()
  });

  showFeedback("Evento 'teste_evento_aula1' enviado para o Firebase Analytics!", "ok");
});

init();
