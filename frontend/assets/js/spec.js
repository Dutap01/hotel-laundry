/* 화면 원본 데이터. 화면을 고치면 여기를 고친다. 이름 · 번호 · 금액은 모두 예시다 */
(function () {
    const P = {
        home: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>',
        list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
        people: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6M16 5a3.5 3.5 0 010 6.500M18 14.500c2 .800 3 2.500 3 5.500"/>',
        bill: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
        user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>',
        truck: '<path d="M2 6h12v11H2zM14 10h4l4 4v3h-8z"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
        plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
        back: '<path d="M20 12H4M10 6l-6 6 6 6"/>', chevron: '<path d="M15 5l-7 7 7 7"/>',
        next: '<path d="M9 5l7 7-7 7"/>', check: '<path d="M5 12.500l5 5L19 7"/>',
        phone: '<path d="M5 3h4l2 5-2.500 2a12 12 0 005.500 5.500l2-2.500 5 2v4c0 1-1 2-2 2C10 21 3 14 3 5c0-1 1-2 2-2z"/>',
        camera: '<path d="M4 7h4l2-3h4l2 3h4v13H4z"/><circle cx="12" cy="13" r="4"/>',
        alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
        share: '<path d="M12 15V3M8 7l4-4 4 4M5 12v9h14v-9"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
        towel: '<path d="M5 4h14v16H5zM5 14h14M5 17h14"/>', refresh: '<path d="M20 11a8 8 0 10-2 6M20 5v6h-6"/>'
    };
    const icon = (n, size) => `<svg class="icon${size ? ' icon--' + size : ''}" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
    const go = id => id ? ` data-go="${id}"` : '';
    const btn = (label, to, mod = '') => `<button type="button" class="btn ${mod}"${go(to)}>${label}</button>`;
    const chip = (t, mod) => `<span class="chip${mod ? ' chip--' + mod : ''}">${t}</span>`;

    const top = (os, title, back) => `<header class="topbar${os === 'ios' ? ' topbar--ios' : ''}"><button type="button" class="topbar__btn" aria-label="뒤로"${go(back)}>${icon(os === 'ios' ? 'chevron' : 'back')}</button><h2 class="topbar__title">${title}</h2><span class="topbar__btn"></span></header>`;
    const root = title => `<header class="topbar topbar--root"><h2 class="topbar__title">${title}</h2></header>`;
    const TABS = {
        F: [['home', '홈', 'F-01'], ['list', '주문', 'F-03'], ['people', '파트너', 'F-02'], ['bill', '정산', 'F-05'], ['user', '마이', 'C-03']],
        D: [['truck', '오늘', 'D-01'], ['user', '마이', 'C-03']],
        P: [['home', '홈', 'P-01'], ['plus', '요청', 'P-02'], ['bill', '정산', 'P-04'], ['user', '마이', 'C-03']]
    };
    const tabs = (role, on) => `<nav class="tabbar">${TABS[role].map(([i, t, to]) => `<button type="button" class="tabbar__item${t === on ? ' is-selected' : ''}"${go(to)}>${icon(i)}${t}</button>`).join('')}</nav>`;
    const page = (head, body, foot = '', over = '') => `<div class="layout">${head}<div class="layout__body">${body}</div>${foot}${over}</div>`;
    const foot = html => `<div class="layout__foot">${html}</div>`;
    const sheet = html => `<div class="sheet"><div class="sheet__panel">${html}</div></div>`;

    /* filled: 끝난 칸 수, now: 지금 단계의 칸 번호, act: 보는 사람이 처리해야 하면 true(석류색) */
    const stripe = (filled, now, act) => `<div class="stripe">${['수거', '세탁', '배송', '검수'].map((t, i) => `<span class="stripe__step${i < filled ? ' is-filled' : i === now ? (act ? ' is-waiting' : ' is-current') : ''}">${t}</span>`).join('')}</div>`;
    const ticket = o => `<article class="ticket${o.action ? ' ticket--action' : ''}${o.done ? ' is-finished' : ''}"${go(o.to)}><div class="ticket__head">${o.no ? `<span class="ticket__order">${o.no}</span>` : ''}<div class="ticket__text"><h3 class="ticket__name">${o.name}</h3><p class="ticket__meta">${o.meta}</p></div>${o.chip || ''}</div>${o.stripe || ''}${o.foot ? `<div class="ticket__foot">${o.foot}</div>` : ''}</article>`;
    const row = (name, sub, value = '', to) => `<div class="row"${go(to)}><div class="row__text"><p class="row__name">${name}</p>${sub ? `<p class="row__sub">${sub}</p>` : ''}</div>${value}</div>`;
    const val = t => `<span class="row__value">${t}</span>`;
    const field = (label, value, o = {}) => `<div class="field${o.empty ? ' is-empty' : ''}${o.error ? ' is-error' : ''}"><span class="field__label">${label}</span><div class="field__input${o.area ? ' field__area' : ''}">${value}</div>${o.hint ? `<span class="field__hint">${o.hint}</span>` : ''}</div>`;
    const count = n => `<div class="count"><button type="button" class="count__btn" aria-label="줄이기">${icon('minus', 'small')}</button><span class="count__num">${n}</span><button type="button" class="count__btn" aria-label="늘리기">${icon('plus', 'small')}</button></div>`;
    const option = (name, sub, on, to) => `<button type="button" class="option${on ? ' is-selected' : ''}"${go(to)}><span class="option__text"><span class="option__name">${name}</span><br><span class="option__sub">${sub}</span></span><span class="option__mark">${icon('check')}</span></button>`;
    const segment = (items, on) => `<div class="segment">${items.map(t => `<button type="button" class="segment__item${t === on ? ' is-selected' : ''}">${t}</button>`).join('')}</div>`;
    const panel = (title, html, side = '') => `<section class="panel">${title ? `<h3 class="panel__title">${title}${side}</h3>` : ''}${html}</section>`;
    const table = (heads, rows, total) => `<table class="table"><thead><tr>${heads.map((h, i) => `<th class="table__head${i ? '' : ' table__first'}">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td class="table__cell${i ? '' : ' table__first'}${String(c).startsWith('!') ? ' is-diff' : ''}">${String(c).replace('!', '')}</td>`).join('')}</tr>`).join('')}</tbody>${total ? `<tfoot><tr><td class="table__total table__first">${total[0]}</td><td class="table__total" colspan="${heads.length - 1}">${total[1]}</td></tr></tfoot>` : ''}</table>`;

    /* 사진 자리: 개어 놓은 수건 그림 */
    const photo = kind => `<div class="photos__item"><svg class="photos__image" viewBox="0 0 120 90" role="img" aria-label="${kind === 'cart' ? '배송 카트 사진 예시' : '세탁물 사진 예시'}"><g fill="none" stroke="currentColor" stroke-width="1.500">${kind === 'cart' ? '<path d="M24 18v54h72V18M24 46h72"/><circle cx="34" cy="78" r="4"/><circle cx="86" cy="78" r="4"/><rect x="32" y="28" width="26" height="18"/><rect x="62" y="22" width="26" height="24"/><rect x="32" y="54" width="56" height="18"/>' : '<rect x="24" y="20" width="72" height="16" rx="7"/><rect x="24" y="37" width="72" height="16" rx="7"/><rect x="24" y="54" width="72" height="16" rx="7"/><path d="M76 20v16M80 20v16M76 37v16M80 37v16M76 54v16M80 54v16"/>'}</g></svg></div>`;
    const addPhoto = `<button type="button" class="photos__item photos__add">${icon('camera')}사진 추가</button>`;
    const signature = '<div class="sign"><svg class="sign__line" viewBox="0 0 300 90" role="img" aria-label="서명 예시"><path d="M60 58c14-34 26-36 24-8s14 12 24-6 14 24 26 4 16-20 20 0 26 4 40-10M70 72c50-8 100-8 150-4"/></svg></div>';
    const steps = (items) => `<ol class="steps">${items.map(([t, s, next]) => `<li class="steps__item${next ? ' is-next' : ''}"><span class="steps__time">${t}</span><span>${s}</span></li>`).join('')}</ol>`;
    const QTY = [['시트', 120, 118, 118], ['수건', 200, 200, '!196'], ['가운', 30, 30, 30]];

    const F03 = over => page(root('주문'),
        segment(['배차 전 2', '진행 중 5', '검수 3', '완료'], '배차 전 2') +
        ticket({ name: '스테이 온', meta: '1230-06, 오늘 11:20 요청', chip: chip('수거 배차 필요', 'action'), stripe: stripe(0, 0, true), foot: btn('수거 기사 지정', 'F-03-1', 'btn--primary btn--block') }) +
        ticket({ name: '바다호텔', meta: '1229-02, 어제 세탁 완료', chip: chip('배송 배차 필요', 'action'), stripe: stripe(2, 2, true), foot: btn('배송 기사 지정', 'F-03-1', 'btn--primary btn--block') }),
        tabs('F', '주문'), over);
    const F02 = over => page(root('파트너'),
        `<section class="code"><p>한빛세탁 초대 코드</p><p class="code__value">HB7K2M</p><div class="code__actions">${btn(icon('share', 'small') + '코드 보내기', '', 'btn--grow btn--small')}${btn(icon('refresh', 'small') + '재발급', 'F-02-1', 'btn--grow btn--small')}</div></section>` +
        panel('승인 대기', row('정민재', '배송자, 010-0000-1204', btn('거절', '', 'btn--small') + btn('승인', '', 'btn--small btn--primary')), chip('1명', 'action')) +
        panel('거래처', row('호텔 마루', '이번 달 42건', icon('next', 'small'), 'F-02-2') + row('스테이 온', '이번 달 18건', icon('next', 'small'), 'F-02-2') + row('바다호텔', '이번 달 31건', icon('next', 'small'), 'F-02-2') + row('오월 스테이', '단가 미입력', chip('단가 필요', 'action'), 'F-02-2')) +
        panel('배송기사', row('이하람', '오늘 6곳', icon('next', 'small'))),
        tabs('F', '파트너'), over);
    const P03 = over => page(top(over.os, '배송 검수', 'P-01'),
        `<div class="notice notice--action">${icon('alert', 'small')}<p class="notice__text">수건이 수거 때보다 4장 적습니다. 확인한 뒤 승인하세요.</p></div>` +
        panel('명세서', table(['품목', '요청', '수거', '배송'], QTY)) +
        panel('배송 사진', `<div class="photos">${photo('cart')}${photo('towel')}</div>`) +
        panel('인수 서명', signature + '<p class="u-small u-muted">최서윤, 오늘 14:32</p>'),
        foot(btn('이의 제기', 'P-03-1', 'btn--danger') + btn('승인하기', 'P-01', 'btn--primary btn--grow')), over.html);

    const S = [];
    const add = (group, no, name, path, features, rules, api, moves, mock) => S.push({ id: no, no, group, name, path, features, rules, api, moves, mock, live: false });

    /* ───── 공통 ───── */
    add('common', 'C-01', '로그인', '/login',
        ['휴대폰 번호와 비밀번호로 로그인한다', '로그인 상태를 유지한다'],
        ['번호는 숫자 10~11자리', '5번 틀리면 10분 동안 막는다', '번호와 비밀번호 중 무엇이 틀렸는지 알려 주지 않는다'],
        [['POST /api/auth/login', '{ phone, password } → { token, user: { userId, name, role } }']],
        [['로그인', 'F-01', '공장'], ['로그인', 'D-01', '배송자'], ['로그인', 'P-01', '업체'], ['회원가입', 'C-01-1']],
        () => `<div class="layout"><div class="page-start"><div class="page-start__brand">${icon('towel', 'large')}<h2 class="page-start__name">호텔 린넨의<br>수거부터 정산까지</h2></div>${field('휴대폰 번호', '010-0000-3021')}${field('비밀번호', '••••••••')}${btn('로그인', 'P-01', 'btn--primary btn--block')}${btn('회원가입', 'C-01-1', 'btn--text btn--block')}</div></div>`);
    add('common', 'C-01-1', '회원가입', '/signup',
        ['역할 하나를 고르고 기본 정보를 입력한다', '업체는 상호와 주소를, 공장은 상호를 더 입력한다'],
        ['역할은 가입 뒤에 바꿀 수 없다', '비밀번호는 8자 이상, 영문과 숫자 포함', '이미 가입한 번호는 거절한다', '약관과 개인정보 동의는 필수'],
        [['POST /api/auth/signup', '{ role, name, phone, password, companyName?, address? } → { token, user }']],
        [['가입하기', 'C-02', '배송자, 업체'], ['가입하기', 'F-01', '공장'], ['뒤로', 'C-01']],
        os => page(top(os, '회원가입', 'C-01'),
            '<h3 class="layout__heading">어떤 일을 하시나요?</h3>' + option('공장 운영자', '세탁 공장을 운영합니다') + option('배송자', '세탁물을 수거하고 배송합니다') + option('업체 담당자', '세탁을 맡기는 호텔, 숙소입니다', true) +
            field('상호', '호텔 마루') + field('이름', '최서윤') + field('휴대폰 번호', '010-0000-3021') + field('비밀번호', '8자 이상, 영문과 숫자', { empty: true }),
            foot(btn('가입하기', 'C-02', 'btn--primary btn--block'))));
    add('common', 'C-02', '공장 코드 입력', '/connect',
        ['공장에서 받은 6자리 코드를 입력해 연결을 요청한다', '배송자는 여러 공장에 요청할 수 있다'],
        ['영문 대문자와 숫자 6자리. 소문자는 대문자로 바꾼다', '없는 코드와 재발급 전의 코드는 "사용할 수 없는 코드"로 안내한다', '이미 연결됐거나 대기 중인 공장에는 다시 요청할 수 없다'],
        [['POST /api/connections', '{ code } → { connectionId, factoryName, status: "PENDING" }']],
        [['연결 요청', 'C-02-1'], ['나중에 하기', 'C-03']],
        os => page(top(os, '공장 연결', 'C-01'),
            `<h3 class="layout__heading">공장에서 받은 코드를 입력하세요</h3><div class="codebox">${[...'HB7K2M'].map(c => `<span class="codebox__cell">${c}</span>`).join('')}</div><p class="u-small u-muted">공장 운영자가 메신저로 보낸 여섯 자리 코드입니다.</p>`,
            foot(btn('나중에 하기', 'C-03', '') + btn('연결 요청', 'C-02-1', 'btn--primary btn--grow'))));
    add('common', 'C-02-1', '승인 대기', '/connect/pending',
        ['연결을 요청한 공장과 상태를 보여 준다', '승인되면 푸시가 오고 첫 화면으로 넘어간다'],
        ['승인 전에는 주문과 연락처를 볼 수 없다', '거절되면 이유 없이 "연결되지 않았습니다"와 다시 입력 버튼을 보여 준다'],
        [['GET /api/connections', '→ { totalRaw, data: [{ connectionId, factoryName, status, requestDttm }] }'], ['DELETE /api/connections/{id}', '→ true']],
        [['요청 취소', 'C-02'], ['승인됨', 'P-01', '업체'], ['승인됨', 'D-01', '배송자']],
        os => `<div class="layout">${top(os, '공장 연결', 'C-02')}<div class="page-wait">${icon('clock', 'large')}<h3 class="page-wait__title">한빛세탁의 승인을<br>기다리고 있습니다</h3><p class="u-muted">승인되면 알림으로 알려 드립니다.</p>${btn('요청 취소', 'C-02', '')}</div></div>`);
    add('common', 'C-03', '마이페이지', '/me',
        ['내 정보와 연결된 공장을 보고 연락처를 고친다', '알림을 켜고 끈다', '로그아웃, 탈퇴한다'],
        ['공장에는 연결된 공장 대신 상호 정보를 보여 준다', '진행 중인 주문이 있으면 탈퇴할 수 없다', '탈퇴해도 지난 주문과 정산의 상호는 남는다'],
        [['GET /api/me', '→ { userId, name, phone, role, companyName, pushYn }'], ['PUT /api/me', '{ phone, pushYn } → true'], ['DELETE /api/me', '→ true | 실패 사유']],
        [['공장 코드 추가', 'C-02'], ['로그아웃', 'C-01']],
        (os, role = 'P') => {
            const me = { F: ['윤지호', '한빛세탁', '공장 운영자', '010-0000-1000'], D: ['이하람', '배송자', '연결된 공장 2곳', '010-0000-2207'], P: ['최서윤', '호텔 마루', '업체 담당자', '010-0000-3021'] }[role];
            const linked = row('한빛세탁', '2026.11.02 연결', chip('연결됨', 'done')) + (role === 'D' ? row('새롬린넨', '2026.12.10 연결', chip('연결됨', 'done')) : '') + btn('공장 코드 추가', 'C-02', 'btn--block');
            const noti = { F: '수거 요청, 연결 요청, 승인과 이의', D: '새 배차, 배차 변경', P: '배송 출발, 검수 요청, 정산서' }[role];
            return page(root('마이'),
                panel(me[0], row(me[1], me[2]) + row('연락처', me[3], btn('수정', '', 'btn--small'))) +
                (role === 'F' ? '' : panel('연결된 공장', linked)) +
                panel('알림', row('진행 상태 알림', noti, '<span class="switch is-on" role="switch" aria-checked="true" aria-label="진행 상태 알림"><span class="switch__knob"></span></span>')) +
                `<div class="layout__line">${btn('로그아웃', 'C-01', 'btn--text')}${btn('탈퇴', '', 'btn--text')}</div>`, tabs(role, '마이'));
        });
    add('common', 'N-01', '푸시 알림', '(잠금 화면)',
        ['단계가 바뀌면 관련된 사람에게 알린다', '알림을 누르면 해당 화면이 바로 열린다'],
        ['긴급 이슈는 알림을 꺼도 공장에 보낸다', '알림에 연락처와 금액을 넣지 않는다', '로그아웃하면 그 기기에는 보내지 않는다'],
        [['POST /api/push-tokens', '{ token, platform: "ANDROID" | "IOS" } → true']],
        [['검수 요청', 'P-03'], ['배송 출발', 'P-01'], ['정산서', 'P-04']],
        os => { const push = (n, b, t, to) => `<button type="button" class="push${os === 'ios' ? ' push--ios' : ''}"${go(to)}><span class="push__logo">${icon('towel')}</span><span class="push__text"><span class="push__name"><span>${n}</span><span class="u-small u-muted">${t}</span></span><span class="push__body">${b}</span></span></button>`;
            return `<div class="layout"><div class="page-lock"><p class="page-lock__clock">14:33</p>${push('배송 검수가 필요합니다', '한빛세탁이 세탁물을 배송했습니다. 사진과 수량을 확인하세요.', '방금', 'P-03')}${push('배송을 출발했습니다', '이하람 기사가 호텔 마루로 가고 있습니다.', '40분 전', 'P-01')}${push('12월 정산서가 도착했습니다', '한빛세탁이 정산서를 발행했습니다.', '어제', 'P-04')}</div></div>`; });

    /* ───── 공장 운영자 ───── */
    add('factory', 'F-01', '공장 대시보드', '/factory',
        ['오늘 수거와 배송의 끝난 건수와 전체 건수를 보여 준다', '업체마다 진행 단계를 줄무늬로 보여 준다', '바로 처리할 일(이슈, 이의, 배차)을 맨 위에 둔다'],
        ['오늘은 한국 시간 0시 기준', '처리할 일은 긴급 이슈, 이의 제기, 배차 필요 순서', '거래처가 없으면 초대 코드 안내를 보여 준다', '화면을 당기면 새로 고친다'],
        [['GET /api/dashboard', '→ { pickup: { done, total }, delivery: { done, total }, todos: [{ type, orderId, title }], partners: [{ partnerId, name, orderId, status }] }']],
        [['긴급 이슈', 'F-04-1'], ['배차 필요', 'F-03'], ['업체', 'F-04']],
        () => page(root('한빛세탁'),
            '<section class="page-today"><p>12월 30일 수요일</p><div class="page-today__pair"><div class="page-today__item"><p class="page-today__num">7 / 9</p><p>수거 완료</p></div><div class="page-today__item"><p class="page-today__num">4 / 8</p><p>배송 완료</p></div></div></section>' +
            panel('처리할 일', row('호텔 마루가 이의를 제기했습니다', '수건 4장 부족', icon('next', 'small'), 'F-04-1') + row('기사 배차가 필요합니다', '수거 1건, 배송 1건', icon('next', 'small'), 'F-03'), chip('2건', 'action')) +
            '<h3 class="layout__heading">업체별 진행</h3>' +
            ticket({ name: '스테이 온', meta: '시트 60, 수건 90', chip: chip('수거 대기'), stripe: stripe(0, 0), to: 'F-04' }) +
            ticket({ name: '바다호텔', meta: '시트 80, 수건 140', chip: chip('세탁 완료'), stripe: stripe(2), to: 'F-04' }),
            tabs('F', '홈')));
    add('factory', 'F-02', '파트너 관리', '/factory/partners',
        ['우리 공장의 초대 코드를 보고 메신저로 보낸다', '연결 요청을 승인하거나 거절한다', '거래처와 배송기사 목록을 본다'],
        ['코드는 공장마다 하나이고 만료되지 않는다', '승인 대기가 있을 때만 해당 칸을 보여 준다', '단가가 없는 거래처에는 "단가 필요"를 표시한다'],
        [['GET /api/invite-code', '→ { code, issuedDttm }'], ['GET /api/connections', '?status → { totalRaw, data: [{ connectionId, name, role, phone, status }] }'], ['POST /api/connections/{id}/approve', '→ true'], ['POST /api/connections/{id}/reject', '→ true']],
        [['재발급', 'F-02-1'], ['거래처', 'F-02-2'], ['코드 보내기', '', '기기의 공유 창']],
        () => F02(''));
    add('factory', 'F-02-1', '코드 재발급 확인', '/factory/partners (시트)',
        ['새 코드를 만들기 전에 무엇이 바뀌는지 알려 준다'],
        ['재발급하면 옛 코드는 바로 쓸 수 없다', '이미 연결된 파트너와 승인 대기는 그대로 둔다', '겹치지 않는 코드가 나올 때까지 다시 만든다. 헷갈리는 0, O, 1, I 는 쓰지 않는다'],
        [['POST /api/invite-code/reissue', '→ { code, issuedDttm }']],
        [['취소', 'F-02'], ['재발급하기', 'F-02']],
        () => F02(sheet(`<h3 class="sheet__title">새 초대 코드를 만들까요?</h3><p>지금 코드 HB7K2M은 바로 쓸 수 없게 됩니다. 이미 연결된 파트너는 그대로 유지됩니다.</p><div class="sheet__actions">${btn('취소', 'F-02', 'btn--grow')}${btn('재발급하기', 'F-02', 'btn--primary btn--grow')}</div>`)));
    add('factory', 'F-02-2', '거래처 상세, 단가', '/factory/partners/:id',
        ['거래처 정보와 품목별 단가를 관리한다', '연결을 해지한다'],
        ['단가는 0보다 큰 원 단위 정수', '바꾼 단가는 다음 수거분부터 적용하고 지난 주문은 그대로 둔다', '진행 중인 주문이 있으면 해지할 수 없다', '해지해도 지난 주문과 정산은 남는다'],
        [['GET /api/connections/{id}', '→ { name, phone, address, prices: [{ itemId, itemName, price }] }'], ['PUT /api/connections/{id}/prices', '[{ itemId, price }] → true'], ['DELETE /api/connections/{id}', '→ true | 실패 사유']],
        [['저장', 'F-02'], ['연결 해지', 'F-02'], ['뒤로', 'F-02']],
        os => page(top(os, '호텔 마루', 'F-02'),
            panel('업체 정보', row('최서윤', '010-0000-3021', btn(icon('phone', 'small') + '전화', '', 'btn--small')) + row('주소', '서울 중구 예시로 12, 지하 1층 린넨실')) +
            panel('품목별 단가', row('시트', '장당', val('900원')) + row('수건', '장당', val('350원')) + row('가운', '벌당', val('1,200원')) + btn(icon('plus', 'small') + '품목 추가', '', 'btn--block')) +
            btn('연결 해지', 'F-02', 'btn--danger btn--block'),
            foot(btn('저장', 'F-02', 'btn--primary btn--block'))));
    add('factory', 'F-03', '주문, 배차', '/factory/orders',
        ['주문을 배차 전, 진행 중, 검수, 완료로 나눠 본다', '수거와 배송에 각각 기사를 지정한다'],
        ['배차 전은 오래된 요청부터, 나머지는 최신순 20건씩', '배송 배차는 세탁 완료 뒤에만 할 수 있다', '주문이 없으면 "배차할 주문이 없습니다"'],
        [['GET /api/orders', '?page&row&tab → { totalRaw, data: [{ orderId, orderNo, partnerName, status, requestDttm }] }']],
        [['기사 지정', 'F-03-1'], ['주문', 'F-04']],
        () => F03(''));
    add('factory', 'F-03-1', '기사 지정', '/factory/orders (시트)',
        ['연결된 기사 중 한 명을 고르고 방문 순서를 정한다', '기사마다 오늘 맡은 곳의 수를 보여 준다'],
        ['승인된 기사만 나온다', '방문 순서는 마지막으로 들어가고 바꿀 수 있다', '지정하면 기사에게 푸시를 보낸다', '기사가 출발하기 전까지 바꿀 수 있다'],
        [['POST /api/orders/{id}/assign', '{ type: "PICKUP" | "DELIVERY", driverId, visitDate, visitOrder } → true']],
        [['지정하기', 'F-03'], ['취소', 'F-03']],
        () => F03(sheet(`<h3 class="sheet__title">스테이 온 수거 기사</h3>${option('이하람', '오늘 6곳', true)}${option('강도윤', '오늘 3곳')}<div class="row"><div class="row__text"><p class="row__name">방문 순서</p><p class="row__sub">이하람 기사의 오늘 일정</p></div>${count(7)}</div><div class="sheet__actions">${btn('취소', 'F-03', 'btn--grow')}${btn('지정하기', 'F-03', 'btn--primary btn--grow')}</div>`)));
    add('factory', 'F-04', '주문 상세', '/factory/orders/:id',
        ['품목, 수량, 오염도를 보는 작업 지시서', '수거 사진과 진행 기록을 본다', '세탁 완료를 처리한다'],
        ['오염도는 보통, 심함 두 가지', '세탁 완료 버튼은 세탁 중일 때만 보인다', '요청과 수거 수량이 다르면 수거 수량을 강조한다'],
        [['GET /api/orders/{id}', '→ { orderNo, partnerName, status, items: [{ itemName, requestQty, pickupQty, deliveryQty, soilLevel }], files: [{ type, url }], history: [{ status, name, dttm }] }'], ['POST /api/orders/{id}/ready', '→ true']],
        [['세탁 완료', 'F-03'], ['뒤로', 'F-03']],
        os => page(top(os, '주문 1230-05', 'F-03'),
            ticket({ name: '호텔 마루', meta: '오늘 10:15 수거, 이하람 기사', chip: chip('세탁 중'), stripe: stripe(1, 1) }) +
            panel('작업 지시', table(['품목', '요청', '수거', '오염도'], [['시트', 90, '!88', '보통'], ['수건', 150, 150, '심함']])) +
            panel('수거 사진', `<div class="photos">${photo('towel')}${photo('cart')}</div><p class="u-small u-muted">수건 일부에 커피 얼룩</p>`) +
            panel('진행 기록', steps([['08:50', '최서윤 수거 요청'], ['09:05', '이하람 기사 배차'], ['10:15', '수거 완료'], ['', '세탁 완료 대기', true]])),
            foot(btn('세탁 완료', 'F-03', 'btn--primary btn--block'))));
    add('factory', 'F-04-1', '이의, 이슈 처리', '/factory/orders/:id/issue',
        ['업체의 이의와 기사의 긴급 이슈를 확인하고 처리한다', '수량을 고쳐 다시 검수를 요청한다'],
        ['처리 내용은 5자 이상 필수', '다시 요청하면 상태가 검수 대기로 돌아간다', '고치기 전 수량도 진행 기록에 남긴다'],
        [['GET /api/issues', '?orderId → { totalRaw, data: [{ issueId, type, content, userName, dttm }] }'], ['POST /api/orders/{id}/resolve', '{ items: [{ itemId, deliveryQty }], answer } → true']],
        [['다시 검수 요청', 'F-01'], ['뒤로', 'F-01']],
        os => page(top(os, '이의 처리', 'F-01'),
            `<div class="notice notice--action">${icon('alert', 'small')}<p class="notice__text"><span class="u-strong">호텔 마루, 방금</span><br>수건이 4장 부족합니다. 다시 확인해 주세요.</p></div>` +
            panel('배송 수량', row('시트', '수거 118', count(118)) + row('수건', '수거 200', count(196)) + row('가운', '수거 30', count(30))) +
            field('처리 내용', '수건 4장은 얼룩이 남아 재세탁 중입니다. 내일 함께 배송합니다.', { area: true }),
            foot(btn(icon('phone', 'small') + '전화', '', '') + btn('다시 검수 요청', 'F-01', 'btn--primary btn--grow'))));
    add('factory', 'F-05', '업체별 정산', '/factory/settlements',
        ['월을 골라 업체별 청구 금액을 본다', '정산서를 발행한다'],
        ['승인된 주문만 합산한다', '검수 대기와 이의 중인 주문은 건수로 따로 알려 준다', '달이 끝난 뒤에 발행할 수 있고, 발행하면 금액이 고정된다'],
        [['GET /api/settlements', '?month=2026-12 → { totalAmount, data: [{ settlementId, partnerName, orderCount, amount, status }] }']],
        [['업체', 'F-05-1']],
        () => page(root('정산'),
            segment(['11월', '12월'], '12월') +
            '<section class="page-today"><p>12월 청구 예정</p><p class="page-today__num">9,378,500원</p></section>' +
            panel('업체별 금액', row('호텔 마루', '승인 42건', val('4,291,000원'), 'F-05-1') + row('바다호텔', '승인 31건', val('3,105,000원'), 'F-05-1') + row('스테이 온', '승인 18건', val('1,982,500원'), 'F-05-1')) +
            `<div class="notice">${icon('clock', 'small')}<p class="notice__text">검수가 끝나지 않은 3건은 금액에 들어가지 않았습니다.</p></div>`, tabs('F', '정산')));
    add('factory', 'F-05-1', '정산 명세서', '/factory/settlements/:id',
        ['품목별 수량, 단가, 금액을 확인하고 발행한다'],
        ['금액은 배송 수량 × 수거일의 단가', '부가세 별도로 표시한다', '발행하면 업체에 푸시를 보낸다', '발행 뒤에는 고칠 수 없다'],
        [['GET /api/settlements/{id}', '→ { month, partnerName, items: [{ itemName, qty, price, amount }], totalAmount, status }'], ['POST /api/settlements/issue', '{ month, partnerId } → { settlementId }']],
        [['정산서 발행', 'F-05'], ['뒤로', 'F-05']],
        os => page(top(os, '12월 정산 명세서', 'F-05'),
            panel('호텔 마루', table(['품목', '수량', '단가', '금액'], [['시트', '2,360', '900', '2,124,000'], ['수건', '4,100', '350', '1,435,000'], ['가운', '610', '1,200', '732,000']], ['합계', '4,291,000원']) + '<p class="u-small u-muted">승인 42건, 부가세 별도</p>') +
            `<div class="notice">${icon('alert', 'small')}<p class="notice__text">12월이 끝난 뒤, 1월 1일부터 발행할 수 있습니다.</p></div>`,
            foot(btn('정산서 발행', '', 'btn--block is-disabled'))));

    /* ───── 배송자 ───── */
    add('driver', 'D-01', '오늘 일정', '/driver',
        ['오늘 배차된 수거와 배송을 방문 순서대로 보여 준다', '여러 공장의 일감을 함께 보고 공장으로 거를 수 있다', '배송 출발을 처리한다'],
        ['순서는 공장이 정한 방문 순서, 같으면 배차 시각 순', '끝낸 일은 이번 달 것까지 "끝낸 일"에서 본다', '일감이 없으면 "오늘 배차된 일이 없습니다"'],
        [['GET /api/orders', '?tab=today&factoryId → { totalRaw, data: [{ orderId, type, visitOrder, partnerName, factoryName, address, status }] }'], ['POST /api/orders/{id}/depart', '→ true']],
        [['일감', 'D-02'], ['배송 출발', 'D-02', '업체에 푸시']],
        () => page(root('오늘 일정'),
            segment(['남은 일 3', '끝낸 일'], '남은 일 3') +
            ticket({ no: 1, name: '호텔 마루', meta: '한빛세탁, 중구 예시로 12', chip: chip('배송'), stripe: stripe(2, 2), foot: btn('배송 출발', 'D-02', 'btn--primary btn--block') }) +
            ticket({ no: 2, name: '스테이 온', meta: '한빛세탁, 마포구 예시길 8', chip: chip('수거'), stripe: stripe(0, 0), to: 'D-03' }) +
            ticket({ no: 3, name: '게스트하우스 담', meta: '새롬린넨, 종로구 예시길 21', chip: chip('수거'), stripe: stripe(0, 0), to: 'D-02' }), tabs('D', '오늘')));
    add('driver', 'D-02', '작업 상세', '/driver/jobs/:id',
        ['주소, 담당자, 품목과 수량을 확인한다', '전화를 걸고 지도 앱으로 길을 찾는다'],
        ['자신에게 배차된 일감만 볼 수 있다', '배송 완료는 출발 처리 뒤에 할 수 있다'],
        [['GET /api/orders/{id}', '→ { partnerName, address, contactName, contactPhone, memo, items: [{ itemName, qty }] }']],
        [['배송 완료하기', 'D-04'], ['긴급 이슈', 'D-05'], ['뒤로', 'D-01'], ['길 찾기', '', '기기의 지도 앱']],
        os => page(top(os, '호텔 마루 배송', 'D-01'),
            panel('방문할 곳', row('서울 중구 예시로 12', '지하 1층 린넨실, 후문 이용') + row('최서윤', '010-0000-3021', btn(icon('phone', 'small') + '전화', '', 'btn--small')) + btn('길 찾기', '', 'btn--block')) +
            panel('배송할 품목', row('시트', '', val('118장')) + row('수건', '', val('196장')) + row('가운', '', val('30벌'))) +
            btn(icon('alert', 'small') + '긴급 이슈 보고', 'D-05', 'btn--danger btn--block'),
            foot(btn('배송 완료하기', 'D-04', 'btn--primary btn--block'))));
    add('driver', 'D-03', '수거 완료', '/driver/jobs/:id/pickup',
        ['실제 수거 수량을 입력한다', '오염, 파손 사진을 찍어 올린다'],
        ['처음 값은 요청 수량', '사진은 1장 이상 5장 이하, 올리기 전에 긴 쪽 1600px 로 줄인다', '심한 오염이 있으면 사진이 있어야 한다', '저장에 실패하면 입력한 값을 남기고 다시 시도하게 한다'],
        [['POST /api/files', '파일 → { fileId, url }'], ['POST /api/orders/{id}/pickup', '{ items: [{ itemId, pickupQty, soilLevel }], fileIds, memo } → true']],
        [['수거 완료', 'D-01'], ['뒤로', 'D-01']],
        os => page(top(os, '스테이 온 수거', 'D-01'),
            panel('실제 수량', row('시트', '요청 60', count(60)) + row('수건', '요청 90', count(88)) + row('가운', '요청 0', count(0))) +
            panel('오염도', segment(['보통', '심함'], '심함')) +
            panel('사진', `<div class="photos">${photo('towel')}${addPhoto}</div>`, '<span class="u-small u-muted">1 / 5</span>') +
            field('메모', '수건 일부에 커피 얼룩', { area: true }),
            foot(btn('수거 완료', 'D-01', 'btn--primary btn--block'))));
    add('driver', 'D-04', '배송 완료', '/driver/jobs/:id/deliver',
        ['하역한 세탁물 사진을 찍는다', '업체 담당자의 서명을 화면에서 받는다'],
        ['사진 1장 이상과 서명이 모두 있어야 버튼이 켜진다', '서명한 사람의 이름을 함께 적는다', '완료하면 업체와 공장에 푸시를 보낸다'],
        [['POST /api/files', '파일 → { fileId, url }'], ['POST /api/orders/{id}/deliver', '{ fileIds, signFileId, signerName } → true']],
        [['배송 완료', 'D-01'], ['뒤로', 'D-02']],
        os => page(top(os, '호텔 마루 배송', 'D-02'),
            panel('하역 사진', `<div class="photos">${photo('cart')}${addPhoto}</div>`, '<span class="u-small u-muted">1 / 5</span>') +
            panel('인수 서명', field('서명하는 분', '최서윤') + signature, btn('다시 쓰기', '', 'btn--small btn--text')) +
            '<p class="u-small u-muted">서명은 세탁물을 받았다는 확인입니다. 수량 검수는 업체 앱에서 따로 합니다.</p>',
            foot(btn('배송 완료', 'D-01', 'btn--primary btn--block'))));
    add('driver', 'D-05', '긴급 이슈 보고', '/driver/jobs/:id/issue',
        ['차량 고장, 업체 휴무 같은 일을 공장에 바로 알린다'],
        ['그 일감을 지시한 공장에만 보낸다', '종류는 필수, 기타를 고르면 내용도 필수', '보내도 일감의 단계는 바뀌지 않는다'],
        [['POST /api/issues', '{ orderId, type: "VEHICLE" | "CLOSED" | "DELAY" | "ETC", content } → { issueId }']],
        [['공장에 알리기', 'D-02'], ['뒤로', 'D-02']],
        os => page(top(os, '긴급 이슈', 'D-02'),
            '<h3 class="layout__heading">무슨 일이 있나요?</h3>' + option('차량 고장', '이동할 수 없습니다', true) + option('업체 휴무', '문이 닫혀 있거나 담당자가 없습니다') + option('도착 지연', '약속한 시간보다 늦습니다') + option('기타', '직접 적습니다') +
            field('내용', '남은 일정을 다른 기사가 맡아야 합니다.', { area: true }),
            foot(btn('공장에 알리기', 'D-02', 'btn--primary btn--block'))));

    /* ───── 업체 담당자 ───── */
    add('partner', 'P-01', '업체 대시보드', '/partner',
        ['맡긴 세탁물이 어느 단계인지 보여 준다', '검수할 배송을 맨 위에 둔다'],
        ['검수 필요, 배송 출발, 세탁 중, 수거 대기 순서', '완료된 주문은 7일 동안 보여 준다', '주문이 없으면 수거 요청 버튼을 보여 준다'],
        [['GET /api/dashboard', '→ { orders: [{ orderId, orderNo, status, items: [{ itemName, qty }], dttm }] }']],
        [['검수하기', 'P-03'], ['수거 요청', 'P-02']],
        () => page(root('호텔 마루'),
            ticket({ action: true, name: '배송이 도착했습니다', meta: '1230-03, 시트 118, 수건 196, 가운 30', chip: chip('검수 필요', 'action'), stripe: stripe(3, 3, true), foot: btn('검수하기', 'P-03', 'btn--primary btn--block') }) +
            '<h3 class="layout__heading">진행 중</h3>' +
            ticket({ name: '시트 88, 수건 150', meta: '1230-05, 오늘 10:15 수거', chip: chip('세탁 중'), stripe: stripe(1, 1) }) +
            ticket({ name: '가운 20', meta: '1230-08, 오늘 13:40 요청', chip: chip('수거 대기'), stripe: stripe(0, 0) }), tabs('P', '홈')));
    add('partner', 'P-02', '수거 요청', '/partner/request',
        ['품목과 수량을 정해 수거를 요청한다', '지난 요청을 불러와 같은 내용으로 요청한다'],
        ['수량이 1 이상인 품목이 하나는 있어야 한다', '희망 시간은 오늘부터 7일 안', '공장이 여러 곳이면 공장을 먼저 고른다', '배차 전까지 취소할 수 있다'],
        [['GET /api/orders', '?tab=last → { data: [{ items }] }'], ['POST /api/orders', '{ factoryId, wishDttm, memo, items: [{ itemId, requestQty }] } → { orderId, orderNo }']],
        [['수거 요청', 'P-01']],
        () => page(root('수거 요청'),
            btn(icon('refresh', 'small') + '지난 요청 불러오기', '', 'btn--block') +
            panel('품목과 수량', row('시트', '', count(90)) + row('수건', '', count(150)) + row('가운', '', count(0))) +
            field('희망 시간', '내일 오전 9시 ~ 11시') + field('요청 사항', '지하 1층 린넨실 앞에 두겠습니다', { empty: false }) +
            btn('수거 요청', 'P-01', 'btn--primary btn--block'), tabs('P', '요청')));
    add('partner', 'P-03', '배송 검수, 승인', '/partner/orders/:id/inspect',
        ['명세서, 배송 사진, 서명을 한 화면에서 확인한다', '이상이 없으면 승인하고, 있으면 이의를 제기한다'],
        ['수거와 배송 수량이 다르면 맨 위에 알리고 해당 숫자를 강조한다', '승인하면 되돌릴 수 없어 한 번 더 묻는다', '자동 승인은 없다. 다음 날 오전 10시에 다시 알린다', '승인한 배송 수량이 정산에 쓰인다'],
        [['GET /api/orders/{id}', '→ { orderNo, items: [{ itemName, requestQty, pickupQty, deliveryQty }], files: [{ type, url }], signerName, deliveredDttm }'], ['POST /api/orders/{id}/approve', '→ true']],
        [['승인하기', 'P-01'], ['이의 제기', 'P-03-1'], ['뒤로', 'P-01']],
        os => P03({ os, html: '' }));
    add('partner', 'P-03-1', '이의 제기', '/partner/orders/:id/inspect (시트)',
        ['문제의 종류와 내용을 적어 공장에 보낸다'],
        ['종류와 5자 이상의 내용이 필수', '보내면 상태가 "확인 중"으로 바뀌고 정산에서 빠진다', '공장이 처리하면 다시 검수한다'],
        [['POST /api/orders/{id}/dispute', '{ type: "QTY" | "DAMAGE" | "STAIN" | "ETC", content } → { issueId }']],
        [['공장에 보내기', 'P-01'], ['취소', 'P-03']],
        os => P03({ os, html: sheet(`<h3 class="sheet__title">어떤 문제가 있나요?</h3>${segment(['수량', '파손', '오염', '기타'], '수량')}${field('내용', '수건이 4장 부족합니다. 다시 확인해 주세요.', { area: true })}<div class="sheet__actions">${btn('취소', 'P-03', 'btn--grow')}${btn('공장에 보내기', 'P-01', 'btn--primary btn--grow')}</div>`) }));
    add('partner', 'P-04', '월별 정산서', '/partner/settlements',
        ['공장이 발행한 월별 청구 내역을 본다', '품목별 수량과 단가를 확인한다'],
        ['발행된 정산서만 보인다', '최근 12개월', '발행 전이면 "아직 발행된 정산서가 없습니다"'],
        [['GET /api/settlements', '?month=2026-11 → { data: [{ settlementId, factoryName, amount, issuedDttm }] }'], ['GET /api/settlements/{id}', '→ { items: [{ itemName, qty, price, amount }], totalAmount }']],
        [],
        () => page(root('정산서'),
            segment(['9월', '10월', '11월'], '11월') +
            '<section class="page-today"><p>한빛세탁 11월 청구 금액</p><p class="page-today__num">3,880,000원</p></section>' +
            panel('품목별 내역', table(['품목', '수량', '단가', '금액'], [['시트', '2,100', '900', '1,890,000'], ['수건', '3,800', '350', '1,330,000'], ['가운', '550', '1,200', '660,000']], ['합계', '3,880,000원']) + '<p class="u-small u-muted">12월 1일 발행, 부가세 별도</p>'), tabs('P', '정산')));

    window.SPEC = {
        title: '호텔 세탁 수거 배송 관리 앱', version: 'v0.1', date: '2026-12-30',
        overview: '세탁 공장, 배송기사, 거래 업체가 초대 코드로 연결되어 수거 요청부터 월별 정산까지 한 앱에서 처리한다. 화면은 Android(360×800)와 iPhone(390×844)을 나란히 둔다.',
        groups: [
            { id: 'common', name: '공통', text: '가입하고 공장과 연결하기까지. 배송자와 업체는 공장이 승인해야 주문을 볼 수 있다.' },
            { id: 'factory', name: '공장 운영자', text: '요청 확인, 배차, 세탁 완료, 이의 처리, 정산 발행.' },
            { id: 'driver', name: '배송자', text: '오늘 갈 곳을 순서대로 처리한다. 한 손으로 누를 수 있게 버튼을 아래에 둔다.' },
            { id: 'partner', name: '업체 담당자', text: '맡긴 세탁물의 단계를 보고, 도착한 배송을 검수한다.' }
        ],
        flow: [['P-02', '업체가 수거 요청'], ['F-03', '공장이 수거 배차'], ['D-03', '기사가 수거 완료'], ['F-04', '공장이 세탁 완료'], ['F-03-1', '공장이 배송 배차'], ['D-01', '기사가 배송 출발'], ['D-04', '사진과 서명으로 배송 완료'], ['P-03', '업체가 검수, 승인'], ['F-05-1', '공장이 정산서 발행'], ['P-04', '업체가 정산서 확인']],
        screens: S
    };
})();
