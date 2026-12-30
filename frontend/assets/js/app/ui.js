/* 여러 역할이 함께 쓰는 부품(버튼, 입력 칸, 표, 사진 …)과 값. 모양은 css/style.css 에 있다 */
(function () {
    const T = window.STORE;
    const { STAGE, LABEL, get } = T;

    const e = t =>
        String(t == null ? '' : t).replace(/[&<>"]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[x]);
    const won = n => n.toLocaleString('ko-KR') + '원',
        num = n => n.toLocaleString('ko-KR');
    const P = {
        home: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>',
        list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
        people: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6M16 5a3.5 3.5 0 010 6.500M18 14.500c2 .800 3 2.500 3 5.500"/>',
        bill: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
        user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>',
        truck: '<path d="M2 6h12v11H2zM14 10h4l4 4v3h-8z"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
        plus: '<path d="M12 5v14M5 12h14"/>',
        minus: '<path d="M5 12h14"/>',
        back: '<path d="M20 12H4M10 6l-6 6 6 6"/>',
        chevron: '<path d="M15 5l-7 7 7 7"/>',
        down: '<path d="M5 9l7 7 7-7"/>',
        up: '<path d="M5 15l7-7 7 7"/>',
        next: '<path d="M9 5l7 7-7 7"/>',
        check: '<path d="M5 12.500l5 5L19 7"/>',
        close: '<path d="M6 6l12 12M18 6L6 18"/>',
        phone: '<path d="M5 3h4l2 5-2.500 2a12 12 0 005.500 5.500l2-2.500 5 2v4c0 1-1 2-2 2C10 21 3 14 3 5c0-1 1-2 2-2z"/>',
        camera: '<path d="M4 7h4l2-3h4l2 3h4v13H4z"/><circle cx="12" cy="13" r="4"/>',
        alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
        share: '<path d="M12 15V3M8 7l4-4 4 4M5 12v9h14v-9"/>',
        clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
        left: '<path d="M18 20V11H6M10 6l-5 5 5 5"/>',
        right: '<path d="M6 20V11h12M14 6l5 5-5 5"/>',
        straight: '<path d="M12 21V4M6 10l6-6 6 6"/>',
        towel: '<path d="M5 4h14v16H5zM5 14h14M5 17h14"/>',
        refresh: '<path d="M20 11a8 8 0 10-2 6M20 5v6h-6"/>'
    };

    /* ───── 부품 ───── */
    const icon = (n, size) =>
        `<svg class="icon${size ? ' icon--' + size : ''}" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
    const on = (act, ...arg) => (act ? ` data-act="${act}" data-arg="${e(arg.join('|'))}"` : '');
    const to = (id, p) => on('go', id, p == null ? '' : p);
    const btn = (label, at, mod = '') => `<button type="button" class="btn ${mod}"${at || ''}>${label}</button>`;
    const chip = (t, mod) => `<span class="chip${mod ? ' chip--' + mod : ''}">${t}</span>`;
    const top = (c, title) => `
        <header class="topbar${c.os === 'ios' ? ' topbar--ios' : ''}">
            <button type="button" class="topbar__btn" aria-label="뒤로" ${on('back')}>
                ${icon(c.os === 'ios' ? 'chevron' : 'back')}
            </button>
            <h2 class="topbar__title">${e(title)}</h2>
            <span class="topbar__btn"></span>
        </header>
    `;
    const root = title => `<header class="topbar topbar--root"><h2 class="topbar__title">${e(title)}</h2></header>`;
    const TABS = {
        F: [
            ['home', '홈', 'F-01'],
            ['list', '주문', 'F-03'],
            ['people', '파트너', 'F-02'],
            ['bill', '정산', 'F-05'],
            ['user', '마이', 'C-03']
        ],
        D: [
            ['truck', '오늘', 'D-01'],
            ['user', '마이', 'C-03']
        ],
        P: [
            ['home', '홈', 'P-01'],
            ['plus', '요청', 'P-02'],
            ['bill', '정산', 'P-04'],
            ['user', '마이', 'C-03']
        ]
    };

    const tabs = (role, now) => `
        <nav class="tabbar">
            ${TABS[role]
                .map(
                    ([i, t, id]) => `
                        <button type="button" class="tabbar__item${id === now ? ' is-selected' : ''}" ${on('tab', id)}>
                            ${icon(i)}${t}
                        </button>
                    `
                )
                .join('')}
        </nav>
    `;
    const page = (head, body, foot = '', over = '') =>
        `<div class="layout">${head}<div class="layout__body">${body}</div>${foot}${over}</div>`;
    const foot = html => `<div class="layout__foot">${html}</div>`;
    const sheet = html => `<div class="sheet"><div class="sheet__panel">${html}</div></div>`;
    /* 확인 창: 제목, 내용, 버튼 */
    const dialog = (title, body, buttons) =>
        sheet(`<h3 class="sheet__title">${title}</h3>${body}<div class="sheet__actions">${buttons}</div>`);
    const stripe = (o, act) => {
        const [done, now] = STAGE[o.status];
        return `
            <div class="stripe">
                ${['수거', '세탁', '배송', '검수']
                    .map(
                        (t, i) => `
                            <span
                                class="stripe__step${i < done ? ' is-filled' : i === now ? (act ? ' is-waiting' : ' is-current') : ''}"
                            >
                                ${t}
                            </span>
                        `
                    )
                    .join('')}
            </div>
        `;
    };

    const ticket = o => `
        <article class="ticket${o.action ? ' ticket--action' : ''}${o.done ? ' is-finished' : ''}" ${o.at || ''}>
            <div class="ticket__head">
                ${o.no ? `<span class="ticket__order">${o.no}</span>` : ''}
                <div class="ticket__text">
                    <h3 class="ticket__name">${e(o.name)}</h3>
                    <p class="ticket__meta">${e(o.meta)}</p>
                </div>
                ${o.chip || ''}
            </div>
            ${o.stripe || ''}${o.foot ? `<div class="ticket__foot">${o.foot}</div>` : ''}
        </article>
    `;
    const row = (name, sub, value = '', at = '') => `
        <div class="row" ${at}>
            <div class="row__text">
                <p class="row__name">${e(name)}</p>
                ${sub ? `<p class="row__sub">${e(sub)}</p>` : ''}
            </div>
            ${value}
        </div>
    `;
    const val = t => `<span class="row__value">${t}</span>`,
        more = () => icon('next', 'small');
    const input = (c, key, label, o = {}) => `
        <label class="field${c.f.err === key ? ' is-error' : ''}">
            <span class="field__label">${label}</span>
            ${
                o.area
                    ? `
                          <textarea class="field__input field__area" data-f="${key}" rows="3" placeholder="${e(o.hint)}">
${e(c.f[key])}</textarea>
                      `
                    : `
                          <input
                              class="field__input"
                              data-f="${key}"
                              type="${o.type || 'text'}"
                              inputmode="${o.mode || 'text'}"
                              placeholder="${e(o.hint)}"
                              value="${e(c.f[key])}"
                              autocomplete="off"
                              ${o.code ? 'data-code maxlength="9" autocapitalize="characters"' : ''}
                          />
                      `
            }
        </label>
    `;
    const choose = (c, key, label, list) => `
        <label class="field">
            <span class="field__label">${label}</span>
            <select class="field__input" data-f="${key}">
                ${list.map(t => `<option${c.f[key] === t ? ' selected' : ''}>${t}</option>`).join('')}
            </select>
        </label>
    `;
    const count = (c, key) => `
        <div class="count">
            <button type="button" class="count__btn" aria-label="줄이기" ${on('step', key, -1)}>${icon('minus', 'small')}</button>
            <input class="count__num" data-f="${key}" data-num inputmode="numeric" aria-label="수량" value="${c.f[key] || 0}" />
            <button type="button" class="count__btn" aria-label="늘리기" ${on('step', key, 1)}>${icon('plus', 'small')}</button>
        </div>
    `;
    /* 기사 상태 표시 */
    const DUTY = {
        FREE: ['대기 중', 'done'],
        BUSY: ['일감 있음'],
        RUN: ['배송 중'],
        REST: ['휴식'],
        OFF: ['퇴근'],
        ISSUE: ['이슈 발생', 'action']
    };
    const dutyChip = d => chip(...DUTY[d.state]);
    const option = (name, sub, sel, at, side = '') => `
        <button type="button" class="option${sel ? ' is-selected' : ''}" aria-pressed="${!!sel}" ${at}>
            <span class="option__text">
                <span class="option__name">${e(name)}</span>
                <br />
                <span class="option__sub">${e(sub)}</span>
            </span>
            ${side}
            <span class="option__mark">${icon('check')}</span>
        </button>
    `;
    const segment = (c, key, items) => `
        <div class="segment">
            ${items
                .map(
                    ([v, t]) => `
                        <button
                            type="button"
                            class="segment__item${String(c.f[key]) === String(v) ? ' is-selected' : ''}"
                            ${on('set', key, v)}
                        >
                            ${t}
                        </button>
                    `
                )
                .join('')}
        </div>
    `;
    const panel = (title, html, side = '') =>
        `<section class="panel">${title ? `<h3 class="panel__title">${e(title)}${side}</h3>` : ''}${html}</section>`;
    const table = (heads, rows, total) => `
        <table class="table">
            <thead>
                <tr>${heads.map((h, i) => `<th class="table__head${i ? '' : ' table__first'}">${h}</th>`).join('')}</tr>
            </thead>
            <tbody>
                ${rows
                    .map(
                        r => `
                            <tr>
                                ${r
                                    .map(
                                        (x, i) => `
                                            <td
                                                class="table__cell${i ? '' : ' table__first'}${String(x).startsWith('!') ? ' is-diff' : ''}"
                                            >
                                                ${String(x).replace('!', '')}
                                            </td>
                                        `
                                    )
                                    .join('')}
                            </tr>
                        `
                    )
                    .join('')}
            </tbody>
            ${
                total
                    ? `
                          <tfoot>
                              <tr>
                                  <td class="table__total table__first">${total[0]}</td>
                                  <td class="table__total" colspan="${heads.length - 1}">${total[1]}</td>
                              </tr>
                          </tfoot>
                      `
                    : ''
            }
        </table>
    `;
    const notice = (text, mod = '', i = 'alert') => `
        <div class="notice${mod ? ' notice--' + mod : ''}">
            ${icon(i, 'small')}
            <p class="notice__text">${text}</p>
        </div>
    `;
    const empty = (title, text, button = '') => `
        <div class="empty">
            ${icon('towel', 'large')}
            <h3 class="empty__title">${title}</h3>
            <p class="u-muted">${text}</p>
            ${button}
        </div>
    `;
    const drawing = k =>
        k === 'cart'
            ? '<path d="M24 18v54h72V18M24 46h72"/><circle cx="34" cy="78" r="4"/><circle cx="86" cy="78" r="4"/><rect x="32" y="28" width="26" height="18"/><rect x="62" y="22" width="26" height="24"/><rect x="32" y="54" width="56" height="18"/>'
            : '<rect x="24" y="20" width="72" height="16" rx="7"/><rect x="24" y="37" width="72" height="16" rx="7"/><rect x="24" y="54" width="72" height="16" rx="7"/><path d="M76 20v16M80 20v16M76 37v16M80 37v16M76 54v16M80 54v16"/>';
    const photo = (k, i, edit) => `
        <div class="photos__item">
            <svg class="photos__image" viewBox="0 0 120 90" role="img" aria-label="사진 예시">
                <g fill="none" stroke="currentColor" stroke-width="1.500">${drawing(k)}</g>
            </svg>
            ${
                edit
                    ? `
                          <button type="button" class="photos__remove" aria-label="사진 지우기" ${on('dropPhoto', i)}>
                              ${icon('close', 'small')}
                          </button>
                      `
                    : ''
            }
        </div>
    `;
    const photos = (list, edit) => `
        <div class="photos">
            ${list.map((k, i) => photo(k, i, edit)).join('')}
                ${edit && list.length < 5 ? `<button type="button" class="photos__item photos__add"${on('addPhoto')}>${icon('camera')}사진 추가</button>` : ''}
        </div>
    `;
    const sign = (d, edit) => `
        <div class="sign${edit ? ' sign--edit' : ''}" ${edit ? ' data-sign' : ''}>
            <svg class="sign__line" viewBox="0 0 300 110" role="img" aria-label="서명"><path d="${d || ''}" /></svg>
            ${edit && !d ? '<p class="sign__hint">여기에 손가락으로 서명하세요</p>' : ''}
        </div>
    `;
    /* 배송한 뒤 어떻게 건넸는지 */
    const handover = o =>
        o.handover.how === 'LEFT' ? row('보관 장소에 두었습니다', o.handover.spot) : row('담당자에게 직접 전달했습니다', '');
    /* 승인할 때 받은 업체 담당자의 서명 */
    const signed = o => (o.sign ? panel('인수 서명', sign(o.sign) + `<p class="u-small u-muted">${e(o.signer)}</p>`) : '');
    const steps = o => `
        <ol class="steps">
            ${o.history
                .map(
                    ([t, s]) => `<li class="steps__item">
                <span class="steps__time">${t}</span><span>${e(s)}</span></li>`
                )
                .join('')}
                ${
                    o.status === 'APPROVED' || o.status === 'CANCELED'
                        ? ''
                        : `<li class="steps__item is-next">
                <span class="steps__time">지금</span><span>${LABEL[o.status]}</span></li>`
                }
        </ol>
    `;

    /* ───── 여러 역할이 함께 쓰는 값 ───── */
    const me = c => get.user(c.uid),
        partner = o => T.db.partners[o.partner],
        factory = o => T.db.factories[o.factory];
    const qtyOf = o => (T.sum(o.del) ? o.del : T.sum(o.pick) ? o.pick : o.req);
    const words = q =>
        Object.entries(q)
            .map(([k, n]) => `${get.item(k).name} ${n}`)
            .join(', ');
    const last = o => (o.history[o.history.length - 1] || [''])[0];
    const isPickup = o => ['REQUESTED', 'PICKUP_ASSIGNED'].includes(o.status);
    const fill = (q, pre = 'q.') => Object.fromEntries(Object.entries(q).map(([k, n]) => [pre + k, n]));
    const read = (f, pre = 'q.') =>
        Object.fromEntries(
            Object.entries(f)
                .filter(([k]) => k.startsWith(pre))
                .map(([k, n]) => [k.slice(pre.length), Number(n) || 0])
        );
    const compare = o =>
        Object.keys({ ...o.req, ...o.pick }).map(k => [
            get.item(k).name,
            o.req[k] || 0,
            o.pick[k] == null ? 0 : (o.pick[k] !== (o.req[k] || 0) && !T.sum(o.del) ? '!' : '') + o.pick[k],
            (o.del[k] || 0) !== (o.pick[k] || 0) ? '!' + (o.del[k] || 0) : o.del[k]
        ]);
    /* 회사에 아직 들어가지 못한 직원은 코드 입력이나 승인 대기로 간다 */
    const noOrg = u => u.role !== 'D' && !u.factory && !u.partner;
    /* 직원 코드는 네 자리씩 끊어 보여 준다 */
    const staffCode = t => `${t.slice(0, 4)}-${t.slice(4)}`;
    /* 로그인한 뒤 처음 보여 줄 화면 */
    const homeOf = u => {
        const waits = noOrg(u) ? u.join && u.join.status === 'PENDING' : get.myLinks(u.id, 'PENDING').length;
        if (u.factory) return 'F-01';
        if (!noOrg(u) && get.myLinks(u.id, 'CONNECTED').length) return u.role === 'D' ? 'D-01' : 'P-01';
        return waits ? 'C-02-1' : 'C-02';
    };

    /* 정산 기간. 월별은 한 줄로 보여 주고, 화살표로 한 달씩 넘기거나 달 이름을 눌러 펼쳐 고른다.
       c.f = { month: '2026-12', by: 'month' | 'year', open: 펼침, year: 연도별에서 보는 해, 펼친 달력의 해 } */
    const ym = k => `${k.slice(0, 4)}년 ${Number(k.slice(5))}월`,
        mon = k => `${Number(k.slice(5))}월`;
    const period = k => ({ year: Number(k.slice(0, 4)), month: k, by: 'month', open: '' });
    const periodArrow = (mark, label, at) => `
        <button type="button" class="period__arrow" aria-label="${label}" ${at || 'disabled'}>${icon(mark)}</button>
    `;
    const yearBar = y => {
        const go = n => get.years().includes(n) && on('year', n);
        return `
            <div class="period__bar">
                ${periodArrow('chevron', '이전 연도', go(y - 1))}
                <p class="period__name">${y}년</p>
                ${periodArrow('next', '다음 연도', go(y + 1))}
            </div>
        `;
    };
    const monthBar = f => {
        const all = get.years().flatMap(get.months),
            at = all.indexOf(f.month),
            go = k => k && on('month', k);
        return `
            <div class="period__bar">
                ${periodArrow('chevron', '이전 달', go(all[at - 1]))}
                <button type="button" class="period__name" aria-expanded="${!!f.open}" ${on('openMonths')}>
                    ${ym(f.month)}${icon(f.open ? 'up' : 'down', 'small')}
                </button>
                ${periodArrow('next', '다음 달', go(all[at + 1]))}
            </div>
        `;
    };
    const monthGrid = f => {
        const has = get.months(f.year);
        const cells = Array.from({ length: 12 }, (x, i) => {
            const k = `${f.year}-${String(i + 1).padStart(2, '0')}`;
            return `
                <button
                    type="button"
                    class="period__month${k === f.month ? ' is-selected' : ''}"
                    aria-pressed="${k === f.month}"
                    ${has.includes(k) ? on('month', k) : 'disabled'}
                >
                    ${i + 1}월
                </button>
            `;
        });
        return `<div class="period__drop">${yearBar(f.year)}<div class="period__grid">${cells.join('')}</div></div>`;
    };
    const picker = c =>
        segment(c, 'by', [
            ['month', '월별'],
            ['year', '연도별']
        ]) +
        `
            <div class="period">
                ${c.f.by === 'year' ? yearBar(c.f.year) : monthBar(c.f) + (c.f.open ? monthGrid(c.f) : '')}
            </div>
        `;

    const amount = (label, n, sub) => `
        <section class="page-today">
            <p>${label}</p>
            <p class="page-today__num">${won(n)}</p>
            ${sub ? `<p>${sub}</p>` : ''}
        </section>
    `;
    const sumOf = list => list.reduce((n, b) => n + b.total, 0);
    const lines = b =>
        table(
            ['품목', '수량', '단가', '금액'],
            b.lines.map(l => [l.item.name, num(l.qty), num(l.price), num(l.amount)]),
            ['합계', won(b.total)]
        );
    const done = (s, r, text, next) => {
        if (r && r.fail) return s.toast(r.fail, true);
        if (text) s.toast(text);
        if (next) next(r);
    };

    /* view = 화면, init = 화면을 열 때의 입력값, act = 버튼 동작. 역할별 파일이 채운다 */
    window.APP = {
        view: {},
        init: {},
        act: {},
        home: homeOf,
        // prettier-ignore
        ui: {
            ICONS: Object.keys(P),
            /* 화면 틀 */ page, root, top, foot, tabs, panel, dialog,
            /* 부품 */ icon, btn, chip, row, val, more, ticket, stripe, notice, empty, table, steps, handover, signed,
            /* 입력 */ input, choose, option, segment, count, photos, sign,
            /* 버튼 동작 */ on, to, done,
            /* 값 */ e, me, partner, factory, won, num, words, qtyOf, last, isPickup, fill, read, compare,
            /* 회사, 기사 */ homeOf, noOrg, staffCode, dutyChip,
            /* 정산 */ ym, mon, period, picker, amount, sumOf, lines
        }
    };
})();
