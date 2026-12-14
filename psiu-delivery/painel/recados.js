// Recados do Psiu Delivery e admin da Bia (só Orion) · 09/12/2026, pedido do Luciano.
// Carregado pelos dois painéis (/painel/ e /painel-novo/) depois do script principal.
// Usa o que o painel já tem: $, esc, ic, api, aviso, toast, EU, EU_PRONTO, VIEW, ir, es, btnTestar, abrirSim.

const RD = { dados: null, filtro: null, comp: {}, abertos: new Set(), novos: new Set(), chaves: {}, grav: null, pendente: false, novoAberto: false,
  duda: { aba: 'regras', sujo: false, card: null, abertas: new Set(), gabertos: new Set(), busca: '' } };

// ---------- estilo (variáveis de cor dos dois painéis) ----------
document.head.insertAdjacentHTML('beforeend', `<style id="rd-css">
nav a[data-v=recados]{--c:var(--laranja);--c-t:var(--laranja-t);--c-ic:var(--laranja-txt)}
nav a[data-v=duda]{--c:var(--roxo);--c-t:var(--roxo-t);--c-ic:var(--lilas)}
.rd-wrap{display:grid;gap:14px;max-width:880px}
.rd-comp{display:grid;gap:10px}
.rd-comp textarea{width:100%;resize:vertical;min-height:70px;font:500 15px/1.45 Nunito,sans-serif;color:var(--txt)}
.rd-acoes{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.rd-acoes[hidden],.rd-grava[hidden]{display:none}
.rd-anexos{display:grid;gap:8px}.rd-anexos:empty{display:none}
.rd-anx{display:flex;align-items:center;gap:10px;padding:8px;border:1px solid var(--borda);border-radius:12px;background:var(--card2)}
.rd-anx>img,.rd-anx>video{width:56px;height:56px;object-fit:cover;border-radius:8px;flex:none;background:#000}
.rd-anx-ic{width:44px;height:44px;border-radius:10px;display:grid;place-items:center;background:var(--roxo-t);color:var(--lilas);flex:none}
.rd-anx-t{flex:1;min-width:0;display:grid;gap:4px}
.rd-anx-t b{font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rd-anx-t small{font-size:12px;color:var(--cinza)}
.rd-anx-t audio{width:100%;max-width:340px;height:34px}
.rd-anx.erro small{color:var(--verm-txt,var(--verm))}
.rd-barra{display:block;height:5px;border-radius:99px;background:var(--borda);overflow:hidden}
.rd-barra>i{display:block;height:100%;background:var(--verde);transition:width .3s}
.rd-grava{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;background:var(--verm-t,rgba(255,107,107,.15))}
.rd-grava b{font:600 15px Fredoka,sans-serif;min-width:42px}
.rd-filtros{justify-self:start;flex-wrap:wrap}
.rd-filtros button span{opacity:.6;margin-left:4px}
.rd-card{display:grid;gap:12px}
.rd-card.novo{box-shadow:0 0 0 2px var(--laranja)}
.rd-card>header{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.rd-autor{display:flex;align-items:center;gap:10px;flex:1;min-width:0}
.rd-av{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font:600 14px Fredoka,sans-serif;background:var(--laranja);color:#000;flex:none}
.rd-av.o{background:var(--roxo);color:#fff}
.rd-autor b{font-size:14px}.rd-autor small{display:block;color:var(--cinza);font-size:12px}
.rd-tag{display:inline-block;padding:3px 10px;border-radius:99px;font:700 12px Nunito,sans-serif;white-space:nowrap}
.rd-tag.s-nova{background:var(--laranja);color:#000}.rd-tag.s-fazendo{background:var(--roxo-t);color:var(--lilas)}
.rd-tag.s-feita{background:var(--verde);color:#000}.rd-tag.s-nao{background:var(--card2);color:var(--cinza)}.rd-tag.mud{background:var(--roxo-t);color:var(--lilas)}
.rd-txt{white-space:pre-wrap;line-height:1.5;font-size:15px;overflow-wrap:anywhere}
.rd-midia{display:grid;gap:6px}
.rd-midia video{width:100%;max-height:70vh;border-radius:12px;background:#000}
.rd-midia audio{width:100%;max-width:440px}
.rd-img img{max-width:100%;max-height:420px;border-radius:12px;display:block}
.rd-tr{font-size:13px;color:var(--txt2);background:var(--card2);border-radius:10px;padding:8px 10px;line-height:1.45}
.rd-tr b{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:var(--cinza);margin-bottom:2px}
.rd-thread{display:grid;gap:12px;border-left:2px solid var(--borda);padding-left:14px;margin-left:15px}
.rd-msg{display:grid;gap:8px}
.rd-sit{font-size:12.5px;color:var(--cinza)}
.rd-ctrl{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.rd-ctrl .pf-seg{flex-wrap:wrap}
.rd-apagar{margin-left:auto}
.rd-vazio{color:var(--cinza);text-align:center;padding:28px}
.rd-aviso{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-radius:12px;background:var(--laranja-t);margin-bottom:14px;font-size:14px;line-height:1.45}
.rd-modal{position:fixed;inset:0;background:rgba(0,0,0,.45);display:none;place-items:center;z-index:90;padding:16px}
.rd-modal.on{display:grid}
.rd-modal-c{width:min(640px,100%);max-height:90vh;overflow:auto}
.rd-modal-c.largo{width:min(1000px,100%)}
.rd-modal-c h3{margin-bottom:14px}
.rd-modal pre{white-space:pre-wrap;font:12.5px/1.5 ui-monospace,Consolas,monospace;max-height:70vh;overflow:auto;background:var(--card2);padding:12px;border-radius:10px;color:var(--txt)}
.rd-abas{margin-bottom:16px}
.dd-regras{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:14px;align-items:start}
.dd-editor{display:grid;gap:12px}
#ddTexto{width:100%;height:66vh;resize:vertical;font:13px/1.55 ui-monospace,Consolas,monospace;color:var(--txt)}
.dd-lado{display:grid;gap:14px;position:sticky;top:12px}
.dd-vars{display:grid;gap:2px;max-height:36vh;overflow:auto}
.dd-vars button{display:grid;text-align:left;gap:1px;border:0;background:none;padding:6px 8px;border-radius:8px;cursor:pointer;color:var(--txt);min-width:0}
.dd-vars button:hover{background:var(--hover)}
.dd-vars code{font:600 12px ui-monospace,Consolas,monospace;color:var(--lilas)}
.dd-vars small{font-size:11.5px;color:var(--cinza);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dd-vers{display:grid;max-height:44vh;overflow:auto}
.dd-ver{display:flex;align-items:center;gap:6px;padding:9px 2px;border-bottom:1px solid var(--linha,var(--borda))}
.dd-ver>div{flex:1;min-width:0;font-size:13px}.dd-ver small{display:block;color:var(--cinza);font-size:12px}
.dd-barra{position:sticky;top:0;z-index:5;display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:10px 0;margin-bottom:6px;background:var(--folha,var(--tela))}
.dd-barra input{flex:1;min-width:200px}
.dd-sujo{font-size:13px;color:var(--laranja-txt);font-weight:700}
.dd-cat{padding:0!important;margin-bottom:10px}
.dd-cat>summary{display:flex;gap:10px;align-items:baseline;padding:14px 18px;cursor:pointer;list-style:none;flex-wrap:wrap}
.dd-cat>summary::-webkit-details-marker{display:none}
.dd-cat>summary small{margin-left:auto}
.dd-cat[open]>summary{border-bottom:1px solid var(--borda)}
.dd-cat>:not(summary){margin:12px 18px}
.dd-cat-top{display:flex;gap:12px;flex-wrap:wrap;align-items:end}
.dd-cat-top label{display:grid;gap:5px;font-size:12px;font-weight:700;color:var(--cinza);flex:1;min-width:200px}
.dd-cat-top label.dd-num{flex:0 0 96px;min-width:0}
label.dd-chk{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;color:var(--txt);cursor:pointer;flex:none;min-width:0}
.dd-itens{display:grid;gap:10px}
.dd-item{display:grid;gap:8px;padding:12px;border:1px solid var(--borda);border-radius:12px}
.dd-item.falta{border-style:dashed;background:var(--card2)}
.dd-item.falta .dd-nome{text-decoration:line-through;color:var(--cinza)}
.dd-item-l1{display:flex;gap:10px;align-items:center}
.dd-nome{flex:1;font-weight:700;min-width:0}
.dd-tams,.dd-opcoes,.dd-grupos{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.dd-tam{display:inline-flex;align-items:center;gap:6px;padding:4px 6px;border:1px solid var(--borda);border-radius:10px;background:var(--card2)}
.dd-tam input{width:160px;padding:6px 8px}
.dd-tam input.dd-preco{width:80px;text-align:right}
.dd-tam span{font-size:12px;color:var(--cinza)}
.dd-tam input.dd-tem{width:auto;padding:0;margin:0 2px;accent-color:var(--verde)}
.dd-tam.falta{border-style:dashed;opacity:.7}.dd-tam.falta input:not(.dd-tem){text-decoration:line-through}
.dd-x{border:0;background:none;color:var(--cinza);font-size:18px;cursor:pointer;padding:0 4px;line-height:1}
.dd-x:hover{color:var(--verm)}
.dd-gchip{display:inline-flex;align-items:center;gap:2px;padding:3px 2px 3px 10px;border-radius:99px;background:var(--roxo-t);color:var(--lilas);font-size:12px;font-weight:700;max-width:340px}
.dd-gchip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dd-gchip button{border:0;background:none;color:inherit;font-size:15px;cursor:pointer;padding:0 6px}
.dd-grupos select{padding:5px 10px;border-radius:99px;font-size:12.5px;max-width:240px}
.dd-desc{width:100%;resize:vertical;font-size:13px}
.dd-form{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.dd-h2{font:600 18px Fredoka,sans-serif;margin:24px 0 10px}
@media(max-width:1000px){.dd-regras{grid-template-columns:1fr}.dd-lado{position:static}}
@media(max-width:620px){.dd-form{grid-template-columns:1fr}.dd-tam input{width:120px}.rd-thread{margin-left:4px;padding-left:10px}}
</style>`);

// o link "Bia" só fica para quem pode mexer nela
EU_PRONTO.then(() => { if (!EU.duda) document.querySelectorAll('nav a[data-v=duda]').forEach((a) => a.remove()); rdContar(); });

// ---------- ajudantes ----------
const rdQuando = (s) => { const d = new Date(s); return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); };
const rdTam = (b) => (b >= 1048576 ? (b / 1048576).toFixed(b >= 104857600 ? 0 : 1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');
const rdLogin = () => { if (window.OrionApps) OrionApps.sair(); else location.href = '../login/'; return new Promise(() => {}); };
async function rdApi(u, body) {
  const r = await fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
  if (r.status === 401) return rdLogin();
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.erro || 'Não deu certo. Tente de novo.');
  return j;
}
const rdErro = (e) => aviso('', 'x', 'verm', esc(e.message || e), '', null, 7000);
function rdModal(html, largo) {
  let m = document.getElementById('rdModal');
  if (!m) {
    document.body.insertAdjacentHTML('beforeend', '<div class="rd-modal" id="rdModal" onclick="if(event.target===this)rdFecharModal()"><div class="rd-modal-c box" id="rdModalC" role="dialog" aria-modal="true"></div></div>');
    m = document.getElementById('rdModal');
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') rdFecharModal(); });
  }
  const c = document.getElementById('rdModalC');
  c.className = 'rd-modal-c box' + (largo ? ' largo' : '');
  c.innerHTML = html; m.classList.add('on');
}
function rdFecharModal() { if (RD.cam) rdCamParar(); const m = document.getElementById('rdModal'); if (m) m.classList.remove('on'); }

// ---------- contador no menu ----------
async function rdContar() {
  try {
    const r = await fetch('/api/recados/contar'); if (!r.ok) return;
    const { naoVistos } = await r.json();
    const b = document.getElementById('bolhaRec');
    if (b) { b.textContent = naoVistos; b.style.display = naoVistos ? 'inline' : 'none'; }
  } catch {}
}
es.addEventListener('recados', () => {
  if (VIEW === 'recados') { if (RD.grav || rdTocando()) RD.pendente = true; else rdAtualizar(); } else rdContar();
});

// saiu da tela: limpa o destaque dos novos; na Bia, avisa se tem mudança sem salvar
const rdIrOriginal = ir;
ir = function (v) {
  if (VIEW === 'duda' && v !== 'duda' && RD.duda.sujo && !confirm('Tem mudança sem salvar na Bia. Sair e perder?')) return;
  if (v !== 'duda') RD.duda.sujo = false;
  if (VIEW === 'recados' && v !== 'recados') { RD.novos.clear(); if (RD.grav) rdPararGravar(false); if (RD.cam) rdFecharModal(); }
  rdIrOriginal(v);
};
window.addEventListener('beforeunload', (e) => { if (VIEW === 'duda' && RD.duda.sujo) { e.preventDefault(); e.returnValue = ''; } });

// =====================================================================
//                               RECADOS
// =====================================================================
const RD_FILTROS = {
  abertos: ['Em aberto', (r) => r.tipo !== 'alteracao' && ['nova', 'fazendo'].includes(r.situacao), 'Nada em aberto.'],
  feitos: ['Feitos', (r) => r.tipo !== 'alteracao' && ['feita', 'nao'].includes(r.situacao), 'Nenhum recado feito ainda.'],
  mudancas: ['Mudanças na Bia', (r) => r.tipo === 'alteracao', 'Nenhuma mudança contada ainda.'],
  todos: ['Todos', () => true, 'Nenhum recado ainda.'],
};

async function recadosTela() {
  const d = await api('/api/recados');
  RD.dados = d; RD.chaves = {};
  if (!RD.filtro) RD.filtro = d.itens.some(RD_FILTROS.abertos[1]) ? 'abertos' : 'todos';
  const o = d.orion;
  const topo = o
    ? (RD.novoAberto
      ? `<div class="box"><h3>Contar uma mudança na Bia <button class="btn ic p" onclick="RD.novoAberto=false;recadosTela()" aria-label="Fechar">${ic('x', 'p')}</button></h3>${rdCompositor('novo', 'O que mudou na Bia. O Psiu Delivery vê aqui, na aba Recados.')}</div>`
      : `<div><button class="btn" onclick="RD.novoAberto=true;recadosTela()">${ic('mais', 'p')}Contar uma mudança na Bia</button></div>`)
    : `<div class="box"><h3>Novo recado</h3>${rdCompositor('novo', 'O que você quer mudar ou viu de estranho na Bia?')}</div>`;
  $('#main').innerHTML = `<div class="cab"><div><h1>Recados</h1><p>${o
    ? 'O que o Psiu Delivery mandou sobre a Bia e o que mudamos nela. Responda, marque a situação e conte cada mudança.'
    : 'Mande aqui o que você quer mudar ou viu de estranho na Bia. Escreva, grave um áudio ou mande vídeo e foto. Nós respondemos por aqui.'}</p></div></div>
  <div class="rd-wrap">${topo}<div class="pf-seg rd-filtros" id="rdFiltros"></div><div id="rdLista" style="display:grid;gap:14px"></div></div>`;
  rdDesenharLista(true);
}
async function rdAtualizar() {
  RD.pendente = false;
  RD.dados = await api('/api/recados');
  if (VIEW === 'recados') rdDesenharLista(false);
}
const rdTocando = () => [...document.querySelectorAll('#rdLista video,#rdLista audio')].some((m) => !m.paused);
function rdFiltrar(f) { RD.filtro = f; RD.chaves = {}; rdDesenharLista(true); }

function rdDesenharLista(tudo) {
  const d = RD.dados, lista = document.getElementById('rdLista');
  if (!d || !lista) return;
  for (const r of d.itens) if (r.novo) RD.novos.add(r.id);
  document.getElementById('rdFiltros').innerHTML = Object.entries(RD_FILTROS).map(([k, [nome, fn]]) => `<button class="${RD.filtro === k ? 'on' : ''}" onclick="rdFiltrar('${k}')">${nome}<span>${d.itens.filter(fn).length}</span></button>`).join('');
  const itens = d.itens.filter(RD_FILTROS[RD.filtro][1]);
  const chave = (r) => JSON.stringify({ ...r, novo: undefined }) + (RD.abertos.has(r.id) ? '|r' : '') + (RD.novos.has(r.id) ? '|n' : '');
  const ordem = [...lista.querySelectorAll(':scope > article')].map((a) => a.id.slice(4));
  const mesmaOrdem = !tudo && ordem.length === itens.length && itens.every((r, i) => r.id === ordem[i]);
  if (mesmaOrdem) {
    // só troca o cartão que mudou (não corta vídeo tocando nem resposta sendo escrita nos outros)
    for (const r of itens) {
      const k = chave(r);
      if (RD.chaves[r.id] === k) continue;
      const el = document.getElementById('rdr-' + r.id);
      if ([...el.querySelectorAll('video,audio')].some((m) => !m.paused)) { RD.pendente = true; continue; }
      const foco = rdGuardarFoco();
      el.outerHTML = rdCard(r); RD.chaves[r.id] = k; rdVoltarFoco(foco);
    }
  } else {
    const foco = rdGuardarFoco();
    lista.innerHTML = itens.map(rdCard).join('') || `<div class="box rd-vazio">${RD_FILTROS[RD.filtro][2]}</div>`;
    RD.chaves = {}; for (const r of itens) RD.chaves[r.id] = chave(r);
    rdVoltarFoco(foco);
  }
  const novos = d.itens.filter((r) => r.novo).map((r) => r.id);
  if (novos.length) { d.itens.forEach((r) => { r.novo = false; }); rdApi('/api/recados/visto', { ids: novos }).then(rdContar).catch(() => {}); } else rdContar();
}
function rdGuardarFoco() { const a = document.activeElement; return a && a.id && a.tagName === 'TEXTAREA' ? { id: a.id, s: a.selectionStart, e: a.selectionEnd } : null; }
function rdVoltarFoco(f) { if (!f) return; const a = document.getElementById(f.id); if (a) { a.focus(); try { a.setSelectionRange(f.s, f.e); } catch {} } }

function rdAutor(nome, em) {
  const o = String(nome).toLowerCase() === 'orion';
  return `<div class="rd-autor"><span class="rd-av ${o ? 'o' : ''}">${esc(String(nome || '?')[0].toUpperCase())}</span><div><b>${esc(nome)}</b><small>${rdQuando(em)}</small></div></div>`;
}
function rdMidia(a) {
  const u = '/api/recados/midia/' + a.arq;
  const tr = a.tipo === 'audio' || a.tipo === 'video'
    ? `<div class="rd-tr">${a.transcrito ? (a.transcricao ? `<b>Transcrição</b>${esc(a.transcricao)}` : '<span class="muted">Sem fala para transcrever.</span>') : '<span class="muted">Transcrevendo o áudio…</span>'}</div>` : '';
  if (a.tipo === 'img' && !/\.heic$/.test(a.arq)) return `<a class="rd-img" href="${u}" target="_blank" rel="noopener"><img src="${u}" alt="${esc(a.nome || 'Foto')}" loading="lazy"></a>`;
  if (a.tipo === 'video') return `<div class="rd-midia"><video src="${u}#t=0.1" controls preload="metadata" playsinline></video>${tr}</div>`;
  if (a.tipo === 'audio') return `<div class="rd-midia"><audio src="${u}" controls preload="metadata"></audio>${tr}</div>`;
  return `<div><a class="btn p" href="${u}?baixar=1">${ic('clipe', 'p')}${esc(a.nome || 'Arquivo')}${a.tamanho ? ' · ' + rdTam(a.tamanho) : ''}</a></div>`;
}
const rdCorpo = (m) => `${m.texto ? `<p class="rd-txt">${esc(m.texto)}</p>` : ''}${(m.anexos || []).map(rdMidia).join('')}`;

function rdCard(r) {
  const d = RD.dados, o = d.orion, sit = d.situacoes, eu = EU.nome;
  const tag = r.tipo === 'alteracao' ? '<span class="rd-tag mud">Mudança na Bia</span>' : `<span class="rd-tag s-${r.situacao}">${sit[r.situacao]}</span>`;
  const podeApagar = o || (r.autor === eu && !r.respostas.some((x) => x.autor !== eu));
  const thread = r.respostas.map((x) => (x.situacao
    ? `<div class="rd-sit">${esc(x.autor)} marcou como <b>${sit[x.situacao]}</b> · ${rdQuando(x.em)}</div>`
    : `<div class="rd-msg">${rdAutor(x.autor, x.em)}${rdCorpo(x)}</div>`)).join('');
  const aberto = RD.abertos.has(r.id);
  return `<article class="box rd-card ${RD.novos.has(r.id) ? 'novo' : ''}" id="rdr-${r.id}">
    <header>${rdAutor(r.autor, r.em)}${tag}</header>
    ${rdCorpo(r)}
    ${thread ? `<div class="rd-thread">${thread}</div>` : ''}
    <div class="rd-ctrl">
      ${aberto ? '' : `<button class="btn p" onclick="rdAbrirResposta('${r.id}')">${ic('volta', 'p')}Responder</button>`}
      ${o && r.tipo !== 'alteracao' ? `<div class="pf-seg">${Object.entries(sit).map(([s, n]) => `<button class="${r.situacao === s ? 'on' : ''}" onclick="rdSituacao('${r.id}','${s}')">${n}</button>`).join('')}</div>` : ''}
      ${podeApagar ? `<button class="btn ic p rd-apagar" title="Apagar recado" aria-label="Apagar recado" onclick="rdApagar('${r.id}')">${ic('x', 'p')}</button>` : ''}
    </div>
    ${aberto ? rdCompositor(r.id, 'Escreva a resposta', true) : ''}
  </article>`;
}
function rdAbrirResposta(id) {
  RD.abertos.add(id);
  const el = document.getElementById('rdr-' + id), r = RD.dados.itens.find((x) => x.id === id);
  if (el && r) { el.outerHTML = rdCard(r); const t = document.getElementById('rdt-' + id); if (t) t.focus(); }
}
function rdFecharResposta(id) {
  const st = RD.comp[id];
  if (st && (st.texto.trim() || st.anexos.length) && !confirm('Descartar a resposta?')) return;
  if (st) st.anexos.forEach((a) => a.url && URL.revokeObjectURL(a.url));
  delete RD.comp[id]; RD.abertos.delete(id);
  const el = document.getElementById('rdr-' + id), r = RD.dados.itens.find((x) => x.id === id);
  if (el && r) el.outerHTML = rdCard(r);
}
async function rdSituacao(id, s) {
  try { await rdApi(`/api/recados/${id}/situacao`, { situacao: s }); await rdAtualizar(); } catch (e) { rdErro(e); }
}
async function rdApagar(id) {
  if (!confirm('Apagar este recado e os arquivos dele? Não tem como desfazer.')) return;
  try { await rdApi(`/api/recados/${id}/apagar`); RD.abertos.delete(id); delete RD.comp[id]; await rdAtualizar(); toast('Recado apagado'); } catch (e) { rdErro(e); }
}

// ---------- caixa de escrever (recado novo e respostas) ----------
function rdCompositor(k, ph, resposta) {
  const st = RD.comp[k] || (RD.comp[k] = { anexos: [], texto: '' });
  return `<div class="rd-comp" id="rdc-${k}">
    <textarea id="rdt-${k}" rows="${resposta ? 2 : 3}" placeholder="${esc(ph)}" oninput="RD.comp['${k}'].texto=this.value">${esc(st.texto)}</textarea>
    <div class="rd-anexos" id="rda-${k}">${st.anexos.map((a) => rdAnexoHtml(k, a)).join('')}</div>
    <div class="rd-grava" id="rdg-${k}" hidden><span class="ponto-rec"></span><b id="rdgt-${k}">0:00</b><span class="muted">gravando</span><span style="flex:1"></span>
      <button class="btn p" onclick="rdPararGravar(false)">Cancelar</button><button class="btn v p" onclick="rdPararGravar(true)">${ic('ok', 'p')}Pronto</button></div>
    <div class="rd-acoes" id="rdb-${k}">
      <button class="btn p" onclick="rdGravar('${k}')">${ic('mic', 'p')}Gravar áudio</button>
      <button class="btn p" onclick="rdCamera('${k}')">${ic('video', 'p')}Gravar vídeo</button>
      <input type="file" id="rdv-${k}" hidden accept="video/*" capture="environment" onchange="rdEscolheu('${k}',this)">
      <button class="btn p" onclick="document.getElementById('rdf-${k}').click()">${ic('clipe', 'p')}Foto, vídeo ou PDF</button>
      <input type="file" id="rdf-${k}" hidden multiple accept="image/*,video/*,audio/*,application/pdf" onchange="rdEscolheu('${k}',this)">
      <span style="flex:1"></span>
      ${resposta ? `<button class="btn p" onclick="rdFecharResposta('${k}')">Cancelar</button>` : ''}
      <button class="btn v" id="rde-${k}" onclick="rdEnviar('${k}')">${ic('enviar', 'p')}Enviar</button>
    </div>
  </div>`;
}
function rdAnexoHtml(k, a) {
  const prev = a.tipo === 'img' && a.url ? `<img src="${a.url}" alt="">` : a.tipo === 'video' && a.url ? `<video src="${a.url}#t=0.1" muted playsinline preload="metadata"></video>`
    : `<span class="rd-anx-ic">${ic(a.tipo === 'audio' ? 'mic' : a.tipo === 'video' ? 'video' : 'clipe')}</span>`;
  const pct = Math.round((a.progresso || 0) * 100);
  const linha = a.erro ? esc(a.erro) : a.arq ? 'pronto · ' + rdTam(a.tamanho) : `enviando ${pct}% de ${rdTam(a.tamanho)}`;
  return `<div class="rd-anx ${a.erro ? 'erro' : ''}" id="rdx-${a.lid}">${prev}<div class="rd-anx-t"><b>${esc(a.nome)}</b>
    ${a.tipo === 'audio' && a.url ? `<audio src="${a.url}" controls preload="metadata"></audio>` : ''}
    <small>${linha}</small>${!a.arq && !a.erro ? `<i class="rd-barra"><i style="width:${pct}%"></i></i>` : ''}</div>
    <button class="btn ic p" onclick="rdTirar('${k}','${a.lid}')" aria-label="Tirar arquivo" title="Tirar">${ic('x', 'p')}</button></div>`;
}
function rdRedesenharAnexo(k, a) { const el = document.getElementById('rdx-' + a.lid); if (el) el.outerHTML = rdAnexoHtml(k, a); }
function rdProgresso(a) {
  const el = document.getElementById('rdx-' + a.lid); if (!el) return;
  const pct = Math.round(a.progresso * 100), b = el.querySelector('.rd-barra>i'), s = el.querySelector('small');
  if (b) b.style.width = pct + '%';
  if (s) s.textContent = `enviando ${pct}% de ${rdTam(a.tamanho)}`;
}
function rdTirar(k, lid) {
  const st = RD.comp[k]; if (!st) return;
  const a = st.anexos.find((x) => x.lid === lid); if (!a) return;
  a.cancelado = true; if (a.url) URL.revokeObjectURL(a.url);
  st.anexos = st.anexos.filter((x) => x !== a);
  const el = document.getElementById('rdx-' + lid); if (el) el.remove();
}
const RD_EXT = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', heic: 'image/heic', mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm', '3gp': 'video/3gpp', ogg: 'audio/ogg', opus: 'audio/ogg', m4a: 'audio/mp4', mp3: 'audio/mpeg', aac: 'audio/aac', wav: 'audio/wav', pdf: 'application/pdf' };
function rdEscolheu(k, inp) { for (const f of inp.files) rdSubir(k, f); inp.value = ''; }

// sobe em partes; se a internet cair, tenta a mesma parte de novo de onde parou
async function rdSubir(k, file, nome) {
  const st = RD.comp[k]; if (!st) return;
  const mime = (file.type || RD_EXT[(file.name.split('.').pop() || '').toLowerCase()] || '').split(';')[0];
  const tipo = mime.startsWith('image/') ? 'img' : mime.startsWith('video/') ? 'video' : mime.startsWith('audio/') ? 'audio' : 'doc';
  const a = { lid: Math.random().toString(36).slice(2, 10), nome: nome || file.name || 'arquivo', tipo, tamanho: file.size, progresso: 0, url: tipo === 'doc' ? null : URL.createObjectURL(file) };
  st.anexos.push(a);
  const caixa = document.getElementById('rda-' + k); if (caixa) caixa.insertAdjacentHTML('beforeend', rdAnexoHtml(k, a));
  try {
    const ini = await rdApi('/api/recados/envio', { nome: a.nome, mime, tamanho: file.size });
    let de = 0, falhas = 0;
    while (de < file.size) {
      if (a.cancelado) return;
      let r = null;
      try { r = await fetch(`/api/recados/envio/${ini.up}?de=${de}`, { method: 'PUT', headers: { 'Content-Type': 'application/octet-stream' }, body: file.slice(de, de + ini.parte) }); } catch {}
      if (r && r.status === 401) return rdLogin();
      if (r && (r.ok || r.status === 409)) {
        const j = await r.json().catch(() => ({}));
        if (typeof j.recebido === 'number') { if (r.status === 409) await new Promise((ok) => setTimeout(ok, 800)); de = j.recebido; falhas = 0; a.progresso = de / file.size; rdProgresso(a); continue; }
      }
      if (r && r.status >= 400 && r.status < 500 && r.status !== 409) { const j = await r.json().catch(() => ({})); throw new Error(j.erro || 'Não consegui enviar.'); }
      if (++falhas >= 8) throw new Error('A internet caiu no meio do envio. Tire e anexe de novo.');
      await new Promise((ok) => setTimeout(ok, 1500 * falhas));
    }
    const fim = await rdApi(`/api/recados/envio/${ini.up}/fim`);
    if (a.cancelado) return;
    a.arq = fim.arq; a.progresso = 1;
  } catch (e) { a.erro = e.message; }
  rdRedesenharAnexo(k, a);
}

// ---------- gravar áudio ----------
async function rdGravar(k) {
  if (RD.grav) return;
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return aviso('', 'x', 'verm', 'Este navegador não grava áudio', 'Grave no celular e anexe o arquivo.', null, 6000);
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch { return aviso('', 'mic', 'verm', 'Microfone bloqueado', 'Libere o microfone no cadeado da barra de endereço.', null, 7000); }
  const tipo = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm'].find((t) => MediaRecorder.isTypeSupported(t)) || '';
  const mr = new MediaRecorder(stream, tipo ? { mimeType: tipo } : {});
  const partes = [];
  const g = RD.grav = { k, mr, stream, ok: false, ini: Date.now() };
  mr.ondataavailable = (e) => e.data.size && partes.push(e.data);
  g.t = setInterval(() => { const s = Math.floor((Date.now() - g.ini) / 1000), el = document.getElementById('rdgt-' + k); if (el) el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 250);
  mr.onstop = () => {
    clearInterval(g.t); stream.getTracks().forEach((t) => t.stop()); RD.grav = null;
    const gv = document.getElementById('rdg-' + k), bv = document.getElementById('rdb-' + k);
    if (gv) gv.hidden = true; if (bv) bv.hidden = false;
    if (g.ok && partes.length) {
      const m = (mr.mimeType || tipo || 'audio/webm').split(';')[0];
      const ext = m.includes('mp4') ? 'm4a' : m.includes('ogg') ? 'ogg' : 'webm';
      const s = Math.round((Date.now() - g.ini) / 1000);
      rdSubir(k, new File(partes, 'audio.' + ext, { type: m }), `Áudio de ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
    }
    if (RD.pendente && VIEW === 'recados') rdAtualizar();
  };
  mr.start(500);
  document.getElementById('rdg-' + k).hidden = false; document.getElementById('rdb-' + k).hidden = true;
}
function rdPararGravar(ok) { if (!RD.grav) return; RD.grav.ok = ok; RD.grav.mr.stop(); }

// ---------- gravar vídeo com a câmera (pedido do Luciano, 09/12) ----------
// Celular: abre a câmera do próprio aparelho (imagem melhor, troca frente e trás). Computador: grava pela webcam aqui na tela.
function rdCamera(k) {
  if (matchMedia('(pointer: coarse)').matches) return document.getElementById('rdv-' + k).click();
  rdCamAbrir(k);
}
async function rdCamAbrir(k) {
  if (RD.cam || RD.grav) return;
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return aviso('', 'x', 'verm', 'Este navegador não grava vídeo', 'Grave no celular e anexe o arquivo.', null, 6000);
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: true }); }
  catch (e) {
    const sem = e && e.name === 'NotFoundError';
    return aviso('', 'video', 'verm', sem ? 'Nenhuma câmera neste computador' : 'Câmera bloqueada', sem ? 'Grave pelo celular e mande aqui.' : 'Libere a câmera e o microfone no cadeado da barra de endereço.', null, 7000);
  }
  RD.cam = { k, stream, mr: null, partes: [], ini: 0, ok: false };
  rdModal(`<h3>Gravar vídeo</h3><video id="rdCamV" autoplay muted playsinline style="width:100%;max-height:60vh;border-radius:12px;background:#000;display:block"></video>
    <div class="rd-acoes" style="margin-top:14px"><span class="ponto-rec" id="rdCamPonto" hidden></span><b id="rdCamT" style="font:600 15px Fredoka,sans-serif">0:00</b>
    <span style="flex:1"></span><button class="btn" onclick="rdFecharModal()">Cancelar</button>
    <button class="btn v" id="rdCamBt" onclick="rdCamBotao()">${ic('video', 'p')}Começar a gravar</button></div>`);
  document.getElementById('rdCamV').srcObject = stream;
}
function rdCamBotao() {
  const c = RD.cam; if (!c) return;
  if (c.mr) { c.ok = true; c.mr.stop(); return; }
  const tipo = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'].find((t) => MediaRecorder.isTypeSupported(t)) || '';
  c.mr = new MediaRecorder(c.stream, tipo ? { mimeType: tipo, videoBitsPerSecond: 2500000 } : {});
  c.mr.ondataavailable = (e) => e.data.size && c.partes.push(e.data);
  c.mr.onstop = rdCamFim;
  c.mr.start(1000); c.ini = Date.now();
  c.t = setInterval(() => { const s = Math.floor((Date.now() - c.ini) / 1000), el = document.getElementById('rdCamT'); if (el) el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 250);
  document.getElementById('rdCamPonto').hidden = false;
  document.getElementById('rdCamBt').innerHTML = `${ic('ok', 'p')}Parar e anexar`;
}
function rdCamFim() {
  const c = RD.cam; if (!c) return;
  RD.cam = null; clearInterval(c.t); c.stream.getTracks().forEach((t) => t.stop());
  if (c.ok && c.partes.length) {
    const m = ((c.mr && c.mr.mimeType) || 'video/webm').split(';')[0], s = Math.round((Date.now() - c.ini) / 1000);
    rdSubir(c.k, new File(c.partes, 'video.' + (m.includes('mp4') ? 'mp4' : 'webm'), { type: m }), `Vídeo de ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
  }
  rdFecharModal();
}
// cancelou ou fechou a janela: desliga a câmera sem anexar nada
function rdCamParar() {
  const c = RD.cam; if (!c) return;
  if (c.mr && c.mr.state !== 'inactive') { c.ok = false; c.mr.stop(); return; }
  RD.cam = null; clearInterval(c.t); c.stream.getTracks().forEach((t) => t.stop());
}

async function rdEnviar(k) {
  const st = RD.comp[k]; if (!st) return;
  if (RD.grav && RD.grav.k === k) return aviso('', 'mic', 'laranja', 'Termine a gravação primeiro', 'Toque em Pronto.', null, 3500);
  if (RD.cam && RD.cam.k === k) return aviso('', 'video', 'laranja', 'Termine o vídeo primeiro', 'Toque em Parar e anexar.', null, 3500);
  if (st.anexos.some((a) => !a.arq && !a.erro)) return aviso('', 'clipe', 'laranja', 'Espere o arquivo terminar de subir', '', null, 3500);
  const texto = (document.getElementById('rdt-' + k)?.value || '').trim();
  const anexos = st.anexos.filter((a) => a.arq).map((a) => a.arq);
  if (!texto && !anexos.length) return aviso('', 'x', 'laranja', 'Escreva o recado ou grave um áudio', '', null, 3500);
  const bt = document.getElementById('rde-' + k); if (bt) bt.disabled = true;
  try {
    if (k === 'novo') await rdApi('/api/recados', { texto, anexos, tipo: RD.dados.orion ? 'alteracao' : 'sugestao' });
    else await rdApi(`/api/recados/${k}/responder`, { texto, anexos });
    st.anexos.forEach((a) => a.url && URL.revokeObjectURL(a.url));
    delete RD.comp[k];
    if (k === 'novo') { RD.novoAberto = false; toast(RD.dados.orion ? 'Mudança contada' : 'Recado enviado'); recadosTela(); }
    else { RD.abertos.delete(k); toast('Resposta enviada'); rdAtualizar(); }
  } catch (e) { rdErro(e); if (bt) bt.disabled = false; }
}

// =====================================================================
//                        ADMIN DA DUDA (só Orion)
// =====================================================================
async function dudaTela() {
  if (!EU.duda) { $('#main').innerHTML = '<div class="box rd-vazio">Esta tela é só da Orion.</div>'; return; }
  const abas = [['regras', 'Regras'], ['cardapio', 'Cardápio'], ['loja', 'Dados da loja']];
  $('#main').innerHTML = `<div class="cab"><div><h1>Bia</h1><p>Regras, cardápio e dados da loja. Só a Orion vê esta tela. Cada gravação guarda a versão anterior, e dá para voltar.</p></div>${btnTestar('Testar o atendimento')}</div>
  <div class="pf-seg grande rd-abas">${abas.map(([k, n]) => `<button class="${RD.duda.aba === k ? 'on' : ''}" onclick="dudaAba('${k}')">${n}</button>`).join('')}</div>
  <div id="ddCorpo"><p class="muted">Carregando…</p></div>`;
  RD.duda.sujo = false;
  ({ regras: ddRegras, cardapio: ddCardapio, loja: ddLoja })[RD.duda.aba]();
}
function dudaAba(k) {
  if (RD.duda.sujo && !confirm('Tem mudança sem salvar. Trocar de aba e perder?')) return;
  RD.duda.aba = k; dudaTela();
}
function ddVersoesHtml(vs, qual) {
  return `<div class="box"><h3>Histórico <small>${vs.length ? vs.length + (vs.length === 1 ? ' versão' : ' versões') : ''}</small></h3>
  ${vs.length ? `<div class="dd-vers">${vs.map((v) => `<div class="dd-ver"><div><b>${rdQuando(v.em)}</b> · ${esc(v.autor)}<small>${esc(v.nota || 'sem nota')}</small></div>
    <button class="btn p" onclick="ddVerVersao('${v.id}')">Ver</button><button class="btn p" onclick="ddVoltar('${v.id}','${qual}')">Voltar</button></div>`).join('')}</div>`
    : '<p class="muted" style="font-size:13px">Nada gravado pelo painel ainda. A primeira gravação guarda também como estava antes.</p>'}</div>`;
}
async function ddVerVersao(id) {
  const r = await api('/api/duda/versoes/' + id);
  if (r.erro) return rdErro(new Error(r.erro));
  const v = r.versao, txt = typeof r.conteudo === 'string' ? r.conteudo : JSON.stringify(r.conteudo, null, 2);
  rdModal(`<h3>Versão de ${rdQuando(v.em)} · ${esc(v.autor)}</h3><p class="muted" style="margin-bottom:10px">${esc(v.nota || 'sem nota')}</p><pre>${esc(txt)}</pre>
    <div class="rd-acoes" style="margin-top:14px"><span style="flex:1"></span><button class="btn" onclick="rdFecharModal()">Fechar</button></div>`, true);
}
async function ddVoltar(id, qual) {
  if (!confirm('Voltar para essa versão? Ela passa a valer para os clientes na hora. A versão de agora fica guardada no histórico.')) return;
  try { await rdApi(`/api/duda/versoes/${id}/voltar`); RD.duda.sujo = false; toast('Versão restaurada'); dudaTela(); } catch (e) { rdErro(e); }
}
// pede o que mudou e, se quiser, o recado para o Psiu Delivery; depois roda a gravação
function ddPedirNota(titulo, acao) {
  rdModal(`<h3>${titulo}</h3><div class="form" style="display:grid;gap:12px">
    <label>O que mudou (fica no histórico)<input id="ddNota" maxlength="300" placeholder="Ex.: morango em pedaços grátis no pote de 1 litro"></label>
    <label>Contar para o Psiu Delivery (opcional)<textarea id="ddContar" rows="3" placeholder="Se escrever, ele recebe na aba Recados como mudança na Bia."></textarea></label></div>
    <div class="rd-acoes" style="margin-top:16px"><span style="flex:1"></span><button class="btn" onclick="rdFecharModal()">Cancelar</button><button class="btn v" id="ddConf">${ic('ok', 'p')}Confirmar</button></div>`);
  document.getElementById('ddConf').onclick = async () => {
    const b = document.getElementById('ddConf'); b.disabled = true;
    try { await acao(document.getElementById('ddNota').value.trim(), document.getElementById('ddContar').value.trim()); rdFecharModal(); }
    catch (e) { rdErro(e); b.disabled = false; }
  };
  setTimeout(() => document.getElementById('ddNota')?.focus(), 50);
}

// ---------- regras (prompt) ----------
async function ddRegras() {
  const d = await api('/api/duda/regras');
  if (d.erro) return ($('#ddCorpo').innerHTML = `<div class="box rd-vazio">${esc(d.erro)}</div>`);
  const temRasc = d.rascunho != null;
  $('#ddCorpo').innerHTML = `${temRasc ? `<div class="rd-aviso">${ic('teste', 'p')}<span><b>Rascunho em teste.</b> O "Testar o atendimento" já responde com ele. Os clientes continuam com a versão publicada até você publicar.</span></div>` : ''}
  <div class="dd-regras">
    <div class="box dd-editor">
      <textarea id="ddTexto" spellcheck="false" oninput="RD.duda.sujo=true">${esc(temRasc ? d.rascunho : d.texto)}</textarea>
      <div class="rd-acoes">
        <button class="btn" onclick="ddRascunho()">${ic('salvar', 'p')}Salvar rascunho para testar</button>
        ${temRasc ? '<button class="btn" onclick="ddDescartar()">Descartar rascunho</button>' : ''}
        <button class="btn" onclick="ddVer()">Ver como a Bia recebe</button>
        <span style="flex:1"></span>
        <button class="btn v" onclick="ddPublicar()">${ic('ok', 'p')}Publicar para os clientes</button>
      </div>
    </div>
    <aside class="dd-lado">
      <div class="box"><h3>Variáveis <small>clique para pôr no texto</small></h3><div class="dd-vars">${d.variaveis.map((v) => `<button onclick="ddPorVar('${v.nome}')" title="${esc(v.valor)}"><code>{{${v.nome}}}</code><small>${esc(v.valor) || '(vazio)'}</small></button>`).join('')}</div></div>
      ${ddVersoesHtml(d.versoes, 'regras')}
    </aside>
  </div>`;
}
function ddPorVar(nome) {
  const t = document.getElementById('ddTexto'), ins = `{{${nome}}}`, s = t.selectionStart, e = t.selectionEnd;
  t.setRangeText(ins, s, e, 'end'); t.focus(); RD.duda.sujo = true;
}
async function ddRascunho() {
  try { await rdApi('/api/duda/regras/rascunho', { texto: document.getElementById('ddTexto').value }); RD.duda.sujo = false; toast('Rascunho salvo. Teste no "Testar o atendimento".'); ddRegras(); } catch (e) { rdErro(e); }
}
async function ddDescartar() {
  if (!confirm('Descartar o rascunho? O texto volta para a versão publicada.')) return;
  await rdApi('/api/duda/regras/descartar'); RD.duda.sujo = false; toast('Rascunho descartado'); ddRegras();
}
async function ddVer() {
  const r = await rdApi('/api/duda/regras/ver', { texto: document.getElementById('ddTexto').value }).catch(rdErro);
  if (r) rdModal(`<h3>O que a Bia recebe</h3><p class="muted" style="margin-bottom:10px">As regras com as variáveis já preenchidas (${r.prompt.length.toLocaleString('pt-BR')} letras).</p><pre>${esc(r.prompt)}</pre>
    <div class="rd-acoes" style="margin-top:14px"><span style="flex:1"></span><button class="btn" onclick="rdFecharModal()">Fechar</button></div>`, true);
}
function ddPublicar() {
  const texto = document.getElementById('ddTexto').value;
  ddPedirNota('Publicar as regras para os clientes', async (nota, contar) => {
    await rdApi('/api/duda/regras/publicar', { texto, nota, contar });
    RD.duda.sujo = false; toast('Publicado. A Bia já responde com as regras novas.'); ddRegras();
  });
}

// ---------- cardápio ----------
async function ddCardapio() {
  const d = await api('/api/duda/cardapio');
  if (d.erro) return ($('#ddCorpo').innerHTML = `<div class="box rd-vazio">${esc(d.erro)}</div>`);
  RD.duda.card = d.cardapio; RD.duda.cardVers = d.versoes; RD.duda.sujo = false;
  $('#ddCorpo').innerHTML = `<div class="dd-barra"><input id="ddBusca" type="search" placeholder="Buscar item, categoria ou adicional" value="${esc(RD.duda.busca)}" oninput="RD.duda.busca=this.value;ddDesenharCardapio()">
      <span class="dd-sujo" id="ddSujo" hidden>mudança sem salvar</span>
      <button class="btn v" onclick="ddSalvarCardapio()">${ic('salvar', 'p')}Salvar cardápio</button></div>
    <div class="dd-regras"><div id="ddLista" oninput="ddCampo(event)" onchange="ddCampo(event)"></div><aside class="dd-lado">
      <div class="box"><h3>Como funciona</h3><p class="muted" style="font-size:13px;line-height:1.5">Mudou aqui, a Bia usa na próxima resposta. Desmarque <b>Tem</b> (ou a caixinha do tamanho ou do adicional) quando acabar: ela para de vender e avisa que está em falta. Preço 0 vira grátis. Cardápio de site ou iFood não muda por aqui.</p></div>
      ${ddVersoesHtml(d.versoes, 'cardapio')}</aside></div>`;
  ddDesenharCardapio();
}
const ddPreco = (v) => Number(v || 0).toFixed(2).replace('.', ',');
function ddDesenharCardapio() {
  const C = RD.duda.card, q = RD.duda.busca.trim().toLowerCase(), L = document.getElementById('ddLista');
  if (!L) return;
  const gnome = (g) => (C.grupos[g] ? `${g} · ${C.grupos[g].nome}` : g);
  const opts = Object.entries(C.grupos).map(([g, x]) => `<option value="${g}">${esc(g + ' · ' + x.nome)}</option>`).join('');
  const cats = C.categorias.map((cat, ci) => {
    const itens = cat.itens.map((it, ii) => ({ it, ii })).filter(({ it }) => !q || (it.nome + ' ' + cat.categoria).toLowerCase().includes(q));
    if (q && !itens.length) return '';
    const p = `categorias.${ci}`;
    return `<details class="box dd-cat" ${q || RD.duda.abertas.has(ci) ? 'open' : ''} ontoggle="ddAbrir('abertas',${ci},this.open)">
      <summary><b>${esc(cat.categoria)}</b><small class="muted">${cat.itens.length} ${cat.itens.length === 1 ? 'item' : 'itens'}${cat.ativa ? '' : ' · fora do cardápio'}${cat.itens.some((i) => i.ativo === false) ? ' · tem item em falta' : ''}</small></summary>
      <div class="dd-cat-top"><label>Nome da categoria<input value="${esc(cat.categoria)}" data-p="${p}.categoria"></label>
        <label class="dd-chk"><input type="checkbox" ${cat.ativa ? 'checked' : ''} data-p="${p}.ativa" data-b="1">Categoria no cardápio</label></div>
      <div class="dd-itens">${itens.map(({ it, ii }) => ddItemHtml(it, `${p}.itens.${ii}`, ci, ii, gnome, opts)).join('')}</div>
      <div><button class="btn p" onclick="ddNovoItem(${ci})">${ic('mais', 'p')}Item nesta categoria</button></div>
    </details>`;
  }).join('');
  const grupos = Object.entries(C.grupos).filter(([g, x]) => !q || (g + ' ' + x.nome + ' ' + x.opcoes.map((o) => o.nome).join(' ')).toLowerCase().includes(q))
    .sort((a, b) => a[0].slice(1) - b[0].slice(1)).map(([g, x]) => ddGrupoHtml(g, x)).join('');
  L.innerHTML = `${cats || '<div class="box rd-vazio">Nenhum item com essa busca.</div>'}
    <div><button class="btn p" onclick="ddNovaCategoria()">${ic('mais', 'p')}Categoria</button></div>
    <h2 class="dd-h2">Adicionais e opções</h2>${grupos}
    <div><button class="btn p" onclick="ddNovoGrupo()">${ic('mais', 'p')}Grupo de opções</button></div>`;
  const s = document.getElementById('ddSujo'); if (s) s.hidden = !RD.duda.sujo;
}
function ddItemHtml(it, p, ci, ii, gnome, opts) {
  return `<div class="dd-item ${it.ativo === false ? 'falta' : ''}">
    <div class="dd-item-l1"><label class="dd-chk" title="Desmarque quando acabar: a Bia para de vender"><input type="checkbox" ${it.ativo === false ? '' : 'checked'} data-p="${p}.ativo" data-b="1">Tem</label>
      <input class="dd-nome" value="${esc(it.nome)}" data-p="${p}.nome" aria-label="Nome do item">
      <button class="btn ic p" title="Tirar item" aria-label="Tirar item" onclick="ddTirar('item',${ci},${ii})">${ic('x', 'p')}</button></div>
    <div class="dd-tams">${it.tamanhos.map((t, ti) => `<span class="dd-tam ${t.ativo === false ? 'falta' : ''}"><input type="checkbox" class="dd-tem" title="Tem este tamanho (desmarque quando acabar)" aria-label="Tem este tamanho" ${t.ativo === false ? '' : 'checked'} data-p="${p}.tamanhos.${ti}.ativo" data-b="1"><input value="${esc(t.nome)}" data-p="${p}.tamanhos.${ti}.nome" aria-label="Tamanho"><span>R$</span><input class="dd-preco" inputmode="decimal" value="${ddPreco(t.preco)}" data-p="${p}.tamanhos.${ti}.preco" data-n="1" aria-label="Preço">${it.tamanhos.length > 1 ? `<button class="dd-x" onclick="ddTirar('tam',${ci},${ii},${ti})" aria-label="Tirar tamanho">×</button>` : ''}</span>`).join('')}
      <button class="btn p" onclick="ddNovoTam(${ci},${ii})">${ic('mais', 'p')}Tamanho</button></div>
    <div class="dd-grupos">${it.grupos.map((g, gi) => `<span class="dd-gchip" title="${esc(gnome(g))}"><span>${esc(gnome(g))}</span><button onclick="ddTirar('grupo',${ci},${ii},${gi})" aria-label="Tirar">×</button></span>`).join('')}
      <select onchange="ddPorGrupo(${ci},${ii},this.value)" aria-label="Pôr grupo de opções"><option value="">+ adicionais e opções</option>${opts}</select></div>
    <textarea rows="1" class="dd-desc" placeholder="Descrição (opcional)" data-p="${p}.descricao">${esc(it.descricao || '')}</textarea>
  </div>`;
}
function ddGrupoHtml(g, x) {
  const p = `grupos.${g}`, usam = RD.duda.card.categorias.reduce((n, c) => n + c.itens.filter((i) => i.grupos.includes(g)).length, 0);
  return `<details class="box dd-cat" ${RD.duda.busca.trim() || RD.duda.gabertos.has(g) ? 'open' : ''} ontoggle="ddAbrir('gabertos','${g}',this.open)">
    <summary><b>${esc(x.nome)}</b><small class="muted">${g} · ${x.min ? `escolher de ${x.min} a ${x.max}` : `opcional, até ${x.max}`} · ${x.opcoes.length} opções · em ${usam} ${usam === 1 ? 'item' : 'itens'}</small></summary>
    <div class="dd-cat-top"><label>Nome do grupo<input value="${esc(x.nome)}" data-p="${p}.nome"></label>
      <label class="dd-num">Mínimo<input inputmode="numeric" value="${x.min}" data-p="${p}.min" data-n="1"></label>
      <label class="dd-num">Máximo<input inputmode="numeric" value="${x.max}" data-p="${p}.max" data-n="1"></label></div>
    <div class="dd-opcoes">${x.opcoes.map((o, oi) => `<span class="dd-tam ${o.ativo === false ? 'falta' : ''}"><input type="checkbox" class="dd-tem" title="Tem esta opção (desmarque quando acabar)" aria-label="Tem esta opção" ${o.ativo === false ? '' : 'checked'} data-p="${p}.opcoes.${oi}.ativo" data-b="1"><input value="${esc(o.nome)}" data-p="${p}.opcoes.${oi}.nome" aria-label="Opção"><span>R$</span><input class="dd-preco" inputmode="decimal" value="${ddPreco(o.preco)}" data-p="${p}.opcoes.${oi}.preco" data-n="1" aria-label="Preço">${x.opcoes.length > 1 ? `<button class="dd-x" onclick="ddTirarOpcao('${g}',${oi})" aria-label="Tirar opção">×</button>` : ''}</span>`).join('')}
      <button class="btn p" onclick="ddNovaOpcao('${g}')">${ic('mais', 'p')}Opção</button></div>
  </details>`;
}
function ddAbrir(qual, k, aberto) { if (RD.duda.busca.trim()) return; if (aberto) RD.duda[qual].add(k); else RD.duda[qual].delete(k); }
function ddMarcarSujo() { RD.duda.sujo = true; const s = document.getElementById('ddSujo'); if (s) s.hidden = false; }
// campo mudou: grava no cardápio em memória pelo caminho do data-p
function ddCampo(ev) {
  const el = ev.target, p = el.dataset && el.dataset.p;
  if (!p) return;
  let v = el.value;
  if (el.dataset.b) v = el.checked;
  else if (el.dataset.n) { const n = Number(String(v).trim().replace(/\s/g, '').replace(',', '.')); if (String(v).trim() === '' || !Number.isFinite(n)) return; v = n; }
  const ks = p.split('.'); let o = RD.duda.card;
  for (let i = 0; i < ks.length - 1; i++) o = o[ks[i]];
  o[ks[ks.length - 1]] = v;
  ddMarcarSujo();
  if (el.dataset.b && ev.type === 'change') ddDesenharCardapio(); // "Tem" e "no cardápio" mudam o visual do cartão
}
function ddMexeu() { ddMarcarSujo(); ddDesenharCardapio(); }
function ddNovoItem(ci) { RD.duda.card.categorias[ci].itens.push({ nome: 'Item novo', descricao: '', tamanhos: [{ nome: 'Único', preco: 0 }], grupos: [] }); RD.duda.abertas.add(ci); ddMexeu(); }
function ddNovoTam(ci, ii) { RD.duda.card.categorias[ci].itens[ii].tamanhos.push({ nome: 'Tamanho', preco: 0 }); ddMexeu(); }
function ddPorGrupo(ci, ii, g) { const it = RD.duda.card.categorias[ci].itens[ii]; if (g && !it.grupos.includes(g)) { it.grupos.push(g); ddMexeu(); } }
function ddTirar(o, ci, ii, x) {
  const cat = RD.duda.card.categorias[ci], it = cat.itens[ii];
  if (o === 'item') { if (!confirm(`Tirar "${it.nome}" do cardápio da Bia?`)) return; cat.itens.splice(ii, 1); }
  else if (o === 'tam') it.tamanhos.splice(x, 1);
  else if (o === 'grupo') it.grupos.splice(x, 1);
  ddMexeu();
}
function ddNovaCategoria() {
  const nome = prompt('Nome da categoria nova'); if (!nome || !nome.trim()) return;
  RD.duda.card.categorias.push({ categoria: nome.trim(), ativa: true, itens: [] }); RD.duda.abertas.add(RD.duda.card.categorias.length - 1); ddMexeu();
}
function ddNovoGrupo() {
  const nome = prompt('Nome do grupo de opções (ex.: Escolha sua cobertura)'); if (!nome || !nome.trim()) return;
  const n = Math.max(0, ...Object.keys(RD.duda.card.grupos).map((g) => Number(g.slice(1)) || 0)) + 1;
  RD.duda.card.grupos['G' + n] = { nome: nome.trim(), min: 0, max: 1, opcoes: [{ nome: 'Opção', preco: 0 }] };
  RD.duda.gabertos.add('G' + n); ddMexeu();
}
function ddNovaOpcao(g) { RD.duda.card.grupos[g].opcoes.push({ nome: 'Opção nova', preco: 0 }); ddMexeu(); }
function ddTirarOpcao(g, oi) { RD.duda.card.grupos[g].opcoes.splice(oi, 1); ddMexeu(); }
function ddSalvarCardapio() {
  ddPedirNota('Salvar o cardápio da Bia', async (nota, contar) => {
    await rdApi('/api/duda/cardapio', { cardapio: RD.duda.card, nota, contar });
    RD.duda.sujo = false; toast('Cardápio salvo. A Bia já usa.'); ddCardapio();
  });
}

// ---------- dados da loja ----------
async function ddLoja() {
  const d = await api('/api/duda/loja');
  if (d.erro) return ($('#ddCorpo').innerHTML = `<div class="box rd-vazio">${esc(d.erro)}</div>`);
  const L = d.loja;
  const campo = (k, rot, extra = '') => `<label>${rot}<input id="ddl_${k}" value="${esc(L[k])}" oninput="RD.duda.sujo=true" ${extra}></label>`;
  const area = (k, rot, linhas = 3) => `<label style="grid-column:1/-1">${rot}<textarea id="ddl_${k}" rows="${linhas}" oninput="RD.duda.sujo=true">${esc(Array.isArray(L[k]) ? L[k].join('\n') : L[k])}</textarea></label>`;
  $('#ddCorpo').innerHTML = `<div class="dd-regras"><div class="box"><div class="form dd-form">
    <label>Nome da assistente<input id="ddl_duda" value="${esc(d.duda.nome)}" oninput="RD.duda.sujo=true"></label>
    ${campo('nome', 'Nome da loja')}${campo('cidade', 'Cidade')}${campo('endereco', 'Endereço')}${campo('whatsapp', 'WhatsApp da loja')}${campo('chavePix', 'Chave Pix')}
    <label style="grid-column:1/-1">Horário<input id="ddl_horario" value="${esc(L.horario)}" oninput="RD.duda.sujo=true"></label>
    ${campo('pedidoMinimo', 'Pedido mínimo (R$)', 'inputmode="decimal"')}${campo('tempoEntrega', 'Tempo de entrega (minutos)', 'inputmode="numeric"')}
    ${campo('tempoRetirada', 'Tempo de retirada (minutos)', 'inputmode="numeric"')}${campo('linkCardapio', 'Link do cardápio online')}
    ${campo('linkApp', 'Link do cartão de pontos')}
    ${area('pagamentos', 'Formas de pagamento')}${area('extras', 'Sobre a loja')}${area('bairrosEntrega', 'Bairros de entrega (um por linha)', 8)}
  </div><div class="rd-acoes" style="margin-top:14px"><span style="flex:1"></span><button class="btn v" onclick="ddSalvarLoja()">${ic('salvar', 'p')}Salvar dados</button></div></div>
  <aside class="dd-lado">${ddVersoesHtml(d.versoes, 'loja')}</aside></div>`;
}
function ddSalvarLoja() {
  const v = (k) => document.getElementById('ddl_' + k).value;
  const loja = {};
  for (const k of ['nome', 'cidade', 'endereco', 'whatsapp', 'chavePix', 'horario', 'pedidoMinimo', 'tempoEntrega', 'tempoRetirada', 'linkCardapio', 'linkApp', 'pagamentos', 'extras']) loja[k] = v(k);
  loja.bairrosEntrega = v('bairrosEntrega').split('\n').map((s) => s.trim()).filter(Boolean);
  ddPedirNota('Salvar os dados da loja', async (nota, contar) => {
    await rdApi('/api/duda/loja', { loja, duda: { nome: v('duda') }, nota, contar });
    RD.duda.sujo = false; toast('Dados salvos. A Bia já usa.'); ddLoja();
  });
}

// aberto direto em #recados ou #duda (toque na notificação): desenha agora que as telas existem
if (['recados', 'duda'].includes(VIEW)) render();
