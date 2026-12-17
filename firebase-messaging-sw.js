// Service Worker para receber notificações push em segundo plano (background)
importScripts("https://www.gstatic.com/firebasejs/13.4.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/13.4.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyAWsEUykj3okRtQn8XPCnqTTEVjLP1gjFY",
  authDomain: "olamundo-a2bfa.firebaseapp.com",
  projectId: "olamundo-a2bfa",
  storageBucket: "olamundo-a2bfa.firebasestorage.app",
  messagingSenderId: "591256210816",
  appId: "1:591256210816:web:d52ae4237299c3b6d68565",
  measurementId: "G-1XP2P46WGP"
});

const messaging = firebase.messaging();

// Mensagens enviadas com campo "notification" já são exibidas automaticamente pelo SDK.
// Este listener trata mensagens de dados (data-only) e registra logs em background.
messaging.onBackgroundMessage((payload) => {
  console.log("[firebase-messaging-sw.js] Mensagem recebida em background:", payload);

  if (!payload.notification && payload.data) {
    const title = payload.data.title || "Nova notificação";
    const options = {
      body: payload.data.body || "Você recebeu uma nova mensagem.",
      data: payload.data
    };

    self.registration.showNotification(title, options);
  }
});

// Ao clicar na notificação, foca na aba aberta ou abre a página do projeto
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const targetUrl = new URL("./", self.location.href).href;

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.startsWith(targetUrl) && "focus" in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
