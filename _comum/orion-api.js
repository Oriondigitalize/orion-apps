/* Orion Apps · ponte entre a tela publicada no GitHub Pages e o servidor do cliente (v2, 14/12/2026: painel padrão).
   NÃO está publicada: ao autorizar, copiar para site/_comum/orion-api.js (vale para todos os clientes).
   Compatível com os servidores antigos (senha única): o campo usuário é ignorado por eles.
   - Acha o servidor em servidor.json (o endereço pode mudar sem reinstalar o app).
   - Toda chamada fetch('/api/...') vai para esse servidor, com a chave do login (Authorization: Bearer).
   - Sem chave (401): mostra a tela de entrar (usuário + senha). Orion = administração; usuário da loja = operação.
   - Foto, áudio, vídeo e documento do painel (<img src="/api/midia/...">) vão para o servidor com a chave em ?k=.
   - EventSource('/api/eventos') vira consulta a cada 2,5 s (túnel temporário não passa tempo real).
   Cada página publicada tem: <meta name="orion-cliente" content="slug"> e <meta name="orion-servidor" content="../servidor.json"> */
(function () {
  'use strict';
  const meta = (n) => (document.querySelector(`meta[name="${n}"]`) || {}).content || '';
  const CLIENTE = meta('orion-cliente') || 'app';
  const CHAVE = 'orion_chave_' + CLIENTE;
  const URL_SERVIDOR = new URL(meta('orion-servidor') || '../servidor.json', location.href).href;
  const fetchOriginal = window.fetch.bind(window);
  // túnel Pinggy (16/12/2026): sem este cabeçalho ele mostra uma tela de aviso no lugar da resposta
  const PULA_AVISO = { 'X-Pinggy-No-Screen': '1' };
  let base = null;

  async function acharServidor(forcar) {
    if (base && !forcar) return base;
    for (let i = 0; ; i++) {
      try {
        const r = await fetchOriginal(URL_SERVIDOR + '?t=' + Date.now(), { cache: 'no-store' });
        const j = await r.json();
        if (j.api) { base = String(j.api).replace(/\/+$/, ''); ajustarTudo(); return base; }
      } catch {}
      aviso('Procurando o servidor…');
      await new Promise((ok) => setTimeout(ok, Math.min(15000, 2000 * (i + 1))));
    }
  }

  let caixaAviso = null;
  function aviso(txt) {
    if (!document.body) return;
    if (!caixaAviso) {
      caixaAviso = document.createElement('div');
      caixaAviso.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:99999;background:#7a1010;color:#fff;font:600 14px system-ui,sans-serif;padding:10px 16px;border-radius:10px;box-shadow:0 4px 18px #0006;max-width:92vw;text-align:center';
      document.body.appendChild(caixaAviso);
    }
    caixaAviso.textContent = txt;
    caixaAviso.style.display = txt ? 'block' : 'none';
  }

  let pedindoSenha = false;
  function pedirSenha(msg) {
    if (pedindoSenha) return;
    pedindoSenha = true;
    const fundo = document.createElement('div');
    fundo.style.cssText = 'position:fixed;inset:0;z-index:100000;background:#000d;display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif';
    const campo = 'width:100%;box-sizing:border-box;font-size:18px;padding:12px;border:2px solid #ccc;border-radius:10px;margin-bottom:10px';
    fundo.innerHTML = `<form style="background:#fff;color:#111;padding:28px;border-radius:14px;width:min(360px,90vw);box-shadow:0 10px 40px #000a">
      <div style="font-size:20px;font-weight:800;margin-bottom:6px">Entrar no painel</div>
      <div style="font-size:14px;color:#555;margin-bottom:16px">${msg || 'Use o usuário e a senha da loja. Neste computador fica lembrado.'}</div>
      <input name="u" autocomplete="username" required placeholder="Usuário" style="${campo}">
      <input name="s" type="password" autocomplete="current-password" required placeholder="Senha" style="${campo}">
      <div class="e" style="color:#b00;font-size:13px;min-height:18px;margin:4px 0 8px"></div>
      <button style="width:100%;font-size:16px;font-weight:800;padding:12px;border:0;border-radius:10px;background:#111;color:#fff;cursor:pointer">Entrar</button></form>`;
    (document.body || document.documentElement).appendChild(fundo);
    const f = fundo.querySelector('form'), u = f.querySelector('[name=u]'), s = f.querySelector('[name=s]'), e = f.querySelector('.e');
    u.focus();
    f.onsubmit = async (ev) => {
      ev.preventDefault(); e.textContent = '';
      try {
        const b = await acharServidor();
        const r = await fetchOriginal(b + '/api/login', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, PULA_AVISO), body: JSON.stringify({ usuario: u.value, senha: s.value }) });
        const j = await r.json().catch(() => ({}));
        if (r.ok && j.chave) { localStorage.setItem(CHAVE, j.chave); location.reload(); return; }
        e.textContent = j.erro || 'Usuário ou senha incorretos.';
      } catch { e.textContent = 'Servidor fora do ar. Tente de novo em instantes.'; }
    };
  }

  // mídia do painel: <img src="/api/midia/..."> etc. apontam para o servidor, com a chave
  function ajustar(el) {
    if (!base || !el.getAttribute) return;
    for (const at of ['src', 'href', 'poster']) {
      const v = el.getAttribute(at);
      if (!v || !v.startsWith('/api/')) continue;
      const k = localStorage.getItem(CHAVE);
      const url = base + v + (k ? (v.includes('?') ? '&' : '?') + 'k=' + k : '');
      if (at === 'href') { el.setAttribute(at, url); continue; }
      // foto/áudio/vídeo: baixa com o cabeçalho que pula o aviso do túnel e mostra pelo endereço local (blob:)
      el.removeAttribute(at);
      if (!midias.has(url)) midias.set(url, fetchOriginal(url, { headers: PULA_AVISO }).then((r) => (r.ok ? r.blob() : Promise.reject(r.status))).then((b) => URL.createObjectURL(b)));
      midias.get(url).then((b) => el.setAttribute(at, b)).catch(() => { midias.delete(url); el.setAttribute(at, url); });
    }
  }
  const midias = new Map();
  function ajustarTudo(raiz) { (raiz || document).querySelectorAll && (raiz || document).querySelectorAll('[src^="/api/"],[href^="/api/"],[poster^="/api/"]').forEach(ajustar); }
  new MutationObserver((lista) => {
    for (const m of lista) {
      if (m.type === 'attributes') ajustar(m.target);
      else m.addedNodes.forEach((n) => { if (n.nodeType === 1) { ajustar(n); ajustarTudo(n); } });
    }
  }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['src', 'href', 'poster'] });

  window.fetch = async function (u, o) {
    const caminho = typeof u === 'string' ? u : '';
    if (!caminho.startsWith('/api/')) return fetchOriginal(u, o);
    o = Object.assign({}, o || {});
    for (let tentativa = 0; ; tentativa++) {
      const b = await acharServidor(tentativa > 0);
      const h = new Headers(o.headers || {});
      const chave = localStorage.getItem(CHAVE);
      if (chave) h.set('Authorization', 'Bearer ' + chave);
      h.set('X-Pinggy-No-Screen', '1');
      try {
        const r = await fetchOriginal(b + caminho, Object.assign({}, o, { headers: h }));
        aviso('');
        if (r.status === 401 && caminho !== '/api/sair') {
          localStorage.removeItem(CHAVE);
          pedirSenha();
          return new Promise(() => {}); // a página espera; depois do login ela recarrega
        }
        return r;
      } catch (err) {
        aviso('Sem conexão com o servidor da loja. Tentando de novo…');
        await new Promise((ok) => setTimeout(ok, Math.min(15000, 2000 * (tentativa + 1))));
      }
    }
  };

  // Eventos "em tempo real" por consulta (funciona em qualquer túnel)
  const EventSourceOriginal = window.EventSource;
  window.EventSource = function (u, opts) {
    if (typeof u !== 'string' || !u.startsWith('/api/eventos')) return new EventSourceOriginal(u, opts);
    const ouvintes = {};
    const es = {
      onmessage: null, onerror: null, onopen: null, readyState: 1,
      addEventListener(t, fn) { (ouvintes[t] = ouvintes[t] || []).push(fn); },
      removeEventListener(t, fn) { ouvintes[t] = (ouvintes[t] || []).filter((x) => x !== fn); },
      close() { es.readyState = 2; },
    };
    let desde = null;
    (async function laco() {
      while (es.readyState !== 2) {
        try {
          const r = await window.fetch('/api/eventos-lote?desde=' + (desde === null ? '' : desde));
          const j = await r.json();
          if (desde === null) { (ouvintes.open || []).forEach((fn) => { try { fn({ type: 'open' }); } catch {} }); if (es.onopen) es.onopen({ type: 'open' }); }
          else for (const ev of j.eventos || []) {
            const msg = { type: ev.tipo, data: JSON.stringify(ev.dados) };
            (ouvintes[ev.tipo] || []).forEach((fn) => { try { fn(msg); } catch (x) { console.error(x); } });
            if (ev.tipo === 'message' && es.onmessage) es.onmessage(msg);
          }
          desde = j.seq;
        } catch {}
        await new Promise((ok) => setTimeout(ok, 2500));
      }
    })();
    return es;
  };

  window.OrionApps = {
    cliente: CLIENTE, servidor: () => acharServidor(),
    sair() { localStorage.removeItem(CHAVE); location.reload(); },
  };
  acharServidor().catch(() => {});
})();
