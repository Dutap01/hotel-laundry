/* 배송자: 오늘 일정, 작업 상세, 길 안내 지도, 수거와 배송 완료, 긴급 이슈 */
(function () {
    const { view, init, act } = window.APP;
    const T = window.STORE;
    const { get, LABEL, CAUSE } = T;
    const {
        page,
        root,
        segment,
        e,
        ticket,
        partner,
        factory,
        chip,
        isPickup,
        stripe,
        to,
        btn,
        on,
        words,
        qtyOf,
        empty,
        tabs,
        top,
        notice,
        foot,
        panel,
        row,
        icon,
        val,
        sheet,
        fill,
        count,
        photos,
        input,
        sign,
        option,
        done,
        read
    } = window.APP.ui;

    /* ───── 길 안내 지도. 화면명세서용 예시이고, 앱에서는 지도 서비스와 휴대폰 GPS 로 바꾼다 ───── */
    /* 길 위의 꺾는 지점들 [x, y, 이어지는 길 이름]. 1칸 = 8m */
    const ROUTE = {
        sea: [
            [70, 540, '공장길'],
            [70, 310, '가운데로'],
            [330, 310, '예시로'],
            [330, 135]
        ],
        stay: [
            [70, 540, '아랫길'],
            [190, 540, '예시길'],
            [190, 190, '윗길'],
            [270, 190]
        ],
        dam: [
            [70, 540, '아랫길'],
            [450, 540, '예시길'],
            [450, 250]
        ],
        may: [
            [70, 540, '아랫길'],
            [330, 540, '예시로'],
            [330, 430, '시장길'],
            [550, 430, '강변길'],
            [550, 360]
        ],
        maru: [
            [70, 540, '공장길'],
            [70, 430, '시장길'],
            [450, 430, '예시길'],
            [450, 190, '윗길'],
            [510, 190]
        ]
    };

    const SCALE = 8,
        SPEED = 22;
    const route = id => ROUTE[id] || ROUTE.maru;
    const size = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
    const total = r => r.slice(1).reduce((n, p, i) => n + size(r[i], p), 0);
    const meters = m => (m >= 1000 ? (m / 1000).toFixed(1) + 'km' : Math.max(10, Math.round(m / 10) * 10) + 'm');

    /* 간 비율 t(0~1) 에서의 위치 · 방향 · 다음 안내 */
    const at = (id, t) => {
        const r = route(id),
            all = total(r),
            gone = all * Math.min(1, t);
        let left = gone,
            i = 0;
        while (i < r.length - 2 && left >= size(r[i], r[i + 1])) {
            left -= size(r[i], r[i + 1]);
            i += 1;
        }
        const a = r[i],
            b = r[i + 1],
            len = size(a, b),
            f = Math.min(1, left / len),
            next = r[i + 2],
            rest = (all - gone) * SCALE;
        const cross = next ? (b[0] - a[0]) * (next[1] - b[1]) - (b[1] - a[1]) * (next[0] - b[0]) : 0;
        const min = Math.max(1, Math.round((rest / 1000 / SPEED) * 60));
        return {
            x: a[0] + (b[0] - a[0]) * f,
            y: a[1] + (b[1] - a[1]) * f,
            angle: (Math.atan2(b[0] - a[0], a[1] - b[1]) * 180) / Math.PI,
            turn: t >= 1 ? 'end' : !next ? 'straight' : cross > 0 ? 'right' : 'left',
            ahead: meters((len - left) * SCALE),
            road: next ? b[2] : '',
            rest: meters(rest),
            min,
            done: t >= 1
        };
    };

    const box = (id, t, follow) => {
        if (follow) {
            const p = at(id, t);
            return `${p.x - 120} ${p.y - 150} 240 240`;
        }
        const r = route(id),
            xs = r.map(p => p[0]),
            ys = r.map(p => p[1]),
            x = Math.min(...xs),
            y = Math.min(...ys);
        /* 위쪽은 안내 상자가 덮는 만큼 비운다 */
        return `${x - 60} ${y - 130} ${Math.max(...xs) - x + 120} ${Math.max(...ys) - y + 180}`;
    };

    const XS = [70, 190, 330, 450, 550],
        YS = [80, 190, 310, 430, 540];
    const NAMES = [
        ['예시로', 330, 480],
        ['예시길', 450, 370],
        ['공장길', 70, 370],
        ['시장길', 260, 430],
        ['윗길', 380, 190],
        ['가운데로', 130, 310],
        ['아랫길', 260, 540]
    ];

    const pin = (id, no, now) => {
        const p = route(id).at(-1);
        return `
            <g class="map__pin${now ? ' is-target' : ''}" transform="translate(${p[0]} ${p[1]})">
                <path d="M0 0c-9-12-13-17-13-24a13 13 0 0126 0c0 7-4 12-13 24z" />
                <text y="-19">${no}</text>
            </g>
        `;
    };

    /* o = { id, t, follow, pins: [[업체, 순서]], label } */
    const draw = o => {
        const p = at(o.id, o.t),
            line = r => 'M' + r.map(q => `${q[0]} ${q[1]}`).join('L');
        return `
            <svg class="map" viewBox="${box(o.id, o.t, o.follow)}" role="img" aria-label="${o.label}" data-map>
                <path class="map__park" d="M205 205h110v90H205zM465 445h70v80h-70z" />
                <path class="map__water" d="M-900 20C-300-40 200 50 620-10S1300 0 1500-20" />
                <path class="map__road" d="${XS.map(x => `M${x} 40V1500`).join('')}${YS.map(y => `M-900 ${y}H1500`).join('')}" />
                <path
                    class="map__lane"
                    d="M130 40V1500M260 190V540M390 80V430M-900 250H190M330 250H1500M190 370H550M-900 485H330"
                />
                <path class="map__route" d="${line(route(o.id))}" />
                ${NAMES.map(([t, x, y]) => `<text class="map__name" x="${x}" y="${y + 3}">${t}</text>`).join('')}${o.pins
                    .filter(q => q[0] !== o.id)
                    .map(q => pin(q[0], q[1]))
                    .join('')}${pin(o.id, (o.pins.find(q => q[0] === o.id) || [0, ''])[1], true)}
                ${
                    o.hideMe
                        ? ''
                        : `
                              <g data-car transform="translate(${p.x} ${p.y}) rotate(${p.angle})">
                                  <circle class="map__range" r="20" />
                                  <circle class="map__dot" r="10" />
                                  <path class="map__head" d="M0-6L4.500 4.500L0 2L-4.500 4.500z" />
                              </g>
                          `
                }
            </svg>
        `;
    };

    const MAP = { at, view: box, draw };

    /* ───── 화면 ───── */
    init['D-01'] = () => ({ tab: 'left', factory: 'all' });

    view['D-01'] = c => {
        const all = get.jobs(c.uid),
            u = get.user(c.uid),
            ls = get.myLinks(c.uid, 'CONNECTED'),
            done = get.doneJobs(c.uid),
            mine = o => c.f.factory === 'all' || o.factory === c.f.factory,
            left = c.f.tab === 'left',
            list = (left ? all : done).filter(mine);
        return page(
            root('오늘 일정'),
            panel(
                '근무 상태',
                `
                    <div class="segment" role="group" aria-label="근무 상태">
                        ${[
                            ['ON', '출근'],
                            ['REST', '휴식'],
                            ['OFF', '퇴근']
                        ]
                            .map(
                                ([k, t]) => `
                                    <button
                                        type="button"
                                        class="segment__item${u.duty === k ? ' is-selected' : ''}"
                                        aria-pressed="${u.duty === k}"
                                        ${on('duty', k)}
                                    >
                                        ${t}
                                    </button>
                                `
                            )
                            .join('')}
                    </div>
                    <p class="u-small u-muted">${
                        {
                            ON: `${u.dutyAt}부터 근무 중. 공장이 일감을 맡길 수 있습니다.`,
                            REST: `${u.dutyAt}부터 휴식 중. 공장에 휴식으로 보입니다.`,
                            OFF: '출근을 누르면 공장이 일감을 맡길 수 있습니다.'
                        }[u.duty]
                    }</p>
                `
            ) +
                segment(c, 'tab', [
                    ['left', `남은 일 ${all.length}`],
                    ['done', `끝낸 일 ${done.length}`]
                ]) +
                (ls.length > 1
                    ? segment(c, 'factory', [
                          ['all', '모든 공장'],
                          ...ls.map(l => [l.factory, e(T.db.factories[l.factory].name)])
                      ])
                    : '') +
                (list
                    .map(o =>
                        left
                            ? ticket({
                                  no: o.visit,
                                  name: partner(o).name,
                                  meta: `${factory(o).name}, ${partner(o).address}`,
                                  chip: chip(isPickup(o) ? '수거' : o.status === 'DELIVERING' ? '배송 중' : '배송'),
                                  stripe: stripe(o),
                                  at: to('D-02', o.id),
                                  foot:
                                      o.status === 'DELIVERY_ASSIGNED'
                                          ? btn('배송 출발', on('depart', o.id), 'btn--primary btn--block')
                                          : ''
                              })
                            : ticket({
                                  done: true,
                                  name: partner(o).name,
                                  meta: `${factory(o).name}, ${words(qtyOf(o))}`,
                                  chip: chip(o.delDriver === c.uid && T.sum(o.del) ? '배송 완료' : '수거 완료', 'done')
                              })
                    )
                    .join('') ||
                    empty(
                        left ? '오늘 배차된 일이 없습니다' : '끝낸 일이 없습니다',
                        left ? '새 일감이 오면 알림으로 알려 드립니다.' : '수거나 배송을 마치면 여기에 모입니다.'
                    )),
            tabs('D', 'D-01')
        );
    };

    const gone = (c, o) =>
        page(
            top(c, partner(o).name),
            notice('이 일감은 끝났거나 다른 기사가 맡았습니다.', 'done', 'check') +
                ticket({ name: partner(o).name, meta: words(qtyOf(o)), chip: chip(LABEL[o.status]), stripe: stripe(o) }),
            foot(btn('오늘 일정으로', on('tab', 'D-01'), 'btn--primary btn--block'))
        );
    const mineNow = (c, o) => get.jobs(c.uid).includes(o);

    view['D-02'] = c => {
        const o = get.order(c.p);
        if (!mineNow(c, o)) return gone(c, o);
        const p = partner(o),
            u = get.contact(o.partner),
            q = isPickup(o) ? o.req : o.pick;
        return page(
            top(c, `${p.name} ${isPickup(o) ? '수거' : '배송'}`),
            panel(
                '방문할 곳',
                row(p.address, p.place) +
                    row(u.name, u.phone, btn(icon('phone', 'small') + '전화', on('phone', u.phone), 'btn--small')) +
                    `
                        <button type="button" class="map-card" aria-label="지도로 길 안내" ${to('D-02-1', o.id)}>
                            ${MAP.draw({ id: o.partner, t: 0, pins: [[o.partner, o.visit]], label: `${p.name} 가는 길` })}
                            <span class="map-card__bar">
                                <span>${MAP.at(o.partner, 0).rest}, 약 ${MAP.at(o.partner, 0).min}분</span>
                                <span class="map-card__go">지도로 길 안내</span>
                            </span>
                        </button>
                    `
            ) +
                panel(
                    isPickup(o) ? '수거할 품목' : '배송할 품목',
                    Object.entries(q)
                        .map(([k, n]) => row(get.item(k).name, '', val(n + get.item(k).unit)))
                        .join('')
                ) +
                (o.memo ? notice(e(o.memo), '', 'list') : '') +
                btn(icon('alert', 'small') + '긴급 이슈 보고', to('D-05', o.id), 'btn--danger btn--block'),
            foot(
                o.status === 'PICKUP_ASSIGNED'
                    ? btn('수거 완료하기', to('D-03', o.id), 'btn--primary btn--block')
                    : o.status === 'DELIVERY_ASSIGNED'
                      ? btn('배송 출발', on('depart', o.id), 'btn--primary btn--block')
                      : btn('배송 완료하기', to('D-04', o.id), 'btn--primary btn--block')
            )
        );
    };
    /* 위치 권한은 앱에서 처음 들어올 때 한 번만 묻는다. c.gps: '' 안 물음, 'on' 허용, 'off' 거절 */
    const TURN = { left: '좌회전', right: '우회전', straight: '목적지까지 직진', end: '목적지에 도착했습니다' };
    const clockAfter = min => {
        const m = T.db.clock + min;
        return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    };

    const guide = p => (p.done ? TURN.end : p.turn === 'straight' ? `${p.ahead} 앞 목적지` : `${p.ahead} 앞 ${TURN[p.turn]}`);

    init['D-02-1'] = c => ({ t: 0, nav: '', wide: '', gps: c.gps || (c.past.length ? 'ask' : 'on') });

    view['D-02-1'] = c => {
        const o = get.order(c.p);
        if (!mineNow(c, o)) return gone(c, o);
        const p = partner(o),
            f = c.f,
            off = f.gps !== 'on',
            now = MAP.at(o.partner, f.t),
            pickup = isPickup(o);
        const jobs = get.jobs(c.uid).map(j => [j.partner, j.visit]);
        const banner =
            f.nav || now.done
                ? `
                      <div class="route__guide${now.done ? ' is-arrived' : ''}" role="status">
                          <span class="route__turn">${icon(now.done ? 'check' : now.turn, 'large')}</span>
                          <div>
                              <p class="route__next" data-nav="next">${guide(now)}</p>
                              <p data-nav="road">${now.done ? e(p.place || p.address) : now.road}</p>
                          </div>
                      </div>
                  `
                : '';
        const buttons = now.done
            ? btn(pickup ? '수거 완료하기' : '배송 완료하기', to(pickup ? 'D-03' : 'D-04', o.id), 'btn--primary btn--block')
            : f.nav
              ? btn('안내 끝내기', on('navStop'), 'btn--grow') +
                btn(f.wide ? '내 위치 따라가기' : '전체 경로 보기', on('set', 'wide', f.wide ? '' : 'Y'), 'btn--grow')
              : btn(
                    o.status === 'DELIVERY_ASSIGNED' ? '배송 출발하고 안내 시작' : '안내 시작',
                    on('navStart'),
                    'btn--primary btn--block'
                );
        return page(
            top(c, `${p.name} 가는 길`),
            '',
            '',
            `<div class="route">
                <div class="route__map">
                ${MAP.draw({ id: o.partner, t: f.t, follow: f.nav && !f.wide && !now.done, pins: jobs, hideMe: off, label: `${p.name} 가는 길 지도` })}${banner}</div>
                <div class="route__panel">${
                    off
                        ? notice(
                              '위치를 쓸 수 없어 내 위치와 안내를 보여 줄 수 없습니다. 휴대폰 설정에서 위치를 허용하거나 다른 지도 앱을 쓰세요.',
                              'action'
                          ) + btn('위치 다시 허용', on('gps', 'ask'), 'btn--primary btn--block')
                        : `
                          <div class="route__sum">
                              <p>
                                  <span class="route__time" data-nav="min">${now.done ? '도착' : now.min + '분'}</span>
                                  <span data-nav="rest">${now.done ? '' : now.rest}</span>
                              </p>
                              <p class="u-muted" data-nav="eta">${now.done ? '' : clockAfter(now.min) + ' 도착 예정'}</p>
                          </div>
                          <div class="layout__line">${buttons}</div>
                      `
                }${now.done ? '' : btn('다른 지도 앱으로 열기', on('map'), 'btn--text btn--small btn--block')}</div></div>` +
                (f.gps === 'ask'
                    ? sheet(`
                          <h3 class="sheet__title">위치를 사용할까요?</h3>
                          <p>
                              지도에 내 위치를 보여 주고 방문할 곳까지 길을 안내합니다. 안내하는 동안에만 쓰고, 위치 기록은
                              저장하지 않습니다.
                          </p>
                          <div class="sheet__actions">
                              ${btn('허용 안 함', on('gps', 'off'), 'btn--grow')}${btn('허용', on('gps', 'on'), 'btn--primary btn--grow')}
                          </div>
                      `)
                    : '')
        ).replace('<div class="layout__body"></div>', '');
    };
    /* 안내 중에 위치가 바뀔 때마다 부른다. 화면을 다시 그리지 않고 움직인 것만 바꾼다 */
    const move = s => {
        const f = s.f,
            id = get.order(s.p).partner;
        f.t = Math.min(1, f.t + 0.005);
        const p = MAP.at(id, f.t);
        if (p.done) {
            f.nav = '';
            return s.draw();
        }
        const turned = f.turn !== p.turn + p.road;
        f.turn = p.turn + p.road;
        if (turned) return s.draw();
        const text = { next: guide(p), road: p.road, min: p.min + '분', rest: p.rest, eta: clockAfter(p.min) + ' 도착 예정' };
        s.els.forEach(el => {
            const q = k => el.querySelector(k),
                map = q('[data-map]');
            if (!map) return;
            map.setAttribute('viewBox', MAP.view(id, f.t, !f.wide));
            q('[data-car]').setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${p.angle})`);
            Object.entries(text).forEach(([k, t]) => {
                const n = q(`[data-nav="${k}"]`);
                if (n) n.textContent = t;
            });
        });
    };

    init['D-03'] = c => ({ ...fill(get.order(c.p).req), soil: '보통', note: '', photos: [] });

    view['D-03'] = c => {
        const o = get.order(c.p);
        if (!mineNow(c, o) || !isPickup(o)) return gone(c, o);
        return page(
            top(c, `${partner(o).name} 수거`),
            panel(
                '실제 수량',
                Object.keys(o.req)
                    .map(
                        k => `
                            <div class="row">
                                <div class="row__text">
                                    <p class="row__name">${get.item(k).name}</p>
                                    <p class="row__sub">요청 ${o.req[k]}</p>
                                </div>
                                ${count(c, 'q.' + k)}
                            </div>
                        `
                    )
                    .join('')
            ) +
                panel(
                    '오염도',
                    segment(c, 'soil', [
                        ['보통', '보통'],
                        ['심함', '심함']
                    ])
                ) +
                panel('사진', photos(c.f.photos, true), `<span class="u-small u-muted">${c.f.photos.length} / 5</span>`) +
                input(c, 'note', '메모', { area: true, hint: '얼룩, 파손이 있으면 적어 주세요' }),
            foot(btn('수거 완료', on('pickup', o.id), 'btn--primary btn--block'))
        );
    };

    init['D-04'] = c => ({ ...fill(get.order(c.p).pick), photos: [], signer: '', sign: '' });

    view['D-04'] = c => {
        const o = get.order(c.p);
        if (!mineNow(c, o) || o.status !== 'DELIVERING') return gone(c, o);
        return page(
            top(c, `${partner(o).name} 배송`),
            panel(
                '하역 수량',
                Object.keys(o.pick)
                    .map(
                        k => `
                            <div class="row">
                                <div class="row__text">
                                    <p class="row__name">${get.item(k).name}</p>
                                    <p class="row__sub">수거 ${o.pick[k]}</p>
                                </div>
                                ${count(c, 'q.' + k)}
                            </div>
                        `
                    )
                    .join('')
            ) +
                panel('하역 사진', photos(c.f.photos, true), `<span class="u-small u-muted">${c.f.photos.length} / 5</span>`) +
                panel(
                    '인수 서명',
                    input(c, 'signer', '서명하는 분', { hint: '이름' }) + sign(c.f.sign, true),
                    c.f.sign ? btn('다시 쓰기', on('set', 'sign', ''), 'btn--small btn--text') : ''
                ) +
                '<p class="u-small u-muted">서명은 세탁물을 받았다는 확인입니다. 검수와 승인은 업체가 앱에서 따로 합니다.</p>',
            foot(btn('배송 완료', on('deliver', o.id), 'btn--primary btn--block'))
        );
    };

    init['D-05'] = () => ({ cause: 'VEHICLE', content: '' });

    view['D-05'] = c =>
        page(
            top(c, '긴급 이슈'),
            '<h3 class="layout__heading">무슨 일이 있나요?</h3>' +
                [
                    ['VEHICLE', '이동할 수 없습니다'],
                    ['CLOSED', '문이 닫혀 있거나 담당자가 없습니다'],
                    ['DELAY', '약속한 시간보다 늦습니다'],
                    ['ETC', '아래에 적어 주세요']
                ]
                    .map(([k, s]) => option(CAUSE[k], s, c.f.cause === k, on('set', 'cause', k)))
                    .join('') +
                input(c, 'content', '내용', { area: true, hint: '공장에 전할 내용' }),
            foot(btn('공장에 알리기', on('report', c.p), 'btn--primary btn--block'))
        );

    /* 버튼을 눌렀을 때 하는 일. s = 휴대폰 한 대 { uid, screen, p(대상), f(입력값), go, tab, back, toast } */
    Object.assign(act, {
        duty: (s, k) =>
            done(s, T.call('duty', s.uid, k), { ON: '출근했습니다', REST: '휴식으로 바꿨습니다', OFF: '퇴근했습니다' }[k]),
        map: s => s.toast('휴대폰의 지도 앱을 엽니다'),
        gps: (s, v) => {
            s.f.gps = v;
            if (v !== 'ask') s.gps = v;
            s.draw();
        },
        navStart: s => {
            const begin = () => {
                Object.assign(s.f, { nav: 'Y', wide: '', t: 0 });
                s.draw();
            };
            return get.order(s.p).status === 'DELIVERY_ASSIGNED'
                ? done(s, T.call('depart', s.p), '배송을 출발했습니다', begin)
                : begin();
        },
        navStop: s => {
            Object.assign(s.f, { nav: '', wide: '', t: 0 });
            s.draw();
        },
        depart: (s, id) =>
            done(s, T.call('depart', id), '배송을 출발했습니다', () => (s.screen === 'D-02' ? s.draw() : s.go('D-02', id))),
        addPhoto: s => {
            s.f.photos = [...s.f.photos, s.f.photos.length % 2 ? 'towel' : 'cart'];
            s.draw();
        },
        dropPhoto: (s, i) => {
            s.f.photos = s.f.photos.filter((x, n) => n !== Number(i));
            s.draw();
        },
        pickup: (s, id) =>
            done(s, T.call('pickup', id, read(s.f), s.f.soil, s.f.photos, s.f.note), '수거를 완료했습니다', () => s.tab('D-01')),
        deliver: (s, id) =>
            done(s, T.call('deliver', id, read(s.f), s.f.photos, s.f.sign, s.f.signer), '배송을 완료했습니다', () =>
                s.tab('D-01')
            ),
        report: (s, id) => done(s, T.call('report', id, s.uid, s.f.cause, s.f.content), '공장에 알렸습니다', () => s.back())
    });

    window.APP.move = move;
})();
