/* 디자인가이드 그리기. 내용은 parts.js, 모양은 css 에 있다 */
(function () {
    const { PARTS, SPEC, DOC } = window;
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

    /* ───── 예시 코드: 눌렀을 때의 표시(data-*)와 그림 속은 빼고 보여 준다 ───── */
    const tidy = html => {
        const box = document.createElement('div');
        box.innerHTML = html;
        const write = (node, pad) => {
            if (node.nodeType === 3)
                return node.textContent.trim() ? pad + esc(node.textContent.trim().replace(/\s+/g, ' ')) : '';
            if (node.nodeType !== 1) return '';
            const tag = node.tagName.toLowerCase(),
                attrs = [...node.attributes]
                    .filter(
                        a =>
                            !/^(data-|viewbox$|aria-hidden$|autocomplete$|autocapitalize$|inputmode$)/i.test(a.name) &&
                            (a.value || a.name === 'disabled')
                    )
                    .map(a => (a.value ? ` ${a.name}="${esc(a.value.trim().replace(/\s+/g, ' '))}"` : ` ${a.name}`))
                    .join(''),
                open = `${pad}&lt;${tag}${attrs}&gt;`;
            if (/^(input|br)$/.test(tag)) return open;
            if (tag === 'svg') return `${open}…&lt;/svg&gt;`;
            const kids = [...node.childNodes].map(k => write(k, `${pad}    `)).filter(Boolean);
            if (!kids.length) return `${open}&lt;/${tag}&gt;`;
            if (kids.length === 1 && !node.children.length) return `${open}${kids[0].trim()}&lt;/${tag}&gt;`;
            return [open, ...kids, `${pad}&lt;/${tag}&gt;`].join('\n');
        };
        return [...box.childNodes]
            .map(n => write(n, ''))
            .filter(Boolean)
            .join('\n');
    };

    /* ───── 조각 ───── */
    const section = (id, title, text, html) => `
        <section class="doc-guide__section" id="${id}">
            <h2 class="doc-guide__title">${title}</h2>
            ${text ? `<p class="doc-guide__text">${text}</p>` : ''}
            ${html}
        </section>
    `;
    const facts = list => `
        <dl class="doc-facts">
            ${list.map(([k, v]) => `<div class="doc-facts__item"><dt class="doc-facts__name">${k}</dt><dd>${esc(v)}</dd></div>`).join('')}
        </dl>
    `;
    const css = name => `<code class="doc-code">--${name}</code>`;

    const colors = PARTS.colors
        .map(
            ([title, list]) => `
                <h3 class="doc-guide__sub">${title}</h3>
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
        .join('');

    const contrast = `
        <h3 class="doc-guide__sub">글자가 읽히는지</h3>
        <p class="doc-guide__text">글자와 바탕의 밝기 차이다. 4.5 이상이면 작은 글자도 읽힌다.</p>
        <table class="doc-table">
            <thead><tr><th>쓰는 곳</th><th>글자</th><th>바탕</th><th>라이트</th><th>다크</th></tr></thead>
            <tbody>
                ${PARTS.contrast
                    .map(([fg, bg, use]) => {
                        const cell = t => {
                            const n = ratio(color[t][fg], color[t][bg]);
                            return `<td class="${n < 4.5 ? 'is-low' : ''}">${n.toFixed(1)}</td>`;
                        };
                        return `
                            <tr>
                                <td><span class="doc-table__sample" data-ink="${fg}" data-color="${bg}">${use}</span></td>
                                <td>${css(`color-${fg}`)}</td>
                                <td>${css(`color-${bg}`)}</td>
                                ${cell('light')}${cell('dark')}
                            </tr>
                        `;
                    })
                    .join('')}
            </tbody>
        </table>
    `;

    const fonts = `
        <ul class="doc-fonts">
            ${PARTS.fonts
                .map(
                    ([n, sample, use]) => `
                        <li class="doc-fonts__item">
                            <span class="doc-fonts__sample" data-size="${n}">${sample}</span>
                            <span class="doc-fonts__use">${use}</span>
                            <span>${css(n)} ${token(n)}</span>
                        </li>
                    `
                )
                .join('')}
        </ul>
        <h3 class="doc-guide__sub">굵기</h3>
        <ul class="doc-weights">
            ${PARTS.weights.map(([w, use]) => `<li><span class="doc-weights__sample" data-weight="${w}">수거부터 정산까지</span>${w}, ${use}</li>`).join('')}
        </ul>
    `;

    const spaces = `
        <ul class="doc-scale">
            ${PARTS.spaces.map(n => `<li class="doc-scale__item"><span class="doc-scale__bar" data-space="${n}"></span>${css(n)} ${token(n)}</li>`).join('')}
        </ul>
        <h3 class="doc-guide__sub">모서리</h3>
        <ul class="doc-radii">
            ${PARTS.radii.map(([n, use]) => `<li class="doc-radii__item"><span class="doc-radii__box" data-radius="${n}"></span>${use}<br>${css(n)} ${token(n)}</li>`).join('')}
        </ul>
    `;

    const part = p => {
        const used = usedIn(p.block);
        return `
            <article class="doc-part" id="part-${p.block}" data-part="${p.block}">
                <div class="doc-part__show">
                    ${p.samples
                        .map(
                            ([label, html]) => `
                                <figure class="doc-part__sample">
                                    <figcaption class="doc-part__label">${label}</figcaption>
                                    <div class="doc-part__box${p.wide ? ' doc-part__box--wide' : ''}${p.tall ? ' doc-part__box--tall' : ''}${p.mid ? ' doc-part__box--mid' : ''}" inert>${html}</div>
                                </figure>
                            `
                        )
                        .join('')}
                </div>
                <div class="doc-part__info">
                    <h3 class="doc-part__name">${p.name} <code class="doc-code">.${p.block}</code></h3>
                    <p>${p.text}</p>
                    ${
                        p.classes.length
                            ? `<dl class="doc-facts">${p.classes.map(([k, v]) => `<div class="doc-facts__item"><dt class="doc-facts__name"><code class="doc-code">.${k}</code></dt><dd>${v}</dd></div>`).join('')}</dl>`
                            : ''
                    }
                    <h4 class="doc-part__sub">쓰는 화면</h4>
                    <p class="doc-part__used">
                        ${p.everywhere ? `${p.everywhere}. ` : ''}${used.map(s => `<a class="doc-part__link" href="화면명세서.html#${s.id}" title="${esc(s.name)}">${s.id}</a>`).join('')}
                    </p>
                    <h4 class="doc-part__sub">앱에서</h4>
                    <p>${/^App/.test(p.app) ? `<code class="doc-code">${p.app}</code>` : p.app}</p>
                    <details class="doc-part__code">
                        <summary>코드 보기</summary>
                        <pre class="doc-part__pre">${p.samples.map(([label, html]) => `&lt;!-- ${label} --&gt;\n${tidy(html)}`).join('\n\n')}</pre>
                        <button type="button" class="btn btn--small" data-copy>코드 복사</button>
                    </details>
                </div>
            </article>
        `;
    };

    /* ───── 문서 ───── */
    const SECTIONS = [
        [
            'start',
            '이 앱의 모습',
            '호텔 객실에 놓인 흰 린넨과 짙은 남색, 가는 황동 선에서 가져왔다. 바쁜 사람이 한 손으로 쓰는 앱이라 꾸밈은 줄무늬 하나에만 둔다.',
            facts(PARTS.principles)
        ],
        ['color', '색', '모든 색은 이름으로 부른다. 위의 다크를 누르면 견본과 부품이 함께 바뀐다.', colors + contrast],
        ['font', '글자', 'Pretendard 한 가지를 크기와 굵기로 나눠 쓴다. 금액과 수량은 숫자 너비를 맞춘다.', fonts],
        ['space', '간격과 모서리', '가까운 것은 좁게, 다른 묶음은 넓게 띄운다.', spaces],
        ...PARTS.groups.map(g => [g.id, g.name, '', g.parts.map(part).join('')]),
        ['rule', '만들 때 지킬 것', '', facts(PARTS.rules)],
        ['app', '앱으로 옮길 때', '', facts(PARTS.app)]
    ];
    $('#guide').innerHTML =
        `
            <header class="doc-hero">
                <h1 class="doc-hero__title">${SPEC.title}<br>디자인가이드</h1>
                <p class="doc-hero__text">색, 글자, 부품 ${PARTS.groups.flatMap(g => g.parts).length}개의 기준. 부품 예시는 화면명세서가 쓰는 것과 같은 코드다.</p>
            </header>
        ` + SECTIONS.map(s => section(...s)).join('');

    /* 토큰을 견본에 입힌다. 값이 아니라 이름으로 넣어 테마를 따라간다 */
    const wear = (key, prop, pre = '') =>
        $$(`[data-${key}]`).forEach(el =>
            el.style.setProperty(prop, pre === null ? el.dataset[key] : `var(--${pre}${el.dataset[key]})`)
        );
    wear('color', 'background', 'color-');
    wear('ink', 'color', 'color-');
    wear('size', 'font-size');
    wear('weight', 'font-weight', null);
    wear('space', 'width');
    wear('radius', 'border-radius');

    /* ───── 왼쪽 목록 ───── */
    const link = (href, name, count = '') =>
        `<a class="doc-side__item" href="#${href}"><span class="doc-side__name">${name}</span><span class="doc-side__count">${count}</span></a>`;
    const groupOf = id => PARTS.groups.find(g => g.id === id);
    $('#side').innerHTML = SECTIONS.map(([id, title]) =>
        groupOf(id)
            ? `<h2 class="doc-side__title">${title}</h2>${groupOf(id)
                  .parts.map(p => link(`part-${p.block}`, p.name, usedIn(p.block).length || ''))
                  .join('')}`
            : link(id, title)
    ).join('');
    $('#pick').innerHTML = SECTIONS.map(([id, title]) => `<option value="${id}">${title}</option>`).join('');
    $('#pick').onchange = e => $(`#${e.target.value}`).scrollIntoView();

    /* 지금 보고 있는 곳을 목록에 표시한다 */
    const seen = new IntersectionObserver(
        list =>
            list
                .filter(x => x.isIntersecting)
                .forEach(x =>
                    $$('#side .doc-side__item').forEach(a => a.classList.toggle('is-hot', a.hash === `#${x.target.id}`))
                ),
        { root: $('#guide'), rootMargin: '-10% 0px -80% 0px' }
    );
    $$('.doc-part, .doc-guide__section').forEach(el => seen.observe(el));

    document.addEventListener('click', e => {
        const b = e.target.closest('[data-copy]');
        if (!b) return;
        const ok = navigator.clipboard ? navigator.clipboard.writeText(b.previousElementSibling.textContent) : Promise.reject();
        ok.then(
            () => (b.textContent = '복사했습니다'),
            () => (b.textContent = '복사할 수 없습니다. 코드를 직접 선택하세요')
        ).then(() => setTimeout(() => (b.textContent = '코드 복사'), 2000));
    });
    if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
})();
