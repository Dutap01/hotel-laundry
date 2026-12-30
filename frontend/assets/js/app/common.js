/* 공통: 로그인, 회원가입, 공장 연결, 마이페이지, 푸시 알림 */
(function () {
    const { view, init, act } = window.APP;
    const T = window.STORE;
    const { get } = T;
    const { icon, input, btn, on, to, page, top, option, foot, e, homeOf, me, root, panel, row, chip, tabs, done, period } =
        window.APP.ui;

    init['C-01'] = () => ({ phone: '010-0000-3021', pw: 'test1234' });

    view['C-01'] = c => `
        <div class="layout">
            <div class="page-start">
                <div class="page-start__brand">
                    ${icon('towel', 'large')}
                    <h2 class="page-start__name">
                        호텔 린넨의
                        <br />
                        수거부터 정산까지
                    </h2>
                </div>
                ${input(c, 'phone', '휴대폰 번호', { mode: 'tel' })}
                    ${input(c, 'pw', '비밀번호', { type: 'password' })}
                    ${btn('로그인', on('login'), 'btn--primary btn--block')}
                    ${btn('회원가입', to('C-01-1'), 'btn--text btn--block')}
                <div class="page-start__sample">
                    <p class="u-small u-muted">예시 계정</p>
                    <div class="layout__line">
                        ${[
                            ['공장', 'u1'],
                            ['배송자', 'u3'],
                            ['업체', 'u2']
                        ]
                            .map(([t, id]) => btn(t, on('sample', id), 'btn--small btn--grow'))
                            .join('')}
                    </div>
                </div>
            </div>
        </div>
    `;

    view['C-01-1'] = c =>
        page(
            top(c, '회원가입'),
            '<h3 class="layout__heading">어떤 일을 하시나요?</h3>' +
                [
                    ['F', '공장 운영자', '세탁 공장을 운영합니다'],
                    ['D', '배송자', '세탁물을 수거하고 배송합니다'],
                    ['P', '업체 담당자', '세탁을 맡기는 호텔, 숙소입니다']
                ]
                    .map(([r, t, s]) => option(t, s, c.f.role === r, on('set', 'role', r)))
                    .join('') +
                '<p class="u-small u-muted">직종은 가입한 뒤에 바꿀 수 없습니다.</p>',
            foot(btn('다음', on('roleNext'), `btn--block ${c.f.role ? 'btn--primary' : 'is-disabled'}`))
        );

    init['C-01-2'] = c => ({ role: c.p || 'P', company: '', address: '', name: '', phone: '', pw: '', agree: '' });

    view['C-01-2'] = c =>
        page(
            top(c, { F: '공장 정보', D: '배송자 정보', P: '업체 정보' }[c.f.role]),
            (c.f.role !== 'D' ? input(c, 'company', '상호', { hint: c.f.role === 'F' ? '예: 맑은세탁' : '예: 호텔 새벽' }) : '') +
                (c.f.role === 'P' ? input(c, 'address', '주소', { hint: '세탁물을 가져갈 곳' }) : '') +
                input(c, 'name', '이름') +
                input(c, 'phone', '휴대폰 번호', { mode: 'tel', hint: '010-0000-0000' }) +
                input(c, 'pw', '비밀번호', { type: 'password', hint: '8자 이상, 영문과 숫자' }) +
                option(
                    '약관과 개인정보 처리에 동의합니다',
                    '가입에 꼭 필요합니다',
                    c.f.agree,
                    on('set', 'agree', c.f.agree ? '' : 'Y')
                ),
            foot(btn('가입하기', on('signup'), 'btn--primary btn--block'))
        );

    init['C-02'] = () => ({ code: '' });

    view['C-02'] = c =>
        page(
            top(c, '공장 연결'),
            `
                <h3 class="layout__heading">공장에서 받은 코드를 입력하세요</h3>
                <label class="codebox${c.f.err === 'code' ? ' is-error' : ''}">
                    <input
                        class="codebox__input"
                        data-f="code"
                        data-code
                        maxlength="6"
                        autocapitalize="characters"
                        autocomplete="off"
                        aria-label="공장 코드 여섯 자리"
                        placeholder="HB7K2M"
                        value="${e(c.f.code)}"
                    />
                </label>
                <p class="u-small u-muted">공장 운영자가 메신저로 보낸 여섯 자리 코드입니다.</p>
            `,
            foot(btn('나중에 하기', on('tab', 'C-03')) + btn('연결 요청', on('connect'), 'btn--primary btn--grow'))
        );

    view['C-02-1'] = c => {
        const l = get.link(c.p) || get.myLinks(c.uid, 'PENDING')[0];
        const f = l && T.db.factories[l.factory];
        const body = !l
            ? ['요청이 없습니다', '공장 코드를 입력해 연결을 요청하세요.', btn('공장 코드 입력', to('C-02'), 'btn--primary')]
            : l.status === 'CONNECTED'
              ? [
                    `${e(f.name)}과<br>연결되었습니다`,
                    '이제 앱을 쓸 수 있습니다.',
                    btn('시작하기', on('tab', homeOf(me(c))), 'btn--primary')
                ]
              : l.status === 'REJECTED'
                ? ['연결되지 않았습니다', '공장에 확인한 뒤 다시 요청하세요.', btn('코드 다시 입력', to('C-02'), 'btn--primary')]
                : [
                      `${e(f.name)}의 승인을<br>기다리고 있습니다`,
                      '승인되면 알림으로 알려 드립니다.',
                      btn('요청 취소', on('cancelLink', l.id))
                  ];
        return `
            <div class="layout">
                ${top(c, '공장 연결')}
                <div class="page-wait">
                    ${icon(l && l.status === 'CONNECTED' ? 'check' : 'clock', 'large')}
                    <h3 class="page-wait__title">${body[0]}</h3>
                    <p class="u-muted">${body[1]}</p>
                    ${body[2]}
                </div>
            </div>
        `;
    };

    init['C-03'] = c => ({ phone: me(c).phone });

    view['C-03'] = c => {
        const u = me(c),
            org = u.role === 'F' ? T.db.factories[u.factory].name : u.role === 'P' ? T.db.partners[u.partner].name : '배송자';
        const links = get.myLinks(u.id).filter(l => l.status !== 'REVOKED');
        return page(
            root('마이'),
            panel(
                u.name,
                row(org, { F: '공장 운영자', D: '배송기사', P: '업체 담당자' }[u.role]) +
                    (c.f.edit
                        ? input(c, 'phone', '연락처', { mode: 'tel' }) +
                          btn('연락처 저장', on('savePhone'), 'btn--primary btn--block')
                        : row('연락처', u.phone, btn('수정', on('set', 'edit', 'Y'), 'btn--small')))
            ) +
                (u.role === 'F'
                    ? ''
                    : panel(
                          '연결된 공장',
                          links
                              .map(l =>
                                  row(
                                      T.db.factories[l.factory].name,
                                      `${l.date} ${l.status === 'CONNECTED' ? '연결' : '요청'}`,
                                      chip(
                                          { CONNECTED: '연결됨', PENDING: '승인 대기', REJECTED: '거절됨' }[l.status],
                                          l.status === 'CONNECTED' ? 'done' : ''
                                      )
                                  )
                              )
                              .join('') + btn('공장 코드 추가', to('C-02'), 'btn--block')
                      )) +
                panel(
                    '알림',
                    row(
                        '진행 상태 알림',
                        { F: '수거 요청, 연결 요청, 승인과 이의', D: '새 배차, 배차 변경', P: '배송 출발, 검수 요청, 정산서' }[
                            u.role
                        ],
                        `
                            <button
                                type="button"
                                class="switch${u.push ? ' is-on' : ''}"
                                role="switch"
                                aria-checked="${u.push}"
                                aria-label="진행 상태 알림"
                                ${on('togglePush')}
                            >
                                <span class="switch__knob"></span>
                            </button>
                        `
                    )
                ) +
                `
                    <div class="layout__line">
                        ${btn('로그아웃', on('logout'), 'btn--text')}${btn('탈퇴', on('leave'), 'btn--text')}
                    </div>
                `,
            tabs(u.role, 'C-03')
        );
    };

    view['N-01'] = c => `
        <div class="layout">
            <div class="page-lock">
                <p class="page-lock__clock">${T.time()}</p>
                ${
                    T.db.pushes
                        .filter(p => p.user === c.uid)
                        .slice(0, 4)
                        .map(p => card(c, p))
                        .join('') || '<p class="u-center u-muted">새 알림이 없습니다</p>'
                }
            </div>
        </div>
    `;
    const card = (c, p) => `
        <button type="button" class="push${c.os === 'ios' ? ' push--ios' : ''}" ${to(...p.go)}>
            <span class="push__logo">${icon('towel')}</span>
            <span class="push__text">
                <span class="push__name">
                    <span>${e(p.title)}</span>
                    <span class="u-small u-muted">${p.time}</span>
                </span>
                <span class="push__body">${e(p.body)}</span>
            </span>
        </button>
    `;
    const digits = t => t.replace(/\D/g, '');

    /* 버튼을 눌렀을 때 하는 일. s = 휴대폰 한 대 { uid, screen, p(대상), f(입력값), go, tab, back, toast } */
    Object.assign(act, {
        go: (s, id, p) => s.go(id, p),
        tab: (s, id) => s.tab(id),
        back: s => s.back(),
        set: (s, k, v) => {
            s.f[k] = v;
            s.draw();
        },
        step: (s, k, n) => {
            s.f[k] = Math.max(k === 'visit' ? 1 : 0, (Number(s.f[k]) || 0) + Number(n));
            s.draw();
        },
        sample: (s, id) => {
            const u = get.user(id);
            Object.assign(s.f, { phone: u.phone, pw: u.pw });
            s.draw();
        },
        login: s =>
            done(s, T.call('login', s.f.phone, s.f.pw), '', u => {
                s.uid = u.id;
                s.tab(homeOf(u));
            }),
        roleNext: s => (s.f.role ? s.go('C-01-2', s.f.role) : s.toast('직종을 먼저 골라 주세요', true)),
        signup: s => {
            const f = s.f,
                bad = (k, t) => {
                    f.err = k;
                    s.toast(t, true);
                };
            if (f.role !== 'D' && !f.company.trim()) return bad('company', '상호를 입력하세요');
            if (f.role === 'P' && !f.address.trim()) return bad('address', '주소를 입력하세요');
            if (!f.name.trim()) return bad('name', '이름을 입력하세요');
            if (!/^\d{10,11}$/.test(digits(f.phone))) return bad('phone', '휴대폰 번호를 숫자 10~11자리로 입력하세요');
            if (!(f.pw.length >= 8 && /[a-z]/i.test(f.pw) && /\d/.test(f.pw)))
                return bad('pw', '비밀번호는 8자 이상, 영문과 숫자를 섞어 주세요');
            if (!f.agree) return bad('', '약관에 동의해 주세요');
            done(s, T.call('signup', { ...f }), '가입했습니다', u => {
                s.uid = u.id;
                s.tab(homeOf(u));
            });
        },
        connect: s => {
            if (!s.uid) return s.toast('먼저 로그인하세요', true);
            s.f.err = 'code';
            done(s, T.call('connect', s.uid, s.f.code), '연결을 요청했습니다', l => s.go('C-02-1', l.id));
        },
        cancelLink: (s, id) => done(s, T.call('cancelLink', id), '요청을 취소했습니다', () => s.go('C-02')),
        savePhone: s =>
            /^\d{10,11}$/.test(digits(s.f.phone))
                ? done(s, T.call('profile', s.uid, { phone: s.f.phone }), '연락처를 저장했습니다', () => {
                      s.f.edit = '';
                      s.draw();
                  })
                : s.toast('휴대폰 번호를 숫자 10~11자리로 입력하세요', true),
        togglePush: s => {
            const v = !get.user(s.uid).push;
            done(s, T.call('profile', s.uid, { push: v }), v ? '알림을 켰습니다' : '알림을 껐습니다. 긴급 이슈는 계속 옵니다');
        },
        logout: s => {
            s.uid = null;
            s.tab('C-01');
        },
        leave: s =>
            done(s, T.call('leave', s.uid), '탈퇴했습니다', () => {
                s.uid = null;
                s.tab('C-01');
            }),
        phone: (s, n) => s.toast(`${n}로 전화를 겁니다`),
        year: (s, y) => {
            const ks = get.months(y),
                same = `${y}-${s.f.month.slice(5)}`;
            s.f.year = Number(y);
            s.f.month = ks.includes(same) ? same : ks[ks.length - 1];
            s.draw();
        },
        month: (s, k) => {
            Object.assign(s.f, period(k));
            s.draw();
        }
    });

    window.APP.pushCard = card;
})();
