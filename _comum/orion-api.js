/* Orion Apps · ponte entre a tela publicada no GitHub Pages e o servidor do cliente.
   - Acha o servidor em servidor.json (o endereço pode mudar sem reinstalar o app).
   - Toda chamada fetch('/api/...') vai para esse servidor, com a chave de acesso do painel.
   - Sem chave (401): mostra a tela de senha.
   - EventSource('/api/eventos') vira consulta a cada 2,5 s (túnel temporário não passa tempo real).
   Cada página publicada tem: <meta name="orion-cliente" content="slug"> e <meta name="orion-servidor" content="../servidor.json"> */
(function () {
  'use strict';
  const meta = (n) => (document.querySelector(`meta[name="${n}"]`) || {}).content || '';
  const CLIENTE = meta('orion-cliente') || 'app';
  const CHAVE = 'orion_chave_' + CLIENTE;
  const URL_SERVIDOR = new URL(meta('orion-servidor') || '../servidor.json', location.href).href;
  const fetchOriginal = window.fetch.bind(window);
  let base = null;

  async function acharServidor(forcar) {
    if (base && !forcar) return base;
    for (let i = 0; ; i++) {
      try {
        const r = await fetchOriginal(URL_SERVIDOR + '?t=' + Date.now(), { cache: 'no-store' });
        const j = await r.json();
        if (j.api) { base = String(j.api).replace(/\/+$/, ''); return base; }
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
    fundo.innerHTML = `<form style="background:#fff;color:#111;padding:28px;border-radius:14px;width:min(360px,90vw);box-shadow:0 10px 40px #000a">
      <div style="font-size:20px;font-weight:800;margin-bottom:6px">Acesso ao painel</div>
      <div style="font-size:14px;color:#555;margin-bottom:16px">${msg || 'Digite a senha da loja. Neste computador ela fica lembrada.'}</div>
      <input type="password" autocomplete="current-password" required placeholder="Senha" style="width:100%;box-sizing:border-box;font-size:18px;padding:12px;border:2px solid #ccc;border-radius:10px">
      <div class="e" style="color:#b00;font-size:13px;min-height:18px;margin:8px 0"></div>
      <button style="width:100%;font-size:16px;font-weight:800;padding:12px;border:0;border-radius:10px;background:#111;color:#fff;cursor:pointer">Entrar</button></form>`;
    (document.body || document.documentElement).appendChild(fundo);
    const f = fundo.querySelector('form'), inp = f.querySelector('input'), e = f.querySelector('.e');
    inp.focus();
    f.onsubmit = async (ev) => {
      ev.preventDefault(); e.textContent = '';
      try {
        const b = await acharServidor();
        const r = await fetchOriginal(b + '/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ senha: inp.value }) });
        const j = await r.json().catch(() => ({}));
        if (r.ok && j.chave) { localStorage.setItem(CHAVE, j.chave); location.reload(); return; }
        e.textContent = j.erro || 'Senha errada.';
      } catch { e.textContent = 'Servidor fora do ar. Tente de novo em instantes.'; }
    };
  }

  window.fetch = async function (u, o) {
    const caminho = typeof u === 'string' ? u : '';
    if (!caminho.startsWith('/api/')) return fetchOriginal(u, o);
    o = Object.assign({}, o || {});
    for (let tentativa = 0; ; tentativa++) {
      const b = await acharServidor(tentativa > 0);
      const h = new Headers(o.headers || {});
      const chave = localStorage.getItem(CHAVE);
      if (chave) h.set('Authorization', 'Bearer ' + chave);
      try {
        const r = await fetchOriginal(b + caminho, Object.assign({}, o, { headers: h }));
        aviso('');
        if (r.status === 401) {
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
      onmessage: null, onerror: null, readyState: 1,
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
          if (desde !== null) for (const ev of j.eventos || []) {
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

  window.OrionApps = { cliente: CLIENTE, servidor: () => acharServidor(), sair() { localStorage.removeItem(CHAVE); location.reload(); } };
})();
