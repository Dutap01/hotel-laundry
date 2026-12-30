/* 화면명세서 캔버스: 휴대폰 조작 · 진행 방향 점선 · 끌기와 확대 · 눌러 보기 */
(function () {
    const { SPEC, STORE, APP } = window;
    const $ = s => document.querySelector(s),
        $$ = s => [...document.querySelectorAll(s)];
    const esc = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
    const byId = Object.fromEntries(SPEC.screens.map(s => [s.id, s]));
    const saved = {
        get(k) {
            try {
                return localStorage.getItem(k);
            } catch {
                return null;
            }
        },
        set(k, v) {
            try {
                localStorage.setItem(k, v);
            } catch {
                /* 저장이 막힌 브라우저 */
            }
        }
    };

    const OS = { android: 'Android 360×800', ios: 'iPhone 390×844' };

    /* ───── 휴대폰 한 대(두 기종이 같은 상태를 보여 준다) ───── */
    /* 화면마다 누구로, 무엇을 열어 둘지 [회원, 대상] */
    const START = {
        'C-01-2': [null, 'P'],
        'C-02': ['u9'],
        'C-02-1': ['u5', 'l7'],
        'C-03': ['u2'],
        'C-04': ['u2'],
        'N-01': ['u2'],
        'F-02-2': ['u1', 'l1'],
        'F-03-1': ['u1', '1230-06'],
        'F-04': ['u1', '1230-05'],
        'F-04-1': ['u1', 'i1'],
        'F-05-1': ['u1', '2026-12:maru'],
        'D-02': ['u3', '1230-07'],
        'D-02-1': ['u3', '1230-01'],
        'D-03': ['u3', '1230-07'],
        'D-04': ['u3', '1230-01'],
        'D-05': ['u3', '1230-07'],
        'P-03': ['u2', '1230-03'],
        'P-03-1': ['u2', '1230-03']
    };

    const OWNER = { factory: 'u1', driver: 'u3', partner: 'u2' };
    const PARENT = {
        'C-01-1': 'C-01',
        'C-01-2': 'C-01-1',
        'C-02': 'C-03',
        'C-02-1': 'C-02',
        'C-04': 'C-03',
        'F-02-1': 'F-02',
        'F-02-2': 'F-02',
        'F-03-1': 'F-03',
        'F-04': 'F-03',
        'F-04-1': 'F-01',
        'F-05-1': 'F-05',
        'D-02': 'D-01',
        'D-02-1': 'D-02',
        'D-03': 'D-02',
        'D-04': 'D-02',
        'D-05': 'D-02',
        'P-03': 'P-01',
        'P-03-1': 'P-03'
    };

    const phones = [];

    const phone = (uid, screen, p) => {
        const s = { start: { uid, screen, p }, els: [], note: null, banner: null };
        const enter = (id, target, f) => {
            s.screen = id;
            s.p = target || undefined;
            s.f = f || (APP.init[id] ? APP.init[id](s) : {});
        };
        s.reset = () => {
            s.uid = s.start.uid;
            s.gps = '';
            s.past = [];
            s.kept = null;
            s.note = s.banner = null;
            enter(s.start.screen, s.start.p);
        };
        s.go = (id, target) => {
            s.past.push({ id: s.screen, p: s.p, f: s.f });
            enter(id, target, id === 'C-01-2' && s.kept ? { ...s.kept, role: target } : null);
            s.draw(true);
        };
        s.tab = id => {
            s.past = [];
            s.kept = null;
            enter(id);
            s.draw(true);
        };
        s.back = () => {
            if (s.screen === 'C-01-2') s.kept = s.f;
            const last = s.past.pop();
            if (last) enter(last.id, last.p, last.f);
            else {
                const up = PARENT[s.screen];
                if (!up) return;
                enter(up === 'C-03' && !s.uid ? 'C-01' : up, s.p);
            }
            s.draw(true);
        };
        s.toast = (text, bad) => {
            clearTimeout(s.noteTimer);
            s.note = { text, bad };
            s.draw();
            s.noteTimer = setTimeout(() => {
                s.note = null;
                s.els.forEach(el => el.querySelectorAll('.toast').forEach(t => t.remove()));
            }, 2600);
        };
        s.push = card => {
            clearTimeout(s.bannerTimer);
            s.banner = card;
            s.draw();
            s.bannerTimer = setTimeout(() => {
                s.banner = null;
                s.els.forEach(el => el.querySelectorAll('.doc-push').forEach(t => t.remove()));
            }, 5000);
        };
        s.draw = moved => {
            /* 회사에서 내보낸 직원은 회사 화면을 더 볼 수 없다 */
            const u = s.uid && STORE.db.users[s.uid];
            if (u && !u.factory && !u.partner && /^([FP]-|C-04)/.test(s.screen)) {
                s.past = [];
                enter(APP.home(u));
            }
            s.els.forEach(el => {
                const app = el.querySelector('.doc-device__app'),
                    os = el.dataset.os,
                    c = Object.assign(Object.create(s), { os }),
                    at = document.activeElement;
                const key = app.contains(at)
                    ? at.dataset.f
                        ? `[data-f="${at.dataset.f}"]`
                        : at.dataset.act
                          ? `[data-act="${at.dataset.act}"][data-arg="${at.dataset.arg}"]`
                          : ''
                    : '';
                const tops = moved
                    ? []
                    : ['.layout__body', '.sheet__panel'].map(q => [q, (app.querySelector(q) || {}).scrollTop || 0]);
                app.innerHTML =
                    APP.view[s.screen](c) +
                    (s.note ? `<p class="toast${s.note.bad ? ' toast--bad' : ''}" role="status">${esc(s.note.text)}</p>` : '') +
                    (s.banner ? `<div class="doc-push">${APP.pushCard(c, s.banner)}</div>` : '');
                tops.forEach(([q, n]) => {
                    const b = app.querySelector(q);
                    if (b) b.scrollTop = n;
                });
                app.querySelectorAll('[data-act]:not(button)').forEach(b => {
                    b.tabIndex = 0;
                });
                if (key) {
                    const b = app.querySelector(key);
                    if (b) b.focus({ preventScroll: true });
                }
                el.querySelector('.doc-device__clock').textContent = s.screen === 'N-01' ? '' : STORE.time();
            });
            if (s.onDraw) s.onDraw();
        };
        s.reset();
        phones.push(s);
        return s;
    };

    const deviceHtml = os => `
        <div class="doc-device doc-device--${os}" data-os="${os}">
            <p class="doc-device__label">${OS[os]}</p>
            <div class="doc-device__frame">
                <div class="doc-device__status">
                    <span class="doc-device__clock"></span>
                    <span class="doc-device__cut"></span>
                    <span class="doc-device__state">
                        <span class="doc-device__signal"></span>
                        <span class="doc-device__battery"></span>
                    </span>
                </div>
                <div class="doc-device__app"></div>
                <div class="doc-device__nav"><span class="doc-device__pill"></span></div>
            </div>
        </div>
    `;
    const attach = (s, els) => {
        s.els = els;
        els.forEach(el => {
            el.phone = s;
        });
        s.draw(true);
    };

    /* ───── 캔버스 그리기 ───── */
    const list = a => `<ul>${a.map(t => `<li class="doc-card__item">${esc(t)}</li>`).join('')}</ul>`;
    const card = s => `
        <aside class="doc-card">
            <h3 class="doc-card__name">${esc(s.name)}</h3>
            <p class="doc-card__path">${s.path}</p>
            <h4 class="doc-card__sub">기능</h4>
            ${list(s.features)}
            <h4 class="doc-card__sub">규칙</h4>
            ${list(s.rules)}${
                s.api.length
                    ? `
                          <h4 class="doc-card__sub">API</h4>
                          ${s.api.map(([r, d]) => `<p class="doc-card__api"><span class="doc-card__route">${esc(r)}</span><br>${esc(d)}</p>`).join('')}
                      `
                    : ''
            }${
                s.moves.length
                    ? `
                          <h4 class="doc-card__sub">화면 이동</h4>
                          ${s.moves
                              .map(([b, to, memo]) =>
                                  to
                                      ? `
                                            <button type="button" class="doc-card__move" data-go="${to}">
                                                ${b}:
                                                <span class="doc-no">${to}</span>
                                                ${byId[to].name}${memo ? ` (${memo})` : ''}
                                            </button>
                                        `
                                      : `<p class="doc-card__move">${b}: ${memo}</p>`
                              )
                              .join('')}
                      `
                    : ''
            }
        </aside>
    `;
    const board = id => {
        const s = byId[id];
        return `
            <article class="doc-screen" data-screen="${id}">
                <header class="doc-screen__head">
                    <h3 class="doc-screen__title">
                        <span class="doc-no">${id}</span>
                        ${esc(s.name)}
                    </h3>
                    <p class="doc-screen__same">두 기종이 함께 움직입니다</p>
                    <p class="doc-screen__now"></p>
                    <button type="button" class="doc-screen__home" data-home>이 화면으로 되돌리기</button>
                </header>
                <div class="doc-screen__body">${deviceHtml('android')}${deviceHtml('ios')}${card(s)}</div>
            </article>
        `;
    };

    $('#world').innerHTML =
        `<section class="doc-intro">
            <div class="doc-intro__main">
            <h1 class="doc-intro__title">
            ${SPEC.title}</h1>
            <p class="doc-intro__text">
            ${SPEC.overview}</p></div>
            <div class="doc-intro__side">
            <h2 class="doc-intro__sub">주문 하나가 지나가는 순서</h2><ol class="doc-intro__list">
            ${SPEC.flow
                .map(
                    ([id, t], i) => `
                    <li>
                        <button type="button" class="doc-intro__item" data-go="${id}">
                            <span>${i + 1}.</span>
                            <span class="doc-no">${id}</span>
                            ${t}
                        </button>
                    </li>
                `
                )
                .join('')}</ol></div></section>` +
        SPEC.groups
            .map(
                g => `
                    <section class="doc-group" data-group="${g.id}">
                        <h2 class="doc-group__title">${g.name}</h2>
                        <p class="doc-group__text">${g.text}</p>
                        ${g.rows.map(r => `<div class="doc-group__row">${r.map(board).join('')}</div>`).join('')}
                    </section>
                `
            )
            .join('');

    SPEC.screens.forEach(({ id, group }) => {
        const el = $(`[data-screen="${id}"]`),
            [uid, p] = START[id] || [OWNER[group] || null],
            s = phone(uid, id, p);
        s.onDraw = () => {
            const away = s.screen !== id || s.uid !== s.start.uid;
            el.classList.toggle('is-away', away);
            el.querySelector('.doc-screen__now').textContent = away ? `지금 ${s.screen} ${byId[s.screen].name}` : '';
        };
        el.phone = s;
        attach(s, [...el.querySelectorAll('.doc-device')]);
    });

    /* ───── 진행 방향 점선 ───── */
    const NS = 'http://www.w3.org/2000/svg',
        world = $('#world');
    const svg = document.createElementNS(NS, 'svg');
    svg.classList.add('doc-edges');
    svg.innerHTML = `
        <defs>
            ${['move', 'order', 'hot']
                .map(
                    k => `
                        <marker
                            id="arrow-${k}"
                            class="doc-arrow doc-arrow--${k}"
                            viewBox="0 0 10 10"
                            refX="9"
                            refY="5"
                            markerWidth="9"
                            markerHeight="9"
                            orient="auto"
                        >
                            <path d="M0 0L10 5L0 10z" />
                        </marker>
                    `
                )
                .join('')}
        </defs>
        <g></g>
    `;
    world.prepend(svg);
    const layer = svg.querySelector('g');
    const edges = [];
    const isBack = label => /^(뒤로|취소|요청 취소)$/.test(label);
    SPEC.screens.forEach(s =>
        s.moves.forEach(([name, to, memo]) => {
            const label = memo && s.moves.filter(m => m[0] === name).length > 1 ? `${name}(${memo})` : name;
            if (!to || isBack(label)) return;
            const same = edges.find(e => e.from === s.id && e.to === to);
            if (same) same.label += `, ${label}`;
            else edges.push({ kind: 'move', from: s.id, to, label });
        })
    );
    SPEC.flow.slice(0, -1).forEach(([from, label], i) => {
        const to = SPEC.flow[i + 1][0];
        edges.push({ kind: 'order', from, to, label: `${i + 1}. ${label}` });
    });

    const DIR = { l: [-1, 0], r: [1, 0], t: [0, -1], b: [0, 1] };
    const drawEdges = () => {
        const o = world.getBoundingClientRect(),
            box = {};
        SPEC.screens.forEach(({ id }) => {
            const r = $(`[data-screen="${id}"]`).getBoundingClientRect();
            box[id] = { x: (r.left - o.left) / z, y: (r.top - o.top) / z, w: r.width / z, h: r.height / z };
        });
        const slots = {};
        edges.forEach(e => {
            const a = box[e.from],
                b = box[e.to],
                level = Math.abs(a.y - b.y) < 60;
            [e.sa, e.sb] = level ? (b.x > a.x ? ['r', 'l'] : ['l', 'r']) : b.y > a.y ? ['b', 't'] : ['t', 'b'];
            /* 같은 줄에서 한 칸 넘게 건너가면 위쪽으로 돌아간다 */
            if (level && Math.abs(a.x - b.x) > a.w * 1.7) e.sa = e.sb = 't';
            const add = (id, side, end, other) => {
                (slots[id + side] = slots[id + side] || []).push({
                    e,
                    end,
                    box: box[id],
                    side,
                    along: 'lr'.includes(side) ? other.y : other.x
                });
            };
            add(e.from, e.sa, 'p', b);
            add(e.to, e.sb, 'q', a);
        });
        Object.values(slots).forEach(items => {
            items.sort((m, n) => m.along - n.along);
            items.forEach((m, i) => {
                const f = 0.12 + (0.76 * (i + 1)) / (items.length + 1),
                    r = m.box;
                m.e[m.end] = {
                    l: [r.x, r.y + r.h * f],
                    r: [r.x + r.w, r.y + r.h * f],
                    t: [r.x + r.w * f, r.y],
                    b: [r.x + r.w * f, r.y + r.h]
                }[m.side];
            });
        });
        layer.replaceChildren();
        edges.forEach(e => {
            const [x0, y0] = e.p,
                [x3, y3] = e.q,
                k = Math.max(70, Math.min(Math.hypot(x3 - x0, y3 - y0) * 0.4, 420));
            const x1 = x0 + DIR[e.sa][0] * k,
                y1 = y0 + DIR[e.sa][1] * k,
                x2 = x3 + DIR[e.sb][0] * k,
                y2 = y3 + DIR[e.sb][1] * k;
            const g = document.createElementNS(NS, 'g'),
                path = document.createElementNS(NS, 'path'),
                text = document.createElementNS(NS, 'text');
            g.setAttribute('class', `doc-edge doc-edge--${e.kind}`);
            path.setAttribute('d', `M${x0},${y0} C${x1},${y1} ${x2},${y2} ${x3},${y3}`);
            g.append(path);
            layer.append(g);
            /* 이름은 나가는 쪽 빈 자리에 둔다 */
            const len = path.getTotalLength(),
                side = 'lr'.includes(e.sa),
                at = path.getPointAtLength(Math.min(len / 2, side ? 150 : 46));
            text.setAttribute('x', at.x);
            text.setAttribute('y', at.y + (side ? -10 : 8));
            text.textContent = e.label;
            g.append(text);
            e.g = g;
            e.path = path;
        });
        mark(hot);
    };
    let hot = null;
    const mark = id => {
        hot = id;
        svg.classList.toggle('is-hot', !!id);
        $$('.doc-screen.is-next').forEach(b => b.classList.remove('is-next'));
        edges.forEach(e => {
            const on = !!id && e.from === id;
            e.g.classList.toggle('is-hot', on);
            e.path.setAttribute('marker-end', `url(#arrow-${on ? 'hot' : e.kind})`);
            if (on) {
                layer.append(e.g);
                $(`[data-screen="${e.to}"]`).classList.add('is-next');
            }
        });
        $$('.doc-side__item').forEach(b => b.classList.toggle('is-hot', b.dataset.go === id));
    };

    /* 선 색상 안내: 마우스를 올리면 그 선만, 누르면 고정 */
    let kept = '';
    const only = kind => ['move', 'order'].forEach(k => svg.classList.toggle('is-kind-' + k, k === kind));
    $$('#legend [data-kind]').forEach(b => {
        b.onmouseenter = () => only(b.dataset.kind);
        b.onmouseleave = () => only(kept);
        b.onclick = () => {
            kept = kept === b.dataset.kind ? '' : b.dataset.kind;
            only(kept);
            $$('#legend [data-kind]').forEach(o => {
                o.classList.toggle('is-selected', o.dataset.kind === kept);
                o.setAttribute('aria-pressed', o.dataset.kind === kept);
            });
        };
    });

    $('#legend').addEventListener('pointerdown', e => e.stopPropagation());

    /* ───── 왼쪽 화면 목록 ───── */
    const count = id => new Set(edges.filter(e => e.from === id).map(e => e.to)).size;
    $('#side').innerHTML = SPEC.groups
        .map(
            g => `
                <h2 class="doc-side__title">${g.name}</h2>
                ${SPEC.screens
                    .filter(s => s.group === g.id)
                    .map(
                        s => `
                            <button type="button" class="doc-side__item" data-go="${s.id}">
                                <span class="doc-no">${s.id}</span>
                                <span class="doc-side__name">${esc(s.name)}</span>
                                <span class="doc-side__count" title="이어지는 화면 수">${count(s.id) || ''}</span>
                            </button>
                        `
                    )
                    .join('')}
            `
        )
        .join('');
    $('#pick').innerHTML =
        '<option value="">화면 선택</option>' +
        SPEC.groups
            .map(
                g => `
                    <optgroup label="${g.name}">
                        ${SPEC.screens
                            .filter(s => s.group === g.id)
                            .map(s => `<option value="${s.id}">${s.id} ${esc(s.name)}</option>`)
                            .join('')}
                    </optgroup>
                `
            )
            .join('');
    $('#side').addEventListener('mouseover', e => {
        const b = e.target.closest('[data-go]');
        mark(b ? b.dataset.go : null);
    });

    $('#side').addEventListener('mouseleave', () => mark(null));
    $('#side').addEventListener('click', e => {
        const b = e.target.closest('[data-go]');
        if (b) focus(b.dataset.go);
    });
    world.addEventListener('mouseover', e => {
        const h = e.target.closest('.doc-screen__head');
        const id = h ? h.parentElement.dataset.screen : null;
        if (id !== hot) mark(id);
    });

    /* ───── 이동 · 확대 ───── */
    const view = $('#view');
    let x = 0,
        y = 0,
        z = 1;
    let near = false; /* 크게 보기로 넘어갈 때 안내를 접고, 돌아오면 편다 */
    const paint = () => {
        if (near !== z >= 0.65) {
            near = !near;
            $('#legend').open = !near;
        }
        world.style.transform = `translate(${x}px, ${y}px) scale(${z})`;
        /* 확대해도 선과 이름은 화면에서 같은 크기, 50%부터 흐려져 65%에서 사라진다 */ const show = Math.max(
                0,
                Math.min(1, (0.65 - z) / 0.15)
            ),
            /* 35%부터 회색 선이 흐려져 20%에서 사라진다 */ far = Math.max(0, Math.min(1, (z - 0.2) / 0.15));
        svg.style.setProperty('--edge', `${0.8 / z}px`);
        svg.style.setProperty('--label', `${Math.min(24, 13 / z)}px`);
        svg.style.setProperty('--fade', 0.4 * show * far);
        svg.style.setProperty('--fade-order', 0.4 * show);
        svg.style.setProperty('--name', show * far);
        $('#zoom').textContent = Math.round(z * 100) + '%';
    };

    const local = (cx, cy) => {
        const r = view.getBoundingClientRect();
        return [cx - r.left, cy - r.top];
    };

    const zoomAt = (nz, cx, cy) => {
        [cx, cy] = local(cx, cy);
        nz = Math.min(2, Math.max(0.04, nz));
        x = cx - ((cx - x) * nz) / z;
        y = cy - ((cy - y) * nz) / z;
        z = nz;
        paint();
    };

    const middle = () => {
        const r = view.getBoundingClientRect();
        return [r.left + r.width / 2, r.top + r.height / 2];
    };

    const fit = (el, max = 1) => {
        const r = el.getBoundingClientRect(),
            v = view.getBoundingClientRect(),
            w = r.width / z,
            h = r.height / z,
            lx = (r.left - v.left - x) / z,
            ly = (r.top - v.top - y) / z;
        z = Math.min(max, (v.width - 40) / w, (v.height - 40) / h);
        x = (v.width - w * z) / 2 - lx * z;
        y = (v.height - h * z) / 2 - ly * z;
        paint();
    };

    const focus = id => {
        const el = $(`[data-screen="${id}"]`);
        if (!el) return;
        fit(el);
        $('#pick').value = id;
        history.replaceState(null, '', '#' + id);
    };

    const all = () => {
        fit(world);
        $('#pick').value = '';
    };

    let hand = false,
        space = false,
        drag = null,
        moved = false,
        pinch = 0;
    const points = new Map();
    view.addEventListener('pointerdown', e => {
        moved = false;
        const free = hand || space;
        if (!free && e.target.closest('input, textarea, select, [data-sign]') && z >= 0.3) return;
        points.set(e.pointerId, e);
        if (points.size === 2) {
            const [a, b] = [...points.values()];
            pinch = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
            drag = null;
            return;
        }
        if (e.target.closest('.doc-card') && !free && e.pointerType === 'mouse') return;
        drag = { px: e.clientX, py: e.clientY, x, y };
    });
    addEventListener('pointermove', e => {
        if (points.has(e.pointerId)) points.set(e.pointerId, e);
        if (points.size === 2) {
            const [a, b] = [...points.values()],
                d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
            if (pinch) zoomAt((z * d) / pinch, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
            pinch = d;
            moved = true;
            return;
        }
        if (!drag) return;
        const dx = e.clientX - drag.px,
            dy = e.clientY - drag.py;
        if (!moved && Math.hypot(dx, dy) < 5) return;
        moved = true;
        view.classList.add('is-dragging');
        x = drag.x + dx;
        y = drag.y + dy;
        paint();
    });

    const drop = e => {
        points.delete(e.pointerId);
        drag = null;
        pinch = 0;
        view.classList.remove('is-dragging');
    };
    addEventListener('pointerup', drop);
    addEventListener('pointercancel', drop);
    view.addEventListener(
        'wheel',
        e => {
            const body = e.target.closest('.sheet__panel, .layout__body');
            if (body && !e.ctrlKey && !e.metaKey && !e.shiftKey && body.scrollHeight > body.clientHeight + 1 && z >= 0.3) return;
            e.preventDefault();
            if (e.ctrlKey || e.metaKey) zoomAt(z * Math.exp(-e.deltaY * 0.003), e.clientX, e.clientY);
            else {
                x -= e.shiftKey ? e.deltaY : e.deltaX;
                y -= e.shiftKey ? 0 : e.deltaY;
                paint();
            }
        },
        { passive: false }
    );
    /* 끌었거나 손 도구일 때, 너무 작게 보일 때는 휴대폰을 누르지 않는다 */
    view.addEventListener(
        'click',
        e => {
            const s = e.target.closest('[data-screen]');
            if (moved || hand || space) {
                e.stopPropagation();
                e.preventDefault();
                return;
            }
            const home = e.target.closest('[data-home]');
            if (home) {
                s.phone.reset();
                s.phone.draw(true);
                return;
            }
            const t = e.target.closest('[data-go]');
            if (t) return focus(t.dataset.go);
            if (s && z < 0.3) {
                e.stopPropagation();
                e.preventDefault();
                focus(s.dataset.screen);
            }
        },
        true
    );
    view.addEventListener('dblclick', e => {
        const s = e.target.closest('[data-screen]');
        if (s && !e.target.closest('.doc-device__app, .doc-card, button')) focus(s.dataset.screen);
    });

    /* ───── 휴대폰 안의 조작 ───── */
    const phoneOf = t => {
        const d = t.closest('.doc-device');
        return d && t.closest('.doc-device__app') ? d.phone : null;
    };

    const press = t => {
        const b = t.closest('[data-act]'),
            s = b && phoneOf(b);
        if (!s) return;
        APP.act[b.dataset.act](s, ...b.dataset.arg.split('|'));
    };
    document.addEventListener('click', e => press(e.target));
    document.addEventListener('keydown', e => {
        const s = phoneOf(e.target);
        if (!s || e.key !== 'Enter' || e.isComposing) return;
        if (e.target.matches('[data-act]:not(button)')) press(e.target);
        if (e.target.matches('input') && ['C-01', 'C-02'].includes(s.screen))
            APP.act[s.screen === 'C-01' ? 'login' : 'connect'](s);
    });

    const typed = e => {
        const t = e.target,
            s = t.dataset && t.dataset.f && phoneOf(t);
        if (!s) return;
        if (t.hasAttribute('data-num')) t.value = t.value.replace(/\D/g, '').slice(0, 5);
        if (t.hasAttribute('data-code')) t.value = t.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
        s.f[t.dataset.f] = t.value;
        s.f.err = '';
        s.els.forEach(el => {
            el.querySelectorAll('.is-error').forEach(b => b.classList.remove('is-error'));
            el.querySelectorAll(`[data-f="${t.dataset.f}"]`).forEach(b => {
                if (b !== t) b.value = t.value;
            });
        });
    };
    document.addEventListener('input', typed);
    document.addEventListener('change', typed);

    /* 서명 */
    let pen = null;
    document.addEventListener('pointerdown', e => {
        const pad = e.target.closest('[data-sign]');
        if (!pad || hand || space) return;
        e.preventDefault();
        const s = phoneOf(pad);
        pen = { s, pad, d: s.f.sign || '', id: e.pointerId };
        write(e, 'M');
    });

    const write = (e, cmd) => {
        const r = pen.pad.querySelector('svg').getBoundingClientRect();
        pen.d += `${cmd}${(((e.clientX - r.left) * 300) / r.width).toFixed(1)} ${(((e.clientY - r.top) * 110) / r.height).toFixed(1)}`;
        pen.pad.querySelector('path').setAttribute('d', pen.d);
    };
    addEventListener('pointermove', e => {
        if (pen && pen.id === e.pointerId) {
            write(e, 'L');
            pen.wrote = true;
        }
    });
    addEventListener('pointerup', () => {
        if (!pen) return;
        const { s, d, wrote } = pen;
        pen = null;
        if (wrote) s.f.sign = d;
        s.draw();
    });

    /* ───── 눌러 보기: 공장 · 배송자 · 업체의 휴대폰 세 대 ───── */
    const box = $('#try'),
        ROLES = [
            ['공장', 'u1', 'F-01'],
            ['배송자', 'u3', 'D-01'],
            ['업체', 'u2', 'P-01']
        ];
    let os = 'both';
    const trio = ROLES.map(([name, uid, screen]) => {
        const s = phone(uid, screen);
        s.name = name;
        return s;
    });

    const stage = $('#tryStage');
    const buildTry = () => {
        stage.innerHTML = trio
            .map(
                (s, i) => `
                    <section class="doc-try__phone">
                        <header class="doc-try__head">
                            <h2 class="doc-try__role">${s.name}</h2>
                            <p class="doc-try__now"></p>
                        </header>
                        ${deviceHtml(os === 'both' ? ['android', 'android', 'ios'][i] : os)}
                    </section>
                `
            )
            .join('');
        [...stage.children].forEach((el, i) => {
            const s = trio[i];
            s.onDraw = () => {
                el.querySelector('.doc-try__now').textContent =
                    `${s.uid ? STORE.get.user(s.uid).name + ', ' : ''}${s.screen} ${byId[s.screen].name}`;
            };
            attach(s, [el.querySelector('.doc-device')]);
        });
        sizeTry();
    };

    const sizeTry = () => {
        const w = innerWidth,
            h = innerHeight - 70;
        stage.style.zoom = w < 900 ? Math.min(1, (w - 24) / 420) : Math.max(0.5, Math.min(1, h / 960, (w - 40) / 1370));
    };

    const open = () => {
        buildTry();
        box.classList.add('is-open');
    };

    const close = () => {
        box.classList.remove('is-open');
    };

    $('#tryOpen').onclick = open;
    $('#tryClose').onclick = close;
    addEventListener('resize', sizeTry);

    /* 길 안내 중인 휴대폰의 위치를 옮긴다(예시 이동). 보이지 않는 휴대폰은 건너뛴다 */
    setInterval(
        () =>
            phones.forEach(s => {
                if (s.screen === 'D-02-1' && s.f.nav && s.els.some(el => el.offsetWidth)) APP.move(s);
            }),
        120
    );

    STORE.onChange(() => phones.forEach(s => s.draw()));
    STORE.onPush(p =>
        trio.filter(s => s.uid === p.user && s.els.length && box.classList.contains('is-open')).forEach(s => s.push(p))
    );

    const resetAll = () => {
        phones.forEach(s => {
            s.uid = null;
            s.screen = 'C-01';
            s.f = {};
        });
        STORE.reset();
        phones.forEach(s => {
            s.reset();
            s.draw(true);
        });
        $('#tryMonth').disabled = false;
    };

    $$('[data-reset]').forEach(b => {
        b.onclick = resetAll;
    });

    $('#tryMonth').onclick = e => {
        STORE.call('nextMonth');
        e.target.disabled = true;
        trio[0].toast('1월 1일이 되었습니다. 12월 정산서를 발행할 수 있습니다');
    };

    /* ───── 위쪽 버튼 ───── */
    const pressed = (sel, on) =>
        $$(sel).forEach(b => {
            const v = on(b);
            b.classList.toggle('is-selected', v);
            b.setAttribute('aria-pressed', v);
        });
    const setOs = v => {
        os = v;
        document.body.classList.remove('is-only-ios', 'is-only-android');
        if (v !== 'both') document.body.classList.add('is-only-' + v);
        pressed('[data-os-set]', b => b.dataset.osSet === v);
        drawEdges();
        const id = $('#pick').value;
        if (id) focus(id);
    };

    const setTheme = t => {
        document.documentElement.dataset.theme = t;
        saved.set('hl-theme', t);
        pressed('[data-theme-set]', b => b.dataset.themeSet === t);
    };

    $$('[data-os-set]').forEach(b => {
        b.onclick = () => setOs(b.dataset.osSet);
    });

    $$('[data-theme-set]').forEach(b => {
        b.onclick = () => setTheme(b.dataset.themeSet);
    });

    $('#hand').onclick = () => {
        hand = !hand;
        pressed('#hand', () => hand);
    };

    $('#lines').onclick = () => {
        const on = !world.classList.toggle('is-plain');
        $('#legend').hidden = !on;
        pressed('#lines', () => on);
    };

    $('#all').onclick = all;
    $('#zoom').onclick = () => zoomAt(1, ...middle());
    $('#pick').onchange = e => (e.target.value ? focus(e.target.value) : all());
    addEventListener('keydown', e => {
        if (e.key === 'Escape' && box.classList.contains('is-open')) return close();
        if (e.target.closest('select, input, textarea') || box.classList.contains('is-open')) return;
        if (e.key === '1') all();
        if (e.key === '0') zoomAt(1, ...middle());
        if (e.key === ' ' && !e.target.closest('button, [data-act]')) {
            e.preventDefault();
            space = true;
        }
    });
    addEventListener('keyup', e => {
        if (e.key === ' ') space = false;
    });

    setTheme(saved.get('hl-theme') === 'dark' ? 'dark' : 'light');
    setOs('both');
    pressed('#lines', () => true);
    const start = () => {
        drawEdges();
        const id = decodeURIComponent(location.hash.slice(1));
        if (byId[id]) return focus(id);
        /* 첫 줄의 두 화면과 점선이 보이는 크기로 연다 */ const g = $('.doc-group').getBoundingClientRect(),
            v = view.getBoundingClientRect(),
            left = (g.left - v.left - x) / z,
            up = (g.top - v.top - y) / z;
        z = Math.max(0.16, Math.min(0.48, (v.width - 60) / 2780));
        x = 30 - left * z;
        y = 24 - up * z;
        paint();
    };
    start();
    if (document.fonts) document.fonts.ready.then(start);
})();
