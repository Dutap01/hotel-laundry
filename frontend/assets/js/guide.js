/* 디자인가이드 그리기. 내용은 parts.js, 모양은 css 에 있다. 주소 #/항목 으로 옮겨 다니고 #/ 는 첫 화면이다 */
(function () {
    const { PARTS, SPEC, DOC, APP } = window;
    const { $, $$, esc, render } = DOC;
    const root = document.documentElement;

    /* ───── 토큰 값 읽기 ───── */
    const token = name => getComputedStyle(root).getPropertyValue(`--${name}`).trim();
    /* 두 테마의 값을 모두 읽고 원래 테마로 돌려 둔다 */
    const names = [...new Set(PARTS.colors.flatMap(([, list]) => list.map(([n]) => n)))];
    const now = root.dataset.theme;
    const color = Object.fromEntries(
        ['light', 'dark'].map(t => {
            root.dataset.theme = t;
            return [t, Object.fromEntries(names.map(n => [n, token(`color-${n}`)]))];
        })
    );
    root.dataset.theme = now;

    /* 글자와 바탕의 밝기 차이(WCAG). 4.5 이상이면 작은 글자도 읽힌다 */
    const light = hex => {
        const [r, g, b] = [1, 3, 5].map(i => {
            const v = parseInt(hex.slice(i, i + 2), 16) / 255;
            return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const ratio = (a, b) => {
        const [x, y] = [light(a), light(b)].sort((m, n) => n - m);
        return (x + 0.05) / (y + 0.05);
    };

    /* ───── 쓰는 화면 찾기: 모든 화면을 그려 보고 클래스를 찾는다 ───── */
    const screens = SPEC.screens.map(s => {
        const box = document.createElement('div');
        box.innerHTML = render(s.id);
        return { ...s, box };
    });
    const usedIn = block => screens.filter(s => s.box.querySelector(`.${block}`));

    /* ───── 예시 코드: 눌렀을 때의 표시(data-*)와 그림 속은 빼고, 줄을 나눠 보여 준다 ───── */
    const tidy = html => {
        const box = document.createElement('div');
        box.innerHTML = html;
        const one = t => t.trim().replace(/\s+/g, ' ');
        const write = (node, pad) => {
            if (node.nodeType === 3) return node.textContent.trim() ? pad + esc(one(node.textContent)) : '';
            if (node.nodeType !== 1) return '';
            const tag = node.tagName.toLowerCase(),
                attrs = [...node.attributes]
                    .filter(
                        a =>
                            !/^(data-|viewbox$|aria-hidden$|autocomplete$|autocapitalize$|inputmode$)/i.test(a.name) &&
                            (a.value || a.name === 'disabled')
                    )
                    .map(a => (a.value ? ` ${a.name}="${esc(one(a.value))}"` : ` ${a.name}`))
                    .join(''),
                open = `${pad}<${tag}${attrs}>`;
            if (/^(input|br)$/.test(tag)) return open;
            if (tag === 'svg') return `${open}…</svg>`;
            const kids = [...node.childNodes].map(k => write(k, `${pad}    `)).filter(Boolean);
            if (!kids.length) return `${open}</${tag}>`;
            if (kids.length === 1 && !node.children.length) return `${open}${kids[0].trim()}</${tag}>`;
            return [open, ...kids, `${pad}</${tag}>`].join('\n');
        };
        return [...box.childNodes]
            .map(n => write(n, ''))
            .filter(Boolean)
            .join('\n');
    };
    const mark = (name, text) => `<span class="doc-source__${name}">${text}</span>`;
    const paint = code =>
        esc(code)
            .replace(/([\w-]+)="([^"]*)"/g, (_, k, v) => `${mark('name', k)}=${mark('value', `"${v}"`)}`)
            .replace(/(&lt;\/?)([a-z]\w*)/g, (_, a, t) => a + mark('tag', t));

    /* ───── 명세: 그려진 부품에서 값을 재고, 색은 토큰 이름으로 바꿔 적는다 ───── */
    const describe = el => {
        const st = getComputedStyle(el),
            probe = document.createElement('i'),
            clear = v => v === 'rgba(0, 0, 0, 0)',
            rem = v => `${Math.round(parseFloat(v)) / 10}rem`,
            name = (v, first) =>
                [...first, ...names].find(n => {
                    probe.style.color = `var(--color-${n})`;
                    return getComputedStyle(probe).color === v;
                });
        root.append(probe);
        const out = {
            바탕: clear(st.backgroundColor) ? '없음' : name(st.backgroundColor, ['surface', 'primary']),
            글자색: name(st.color, ['ink', 'on-primary']),
            테두리: parseFloat(st.borderTopWidth) ? name(st.borderTopColor, ['line']) : '없음',
            '안쪽 선': st.boxShadow.includes('inset') ? name(st.boxShadow.match(/rgba?\([^)]*\)/)[0], []) : '없음',
            글자: rem(st.fontSize),
            모서리: st.borderTopLeftRadius.includes('%') ? '원' : rem(st.borderTopLeftRadius),
            '최소 높이': parseFloat(st.minHeight) ? rem(st.minHeight) : '',
            '그림 크기': el.tagName === 'svg' ? rem(st.width) : ''
        };
        probe.remove();
        return out;
    };
    const values = (now, base) =>
        Object.entries(now)
            .filter(([k, v]) => v && (base ? v !== base[k] : v !== '없음' && v !== '0rem'))
            .map(([k, v]) => `${k} ${v}`)
            .join(', ');

    /* ───── 조각 ───── */
    const mono = t => `<code class="doc-mono">${t}</code>`;
    const css = n => mono(`--${n}`);
    const sub = t => `<h2 class="doc-guide__sub">${t}</h2>`;
    const table = (head, rows) => `
        <table class="doc-table">
            <thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead>
            <tbody>${rows.map(r => `<tr>${r.map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
    `;
    const rules = list => `
        <ul class="doc-rules">
            ${list
                .map(
                    ([ok, title, text]) => `
                        <li class="doc-rules__item${ok ? '' : ' doc-rules__item--no'}">
                            <p class="doc-rules__mark">${ok ? '이렇게' : '하지 않기'}</p>
                            <p class="doc-rules__name">${title}</p>
                            <p>${text}</p>
                        </li>
                    `
                )
                .join('')}
        </ul>
    `;
    const scale = rows => `<ul class="doc-scale">${rows.map(r => `<li class="doc-scale__item">${r}</li>`).join('')}</ul>`;
    const size = p => ['wide', 'mid', 'tall', 'full'].filter(k => p[k]);

    const demo = (p, [label, html], i) => `
        <figure class="doc-demo" data-demo="${i}">
            <figcaption class="doc-demo__head">
                <span class="doc-demo__name">${label}</span>
                <button type="button" class="doc-demo__btn" data-code aria-expanded="false">코드</button>
                <button type="button" class="doc-demo__btn" data-copy>복사</button>
            </figcaption>
            <div class="doc-demo__stage">
                <div class="doc-demo__box${size(p)
                    .map(k => ` doc-demo__box--${k}`)
                    .join('')}" inert>${html}</div>
            </div>
            <pre class="doc-source" tabindex="0" hidden>${paint(tidy(html))}</pre>
        </figure>
    `;

    /* ───── 토큰 쪽 ───── */
    const colorPage = () =>
        PARTS.colors
            .map(
                ([title, list]) => `
                    ${sub(title)}
                    <ul class="doc-swatches">
                        ${list
                            .map(
                                ([n, use]) => `
                                    <li class="doc-swatches__item">
                                        <span class="doc-swatches__color" data-color="${n}"></span>
                                        <span class="doc-swatches__name">${use}</span>
                                        ${css(`color-${n}`)}
                                        <span class="doc-swatches__value">라이트 ${color.light[n]}</span>
                                        <span class="doc-swatches__value">다크 ${color.dark[n]}</span>
                                    </li>
                                `
                            )
                            .join('')}
                    </ul>
                `
            )
            .join('') +
        sub('글자가 읽히는지') +
        '<p class="doc-guide__text">글자와 바탕의 밝기 차이다. 4.5 이상이면 작은 글자도 읽힌다.</p>' +
        table(
            ['쓰는 곳', '글자', '바탕', '라이트', '다크'],
            PARTS.contrast.map(([fg, bg, use]) => [
                `<span class="doc-table__sample" data-ink="${fg}" data-color="${bg}">${use}</span>`,
                css(`color-${fg}`),
                css(`color-${bg}`),
                ...['light', 'dark'].map(t => {
                    const n = ratio(color[t][fg], color[t][bg]);
                    return n < 4.5 ? `<span class="is-low">${n.toFixed(1)}</span>` : n.toFixed(1);
                })
            ])
        );
    const fontPage = () =>
        sub('크기') +
        scale(
            PARTS.fonts.map(
                ([n, sample, use]) =>
                    `<span class="doc-scale__name">${css(n)} ${token(n)}</span><span class="doc-scale__sample doc-scale__sample--bold" data-size="${n}">${sample}</span><span class="doc-scale__use">${use}</span>`
            )
        ) +
        sub('굵기') +
        scale(
            PARTS.weights.map(
                ([w, use]) =>
                    `<span class="doc-scale__name">${w}</span><span class="doc-scale__sample" data-size="fs-head" data-weight="${w}">수거부터 정산까지</span><span class="doc-scale__use">${use}</span>`
            )
        );
    const spacePage = () =>
        sub('간격') +
        scale(
            PARTS.spaces.map(
                n =>
                    `<span class="doc-scale__name">${css(n)} ${token(n)}</span><span class="doc-scale__bar" data-space="${n}"></span>`
            )
        ) +
        sub('모서리') +
        scale(
            PARTS.radii.map(
                ([n, use]) =>
                    `<span class="doc-scale__name">${css(n)} ${token(n)}</span><span class="doc-scale__box" data-radius="${n}"></span><span class="doc-scale__use">${use}</span>`
            )
        );

    /* ───── 부품 쪽 ───── */
    const partPage = p => {
        const used = usedIn(p.block);
        return `
            <div class="doc-demos${p.full ? ' doc-demos--full' : ''}">${p.samples.map((s, i) => demo(p, s, i)).join('')}</div>
            ${sub('명세')}
            ${table(['클래스', '값', '쓰임'], [[mono(`.${p.block}`), '<span data-spec=""></span>', '기본 모양'], ...p.classes.map(([k, v]) => [mono(`.${k}`), `<span data-spec="${k}"></span>`, v])])}
            ${sub('이렇게, 하지 않기')}
            ${rules(p.rules)}
            ${sub('쓰는 화면')}
            ${p.everywhere ? `<p class="doc-guide__text">${p.everywhere}.</p>` : ''}
            <p class="doc-links">${used.map(s => `<a class="doc-links__item" href="화면명세서.html#${s.id}"><b>${s.id}</b> ${esc(s.name)}</a>`).join('')}</p>
            ${sub('앱에서 만들 이름')}
            <p>${/^App/.test(p.app) ? `${mono(p.app)} (mobile/src/components/ui)` : p.app}</p>
        `;
    };
    const fillSpec = p => {
        const boxes = $$('.doc-demo__box'),
            find = k => boxes.map(b => b.querySelector(`.${k}`)).find(Boolean);
        /* 부품을 하나 복사해 원하는 클래스만 붙이고 잰다. 재고 나면 지운다 */
        const measure = (el, classes, part) => {
            const copy = el.cloneNode(true);
            copy.setAttribute('class', classes.join(' '));
            el.after(copy);
            /* 오류 표시는 안에 있는 입력 칸에 나타난다 */
            const out = describe(classes.includes('is-error') || part ? copy.querySelector('input') || copy : copy);
            copy.remove();
            return out;
        };
        const kinds = k => k.startsWith('is-') || k.includes('--');
        $$('[data-spec]').forEach(cell => {
            const k = cell.dataset.spec || p.block,
                el = find(k);
            if (!el) return (cell.textContent = '배치만 다르다');
            const plain = [...el.classList].filter(c => !kinds(c)),
                base = measure(el, plain, k === 'is-error');
            cell.textContent = (kinds(k) ? values(measure(el, [...plain, k]), base) : values(base)) || '배치만 다르다';
        });
    };

    /* ───── 항목 ───── */
    const mini = p =>
        `<div class="doc-mini${size(p)
            .filter(k => !p.thumb)
            .map(k => ` doc-mini--${k}`)
            .join('')}">${p.thumb || p.samples[0][1]}</div>`;
    const pairs = (head, list) =>
        table(
            head,
            list.map(([k, v]) => [`<b>${k}</b>`, esc(v)])
        );
    const GROUPS = [
        {
            name: '시작하기',
            items: [
                {
                    id: 'look',
                    name: '이 앱의 모습',
                    text: '호텔 객실에 놓인 흰 린넨과 짙은 남색, 가는 황동 선에서 가져왔다. 바쁜 사람이 한 손으로 쓰는 앱이라 꾸밈은 줄무늬 하나에만 둔다.',
                    thumb: `<div class="doc-thumb">${APP.ui.stripe({ status: 'WASHING' })}</div>`,
                    body: () => pairs(['기준', '설명'], PARTS.principles)
                },
                {
                    id: 'files',
                    name: '파일과 이름 짓기',
                    text: '화면명세서와 디자인가이드가 같은 파일을 쓴다. 부품을 고치면 두 문서에 함께 나타난다.',
                    thumb: `<div class="doc-thumb">.btn</div>`,
                    body: () =>
                        sub('파일') +
                        table(
                            ['파일', '내용'],
                            PARTS.files.map(([k, v]) => [mono(k), v])
                        ) +
                        sub('규칙') +
                        pairs(['규칙', '설명'], PARTS.rules)
                },
                {
                    id: 'app',
                    name: '앱으로 옮길 때',
                    text: '이 문서의 부품을 Expo 앱의 컴포넌트로 하나씩 옮긴다.',
                    thumb: `<div class="doc-thumb">1rem = 10</div>`,
                    body: () => pairs(['무엇', '어떻게'], PARTS.app)
                }
            ]
        },
        {
            name: '기초',
            items: [
                {
                    id: 'color',
                    name: '색',
                    text: '모든 색은 이름으로 부른다. 위의 다크를 누르면 견본과 부품이 함께 바뀐다.',
                    thumb: `<div class="doc-thumb">${['primary', 'brass', 'action', 'done', 'surface'].map(n => `<span class="doc-thumb__color" data-color="${n}"></span>`).join('')}</div>`,
                    body: colorPage
                },
                {
                    id: 'font',
                    name: '글자',
                    text: 'Pretendard 한 가지를 크기와 굵기로 나눠 쓴다. 금액과 수량은 숫자 너비를 맞춘다.',
                    thumb: '<div class="doc-thumb">가나 123</div>',
                    body: fontPage
                },
                {
                    id: 'space',
                    name: '간격과 모서리',
                    text: '가까운 것은 좁게, 다른 묶음은 넓게 띄운다.',
                    thumb: `<div class="doc-thumb">${PARTS.spaces.map(n => `<span class="doc-thumb__space" data-space="${n}"></span>`).join('')}</div>`,
                    body: spacePage
                }
            ]
        },
        ...PARTS.groups.map(g => ({
            name: g.name,
            items: g.parts.map(p => ({
                id: p.block,
                name: p.name,
                text: p.text,
                part: p,
                thumb: mini(p),
                body: () => partPage(p)
            }))
        }))
    ];
    const items = GROUPS.flatMap(g => g.items.map(it => ({ ...it, group: g.name })));

    const home = () => `
        <h1 class="doc-guide__title">호텔 세탁 디자인가이드</h1>
        <p class="doc-guide__text">색, 글자, 부품 ${items.filter(i => i.part).length}개의 기준이다. 부품 예시는 화면명세서가 쓰는 것과 같은 코드로 그린다.</p>
        ${GROUPS.map(
            g => `
                ${sub(g.name)}
                <ul class="doc-cards">
                    ${g.items
                        .map(
                            it => `
                                <li class="doc-cards__item">
                                    <div class="doc-cards__thumb" inert>${it.thumb}</div>
                                    <div class="doc-cards__text"><a class="doc-cards__link" href="#/${it.id}">${it.name}</a>${it.text.split('. ')[0].replace(/\.$/, '')}</div>
                                </li>
                            `
                        )
                        .join('')}
                </ul>
            `
        ).join('')}
    `;
    const page = it => {
        const at = items.indexOf(it),
            move = (to, word, kind = '') =>
                to
                    ? `<a class="doc-pager__item${kind}" href="#/${to.id}">${word}<span class="doc-pager__name">${to.name}</span></a>`
                    : '';
        return `
            <p class="doc-guide__group">${it.group}</p>
            <h1 class="doc-guide__title">${it.name}</h1>
            <p class="doc-guide__text">${it.text}</p>
            ${it.body()}
            <nav class="doc-pager" aria-label="이전, 다음 항목">${move(items[at - 1], '이전')}${move(items[at + 1], '다음', ' doc-pager__item--next')}</nav>
        `;
    };

    /* 토큰을 견본에 입힌다. 값이 아니라 이름으로 넣어 테마를 따라간다 */
    const wear = (key, prop, pre = '') =>
        $$(`[data-${key}]`).forEach(el =>
            el.style.setProperty(prop, pre === null ? el.dataset[key] : `var(--${pre}${el.dataset[key]})`)
        );

    /* ───── 틀 ───── */
    const link = (id, name, words = '') =>
        `<a class="doc-side__item" href="#/${id}" data-id="${id}" data-words="${words}"><span class="doc-side__name">${name}</span></a>`;
    $('#side').innerHTML =
        '<input type="search" class="doc-search" id="search" placeholder="찾기 (예: 버튼, ticket)" aria-label="항목 찾기">' +
        link('', '첫 화면', '첫 화면') +
        GROUPS.map(
            g =>
                `<div data-group><h2 class="doc-side__title">${g.name}</h2>${g.items.map(it => link(it.id, it.name, `${it.name} ${it.id} ${it.part ? it.part.app : ''}`.toLowerCase())).join('')}</div>`
        ).join('');
    $('#tabs').innerHTML = [['', '첫 화면', ''], ...GROUPS.map(g => [g.items[0].id, g.name, g.name])]
        .map(([id, name, group]) => `<a class="doc-tabs__item" href="#/${id}" data-tab="${group}">${name}</a>`)
        .join('');
    $('#pick').innerHTML =
        '<option value="">첫 화면</option>' +
        GROUPS.map(
            g =>
                `<optgroup label="${g.name}">${g.items.map(it => `<option value="${it.id}">${it.name}</option>`).join('')}</optgroup>`
        ).join('');
    $('#pick').onchange = e => {
        location.hash = `#/${e.target.value}`;
    };
    $('#search').oninput = e => {
        const word = e.target.value.trim().toLowerCase();
        $$('#side .doc-side__item').forEach(a => {
            a.hidden = !a.dataset.words.includes(word);
        });
        $$('#side [data-group]').forEach(g => {
            g.hidden = !g.querySelector('.doc-side__item:not([hidden])');
        });
    };

    const draw = () => {
        const it = items.find(x => `#/${x.id}` === decodeURIComponent(location.hash)),
            id = it ? it.id : '';
        $('#guide').innerHTML = it ? page(it) : home();
        wear('color', 'background', 'color-');
        wear('ink', 'color', 'color-');
        wear('size', 'font-size');
        wear('weight', 'font-weight', null);
        wear('space', 'width');
        wear('radius', 'border-radius');
        if (it && it.part) fillSpec(it.part);
        $$('#side .doc-side__item').forEach(a => a.classList.toggle('is-hot', a.dataset.id === id));
        $$('#tabs .doc-tabs__item').forEach(a => a.classList.toggle('is-hot', a.dataset.tab === (it ? it.group : '')));
        $('#side .is-hot').scrollIntoView({ block: 'nearest' });
        $('#pick').value = id;
        $('#guide').scrollTop = 0;
        document.title = `${it ? `${it.name} - ` : ''}호텔 세탁 디자인가이드`;
    };

    /* 코드 열고 닫기, 복사 */
    $('#guide').addEventListener('click', e => {
        const b = e.target.closest('[data-code], [data-copy]');
        if (!b) return;
        const code = b.closest('.doc-demo').querySelector('.doc-source');
        const show = on => {
            const open = code.previousElementSibling.previousElementSibling.querySelector('[data-code]');
            code.hidden = !on;
            open.classList.toggle('is-on', on);
            open.setAttribute('aria-expanded', on);
        };
        if (b.matches('[data-code]')) return show(code.hidden);
        const say = t => {
            b.textContent = t;
            setTimeout(() => (b.textContent = '복사'), 1500);
        };
        (navigator.clipboard ? navigator.clipboard.writeText(code.textContent) : Promise.reject()).then(
            () => say('복사됨'),
            () => {
                /* 복사가 막힌 곳에서는 코드를 열어 골라 둔다. Ctrl+C 만 누르면 된다 */
                show(true);
                window.getSelection().selectAllChildren(code);
                say('Ctrl+C 로 복사');
            }
        );
    });
    window.addEventListener('hashchange', draw);
    draw();
})();
