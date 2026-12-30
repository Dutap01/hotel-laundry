/* 화면명세서와 디자인가이드가 함께 쓰는 것: 라이트 · 다크, 화면을 열어 둘 상태, 화면 그리기 */
(function () {
    const { APP } = window;
    const $ = s => document.querySelector(s),
        $$ = s => [...document.querySelectorAll(s)];
    const esc = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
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

    /* 화면을 [회원, 대상]으로 한 번 그린 HTML */
    const render = (id, f) => {
        const group = { C: 'common', N: 'common', F: 'factory', D: 'driver', P: 'partner' }[id[0]],
            [uid, p] = START[id] || [OWNER[group] || null],
            c = { uid, p, os: 'android', gps: 'on', past: [], screen: id };
        c.f = { ...(APP.init[id] ? APP.init[id](c) : {}), ...f };
        return APP.view[id](c);
    };
    /* HTML 에서 부품 하나를 떼어 낸다 */
    const pick = (html, selector) => {
        const box = document.createElement('div');
        box.innerHTML = html;
        return box.querySelector(selector).outerHTML;
    };
    const from = (id, selector, f) => pick(render(id, f), selector);

    const pressed = (sel, on) =>
        $$(sel).forEach(b => {
            const v = on(b);
            b.classList.toggle('is-selected', v);
            b.setAttribute('aria-pressed', v);
        });
    const setTheme = t => {
        document.documentElement.dataset.theme = t;
        saved.set('hl-theme', t);
        pressed('[data-theme-set]', b => b.dataset.themeSet === t);
    };
    $$('[data-theme-set]').forEach(b => {
        b.onclick = () => setTheme(b.dataset.themeSet);
    });
    setTheme(saved.get('hl-theme') === 'dark' ? 'dark' : 'light');

    window.DOC = { $, $$, esc, START, OWNER, render, pick, from, pressed };
})();
