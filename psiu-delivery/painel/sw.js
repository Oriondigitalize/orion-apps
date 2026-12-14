const R = (p) => new URL(p, self.registration.scope).href; // caminhos relativos ao painel (PC ou GitHub Pages)
// Service worker do Painel Psiu (app instalável). Sempre busca a versão nova na rede;
// a cópia guardada só serve para abrir a casca do app sem internet. Nada de /api/ (conversas, clientes) fica guardado.
const CACHE = 'psiu-delivery-painel-v1';

// ---------- notificação no celular ----------
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { titulo: 'Painel Psiu', corpo: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.titulo || 'Painel Psiu', {
    body: d.corpo || '',
    icon: R('../img/icone-192.png'),
    badge: R('../img/icone-192.png'),
    tag: d.tag || undefined,
    renotify: !!d.tag,
    vibrate: [400, 150, 400, 150, 400],
    requireInteraction: d.fixa !== false, // 13/12/2026: o aparelho escolhe se fica na tela até tocar ou some sozinha
    silent: false,
    data: { conversa: d.conversa || null, tela: d.tela || null },
  }));
});
// tocou na notificação: abre o app (ou traz para frente) já na conversa
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const conversa = e.notification.data && e.notification.data.conversa;
  const tela = e.notification.data && e.notification.data.tela;
  const alvo = conversa ? R('./#conversa=' + encodeURIComponent(conversa)) : tela ? R('./#' + tela) : R('./');
  e.waitUntil((async () => {
    const abertos = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const app = abertos.find((c) => c.url.startsWith(R('./')));
    if (app) { await app.focus(); app.postMessage(tela && !conversa ? { abrirTela: tela } : { abrirConversa: conversa || null }); return; }
    await self.clients.openWindow(alvo);
  })());
});
const CASCA = [R('./'), R('../img/logo.png'), R('../img/icone-192.png'), R('../img/icone-512.png'), R('offline.html')];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(CASCA.map((u) => c.add(u).catch(() => {})))));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  e.respondWith(
    fetch(req).then((r) => {
      // guarda só resposta boa e sem desvio (não guarda a tela de login no lugar do painel)
      if (r.ok && !r.redirected && r.type === 'basic') { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); }
      return r;
    }).catch(async () => (await caches.match(req)) || (req.mode === 'navigate' ? caches.match(R('offline.html')) : Response.error()))
  );
});
