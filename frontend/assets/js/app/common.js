/* 공통: 로그인, 회원가입, 공장 연결, 마이페이지, 푸시 알림 */
(function () {
    const { view, init, act } = window.APP;
    const T = window.STORE;
    const { get } = T;
    // prettier-ignore
    const {
        /* 화면 틀 */ page, root, top, foot, tabs, panel, dialog,
        /* 부품 */ icon, btn, chip, row, notice,
        /* 입력 */ input, option, segment,
        /* 버튼 동작 */ on, to, done,
        /* 값 */ e, me,
        /* 회사, 기사 */ homeOf, noOrg, staffCode,
        /* 정산 */ period
    } = window.APP.ui;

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

    init['C-01-2'] = c => ({
        role: c.p || 'P',
        join: '',
        code: '',
        company: '',
        address: '',
        name: '',
        phone: '',
        pw: '',
        agree: ''
    });

    view['C-01-2'] = c =>
        page(
            top(c, { F: '공장 정보', D: '배송자 정보', P: '업체 정보' }[c.f.role]),
            (c.f.role === 'D'
                ? ''
                : segment(c, 'join', [
                      ['', c.f.role === 'F' ? '새 공장 등록' : '새 업체 등록'],
                      ['Y', '직원으로 들어가기']
                  ])) +
                (c.f.role !== 'D' && c.f.join
                    ? input(c, 'code', '직원 초대 코드', { code: true, hint: '여덟 자리' }) +
                      `<p class="u-small u-muted">회사 동료가 보낸 코드입니다. 관리자가 승인하면 회사의 주문을 함께 볼 수 있습니다.</p>`
                    : (c.f.role !== 'D'
                          ? input(c, 'company', '상호', { hint: c.f.role === 'F' ? '예: 맑은세탁' : '예: 호텔 새벽' })
                          : '') + (c.f.role === 'P' ? input(c, 'address', '주소', { hint: '세탁물을 가져갈 곳' }) : '')) +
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

    view['C-02'] = c => {
        const staff = c.uid && noOrg(me(c));
        return page(
            top(c, staff ? '직원 코드 입력' : '공장 연결'),
            `
                <h3 class="layout__heading">${staff ? '회사 동료에게 받은 코드를 입력하세요' : '공장에서 받은 코드를 입력하세요'}</h3>
                <label class="codebox${c.f.err === 'code' ? ' is-error' : ''}">
                    <input
                        class="codebox__input"
                        data-f="code"
                        data-code
                        maxlength="9"
                        autocapitalize="characters"
                        autocomplete="off"
                        aria-label="${staff ? '직원 초대 코드 여덟 자리' : '거래 초대 코드 여섯 자리'}"
                        placeholder="${staff ? '8자리' : '6자리'}"
                        value="${e(c.f.code)}"
                    />
                </label>
                <p class="u-small u-muted">${staff ? '여덟 자리 직원 초대 코드입니다.' : '공장 운영자가 보낸 여섯 자리 거래 초대 코드입니다.'}</p>
            `,
            foot(
                btn('나중에 하기', on('tab', 'C-03')) +
                    btn(staff ? '가입 요청' : '연결 요청', on('connect'), 'btn--primary btn--grow')
            )
        );
    };

    const waiting = (c, title, mark, head, text, button) => `
        <div class="layout">
            ${top(c, title)}
            <div class="page-wait">
                ${icon(mark, 'large')}
                <h3 class="page-wait__title">${head}</h3>
                <p class="u-muted">${text}</p>
                ${button}
            </div>
        </div>
    `;
    /* 직원으로 가입한 사람의 승인 대기 */
    const staffWait = c => {
        const u = me(c),
            state = u.join ? u.join.status : '',
            name = u.join ? e(get.joinOrg(u).name) : '',
            again = btn('코드 입력', to('C-02'), 'btn--primary');
        if (state === 'DONE')
            return waiting(
                c,
                '직원 가입',
                'check',
                `${name}<br>직원으로 승인되었습니다`,
                '이제 회사의 주문을 함께 볼 수 있습니다.',
                btn('시작하기', on('tab', homeOf(u)), 'btn--primary')
            );
        if (state === 'PENDING')
            return waiting(
                c,
                '직원 가입',
                'clock',
                `${name} 관리자의<br>승인을 기다리고 있습니다`,
                '승인되면 알림으로 알려 드립니다.',
                btn('요청 취소', on('cancelJoin'))
            );
        return waiting(
            c,
            '직원 가입',
            'clock',
            state ? '회사에 들어가 있지 않습니다' : '요청이 없습니다',
            '직원 초대 코드를 입력하세요.',
            again
        );
    };

    view['C-02-1'] = c => {
        const l = get.link(c.p) || get.myLinks(c.uid, 'PENDING')[0];
        if (!l && (noOrg(me(c)) || me(c).join)) return staffWait(c);
        const f = l && T.db.factories[l.factory];
        const show = (mark, head, text, button) => waiting(c, '공장 연결', mark, head, text, button);
        if (!l)
            return show(
                'clock',
                '요청이 없습니다',
                '공장 코드를 입력해 연결을 요청하세요.',
                btn('공장 코드 입력', to('C-02'), 'btn--primary')
            );
        if (l.status === 'CONNECTED')
            return show(
                'check',
                `${e(f.name)}과<br>연결되었습니다`,
                '이제 앱을 쓸 수 있습니다.',
                btn('시작하기', on('tab', homeOf(me(c))), 'btn--primary')
            );
        if (l.status === 'REJECTED')
            return show(
                'clock',
                '연결되지 않았습니다',
                '공장에 확인한 뒤 다시 요청하세요.',
                btn('코드 다시 입력', to('C-02'), 'btn--primary')
            );
        return show(
            'clock',
            `${e(f.name)}의 승인을<br>기다리고 있습니다`,
            '승인되면 알림으로 알려 드립니다.',
            btn('요청 취소', on('cancelLink', l.id))
        );
    };

    init['C-03'] = c => ({ phone: me(c).phone });

    view['C-03'] = c => {
        const u = me(c),
            org = get.org(u.id),
            asks = org ? get.asks(u.id).length : 0;
        const links = get.myLinks(u.id).filter(l => l.status !== 'REVOKED');
        return page(
            root('마이'),
            panel(
                u.name,
                row(
                    org ? org.name : u.role === 'D' ? '배송자' : '소속 없음',
                    { F: '공장 운영자', D: '배송기사', P: '업체 담당자' }[u.role]
                ) +
                    (c.f.edit
                        ? input(c, 'phone', '연락처', { mode: 'tel' }) +
                          btn('연락처 저장', on('savePhone'), 'btn--primary btn--block')
                        : row('연락처', u.phone, btn('수정', on('set', 'edit', 'Y'), 'btn--small')))
            ) +
                (org
                    ? panel(
                          '우리 직원',
                          row(
                              '직원 관리',
                              asks ? `${asks}명이 승인을 기다립니다` : `${get.staff(org).length}명`,
                              asks ? chip(`${asks}명`, 'action') : icon('next', 'small'),
                              to('C-04')
                          )
                      )
                    : u.role === 'D'
                      ? ''
                      : panel('회사', btn('직원 코드 입력', to('C-02'), 'btn--primary btn--block'))) +
                (u.role === 'F' || noOrg(u)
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
            noOrg(u) ? '' : tabs(u.role, 'C-03')
        );
    };

    /* 직원 관리. 공장과 업체가 같은 화면을 쓴다. 관리자가 아니면 직원 목록만 보인다.
       c.f.ask = 재발급 확인, c.f.out = 관리할 직원 */
    const staffInvite = org => `
        <section class="code">
            <p>${e(org.name)} 직원 초대 코드</p>
            <p class="code__value">${staffCode(org.staffCode)}</p>
            <div class="code__actions">
                ${btn(icon('share', 'small') + '코드 보내기', on('share', staffCode(org.staffCode), '직원'), 'btn--grow btn--small')}
                ${btn(icon('refresh', 'small') + '재발급', on('set', 'ask', 'Y'), 'btn--grow btn--small')}
            </div>
        </section>
        ${notice(`우리 직원에게만 보내세요. ${org.kind === 'factory' ? '거래처와 배송자에게는 파트너 화면의 거래 초대 코드를 보냅니다.' : '승인한 직원은 주문과 정산서를 모두 볼 수 있습니다.'}`)}
    `;
    const staffAsks = asks =>
        panel(
            '승인 대기',
            asks
                .map(u =>
                    row(
                        u.name,
                        u.phone,
                        btn('거절', on('answerJoin', u.id, ''), 'btn--small') +
                            btn('승인', on('answerJoin', u.id, 'Y'), 'btn--small btn--primary')
                    )
                )
                .join(''),
            chip(`${asks.length}명`, 'action')
        );
    const staffDialog = c => {
        const cancel = btn('취소', on('closeStaff'), 'btn--grow'),
            u = c.f.out && get.user(c.f.out);
        if (c.f.ask)
            return dialog(
                '직원 코드를 새로 만들까요?',
                '<p>지금 코드는 바로 쓸 수 없게 됩니다. 이미 들어온 직원은 그대로입니다.</p>',
                cancel + btn('재발급하기', on('reissueStaff'), 'btn--primary btn--grow')
            );
        if (!u) return '';
        return dialog(
            `${e(u.name)}님 관리`,
            `
                <p>
                    ${u.admin ? '관리자입니다. 해제해도 주문과 정산서는 볼 수 있습니다.' : '관리자로 지정하면 직원을 초대하고 승인하고 내보낼 수 있습니다.'}
                </p>
                <p class="u-small u-muted">내보내면 회사의 주문과 정산서를 더 볼 수 없습니다. 지난 기록의 이름은 남습니다.</p>
                ${btn(u.admin ? '관리자 해제' : '관리자로 지정', on('setAdmin', u.id, u.admin ? '' : 'Y'), 'btn--primary btn--block')}
            `,
            cancel + btn('내보내기', on('removeStaff', u.id), 'btn--danger btn--grow')
        );
    };

    view['C-04'] = c => {
        const org = get.org(c.uid),
            admin = me(c).admin,
            asks = get.asks(c.uid),
            manage = u => (u.id === c.uid ? chip('나') : admin ? btn('관리', on('set', 'out', u.id), 'btn--small') : '');
        return page(
            top(c, '직원 관리'),
            (admin ? staffInvite(org) : notice('직원 초대와 승인은 관리자가 합니다.')) +
                (asks.length ? staffAsks(asks) : '') +
                panel(
                    '직원',
                    get
                        .staff(org)
                        .map(u => row(u.name, u.phone, (u.admin ? chip('관리자', 'done') : '') + manage(u)))
                        .join('')
                ),
            '',
            admin ? staffDialog(c) : ''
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
            const join = f.role !== 'D' && f.join;
            if (join && !f.code) return bad('code', '여덟 자리 직원 초대 코드를 입력하세요');
            if (f.role !== 'D' && !join && !f.company.trim()) return bad('company', '상호를 입력하세요');
            if (f.role === 'P' && !join && !f.address.trim()) return bad('address', '주소를 입력하세요');
            if (!f.name.trim()) return bad('name', '이름을 입력하세요');
            if (!/^\d{10,11}$/.test(digits(f.phone))) return bad('phone', '휴대폰 번호를 숫자 10~11자리로 입력하세요');
            if (!(f.pw.length >= 8 && /[a-z]/i.test(f.pw) && /\d/.test(f.pw)))
                return bad('pw', '비밀번호는 8자 이상, 영문과 숫자를 섞어 주세요');
            if (!f.agree) return bad('', '약관에 동의해 주세요');
            const r = T.call('signup', { ...f, join });
            if (r.key) f.err = r.key;
            done(s, r, join ? '가입을 요청했습니다' : '가입했습니다', u => {
                s.uid = u.id;
                s.tab(homeOf(u));
            });
        },
        connect: s => {
            if (!s.uid) return s.toast('먼저 로그인하세요', true);
            s.f.err = 'code';
            if (noOrg(get.user(s.uid)))
                return done(s, T.call('joinStaff', s.uid, s.f.code), '가입을 요청했습니다', () => s.go('C-02-1'));
            done(s, T.call('connect', s.uid, s.f.code), '연결을 요청했습니다', l => s.go('C-02-1', l.id));
        },
        cancelLink: (s, id) => done(s, T.call('cancelLink', id), '요청을 취소했습니다', () => s.go('C-02')),
        cancelJoin: s => done(s, T.call('cancelJoin', s.uid), '요청을 취소했습니다', () => s.go('C-02')),
        answerJoin: (s, uid, ok) =>
            done(s, T.call('answerJoin', s.uid, uid, !!ok), ok ? '직원으로 승인했습니다' : '요청을 거절했습니다'),
        closeStaff: s => {
            s.f.ask = s.f.out = '';
            s.draw();
        },
        reissueStaff: s => {
            s.f.ask = '';
            done(s, T.call('reissueStaff', s.uid), '직원 초대 코드를 새로 만들었습니다');
        },
        removeStaff: (s, uid) => {
            s.f.out = '';
            done(s, T.call('removeStaff', s.uid, uid), '직원을 내보냈습니다');
        },
        setAdmin: (s, uid, on) => {
            s.f.out = '';
            done(s, T.call('setAdmin', s.uid, uid, !!on), on ? '관리자로 지정했습니다' : '관리자에서 해제했습니다');
        },
        share: (s, code, kind) => {
            if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => {});
            s.toast(`${kind} 초대 코드 ${code}를 복사했습니다`);
        },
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
        openMonths: s => {
            Object.assign(s.f, { open: s.f.open ? '' : 'Y', year: Number(s.f.month.slice(0, 4)) });
            s.draw();
        },
        /* 연도별에서는 달도 그 해로 맞추고, 펼친 달력에서는 해만 넘긴다 */
        year: (s, y) => {
            const ks = get.months(y),
                same = `${y}-${s.f.month.slice(5)}`;
            s.f.year = Number(y);
            if (s.f.by === 'year') s.f.month = ks.includes(same) ? same : ks[ks.length - 1];
            s.draw();
        },
        month: (s, k) => {
            Object.assign(s.f, period(k));
            s.draw();
        }
    });

    window.APP.pushCard = card;
})();
