/* 화면명세서 캔버스: 끌기 · 확대 · 기종 고르기 · 눌러 보기 */
(function () {
    const { SPEC } = window;
    const $ = s => document.querySelector(s);
    const esc = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
    const byId = Object.fromEntries(SPEC.screens.map(s => [s.id, s]));
    const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* 저장이 막힌 브라우저 */ } } };
    const OS = { android: 'Android 360×800', ios: 'iPhone 390×844' };

    const device = (screen, os, role) => `<div class="doc-device doc-device--${os}"><p class="doc-device__label">${OS[os]}</p><div class="doc-device__frame"><div class="doc-device__status"><span>${screen.id === 'N-01' ? '' : '14:33'}</span><span class="doc-device__cut"></span><span class="doc-device__state"><span class="doc-device__signal"></span><span class="doc-device__battery"></span></span></div><div class="doc-device__app">${screen.mock(os, role)}</div><div class="doc-device__nav"><span class="doc-device__pill"></span></div></div></div>`;
    const list = a => `<ul>${a.map(t => `<li class="doc-card__item">${esc(t)}</li>`).join('')}</ul>`;
    const card = s => `<aside class="doc-card"><h3 class="doc-card__name"><span class="doc-no">${s.no}</span> ${s.name}</h3><p class="doc-card__path">${s.path}</p><h4 class="doc-card__sub">기능</h4>${list(s.features)}<h4 class="doc-card__sub">규칙</h4>${list(s.rules)}<h4 class="doc-card__sub">API</h4>${s.api.map(([r, d]) => `<p class="doc-card__api"><span class="doc-card__route">${esc(r)}</span><br>${esc(d)}</p>`).join('')}${s.moves.length ? `<h4 class="doc-card__sub">화면 이동</h4>${s.moves.map(([b, to, memo]) => to ? `<button type="button" class="doc-card__move" data-go="${to}">${b}: <span class="doc-no">${to}</span> ${byId[to].name}${memo ? ` (${memo})` : ''}</button>` : `<p class="doc-card__move">${b}: ${memo}</p>`).join('')}` : ''}</aside>`;

    $('#world').innerHTML = `<section class="doc-intro"><div class="doc-intro__main"><h1 class="doc-intro__title">${SPEC.title}</h1><p class="doc-intro__text">${SPEC.overview}</p><h2 class="doc-intro__sub">화면 ${SPEC.screens.length}개</h2><div class="doc-intro__list">${SPEC.screens.map(s => `<button type="button" class="doc-intro__item" data-go="${s.id}"><span class="doc-no">${s.no}</span>${s.name}</button>`).join('')}</div></div><div class="doc-intro__side"><h2 class="doc-intro__sub">주문 하나가 지나가는 순서</h2><ol>${SPEC.flow.map(([id, t], i) => `<li><button type="button" class="doc-intro__item" data-go="${id}"><span>${i + 1}.</span><span class="doc-no">${id}</span>${t}</button></li>`).join('')}</ol></div></section>` +
        SPEC.groups.map(g => `<section class="doc-group"><h2 class="doc-group__title">${g.name}</h2><p class="doc-group__text">${g.text}</p><div class="doc-group__grid">${SPEC.screens.filter(s => s.group === g.id).map(s => `<article class="doc-screen" data-screen="${s.id}">${device(s, 'android')}${device(s, 'ios')}${card(s)}</article>`).join('')}</div></section>`).join('');
    $('#pick').innerHTML = '<option value="">화면 선택</option>' + SPEC.groups.map(g => `<optgroup label="${g.name}">${SPEC.screens.filter(s => s.group === g.id).map(s => `<option value="${s.id}">${s.no} ${s.name}</option>`).join('')}</optgroup>`).join('');

    /* 이동 · 확대 */
    const view = $('#view'), world = $('#world'); let x = 0, y = 0, z = 1;
    const paint = () => { world.style.transform = `translate(${x}px, ${y}px) scale(${z})`; $('#zoom').textContent = Math.round(z * 100) + '%'; };
    const zoomAt = (nz, cx, cy) => { nz = Math.min(2, Math.max(0.04, nz)); x = cx - (cx - x) * nz / z; y = cy - (cy - y) * nz / z; z = nz; paint(); };
    const fit = (el, max = 1) => { const r = el.getBoundingClientRect(), bar = $('.doc-bar').offsetHeight; const w = r.width / z, h = r.height / z, lx = (r.left - x) / z, ly = (r.top - y) / z; const vw = innerWidth, vh = innerHeight - bar; z = Math.min(max, (vw - 40) / w, (vh - 40) / h); x = (vw - w * z) / 2 - lx * z; y = bar + (vh - h * z) / 2 - ly * z; paint(); };
    const focus = id => { const el = document.querySelector(`[data-screen="${id}"]`); if (!el) return; fit(el); $('#pick').value = id; history.replaceState(null, '', '#' + id); };
    const all = () => { fit(world); $('#pick').value = ''; };

    let hand = false, space = false, drag = null, moved = false; const points = new Map(); let pinch = 0;
    view.addEventListener('pointerdown', e => {
        moved = false; points.set(e.pointerId, e);
        if (points.size === 2) { const [a, b] = [...points.values()]; pinch = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); drag = null; return; }
        const inside = e.target.closest('.doc-card'); if (inside && !hand && !space && e.pointerType === 'mouse') return;
        drag = { px: e.clientX, py: e.clientY, x, y };
    });
    addEventListener('pointermove', e => {
        if (points.has(e.pointerId)) points.set(e.pointerId, e);
        if (points.size === 2) { const [a, b] = [...points.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (pinch) zoomAt(z * d / pinch, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2); pinch = d; moved = true; return; }
        if (!drag) return; const dx = e.clientX - drag.px, dy = e.clientY - drag.py;
        if (!moved && Math.hypot(dx, dy) < 5) return; moved = true; view.classList.add('is-dragging'); x = drag.x + dx; y = drag.y + dy; paint();
    });
    const drop = e => { points.delete(e.pointerId); drag = null; pinch = 0; view.classList.remove('is-dragging'); };
    addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
    view.addEventListener('wheel', e => { const body = e.target.closest('.sheet__panel, .layout__body'); if (body && !e.ctrlKey && !e.metaKey && !e.shiftKey && body.scrollHeight > body.clientHeight + 1) return; e.preventDefault(); if (e.ctrlKey || e.metaKey) zoomAt(z * Math.exp(-e.deltaY * 0.003), e.clientX, e.clientY); else { x -= e.shiftKey ? e.deltaY : e.deltaX; y -= e.shiftKey ? 0 : e.deltaY; paint(); } }, { passive: false });
    view.addEventListener('click', e => { if (moved || hand || space) return; const t = e.target.closest('[data-go]'); if (t) focus(t.dataset.go); });
    view.addEventListener('dblclick', e => { const s = e.target.closest('[data-screen]'); if (s && !e.target.closest('[data-go], .doc-card')) focus(s.dataset.screen); });

    /* 눌러 보기: 두 기종이 함께 움직인다 */
    const box = $('#try'); let past = [], now = null, role = 'P';
    const show = (id, keep) => { if (now && !keep) past.push(now); now = id; const s = byId[id]; role = { factory: 'F', driver: 'D', partner: 'P' }[s.group] || role; $('#tryName').textContent = `${s.no} ${s.name}`; $('#tryStage').innerHTML = device(s, 'android', role) + device(s, 'ios', role); $('#tryBack').disabled = !past.length; };
    const open = id => { past = []; now = null; show(id); box.classList.add('is-open'); };
    const close = () => { box.classList.remove('is-open'); focus(now); };
    $('#tryStage').addEventListener('click', e => { const t = e.target.closest('[data-go]'); if (t && byId[t.dataset.go]) show(t.dataset.go); });
    $('#tryBack').onclick = () => past.length && show(past.pop(), true);
    $('#tryClose').onclick = close;
    document.querySelectorAll('[data-start]').forEach(b => { b.onclick = () => open(b.dataset.start); });

    /* 위쪽 버튼 */
    const pressed = (sel, on) => document.querySelectorAll(sel).forEach(b => { const v = on(b); b.classList.toggle('is-selected', v); b.setAttribute('aria-pressed', v); });
    const setOs = os => { document.body.classList.remove('is-only-ios', 'is-only-android'); if (os !== 'both') document.body.classList.add('is-only-' + os); pressed('[data-os]', b => b.dataset.os === os); const id = $('#pick').value; if (id) focus(id); };
    const setTheme = t => { document.documentElement.dataset.theme = t; store.set('hl-theme', t); pressed('[data-theme-set]', b => b.dataset.themeSet === t); };
    document.querySelectorAll('[data-os]').forEach(b => { b.onclick = () => setOs(b.dataset.os); });
    document.querySelectorAll('[data-theme-set]').forEach(b => { b.onclick = () => setTheme(b.dataset.themeSet); });
    $('#hand').onclick = () => { hand = !hand; pressed('#hand', () => hand); };
    $('#all').onclick = all; $('#zoom').onclick = () => zoomAt(1, innerWidth / 2, innerHeight / 2);
    $('#pick').onchange = e => e.target.value ? focus(e.target.value) : all();
    addEventListener('keydown', e => {
        if (e.key === 'Escape' && box.classList.contains('is-open')) return close();
        if (e.target.closest('select') || box.classList.contains('is-open')) return;
        if (e.key === '1') all(); if (e.key === '0') zoomAt(1, innerWidth / 2, innerHeight / 2);
        if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); space = true; }
    });
    addEventListener('keyup', e => { if (e.key === ' ') space = false; });

    setTheme(store.get('hl-theme') === 'dark' ? 'dark' : 'light'); setOs('both');
    const start = () => { const id = decodeURIComponent(location.hash.slice(1)); if (byId[id]) focus(id); else fit($('.doc-intro')); };
    start(); if (document.fonts) document.fonts.ready.then(start);
})();
