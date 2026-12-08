(function () {
  const KEY = 'ed-desemp';
  // [stored key (the section tag), colour, name shown]
  const SECS = [['Novas', '#e8590c', 'Perguntas novas'], ['ED VI', '#e0a100', 'Urinário e genital masculino'], ['ED VII', '#d9487a', 'Genital feminino e endócrino'], ['ED VIII', '#8b5cf6', 'Sistema sensorial']];
  const SEC_SET = new Set(SECS.map(s => s[0]));
  const CIRC = 219.91;
  let resetPending = false, resetTimer = null;

  function defState() {
    const s = {};
    for (const [k] of SECS) s[k] = { c: 0, t: 0 };
    return { s, r: [], cur: 0, max: 0 };
  }

  function isInt(n) { return typeof n === 'number' && Number.isInteger(n) && n >= 0; }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defState();
      const d = JSON.parse(raw);
      if (!d || typeof d !== 'object' || Array.isArray(d)) return defState();
      if (!d.s || typeof d.s !== 'object' || !Array.isArray(d.r)) return defState();
      if (!isInt(d.cur) || !isInt(d.max) || d.cur > d.max || d.r.length > 20) return defState();
      if (!d.r.every(v => v === 0 || v === 1)) return defState();
      const out = defState();
      let totC = 0, totT = 0;
      for (const [k] of SECS) {
        const it = Object.prototype.hasOwnProperty.call(d.s, k) ? d.s[k] : null;
        if (!it || typeof it !== 'object' || !isInt(it.c) || !isInt(it.t) || it.c > it.t) return defState();
        out.s[k] = { c: it.c, t: it.t };
        totC += it.c; totT += it.t;
      }
      const rOk = d.r.reduce((a, b) => a + b, 0);
      if (d.max > totC || d.r.length > totT || rOk > totC || d.r.length - rOk > totT - totC) return defState();
      out.r = d.r.slice(); out.cur = d.cur; out.max = d.max;
      return out;
    } catch (e) { return defState(); }
  }

  let data = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} }

  const style = document.createElement('style');
  style.textContent = `
    #desemp{background:#121b20;color:#d6eaf2;font-family:var(--f-body,sans-serif);padding:16px;border-radius:12px;border:1px solid rgba(159,211,232,.22);box-shadow:0 0 20px rgba(159,211,232,.08);box-sizing:border-box;max-width:100%;overflow-wrap:break-word;}
    #desemp *,#desemp *::before,#desemp *::after{box-sizing:border-box;}
    #desemp [hidden]{display:none!important;}
    #desemp:focus-visible,.dsp-btn-reset:focus-visible{outline:2px solid #9fd3e8;outline-offset:2px;}
    #desemp:focus:not(:focus-visible){outline:none;}
    #desemp h2{font-family:var(--f-display,sans-serif);font-size:1.05rem;margin:0 0 12px;color:#9fd3e8;text-transform:uppercase;letter-spacing:.06em;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:4px 8px;}
    .dsp-cnt{font-size:.75rem;font-family:var(--f-mono,monospace);color:#9bb6c5;text-transform:none;letter-spacing:0;}
    .dsp-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0;}
    .dsp-ring-wrap{position:relative;width:88px;height:88px;margin:0 auto 12px;}
    .dsp-ring-wrap svg{transform:rotate(-90deg);width:88px;height:88px;display:block;}
    .dsp-ring-bg{fill:none;stroke:#1b2a33;stroke-width:8;}
    .dsp-ring-val{fill:none;stroke:#9fd3e8;stroke-width:8;stroke-linecap:round;stroke-dasharray:219.91;stroke-dashoffset:219.91;transition:stroke-dashoffset .55s ease;filter:drop-shadow(0 0 4px rgba(159,211,232,.4));}
    .dsp-ring-txt{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:var(--f-mono,monospace);font-size:1.1rem;font-weight:700;color:#fff;}
    .dsp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:12px;}
    .dsp-card{background:#0e1417;padding:7px 9px;border-radius:6px;border-left:3px solid #9fd3e8;min-width:0;}
    .dsp-card.ok{border-color:#2fb27e;} .dsp-card.err{border-color:#d8453f;}
    .dsp-card span{display:block;font-size:.72rem;color:#9bb6c5;}
    .dsp-card b{font-family:var(--f-mono,monospace);font-size:.98rem;color:#fff;}
    .dsp-sub{font-size:.75rem;color:#9bb6c5;margin:10px 0 5px;}
    .dsp-bar-group{margin-bottom:8px;}
    .dsp-bar-lbl{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:4px;font-size:.78rem;margin-bottom:3px;color:#e6f3f8;}
    .dsp-bar-lbl b{font-family:var(--f-mono,monospace);font-size:.75rem;color:#cde5ef;}
    .dsp-sec{display:inline-flex;align-items:center;gap:6px;min-width:0;}
    .dsp-sw{width:8px;height:8px;border-radius:50%;flex:none;}
    .dsp-bar-track{background:#0e1417;height:7px;border-radius:4px;overflow:hidden;}
    .dsp-bar-fill{height:100%;width:0%;border-radius:4px;transition:width .4s ease;}
    .dsp-history{display:flex;gap:3px;margin:4px 0 8px;height:12px;align-items:center;}
    .dsp-dot{flex:1;min-width:0;height:7px;border-radius:2px;background:#1e2d36;}
    .dsp-dot.v-1{background:#2fb27e;box-shadow:0 0 4px rgba(47,178,126,.55);}
    .dsp-dot.v-0{background:#d8453f;box-shadow:0 0 4px rgba(216,69,63,.55);}
    .dsp-tip{background:#261718;border:1px solid #d8453f;color:#ffd5d3;padding:8px 10px;border-radius:6px;font-size:.78rem;margin:10px 0 0;line-height:1.35;}
    .dsp-empty{text-align:center;padding:20px 8px;margin:0;font-size:.86rem;line-height:1.45;color:#9bb6c5;}
    .dsp-btn-reset{width:100%;min-height:44px;padding:10px 12px;background:#0e1417;color:#cde5ef;border:1px solid #29404d;border-radius:8px;font-family:inherit;font-size:.84rem;font-weight:600;cursor:pointer;margin-top:12px;transition:background .2s,border-color .2s,color .2s;}
    .dsp-btn-reset:hover{background:#1b2a33;border-color:#9fd3e8;color:#fff;}
    .dsp-btn-reset.confirming{background:#8c1d1a;border-color:#d8453f;color:#fff;}
    .dsp-btn-erradas{width:100%;min-height:44px;margin:0 0 12px;padding:10px 12px;background:#8c1d1a;color:#fff;border:1px solid #d8453f;border-radius:8px;font-family:inherit;font-size:.86rem;font-weight:600;cursor:pointer;}
    .dsp-btn-erradas:hover{background:#a8241f;}
    .dsp-btn-erradas:focus-visible{outline:2px solid #9fd3e8;outline-offset:2px;}
    body.round .dsp-btn-erradas{display:none;}
    @media(min-width:960px){body{box-sizing:border-box;padding-right:300px;}#desemp{position:fixed;right:20px;top:20px;width:260px;max-height:calc(100vh - 40px);max-height:calc(100dvh - 40px);overflow-y:auto;overscroll-behavior:contain;z-index:20;scrollbar-width:thin;scrollbar-color:#29404d #121b20;}}
    @media(max-width:959px){#desemp{width:calc(100% - 24px);max-width:640px;margin:24px auto 16px;}}
    @media(prefers-reduced-motion:reduce){#desemp,#desemp *{transition:none!important;animation:none!important;}}
  `;
  document.head.appendChild(style);

  const aside = document.createElement('aside');
  aside.id = 'desemp';
  aside.setAttribute('aria-label', 'Seu desempenho');
  aside.tabIndex = -1;
  aside.innerHTML =
    '<h2><span>Desempenho</span><span class="dsp-cnt"></span></h2>' +
    '<div class="dsp-sr" role="status" aria-live="polite" aria-atomic="true"></div>' +
    '<button type="button" class="dsp-btn-erradas" hidden></button>' +
    '<p class="dsp-empty">Responda às questões para acompanhar seu desempenho por seção.</p>' +
    '<div class="dsp-body" hidden>' +
      '<div class="dsp-ring-wrap"><svg viewBox="0 0 80 80" aria-hidden="true" focusable="false"><circle class="dsp-ring-bg" cx="40" cy="40" r="35"/><circle class="dsp-ring-val" cx="40" cy="40" r="35"/></svg><div class="dsp-ring-txt"><span class="dsp-sr">Aproveitamento geral: </span><span class="dsp-pct">0%</span></div></div>' +
      '<div class="dsp-grid"><div class="dsp-card ok"><span>Acertos</span><b data-k="ok">0</b></div><div class="dsp-card err"><span>Erros</span><b data-k="err">0</b></div><div class="dsp-card"><span>Seq. atual</span><b data-k="cur">0</b></div><div class="dsp-card"><span>Melhor seq.</span><b data-k="max">0</b></div></div>' +
      '<div class="dsp-sub">Por seção</div><div class="dsp-bars"></div>' +
      '<div class="dsp-sub">Últimas 20</div><div class="dsp-history" role="img" aria-label=""></div>' +
      '<div class="dsp-tip" hidden><strong></strong><span></span></div>' +
      '<button type="button" class="dsp-btn-reset">Zerar</button>' +
    '</div>';
  document.body.appendChild(aside);

  const $ = s => aside.querySelector(s);
  const cntEl = $('.dsp-cnt'), liveEl = $('.dsp-sr[role="status"]'), emptyEl = $('.dsp-empty');
  const bodyEl = $('.dsp-body'), ringEl = $('.dsp-ring-val'), pctEl = $('.dsp-pct');
  const cards = { ok: $('[data-k="ok"]'), err: $('[data-k="err"]'), cur: $('[data-k="cur"]'), max: $('[data-k="max"]') };
  const barsWrap = $('.dsp-bars'), histEl = $('.dsp-history'), tipEl = $('.dsp-tip'), btnReset = $('.dsp-btn-reset');

  const barRefs = {};
  for (const [k, col, nome] of SECS) {
    const g = document.createElement('div');
    g.className = 'dsp-bar-group';
    g.innerHTML = `<div class="dsp-bar-lbl"><span class="dsp-sec"><i class="dsp-sw" style="background:${col}" aria-hidden="true"></i>${nome}</span><b>0/0 (0%)</b></div><div class="dsp-bar-track" role="progressbar" aria-label="${nome}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="dsp-bar-fill" style="background:${col}"></div></div>`;
    barsWrap.appendChild(g);
    barRefs[k] = { txt: g.querySelector('b'), trk: g.querySelector('.dsp-bar-track'), fill: g.querySelector('.dsp-bar-fill') };
  }
  const dotEls = Array.from({ length: 20 }, () => {
    const d = document.createElement('span');
    d.className = 'dsp-dot'; d.setAttribute('aria-hidden', 'true');
    histEl.appendChild(d); return d;
  });

  // keys of questions whose last answer was wrong; a right answer takes the question out
  const KEY_ERR = 'ed-erradas', errBtn = $('.dsp-btn-erradas');
  let erradas = new Set();
  try { const v = JSON.parse(localStorage.getItem(KEY_ERR)); if (Array.isArray(v)) erradas = new Set(v.filter(x => typeof x === 'string')); } catch (e) {}
  function renderErradas() {
    try { localStorage.setItem(KEY_ERR, JSON.stringify([...erradas])); } catch (e) {}
    errBtn.hidden = !erradas.size;
    errBtn.textContent = `Fazer só as que errei (${erradas.size})`;
  }
  errBtn.addEventListener('click', () => window.refazerErradas && window.refazerErradas());
  renderErradas();

  function announce(msg) { liveEl.textContent = ''; requestAnimationFrame(() => { liveEl.textContent = msg; }); }
  function setResetUI(pending) {
    resetPending = pending; clearTimeout(resetTimer);
    btnReset.classList.toggle('confirming', pending);
    btnReset.textContent = pending ? 'Confirmar zerar?' : 'Zerar';
  }

  function render() {
    let totC = 0, totT = 0, weakest = null, minPct = 101;
    for (const [k] of SECS) {
      const s = data.s[k]; totC += s.c; totT += s.t;
      if (s.t >= 5) { const p = (s.c / s.t) * 100; if (p < 80 && p < minPct) { minPct = p; weakest = k; } }
    }
    const wasHidden = bodyEl.hidden;
    cntEl.textContent = totT ? `${totT} ${totT === 1 ? 'respondida' : 'respondidas'}` : '';
    emptyEl.hidden = totT > 0; bodyEl.hidden = totT === 0;
    if (totT === 0) {
      ringEl.style.strokeDashoffset = CIRC;
      for (const [k] of SECS) barRefs[k].fill.style.width = '0%';
      setResetUI(false); return;
    }
    if (wasHidden) ringEl.getBoundingClientRect();
    const overall = Math.round((totC / totT) * 100);
    ringEl.style.strokeDashoffset = (CIRC * (1 - overall / 100)).toFixed(2);
    pctEl.textContent = overall + '%';
    cards.ok.textContent = totC; cards.err.textContent = totT - totC;
    cards.cur.textContent = data.cur; cards.max.textContent = data.max;
    for (const [k] of SECS) {
      const s = data.s[k], p = s.t ? Math.round((s.c / s.t) * 100) : 0, b = barRefs[k];
      b.txt.textContent = `${s.c}/${s.t} (${p}%)`; b.trk.setAttribute('aria-valuenow', p); b.fill.style.width = p + '%';
    }
    let rOk = 0;
    for (let i = 0; i < 20; i++) {
      const v = data.r[i]; if (v === 1) rOk++;
      dotEls[i].className = v === undefined ? 'dsp-dot' : 'dsp-dot v-' + v;
    }
    const rLen = data.r.length, rErr = rLen - rOk;
    histEl.setAttribute('aria-label', `${rLen === 1 ? 'Última resposta' : 'Últimas ' + rLen + ' respostas'}: ${rOk} ${rOk === 1 ? 'acerto' : 'acertos'} e ${rErr} ${rErr === 1 ? 'erro' : 'erros'}`);
    tipEl.hidden = !weakest;
    if (weakest) { tipEl.firstElementChild.textContent = 'Revise: ' + SECS.find(s => s[0] === weakest)[2]; tipEl.lastElementChild.textContent = ` (${Math.round(minPct)}% de acerto)`; }
  }

  btnReset.addEventListener('click', () => {
    if (!resetPending) {
      setResetUI(true); announce('Toque novamente para confirmar e zerar seu desempenho.');
      resetTimer = setTimeout(() => setResetUI(false), 4000);
    } else {
      setResetUI(false); data = defState(); save(); erradas.clear(); renderErradas(); render(); announce('Desempenho zerado.'); aside.focus();
    }
  });
  btnReset.addEventListener('keydown', e => { if (e.key === 'Escape' && resetPending) { setResetUI(false); announce('Cancelado.'); } });

  window.DESEMPENHO = {
    erradas: () => new Set(erradas),
    registrar(secao, acertou, chave) {
      if (typeof secao !== 'string' || !SEC_SET.has(secao)) return;
      const ok = Boolean(acertou);
      if (chave) { if (ok) erradas.delete(chave); else erradas.add(chave); renderErradas(); }
      if (resetPending) setResetUI(false);
      data.s[secao].t++;
      if (ok) { data.s[secao].c++; data.cur++; if (data.cur > data.max) data.max = data.cur; } else { data.cur = 0; }
      data.r.push(ok ? 1 : 0);
      if (data.r.length > 20) data.r.shift();
      save(); render();
    }
  };
  render();
})();
/* REVISAO: DOM criado uma vez e atualizado no lugar (corrigiu animacoes do anel SVG e das barras que nunca rodavam por recriar innerHTML, preservou foco no botao Zerar e eliminou risco de injecao); validacao rigorosa do localStorage (inteiros nao-negativos, c<=t, cur<=max<=totC, r com ate 20 itens 0/1 coerentes e filtro via hasOwnProperty/Set contra chaves do prototipo em registrar); layout corrigido no desktop (box-sizing no body, 100dvh, z-index, overscroll-behavior, scrollbar tematico) e em 360px (width calc(100%-24px), minmax(0,1fr), min-width:0 e flex-wrap sem estouro horizontal); acessibilidade (contraste WCAG AA nos rotulos com bolinha colorida por secao, focus-visible, type="button", Escape para cancelar reset, aria-live, progressbar, aria-label descritivo no historico, SVG aria-hidden e prefers-reduced-motion cobrindo todas as transicoes). */