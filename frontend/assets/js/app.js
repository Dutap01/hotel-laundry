/* 화면 모양과 버튼. 화면 번호는 spec.js 와 같다. c = 휴대폰 한 대의 상태 { uid, os, p(대상), f(입력값) } */
(function () {
    const MAP = window.MAP, T = window.STORE, { get, ITEMS, LABEL, STAGE, CAUSE, KIND } = T;
    const e = t => String(t == null ? '' : t).replace(/[&<>"]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[x]);
    const won = n => n.toLocaleString('ko-KR') + '원', num = n => n.toLocaleString('ko-KR');
    const P = {
        home: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>', list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
        people: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6M16 5a3.5 3.5 0 010 6.500M18 14.500c2 .800 3 2.500 3 5.500"/>',
        bill: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>',
        truck: '<path d="M2 6h12v11H2zM14 10h4l4 4v3h-8z"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
        back: '<path d="M20 12H4M10 6l-6 6 6 6"/>', chevron: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>', check: '<path d="M5 12.500l5 5L19 7"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
        phone: '<path d="M5 3h4l2 5-2.500 2a12 12 0 005.500 5.500l2-2.500 5 2v4c0 1-1 2-2 2C10 21 3 14 3 5c0-1 1-2 2-2z"/>', camera: '<path d="M4 7h4l2-3h4l2 3h4v13H4z"/><circle cx="12" cy="13" r="4"/>',
        alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>', share: '<path d="M12 15V3M8 7l4-4 4 4M5 12v9h14v-9"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
        left: '<path d="M18 20V11H6M10 6l-5 5 5 5"/>', right: '<path d="M6 20V11h12M14 6l5 5-5 5"/>', straight: '<path d="M12 21V4M6 10l6-6 6 6"/>',
        towel: '<path d="M5 4h14v16H5zM5 14h14M5 17h14"/>', refresh: '<path d="M20 11a8 8 0 10-2 6M20 5v6h-6"/>'
    };

    /* ───── 부품 ───── */
    const icon = (n, size) => `<svg class="icon${size ? ' icon--' + size : ''}" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
    const on = (act, ...arg) => act ? ` data-act="${act}" data-arg="${e(arg.join('|'))}"` : '';
    const to = (id, p) => on('go', id, p == null ? '' : p);
    const btn = (label, at, mod = '') => `<button type="button" class="btn ${mod}"${at || ''}>${label}</button>`;
    const chip = (t, mod) => `<span class="chip${mod ? ' chip--' + mod : ''}">${t}</span>`;
    const top = (c, title) => `<header class="topbar${c.os === 'ios' ? ' topbar--ios' : ''}"><button type="button" class="topbar__btn" aria-label="뒤로"${on('back')}>${icon(c.os === 'ios' ? 'chevron' : 'back')}</button><h2 class="topbar__title">${e(title)}</h2><span class="topbar__btn"></span></header>`;
    const root = title => `<header class="topbar topbar--root"><h2 class="topbar__title">${e(title)}</h2></header>`;
    const TABS = { F: [['home', '홈', 'F-01'], ['list', '주문', 'F-03'], ['people', '파트너', 'F-02'], ['bill', '정산', 'F-05'], ['user', '마이', 'C-03']], D: [['truck', '오늘', 'D-01'], ['user', '마이', 'C-03']], P: [['home', '홈', 'P-01'], ['plus', '요청', 'P-02'], ['bill', '정산', 'P-04'], ['user', '마이', 'C-03']] };
    const tabs = (role, now) => `<nav class="tabbar">${TABS[role].map(([i, t, id]) => `<button type="button" class="tabbar__item${id === now ? ' is-selected' : ''}"${on('tab', id)}>${icon(i)}${t}</button>`).join('')}</nav>`;
    const page = (head, body, foot = '', over = '') => `<div class="layout">${head}<div class="layout__body">${body}</div>${foot}${over}</div>`;
    const foot = html => `<div class="layout__foot">${html}</div>`;
    const sheet = html => `<div class="sheet"><div class="sheet__panel">${html}</div></div>`;
    const stripe = (o, act) => { const [done, now] = STAGE[o.status]; return `<div class="stripe">${['수거', '세탁', '배송', '검수'].map((t, i) => `<span class="stripe__step${i < done ? ' is-filled' : i === now ? (act ? ' is-waiting' : ' is-current') : ''}">${t}</span>`).join('')}</div>`; };
    const ticket = o => `<article class="ticket${o.action ? ' ticket--action' : ''}${o.done ? ' is-finished' : ''}"${o.at || ''}><div class="ticket__head">${o.no ? `<span class="ticket__order">${o.no}</span>` : ''}<div class="ticket__text"><h3 class="ticket__name">${e(o.name)}</h3><p class="ticket__meta">${e(o.meta)}</p></div>${o.chip || ''}</div>${o.stripe || ''}${o.foot ? `<div class="ticket__foot">${o.foot}</div>` : ''}</article>`;
    const row = (name, sub, value = '', at = '') => `<div class="row"${at}><div class="row__text"><p class="row__name">${e(name)}</p>${sub ? `<p class="row__sub">${e(sub)}</p>` : ''}</div>${value}</div>`;
    const val = t => `<span class="row__value">${t}</span>`, more = () => icon('next', 'small');
    const input = (c, key, label, o = {}) => `<label class="field${c.f.err === key ? ' is-error' : ''}"><span class="field__label">${label}</span>${o.area ? `<textarea class="field__input field__area" data-f="${key}" rows="3" placeholder="${e(o.hint)}">${e(c.f[key])}</textarea>` : `<input class="field__input" data-f="${key}" type="${o.type || 'text'}" inputmode="${o.mode || 'text'}" placeholder="${e(o.hint)}" value="${e(c.f[key])}" autocomplete="off">`}</label>`;
    const choose = (c, key, label, list) => `<label class="field"><span class="field__label">${label}</span><select class="field__input" data-f="${key}">${list.map(t => `<option${c.f[key] === t ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
    const count = (c, key) => `<div class="count"><button type="button" class="count__btn" aria-label="줄이기"${on('step', key, -1)}>${icon('minus', 'small')}</button><input class="count__num" data-f="${key}" data-num inputmode="numeric" aria-label="수량" value="${c.f[key] || 0}"><button type="button" class="count__btn" aria-label="늘리기"${on('step', key, 1)}>${icon('plus', 'small')}</button></div>`;
    const option = (name, sub, sel, at) => `<button type="button" class="option${sel ? ' is-selected' : ''}" aria-pressed="${!!sel}"${at}><span class="option__text"><span class="option__name">${e(name)}</span><br><span class="option__sub">${e(sub)}</span></span><span class="option__mark">${icon('check')}</span></button>`;
    const segment = (c, key, items) => `<div class="segment">${items.map(([v, t]) => `<button type="button" class="segment__item${String(c.f[key]) === String(v) ? ' is-selected' : ''}"${on('set', key, v)}>${t}</button>`).join('')}</div>`;
    const panel = (title, html, side = '') => `<section class="panel">${title ? `<h3 class="panel__title">${e(title)}${side}</h3>` : ''}${html}</section>`;
    const table = (heads, rows, total) => `<table class="table"><thead><tr>${heads.map((h, i) => `<th class="table__head${i ? '' : ' table__first'}">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td class="table__cell${i ? '' : ' table__first'}${String(x).startsWith('!') ? ' is-diff' : ''}">${String(x).replace('!', '')}</td>`).join('')}</tr>`).join('')}</tbody>${total ? `<tfoot><tr><td class="table__total table__first">${total[0]}</td><td class="table__total" colspan="${heads.length - 1}">${total[1]}</td></tr></tfoot>` : ''}</table>`;
    const notice = (text, mod = '', i = 'alert') => `<div class="notice${mod ? ' notice--' + mod : ''}">${icon(i, 'small')}<p class="notice__text">${text}</p></div>`;
    const empty = (title, text, button = '') => `<div class="empty">${icon('towel', 'large')}<h3 class="empty__title">${title}</h3><p class="u-muted">${text}</p>${button}</div>`;
    const drawing = k => k === 'cart' ? '<path d="M24 18v54h72V18M24 46h72"/><circle cx="34" cy="78" r="4"/><circle cx="86" cy="78" r="4"/><rect x="32" y="28" width="26" height="18"/><rect x="62" y="22" width="26" height="24"/><rect x="32" y="54" width="56" height="18"/>' : '<rect x="24" y="20" width="72" height="16" rx="7"/><rect x="24" y="37" width="72" height="16" rx="7"/><rect x="24" y="54" width="72" height="16" rx="7"/><path d="M76 20v16M80 20v16M76 37v16M80 37v16M76 54v16M80 54v16"/>';
    const photo = (k, i, edit) => `<div class="photos__item"><svg class="photos__image" viewBox="0 0 120 90" role="img" aria-label="사진 예시"><g fill="none" stroke="currentColor" stroke-width="1.500">${drawing(k)}</g></svg>${edit ? `<button type="button" class="photos__remove" aria-label="사진 지우기"${on('dropPhoto', i)}>${icon('close', 'small')}</button>` : ''}</div>`;
    const photos = (list, edit) => `<div class="photos">${list.map((k, i) => photo(k, i, edit)).join('')}${edit && list.length < 5 ? `<button type="button" class="photos__item photos__add"${on('addPhoto')}>${icon('camera')}사진 추가</button>` : ''}</div>`;
    const sign = (d, edit) => `<div class="sign${edit ? ' sign--edit' : ''}"${edit ? ' data-sign' : ''}><svg class="sign__line" viewBox="0 0 300 110" role="img" aria-label="서명"><path d="${d || ''}"/></svg>${edit && !d ? '<p class="sign__hint">여기에 손가락으로 서명하세요</p>' : ''}</div>`;
    const steps = o => `<ol class="steps">${o.history.map(([t, s]) => `<li class="steps__item"><span class="steps__time">${t}</span><span>${e(s)}</span></li>`).join('')}${o.status === 'APPROVED' || o.status === 'CANCELED' ? '' : `<li class="steps__item is-next"><span class="steps__time">지금</span><span>${LABEL[o.status]}</span></li>`}</ol>`;

    /* ───── 자주 쓰는 값 ───── */
    const me = c => get.user(c.uid), partner = o => T.db.partners[o.partner], factory = o => T.db.factories[o.factory];
    const qtyOf = o => T.sum(o.del) ? o.del : T.sum(o.pick) ? o.pick : o.req;
    const words = q => Object.entries(q).map(([k, n]) => `${get.item(k).name} ${n}`).join(', ');
    const last = o => (o.history[o.history.length - 1] || [''])[0];
    const isPickup = o => ['REQUESTED', 'PICKUP_ASSIGNED'].includes(o.status);
    const fill = (q, pre = 'q.') => Object.fromEntries(Object.entries(q).map(([k, n]) => [pre + k, n]));
    const read = (f, pre = 'q.') => Object.fromEntries(Object.entries(f).filter(([k]) => k.startsWith(pre)).map(([k, n]) => [k.slice(pre.length), Number(n) || 0]));
    const compare = o => Object.keys({ ...o.req, ...o.pick }).map(k => [get.item(k).name, o.req[k] || 0, o.pick[k] == null ? 0 : (o.pick[k] !== (o.req[k] || 0) && !T.sum(o.del) ? '!' : '') + o.pick[k], (o.del[k] || 0) !== (o.pick[k] || 0) ? '!' + (o.del[k] || 0) : o.del[k]]);
    const homeOf = u => u.role === 'F' ? 'F-01' : get.myLinks(u.id, 'CONNECTED').length ? (u.role === 'D' ? 'D-01' : 'P-01') : get.myLinks(u.id, 'PENDING').length ? 'C-02-1' : 'C-02';

    /* ───── 화면 ───── */
    const V = {}, INIT = {};
    INIT['C-01'] = () => ({ phone: '010-0000-3021', pw: 'test1234' });
    V['C-01'] = c => `<div class="layout"><div class="page-start"><div class="page-start__brand">${icon('towel', 'large')}<h2 class="page-start__name">호텔 린넨의<br>수거부터 정산까지</h2></div>${input(c, 'phone', '휴대폰 번호', { mode: 'tel' })}${input(c, 'pw', '비밀번호', { type: 'password' })}${btn('로그인', on('login'), 'btn--primary btn--block')}${btn('회원가입', to('C-01-1'), 'btn--text btn--block')}<div class="page-start__sample"><p class="u-small u-muted">예시 계정</p><div class="layout__line">${[['공장', 'u1'], ['배송자', 'u3'], ['업체', 'u2']].map(([t, id]) => btn(t, on('sample', id), 'btn--small btn--grow')).join('')}</div></div></div></div>`;

    V['C-01-1'] = c => page(top(c, '회원가입'), '<h3 class="layout__heading">어떤 일을 하시나요?</h3>' + [['F', '공장 운영자', '세탁 공장을 운영합니다'], ['D', '배송자', '세탁물을 수거하고 배송합니다'], ['P', '업체 담당자', '세탁을 맡기는 호텔, 숙소입니다']].map(([r, t, s]) => option(t, s, c.f.role === r, on('set', 'role', r))).join('') + '<p class="u-small u-muted">직종은 가입한 뒤에 바꿀 수 없습니다.</p>',
        foot(btn('다음', on('roleNext'), `btn--block ${c.f.role ? 'btn--primary' : 'is-disabled'}`)));
    INIT['C-01-2'] = c => ({ role: c.p || 'P', company: '', address: '', name: '', phone: '', pw: '', agree: '' });
    V['C-01-2'] = c => page(top(c, { F: '공장 정보', D: '배송자 정보', P: '업체 정보' }[c.f.role]),
        (c.f.role !== 'D' ? input(c, 'company', '상호', { hint: c.f.role === 'F' ? '예: 맑은세탁' : '예: 호텔 새벽' }) : '') + (c.f.role === 'P' ? input(c, 'address', '주소', { hint: '세탁물을 가져갈 곳' }) : '') +
        input(c, 'name', '이름') + input(c, 'phone', '휴대폰 번호', { mode: 'tel', hint: '010-0000-0000' }) + input(c, 'pw', '비밀번호', { type: 'password', hint: '8자 이상, 영문과 숫자' }) + option('약관과 개인정보 처리에 동의합니다', '가입에 꼭 필요합니다', c.f.agree, on('set', 'agree', c.f.agree ? '' : 'Y')),
        foot(btn('가입하기', on('signup'), 'btn--primary btn--block')));

    INIT['C-02'] = () => ({ code: '' });
    V['C-02'] = c => page(top(c, '공장 연결'), `<h3 class="layout__heading">공장에서 받은 코드를 입력하세요</h3><label class="codebox${c.f.err === 'code' ? ' is-error' : ''}"><input class="codebox__input" data-f="code" data-code maxlength="6" autocapitalize="characters" autocomplete="off" aria-label="공장 코드 여섯 자리" placeholder="HB7K2M" value="${e(c.f.code)}"></label><p class="u-small u-muted">공장 운영자가 메신저로 보낸 여섯 자리 코드입니다.</p>`,
        foot(btn('나중에 하기', on('tab', 'C-03')) + btn('연결 요청', on('connect'), 'btn--primary btn--grow')));
    V['C-02-1'] = c => { const l = get.link(c.p) || get.myLinks(c.uid, 'PENDING')[0]; const f = l && T.db.factories[l.factory];
        const body = !l ? ['요청이 없습니다', '공장 코드를 입력해 연결을 요청하세요.', btn('공장 코드 입력', to('C-02'), 'btn--primary')] : l.status === 'CONNECTED' ? [`${e(f.name)}과<br>연결되었습니다`, '이제 앱을 쓸 수 있습니다.', btn('시작하기', on('tab', homeOf(me(c))), 'btn--primary')] : l.status === 'REJECTED' ? ['연결되지 않았습니다', '공장에 확인한 뒤 다시 요청하세요.', btn('코드 다시 입력', to('C-02'), 'btn--primary')] : [`${e(f.name)}의 승인을<br>기다리고 있습니다`, '승인되면 알림으로 알려 드립니다.', btn('요청 취소', on('cancelLink', l.id))];
        return `<div class="layout">${top(c, '공장 연결')}<div class="page-wait">${icon(l && l.status === 'CONNECTED' ? 'check' : 'clock', 'large')}<h3 class="page-wait__title">${body[0]}</h3><p class="u-muted">${body[1]}</p>${body[2]}</div></div>`; };

    INIT['C-03'] = c => ({ phone: me(c).phone });
    V['C-03'] = c => { const u = me(c), org = u.role === 'F' ? T.db.factories[u.factory].name : u.role === 'P' ? T.db.partners[u.partner].name : '배송자';
        const links = get.myLinks(u.id).filter(l => l.status !== 'REVOKED');
        return page(root('마이'), panel(u.name, row(org, { F: '공장 운영자', D: '배송기사', P: '업체 담당자' }[u.role]) + (c.f.edit ? input(c, 'phone', '연락처', { mode: 'tel' }) + btn('연락처 저장', on('savePhone'), 'btn--primary btn--block') : row('연락처', u.phone, btn('수정', on('set', 'edit', 'Y'), 'btn--small')))) +
            (u.role === 'F' ? '' : panel('연결된 공장', links.map(l => row(T.db.factories[l.factory].name, `${l.date} ${l.status === 'CONNECTED' ? '연결' : '요청'}`, chip({ CONNECTED: '연결됨', PENDING: '승인 대기', REJECTED: '거절됨' }[l.status], l.status === 'CONNECTED' ? 'done' : ''))).join('') + btn('공장 코드 추가', to('C-02'), 'btn--block'))) +
            panel('알림', row('진행 상태 알림', { F: '수거 요청, 연결 요청, 승인과 이의', D: '새 배차, 배차 변경', P: '배송 출발, 검수 요청, 정산서' }[u.role], `<button type="button" class="switch${u.push ? ' is-on' : ''}" role="switch" aria-checked="${u.push}" aria-label="진행 상태 알림"${on('togglePush')}><span class="switch__knob"></span></button>`)) +
            `<div class="layout__line">${btn('로그아웃', on('logout'), 'btn--text')}${btn('탈퇴', on('leave'), 'btn--text')}</div>`, tabs(u.role, 'C-03')); };
    V['N-01'] = c => `<div class="layout"><div class="page-lock"><p class="page-lock__clock">${T.time()}</p>${T.db.pushes.filter(p => p.user === c.uid).slice(0, 4).map(p => card(c, p)).join('') || '<p class="u-center u-muted">새 알림이 없습니다</p>'}</div></div>`;
    const card = (c, p) => `<button type="button" class="push${c.os === 'ios' ? ' push--ios' : ''}"${to(...p.go)}><span class="push__logo">${icon('towel')}</span><span class="push__text"><span class="push__name"><span>${e(p.title)}</span><span class="u-small u-muted">${p.time}</span></span><span class="push__body">${e(p.body)}</span></span></button>`;

    /* 공장 */
    const todo = o => o.status === 'REQUESTED' || o.status === 'READY';
    V['F-01'] = c => { const f = me(c).factory, all = T.db.orders.filter(o => o.factory === f), today = all.filter(o => o.status !== 'CANCELED');
        const pickAll = today.filter(o => o.id.startsWith('1230')), pickDone = pickAll.filter(o => T.sum(o.pick)), delAll = today.filter(o => T.sum(o.pick) && o.status !== 'WASHING'), delDone = delAll.filter(o => T.sum(o.del));
        const issues = get.openIssues(f), wait = all.filter(todo), joins = get.links(f, 'PENDING'), n = issues.length + (wait.length ? 1 : 0) + (joins.length ? 1 : 0);
        const live = all.filter(o => !['APPROVED', 'CANCELED'].includes(o.status)).reverse();
        return page(root(T.db.factories[f].name), `<section class="page-today"><p>12월 30일 수요일</p><div class="page-today__pair"><div class="page-today__item"><p class="page-today__num">${pickDone.length} / ${pickAll.length}</p><p>수거 완료</p></div><div class="page-today__item"><p class="page-today__num">${delDone.length} / ${delAll.length}</p><p>배송 완료</p></div></div></section>` +
            (n ? panel('처리할 일', issues.map(i => row(i.type === 'URGENT' ? `긴급: ${CAUSE[i.kind]}` : `${partner(get.order(i.order)).name} 이의 제기`, i.content || get.user(i.by).name + ' 기사', more(), to('F-04-1', i.id))).join('') + (wait.length ? row('기사 배차가 필요합니다', `수거 ${wait.filter(isPickup).length}건, 배송 ${wait.filter(o => !isPickup(o)).length}건`, more(), on('tab', 'F-03')) : '') + (joins.length ? row('연결 요청이 있습니다', `${joins.length}명이 승인을 기다립니다`, more(), on('tab', 'F-02')) : ''), chip(`${n}건`, 'action')) : '') +
            (live.length ? '<h3 class="layout__heading">업체별 진행</h3>' + live.map(o => ticket({ name: partner(o).name, meta: `${o.id}, ${words(qtyOf(o))}`, chip: chip(LABEL[o.status].replace('검수 필요', '검수 대기')), stripe: stripe(o), at: to('F-04', o.id) })).join('') : empty('아직 주문이 없습니다', '거래처와 기사에게 초대 코드를 보내세요.', btn('초대 코드 보기', on('tab', 'F-02'), 'btn--primary'))), tabs('F', 'F-01')); };
    const F02 = (c, over = '') => { const f = T.db.factories[me(c).factory], wait = get.links(f.id, 'PENDING'), ps = get.links(f.id, 'CONNECTED', 'P'), ds = get.links(f.id, 'CONNECTED', 'D'); const title = l => { const u = get.user(l.user); return u.partner ? T.db.partners[u.partner].name : u.name; };
        return page(root('파트너'), `<section class="code"><p>${e(f.name)} 초대 코드</p><p class="code__value">${f.code}</p><div class="code__actions">${btn(icon('share', 'small') + '코드 보내기', on('share', f.code), 'btn--grow btn--small')}${btn(icon('refresh', 'small') + '재발급', to('F-02-1'), 'btn--grow btn--small')}</div></section>` +
            (wait.length ? panel('승인 대기', wait.map(l => row(title(l), `${get.user(l.user).role === 'D' ? '배송자' : '업체'}, ${get.user(l.user).phone}`, btn('거절', on('answer', l.id, ''), 'btn--small') + btn('승인', on('answer', l.id, 'Y'), 'btn--small btn--primary'))).join(''), chip(`${wait.length}명`, 'action')) : '') +
            panel('거래처', ps.map(l => { const none = !Object.keys(l.prices || {}).length; return row(title(l), none ? '단가 미입력' : `이번 달 승인 ${get.bill(f.id, get.user(l.user).partner, T.NOW).count}건`, none ? chip('단가 필요', 'action') : more(), to('F-02-2', l.id)); }).join('') || '<p class="u-muted">연결된 거래처가 없습니다</p>') +
            panel('배송기사', ds.map(l => row(title(l), `남은 일감 ${get.jobs(l.user).filter(o => o.factory === f.id).length}곳`, more(), to('F-02-2', l.id))).join('') || '<p class="u-muted">연결된 기사가 없습니다</p>'), tabs('F', 'F-02'), over); };
    V['F-02'] = c => F02(c);
    V['F-02-1'] = c => F02(c, sheet(`<h3 class="sheet__title">새 초대 코드를 만들까요?</h3><p>지금 코드 ${T.db.factories[me(c).factory].code}은 바로 쓸 수 없게 됩니다. 이미 연결된 파트너는 그대로 유지됩니다.</p><div class="sheet__actions">${btn('취소', on('back'), 'btn--grow')}${btn('재발급하기', on('reissue'), 'btn--primary btn--grow')}</div>`));
    INIT['F-02-2'] = c => fill(get.link(c.p).prices || {}, 'price.');
    V['F-02-2'] = c => { const l = get.link(c.p), u = get.user(l.user), p = u.partner && T.db.partners[u.partner], keys = Object.keys(read(c.f, 'price.')), rest = ITEMS.filter(i => !keys.includes(i.id));
        return page(top(c, p ? p.name : u.name), panel(p ? '업체 정보' : '기사 정보', row(u.name, u.phone, btn(icon('phone', 'small') + '전화', on('phone', u.phone), 'btn--small')) + (p ? row('주소', `${p.address} ${p.place}`) : row('남은 일감', '', val(`${get.jobs(u.id).filter(o => o.factory === l.factory).length}곳`)))) +
            (p ? panel('품목별 단가', keys.map(k => `<div class="row"><div class="row__text"><p class="row__name">${get.item(k).name}</p><p class="row__sub">${get.item(k).unit}당</p></div><label class="price"><input class="price__input" data-f="price.${k}" data-num inputmode="numeric" aria-label="${get.item(k).name} 단가" value="${c.f['price.' + k] || 0}">원</label></div>`).join('') + rest.map(i => btn(icon('plus', 'small') + i.name + ' 추가', on('addPrice', i.id), 'btn--block btn--small')).join('')) : '') +
            btn('연결 해지', on('revoke', l.id), 'btn--danger btn--block'), p ? foot(btn('저장', on('savePrices', l.id), 'btn--primary btn--block')) : ''); };
    const GROUP = { wait: ['REQUESTED', 'READY'], run: ['PICKUP_ASSIGNED', 'WASHING', 'DELIVERY_ASSIGNED', 'DELIVERING'], check: ['DELIVERED', 'DISPUTED'], done: ['APPROVED', 'CANCELED'] };
    INIT['F-03'] = INIT['F-03-1'] = () => ({ tab: 'wait' });
    const F03 = (c, over = '') => { const all = T.db.orders.filter(o => o.factory === me(c).factory), pick = k => all.filter(o => GROUP[k].includes(o.status)), list = pick(c.f.tab); if (c.f.tab !== 'wait') list.reverse();
        return page(root('주문'), segment(c, 'tab', [['wait', '배차 전'], ['run', '진행 중'], ['check', '검수'], ['done', '완료']].map(([k, t]) => [k, `${t} ${pick(k).length}`])) +
            (list.map(o => ticket({ name: partner(o).name, meta: `${o.id}, ${words(qtyOf(o))}`, chip: chip(todo(o) ? (isPickup(o) ? '수거 배차 필요' : '배송 배차 필요') : LABEL[o.status].replace('검수 필요', '검수 대기'), todo(o) || o.status === 'DISPUTED' ? 'action' : o.status === 'APPROVED' ? 'done' : ''), stripe: stripe(o, todo(o)), at: to('F-04', o.id), foot: todo(o) ? btn(isPickup(o) ? '수거 기사 지정' : '배송 기사 지정', to('F-03-1', o.id), 'btn--primary btn--block') : '' })).join('') || empty(c.f.tab === 'wait' ? '배차할 주문이 없습니다' : '주문이 없습니다', '새 요청이 오면 알림으로 알려 드립니다.')), tabs('F', 'F-03'), over); };
    V['F-03'] = c => F03(c);
    const drivers = o => get.links(o.factory, 'CONNECTED', 'D').map(l => get.user(l.user));
    INIT['F-03-1'] = c => { const o = get.order(c.p), d = drivers(o)[0]; return { tab: 'wait', driver: d && d.id, visit: d ? get.jobs(d.id).length + 1 : 1 }; };
    V['F-03-1'] = c => { const o = get.order(c.p), ds = drivers(o), d = c.f.driver && get.user(c.f.driver);
        return F03(c, sheet(`<h3 class="sheet__title">${e(partner(o).name)} ${isPickup(o) ? '수거' : '배송'} 기사</h3>${ds.length ? ds.map(u => option(u.name, `남은 일감 ${get.jobs(u.id).length}곳`, c.f.driver === u.id, on('driver', u.id))).join('') + `<div class="row"><div class="row__text"><p class="row__name">방문 순서</p><p class="row__sub">${e(d.name)} 기사의 오늘 일정</p></div>${count(c, 'visit')}</div>` : '<p>연결된 기사가 없습니다. 파트너 화면에서 초대 코드를 보내세요.</p>'}<div class="sheet__actions">${btn('취소', on('back'), 'btn--grow')}${ds.length ? btn('지정하기', on('assign'), 'btn--primary btn--grow') : ''}</div>`)); };
    V['F-04'] = c => { const o = get.order(c.p), picked = T.sum(o.pick), done = T.sum(o.del), issue = T.db.issues.find(i => i.order === o.id && i.open), who = o.delDriver || o.pickDriver;
        const action = issue ? btn(issue.type === 'URGENT' ? '긴급 이슈 처리' : '이의 처리', to('F-04-1', issue.id), 'btn--primary btn--block') : todo(o) ? btn(isPickup(o) ? '수거 기사 지정' : '배송 기사 지정', to('F-03-1', o.id), 'btn--primary btn--block') : o.status === 'WASHING' ? btn('세탁 완료', on('ready', o.id), 'btn--primary btn--block') : ['PICKUP_ASSIGNED', 'DELIVERY_ASSIGNED'].includes(o.status) ? btn('기사 바꾸기', to('F-03-1', o.id), 'btn--block') : '';
        return page(top(c, `주문 ${o.id}`), ticket({ name: partner(o).name, meta: who ? `${get.user(who).name} 기사` : '기사 지정 전', chip: chip(LABEL[o.status].replace('검수 필요', '검수 대기'), o.status === 'DISPUTED' ? 'action' : o.status === 'APPROVED' ? 'done' : ''), stripe: stripe(o) }) +
            panel('작업 지시', done ? table(['품목', '요청', '수거', '배송'], compare(o)) : table(['품목', '요청', '수거'], compare(o).map(r => [r[0], r[1], picked ? r[2] : '-'])), picked ? chip(`오염도 ${o.soil}`, o.soil === '심함' ? 'action' : '') : '') + (o.memo ? notice(e(o.memo), '', 'list') : '') +
            (o.pickPhotos.length ? panel('수거 사진', photos(o.pickPhotos) + (o.pickNote ? `<p class="u-small u-muted">${e(o.pickNote)}</p>` : '')) : '') + (o.delPhotos.length ? panel('배송 사진', photos(o.delPhotos)) : '') + panel('진행 기록', steps(o)), action ? foot(action) : ''); };
    INIT['F-04-1'] = c => { const i = get.issue(c.p); return { ...(i.type === 'DISPUTE' ? fill(get.order(i.order).del) : {}), answer: '' }; };
    V['F-04-1'] = c => { const i = get.issue(c.p), o = get.order(i.order), u = get.user(i.by), urgent = i.type === 'URGENT';
        const head = notice(`<span class="u-strong">${e(urgent ? u.name + ' 기사' : partner(o).name)}, ${i.time}</span><br>${urgent ? CAUSE[i.kind] : KIND[i.kind]}${i.content ? '. ' + e(i.content) : ''}`, 'action');
        if (!i.open) return page(top(c, urgent ? '긴급 이슈' : '이의 처리'), head + notice(`처리했습니다. ${e(i.answer)}`, 'done', 'check') + btn('주문 보기', to('F-04', o.id), 'btn--block'));
        const canMove = ['PICKUP_ASSIGNED', 'DELIVERY_ASSIGNED', 'DELIVERING'].includes(o.status);
        return page(top(c, urgent ? '긴급 이슈' : '이의 처리'), head + (urgent ? panel(partner(o).name, row(o.id, LABEL[o.status]) + (canMove ? btn('기사 다시 지정', to('F-03-1', o.id), 'btn--block') : '')) : panel('배송 수량', Object.keys(o.pick).map(k => `<div class="row"><div class="row__text"><p class="row__name">${get.item(k).name}</p><p class="row__sub">수거 ${o.pick[k]}</p></div>${count(c, 'q.' + k)}</div>`).join(''))) + input(c, 'answer', '처리 내용', { area: true, hint: urgent ? '기사에게 전할 내용' : '업체에 전할 내용' }),
            foot(btn(icon('phone', 'small') + '전화', on('phone', u.phone)) + btn(urgent ? '처리 완료' : '다시 검수 요청', on('resolve', i.id), 'btn--primary btn--grow'))); };
    /* 정산 기간: 연도를 넘기고, 월별이면 달을 고른다. c.f = { year, month: '2026-12', by: 'month' | 'year' } */
    const ym = k => `${k.slice(0, 4)}년 ${Number(k.slice(5))}월`, mon = k => `${Number(k.slice(5))}월`;
    const period = k => ({ year: Number(k.slice(0, 4)), month: k, by: 'month' });
    const picker = c => { const years = get.years(), has = get.months(c.f.year), y = c.f.year, arrow = (n, i, label) => `<button type="button" class="period__arrow" aria-label="${label}"${years.includes(y + n) ? '' : ' disabled'}${on('year', y + n)}>${icon(i)}</button>`;
        const grid = Array.from({ length: 12 }, (x, i) => { const k = `${y}-${String(i + 1).padStart(2, '0')}`; return `<button type="button" class="period__month${k === c.f.month ? ' is-selected' : ''}" aria-pressed="${k === c.f.month}"${has.includes(k) ? '' : ' disabled'}${on('month', k)}>${i + 1}월</button>`; }).join('');
        return segment(c, 'by', [['month', '월별'], ['year', '연도별']]) + `<div class="period"><div class="period__year">${arrow(-1, 'chevron', '이전 연도')}<p class="period__name">${y}년</p>${arrow(1, 'next', '다음 연도')}</div>${c.f.by === 'month' ? `<div class="period__grid">${grid}</div>` : ''}</div>`; };
    const amount = (label, n, sub) => `<section class="page-today"><p>${label}</p><p class="page-today__num">${won(n)}</p>${sub ? `<p>${sub}</p>` : ''}</section>`;
    const sumOf = list => list.reduce((n, b) => n + b.total, 0);
    INIT['F-05'] = () => period(T.NOW);
    V['F-05'] = c => { const f = me(c).factory, k = c.f.month, ps = get.links(f, 'CONNECTED', 'P').map(l => get.user(l.user).partner), wait = T.db.orders.filter(o => o.factory === f && GROUP.check.includes(o.status)).length;
        const none = '<p class="u-muted">연결된 거래처가 없습니다</p>';
        if (c.f.by === 'year') { const rows = get.months(c.f.year).map(m => ({ m, bills: ps.map(p => get.bill(f, p, m)) })), open = rows.some(r => r.bills.some(b => b.count && !b.issued));
            return page(root('정산'), picker(c) + amount(`${c.f.year}년 ${open ? '합계(청구 예정 포함)' : '청구 합계'}`, rows.reduce((n, r) => n + sumOf(r.bills), 0)) +
                panel('월별 금액', rows.slice().reverse().map(r => row(mon(r.m), r.bills.some(b => b.count && !b.issued) ? '발행 전' : `${r.bills.filter(b => b.issued).length}곳 발행`, val(won(sumOf(r.bills))), on('month', r.m))).join('')) +
                panel('업체별 합계', ps.map(p => row(T.db.partners[p].name, '', val(won(rows.reduce((n, r) => n + get.bill(f, p, r.m).total, 0))))).join('') || none), tabs('F', 'F-05')); }
        const list = ps.map(p => ({ p, b: get.bill(f, p, k) }));
        return page(root('정산'), picker(c) + amount(`${ym(k)} ${list.some(x => x.b.count && !x.b.issued) ? '청구 예정' : '청구'}`, sumOf(list.map(x => x.b))) +
            panel('업체별 금액', list.map(x => row(T.db.partners[x.p].name, x.b.issued ? `${x.b.issued} 발행` : `승인 ${x.b.count}건`, val(won(x.b.total)), to('F-05-1', `${k}:${x.p}`))).join('') || none) + (k === T.NOW && wait ? notice(`검수가 끝나지 않은 ${wait}건은 금액에 들어가지 않았습니다.`, '', 'clock') : ''), tabs('F', 'F-05')); };
    const lines = b => table(['품목', '수량', '단가', '금액'], b.lines.map(l => [l.item.name, num(l.qty), num(l.price), num(l.amount)]), ['합계', won(b.total)]);
    V['F-05-1'] = c => { const [m, p] = c.p.split(':'), b = get.bill(me(c).factory, p, m), can = !b.issued && (m !== T.NOW || T.db.closed) && b.count;
        return page(top(c, `${ym(m)} 명세서`), panel(T.db.partners[p].name, (b.lines.length ? lines(b) : '<p class="u-muted">승인된 주문이 없습니다</p>') + `<p class="u-small u-muted">승인 ${b.count}건, 부가세 별도</p>`, b.issued ? chip('발행함', 'done') : '') + (b.issued ? notice(`${b.issued}에 발행했습니다. 금액은 바뀌지 않습니다.`, 'done', 'check') : can || !b.count ? '' : notice('12월이 끝난 뒤, 1월 1일부터 발행할 수 있습니다.', '', 'clock')), b.issued ? '' : foot(btn('정산서 발행', on('issueBill', m, p), `btn--block ${can ? 'btn--primary' : 'is-disabled'}`))); };

    /* 배송자 */
    INIT['D-01'] = () => ({ tab: 'left', factory: 'all' });
    V['D-01'] = c => { const all = get.jobs(c.uid), ls = get.myLinks(c.uid, 'CONNECTED'), done = get.doneJobs(c.uid), mine = o => c.f.factory === 'all' || o.factory === c.f.factory, left = c.f.tab === 'left', list = (left ? all : done).filter(mine);
        return page(root('오늘 일정'), segment(c, 'tab', [['left', `남은 일 ${all.length}`], ['done', `끝낸 일 ${done.length}`]]) + (ls.length > 1 ? segment(c, 'factory', [['all', '모든 공장'], ...ls.map(l => [l.factory, e(T.db.factories[l.factory].name)])]) : '') +
            (list.map(o => left ? ticket({ no: o.visit, name: partner(o).name, meta: `${factory(o).name}, ${partner(o).address}`, chip: chip(isPickup(o) ? '수거' : o.status === 'DELIVERING' ? '배송 중' : '배송'), stripe: stripe(o), at: to('D-02', o.id), foot: o.status === 'DELIVERY_ASSIGNED' ? btn('배송 출발', on('depart', o.id), 'btn--primary btn--block') : '' }) : ticket({ done: true, name: partner(o).name, meta: `${factory(o).name}, ${words(qtyOf(o))}`, chip: chip(o.delDriver === c.uid && T.sum(o.del) ? '배송 완료' : '수거 완료', 'done') })).join('') || empty(left ? '오늘 배차된 일이 없습니다' : '끝낸 일이 없습니다', left ? '새 일감이 오면 알림으로 알려 드립니다.' : '수거나 배송을 마치면 여기에 모입니다.')), tabs('D', 'D-01')); };
    const gone = (c, o) => page(top(c, partner(o).name), notice('이 일감은 끝났거나 다른 기사가 맡았습니다.', 'done', 'check') + ticket({ name: partner(o).name, meta: words(qtyOf(o)), chip: chip(LABEL[o.status]), stripe: stripe(o) }), foot(btn('오늘 일정으로', on('tab', 'D-01'), 'btn--primary btn--block')));
    const mineNow = (c, o) => get.jobs(c.uid).includes(o);
    V['D-02'] = c => { const o = get.order(c.p); if (!mineNow(c, o)) return gone(c, o); const p = partner(o), u = get.contact(o.partner), q = isPickup(o) ? o.req : o.pick;
        return page(top(c, `${p.name} ${isPickup(o) ? '수거' : '배송'}`), panel('방문할 곳', row(p.address, p.place) + row(u.name, u.phone, btn(icon('phone', 'small') + '전화', on('phone', u.phone), 'btn--small')) + `<button type="button" class="map-card" aria-label="지도로 길 안내"${to('D-02-1', o.id)}>${MAP.draw({ id: o.partner, t: 0, pins: [[o.partner, o.visit]], label: `${p.name} 가는 길` })}<span class="map-card__bar"><span>${MAP.at(o.partner, 0).rest}, 약 ${MAP.at(o.partner, 0).min}분</span><span class="map-card__go">지도로 길 안내</span></span></button>`) + panel(isPickup(o) ? '수거할 품목' : '배송할 품목', Object.entries(q).map(([k, n]) => row(get.item(k).name, '', val(n + get.item(k).unit))).join('')) + (o.memo ? notice(e(o.memo), '', 'list') : '') + btn(icon('alert', 'small') + '긴급 이슈 보고', to('D-05', o.id), 'btn--danger btn--block'),
            foot(o.status === 'PICKUP_ASSIGNED' ? btn('수거 완료하기', to('D-03', o.id), 'btn--primary btn--block') : o.status === 'DELIVERY_ASSIGNED' ? btn('배송 출발', on('depart', o.id), 'btn--primary btn--block') : btn('배송 완료하기', to('D-04', o.id), 'btn--primary btn--block'))); };
    /* 위치 권한은 앱에서 처음 들어올 때 한 번만 묻는다. c.gps: '' 안 물음, 'on' 허용, 'off' 거절 */
    const TURN = { left: '좌회전', right: '우회전', straight: '목적지까지 직진', end: '목적지에 도착했습니다' };
    const clockAfter = min => { const m = T.db.clock + min; return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
    const guide = p => p.done ? TURN.end : p.turn === 'straight' ? `${p.ahead} 앞 목적지` : `${p.ahead} 앞 ${TURN[p.turn]}`;
    INIT['D-02-1'] = c => ({ t: 0, nav: '', wide: '', gps: c.gps || (c.past.length ? 'ask' : 'on') });
    V['D-02-1'] = c => { const o = get.order(c.p); if (!mineNow(c, o)) return gone(c, o); const p = partner(o), f = c.f, off = f.gps !== 'on', now = MAP.at(o.partner, f.t), pickup = isPickup(o);
        const jobs = get.jobs(c.uid).map(j => [j.partner, j.visit]);
        const banner = f.nav || now.done ? `<div class="route__guide${now.done ? ' is-arrived' : ''}" role="status"><span class="route__turn">${icon(now.done ? 'check' : now.turn, 'large')}</span><div><p class="route__next" data-nav="next">${guide(now)}</p><p data-nav="road">${now.done ? e(p.place || p.address) : now.road}</p></div></div>` : '';
        const buttons = now.done ? btn(pickup ? '수거 완료하기' : '배송 완료하기', to(pickup ? 'D-03' : 'D-04', o.id), 'btn--primary btn--block') : f.nav ? btn('안내 끝내기', on('navStop'), 'btn--grow') + btn(f.wide ? '내 위치 따라가기' : '전체 경로 보기', on('set', 'wide', f.wide ? '' : 'Y'), 'btn--grow') : btn(o.status === 'DELIVERY_ASSIGNED' ? '배송 출발하고 안내 시작' : '안내 시작', on('navStart'), 'btn--primary btn--block');
        return page(top(c, `${p.name} 가는 길`), '', '', `<div class="route"><div class="route__map">${MAP.draw({ id: o.partner, t: f.t, follow: f.nav && !f.wide && !now.done, pins: jobs, hideMe: off, label: `${p.name} 가는 길 지도` })}${banner}</div><div class="route__panel">${off ? notice('위치를 쓸 수 없어 내 위치와 안내를 보여 줄 수 없습니다. 휴대폰 설정에서 위치를 허용하거나 다른 지도 앱을 쓰세요.', 'action') + btn('위치 다시 허용', on('gps', 'ask'), 'btn--primary btn--block') : `<div class="route__sum"><p><span class="route__time" data-nav="min">${now.done ? '도착' : now.min + '분'}</span> <span data-nav="rest">${now.done ? '' : now.rest}</span></p><p class="u-muted" data-nav="eta">${now.done ? '' : clockAfter(now.min) + ' 도착 예정'}</p></div><div class="layout__line">${buttons}</div>`}${now.done ? '' : btn('다른 지도 앱으로 열기', on('map'), 'btn--text btn--small btn--block')}</div></div>` +
            (f.gps === 'ask' ? sheet(`<h3 class="sheet__title">위치를 사용할까요?</h3><p>지도에 내 위치를 보여 주고 방문할 곳까지 길을 안내합니다. 안내하는 동안에만 쓰고, 위치 기록은 저장하지 않습니다.</p><div class="sheet__actions">${btn('허용 안 함', on('gps', 'off'), 'btn--grow')}${btn('허용', on('gps', 'on'), 'btn--primary btn--grow')}</div>`) : '')).replace('<div class="layout__body"></div>', ''); };
    /* 안내 중에 위치가 바뀔 때마다 부른다. 화면을 다시 그리지 않고 움직인 것만 바꾼다 */
    const move = s => { const f = s.f, id = get.order(s.p).partner; f.t = Math.min(1, f.t + 0.005); const p = MAP.at(id, f.t); if (p.done) { f.nav = ''; return s.draw(); }
        const turned = f.turn !== p.turn + p.road; f.turn = p.turn + p.road; if (turned) return s.draw();
        const text = { next: guide(p), road: p.road, min: p.min + '분', rest: p.rest, eta: clockAfter(p.min) + ' 도착 예정' };
        s.els.forEach(el => { const q = k => el.querySelector(k), map = q('[data-map]'); if (!map) return; map.setAttribute('viewBox', MAP.view(id, f.t, !f.wide)); q('[data-car]').setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${p.angle})`); Object.entries(text).forEach(([k, t]) => { const n = q(`[data-nav="${k}"]`); if (n) n.textContent = t; }); }); };
    INIT['D-03'] = c => ({ ...fill(get.order(c.p).req), soil: '보통', note: '', photos: [] });
    V['D-03'] = c => { const o = get.order(c.p); if (!mineNow(c, o) || !isPickup(o)) return gone(c, o);
        return page(top(c, `${partner(o).name} 수거`), panel('실제 수량', Object.keys(o.req).map(k => `<div class="row"><div class="row__text"><p class="row__name">${get.item(k).name}</p><p class="row__sub">요청 ${o.req[k]}</p></div>${count(c, 'q.' + k)}</div>`).join('')) + panel('오염도', segment(c, 'soil', [['보통', '보통'], ['심함', '심함']])) + panel('사진', photos(c.f.photos, true), `<span class="u-small u-muted">${c.f.photos.length} / 5</span>`) + input(c, 'note', '메모', { area: true, hint: '얼룩, 파손이 있으면 적어 주세요' }), foot(btn('수거 완료', on('pickup', o.id), 'btn--primary btn--block'))); };
    INIT['D-04'] = c => ({ ...fill(get.order(c.p).pick), photos: [], signer: '', sign: '' });
    V['D-04'] = c => { const o = get.order(c.p); if (!mineNow(c, o) || o.status !== 'DELIVERING') return gone(c, o);
        return page(top(c, `${partner(o).name} 배송`), panel('하역 수량', Object.keys(o.pick).map(k => `<div class="row"><div class="row__text"><p class="row__name">${get.item(k).name}</p><p class="row__sub">수거 ${o.pick[k]}</p></div>${count(c, 'q.' + k)}</div>`).join('')) + panel('하역 사진', photos(c.f.photos, true), `<span class="u-small u-muted">${c.f.photos.length} / 5</span>`) + panel('인수 서명', input(c, 'signer', '서명하는 분', { hint: '이름' }) + sign(c.f.sign, true), c.f.sign ? btn('다시 쓰기', on('set', 'sign', ''), 'btn--small btn--text') : '') + '<p class="u-small u-muted">서명은 세탁물을 받았다는 확인입니다. 검수와 승인은 업체가 앱에서 따로 합니다.</p>', foot(btn('배송 완료', on('deliver', o.id), 'btn--primary btn--block'))); };
    INIT['D-05'] = () => ({ cause: 'VEHICLE', content: '' });
    V['D-05'] = c => page(top(c, '긴급 이슈'), '<h3 class="layout__heading">무슨 일이 있나요?</h3>' + [['VEHICLE', '이동할 수 없습니다'], ['CLOSED', '문이 닫혀 있거나 담당자가 없습니다'], ['DELAY', '약속한 시간보다 늦습니다'], ['ETC', '아래에 적어 주세요']].map(([k, s]) => option(CAUSE[k], s, c.f.cause === k, on('set', 'cause', k))).join('') + input(c, 'content', '내용', { area: true, hint: '공장에 전할 내용' }), foot(btn('공장에 알리기', on('report', c.p), 'btn--primary btn--block')));

    /* 업체 */
    const RANK = ['DELIVERED', 'DISPUTED', 'DELIVERING', 'DELIVERY_ASSIGNED', 'READY', 'WASHING', 'PICKUP_ASSIGNED', 'REQUESTED'];
    const partnerLabel = s => ({ PICKUP_ASSIGNED: '수거 대기', READY: '세탁 중', DELIVERY_ASSIGNED: '세탁 중' })[s] || LABEL[s];
    const partnerOrder = o => ({ PICKUP_ASSIGNED: 'REQUESTED', READY: 'WASHING', DELIVERY_ASSIGNED: 'WASHING' })[o.status] || o.status;
    V['P-01'] = c => { const p = me(c).partner, all = T.db.orders.filter(o => o.partner === p), live = all.filter(o => RANK.includes(o.status)).sort((a, b) => RANK.indexOf(a.status) - RANK.indexOf(b.status)), check = live.filter(o => o.status === 'DELIVERED'), rest = live.filter(o => o.status !== 'DELIVERED'), done = all.filter(o => o.status === 'APPROVED').reverse();
        return page(root(T.db.partners[p].name), check.map(o => ticket({ action: true, name: '배송이 도착했습니다', meta: `${o.id}, ${words(o.del)}`, chip: chip('검수 필요', 'action'), stripe: stripe(o, true), at: to('P-03', o.id), foot: btn('검수하기', to('P-03', o.id), 'btn--primary btn--block') })).join('') +
            (rest.length ? '<h3 class="layout__heading">진행 중</h3>' + rest.map(o => ticket({ name: words(qtyOf(o)), meta: `${o.id}, ${last(o)}`, chip: chip(partnerLabel(o.status)), stripe: stripe({ status: partnerOrder(o) }), at: to('P-03', o.id), foot: o.status === 'REQUESTED' ? btn('요청 취소', on('cancelOrder', o.id), 'btn--small btn--block') : '' })).join('') : '') +
            (done.length ? '<h3 class="layout__heading">최근 완료</h3>' + done.map(o => ticket({ done: true, name: words(o.del), meta: `${o.id}, ${last(o)} 승인`, chip: chip('완료', 'done'), at: to('P-03', o.id) })).join('') : '') + (live.length || done.length ? '' : empty('맡긴 세탁물이 없습니다', '수거를 요청하면 여기에서 단계를 볼 수 있습니다.', btn('수거 요청', on('tab', 'P-02'), 'btn--primary'))), tabs('P', 'P-01')); };
    const WISH = ['오늘 오후 4시 ~ 6시', '내일 오전 9시 ~ 11시', '내일 오후 2시 ~ 4시'];
    INIT['P-02'] = c => ({ 'q.sheet': 0, 'q.towel': 0, 'q.robe': 0, 'q.mat': 0, wish: WISH[1], memo: '', factory: (get.myLinks(c.uid, 'CONNECTED')[0] || {}).factory });
    V['P-02'] = c => { const ls = get.myLinks(c.uid, 'CONNECTED'); if (!ls.length) return page(root('수거 요청'), empty('연결된 공장이 없습니다', '공장의 승인을 받으면 요청할 수 있습니다.', btn('공장 코드 입력', to('C-02'), 'btn--primary')), tabs('P', 'P-02'));
        return page(root('수거 요청'), btn(icon('refresh', 'small') + '지난 요청 불러오기', on('loadLast'), 'btn--block') + (ls.length > 1 ? panel('맡길 공장', segment(c, 'factory', ls.map(l => [l.factory, e(T.db.factories[l.factory].name)]))) : '') + panel('품목과 수량', ITEMS.map(i => `<div class="row"><div class="row__text"><p class="row__name">${i.name}</p></div>${count(c, 'q.' + i.id)}</div>`).join('')) + choose(c, 'wish', '희망 시간', WISH) + input(c, 'memo', '요청 사항', { hint: '예: 린넨실 앞에 두겠습니다' }) + btn('수거 요청', on('request'), 'btn--primary btn--block'), tabs('P', 'P-02')); };
    const P03 = (c, over = '') => { const o = get.order(c.p), check = o.status === 'DELIVERED', diff = Object.keys(o.pick).filter(k => (o.del[k] || 0) !== o.pick[k]);
        if (!T.sum(o.del)) return page(top(c, `주문 ${o.id}`), ticket({ name: words(qtyOf(o)), meta: factory(o).name, chip: chip(partnerLabel(o.status)), stripe: stripe({ status: partnerOrder(o) }) }) + (o.pickPhotos.length ? panel('수거 사진', photos(o.pickPhotos)) : '') + panel('진행 기록', steps({ ...o, status: partnerOrder(o) })));
        const text = diff.map(k => { const n = (o.del[k] || 0) - o.pick[k]; return `${get.item(k).name} ${Math.abs(n)}${get.item(k).unit} ${n < 0 ? '적습니다' : '많습니다'}`; }).join(', ');
        const head = o.status === 'APPROVED' ? notice('승인했습니다. 이 수량으로 정산됩니다.', 'done', 'check') : o.status === 'DISPUTED' ? notice('공장이 이의 내용을 확인하고 있습니다.', '', 'clock') : (o.answer ? notice(`<span class="u-strong">공장의 답변</span><br>${e(o.answer)}`, '', 'list') : '') + (diff.length ? notice(`수거 때보다 ${text}. 확인한 뒤 승인하세요.`, 'action') : notice('수거한 수량과 배송 수량이 같습니다.', 'done', 'check'));
        return page(top(c, check ? '배송 검수' : `주문 ${o.id}`), head + panel('명세서', table(['품목', '요청', '수거', '배송'], compare(o))) + panel('배송 사진', photos(o.delPhotos)) + panel('인수 서명', sign(o.sign) + `<p class="u-small u-muted">${e(o.signer)}</p>`) + panel('진행 기록', steps(o)), check ? foot(btn('이의 제기', to('P-03-1', o.id), 'btn--danger') + btn('승인하기', on('set', 'ask', 'Y'), 'btn--primary btn--grow')) : '',
            over || (c.f.ask && check ? sheet(`<h3 class="sheet__title">이대로 승인할까요?</h3><p>배송 수량 ${words(o.del)}으로 정산됩니다. 승인한 뒤에는 되돌릴 수 없습니다.</p><div class="sheet__actions">${btn('취소', on('set', 'ask', ''), 'btn--grow')}${btn('승인하기', on('approve', o.id), 'btn--primary btn--grow')}</div>`) : '')); };
    V['P-03'] = c => P03(c);
    INIT['P-03-1'] = () => ({ kind: 'QTY', content: '' });
    V['P-03-1'] = c => get.order(c.p).status === 'DELIVERED' ? P03(c, sheet(`<h3 class="sheet__title">어떤 문제가 있나요?</h3>${segment(c, 'kind', Object.entries(KIND))}${input(c, 'content', '내용', { area: true, hint: '예: 수건이 4장 부족합니다' })}<div class="sheet__actions">${btn('취소', on('back'), 'btn--grow')}${btn('공장에 보내기', on('dispute', c.p), 'btn--primary btn--grow')}</div>`)) : P03(c);
    INIT['P-04'] = c => period(c.p || '2026-11');
    V['P-04'] = c => { const p = me(c).partner, fs = get.myLinks(c.uid, 'CONNECTED').map(l => l.factory), of = m => fs.map(f => ({ f: T.db.factories[f], b: get.bill(f, p, m) })).filter(x => x.b.issued), k = c.f.month;
        if (c.f.by === 'year') { const rows = get.months(c.f.year).map(m => ({ m, bills: of(m).map(x => x.b) })).filter(r => r.bills.length), items = {};
            rows.forEach(r => r.bills.forEach(b => b.lines.forEach(l => { const i = items[l.item.id] = items[l.item.id] || { name: l.item.name, qty: 0, amount: 0 }; i.qty += l.qty; i.amount += l.amount; }))); const all = rows.reduce((n, r) => n + sumOf(r.bills), 0);
            return page(root('정산서'), picker(c) + (rows.length ? amount(`${c.f.year}년 청구 합계`, all, `정산서 ${rows.length}개월`) + panel('월별 금액', rows.slice().reverse().map(r => row(mon(r.m), `${r.bills[0].issued} 발행`, val(won(sumOf(r.bills))), on('month', r.m))).join('')) + panel('품목별 합계', table(['품목', '수량', '금액'], Object.values(items).map(i => [i.name, num(i.qty), num(i.amount)]), ['합계', won(all)])) : empty(`${c.f.year}년 정산서가 없습니다`, '공장이 발행하면 알림으로 알려 드립니다.')), tabs('P', 'P-04')); }
        return page(root('정산서'), picker(c) + (of(k).map(x => amount(`${e(x.f.name)} ${ym(k)} 청구 금액`, x.b.total) + panel('품목별 내역', lines(x.b) + `<p class="u-small u-muted">${x.b.issued} 발행, 부가세 별도</p>`)).join('') || empty(`${ym(k)} 정산서가 아직 없습니다`, '공장이 발행하면 알림으로 알려 드립니다.')), tabs('P', 'P-04')); };

    /* ───── 버튼 동작. s = 휴대폰 { go, tab, back, toast } ───── */
    const done = (s, r, text, next) => { if (r && r.fail) return s.toast(r.fail, true); if (text) s.toast(text); if (next) next(r); };
    const digits = t => t.replace(/\D/g, '');
    const A = {
        go: (s, id, p) => s.go(id, p), tab: (s, id) => s.tab(id), back: s => s.back(),
        set: (s, k, v) => { s.f[k] = v; s.draw(); }, step: (s, k, n) => { s.f[k] = Math.max(k === 'visit' ? 1 : 0, (Number(s.f[k]) || 0) + Number(n)); s.draw(); },
        sample: (s, id) => { const u = get.user(id); Object.assign(s.f, { phone: u.phone, pw: u.pw }); s.draw(); },
        login: s => done(s, T.call('login', s.f.phone, s.f.pw), '', u => { s.uid = u.id; s.tab(homeOf(u)); }),
        roleNext: s => s.f.role ? s.go('C-01-2', s.f.role) : s.toast('직종을 먼저 골라 주세요', true),
        signup: s => { const f = s.f, bad = (k, t) => { f.err = k; s.toast(t, true); };
            if (f.role !== 'D' && !f.company.trim()) return bad('company', '상호를 입력하세요'); if (f.role === 'P' && !f.address.trim()) return bad('address', '주소를 입력하세요'); if (!f.name.trim()) return bad('name', '이름을 입력하세요');
            if (!/^\d{10,11}$/.test(digits(f.phone))) return bad('phone', '휴대폰 번호를 숫자 10~11자리로 입력하세요'); if (!(f.pw.length >= 8 && /[a-z]/i.test(f.pw) && /\d/.test(f.pw))) return bad('pw', '비밀번호는 8자 이상, 영문과 숫자를 섞어 주세요'); if (!f.agree) return bad('', '약관에 동의해 주세요');
            done(s, T.call('signup', { ...f }), '가입했습니다', u => { s.uid = u.id; s.tab(homeOf(u)); }); },
        connect: s => { if (!s.uid) return s.toast('먼저 로그인하세요', true); s.f.err = 'code'; done(s, T.call('connect', s.uid, s.f.code), '연결을 요청했습니다', l => s.go('C-02-1', l.id)); },
        cancelLink: (s, id) => done(s, T.call('cancelLink', id), '요청을 취소했습니다', () => s.go('C-02')),
        savePhone: s => /^\d{10,11}$/.test(digits(s.f.phone)) ? done(s, T.call('profile', s.uid, { phone: s.f.phone }), '연락처를 저장했습니다', () => { s.f.edit = ''; s.draw(); }) : s.toast('휴대폰 번호를 숫자 10~11자리로 입력하세요', true),
        togglePush: s => { const v = !get.user(s.uid).push; done(s, T.call('profile', s.uid, { push: v }), v ? '알림을 켰습니다' : '알림을 껐습니다. 긴급 이슈는 계속 옵니다'); },
        logout: s => { s.uid = null; s.tab('C-01'); }, leave: s => done(s, T.call('leave', s.uid), '탈퇴했습니다', () => { s.uid = null; s.tab('C-01'); }),
        share: (s, code) => { if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => {}); s.toast(`초대 코드 ${code}를 복사했습니다`); },
        phone: (s, n) => s.toast(`${n}로 전화를 겁니다`), map: s => s.toast('휴대폰의 지도 앱을 엽니다'),
        reissue: s => done(s, T.call('reissue', get.user(s.uid).factory), '새 초대 코드를 만들었습니다', () => s.back()),
        answer: (s, id, ok) => done(s, T.call('answerLink', id, !!ok), ok ? '연결을 승인했습니다' : '연결을 거절했습니다'),
        addPrice: (s, id) => { s.f['price.' + id] = 0; s.draw(); }, savePrices: (s, id) => done(s, T.call('prices', id, read(s.f, 'price.')), '단가를 저장했습니다', () => s.back()),
        revoke: (s, id) => done(s, T.call('revoke', id), '연결을 해지했습니다', () => s.back()),
        driver: (s, id) => { s.f.driver = id; s.f.visit = get.jobs(id).length + 1; s.draw(); },
        assign: s => done(s, T.call('assign', s.p, s.f.driver, Math.max(1, Number(s.f.visit) || 1)), '기사를 지정했습니다', () => s.back()),
        ready: (s, id) => done(s, T.call('ready', id), '세탁 완료로 바꿨습니다. 배송 기사를 지정하세요'),
        resolve: (s, id) => done(s, T.call('resolve', id, read(s.f), s.f.answer), get.issue(id).type === 'URGENT' ? '처리했습니다' : '업체에 다시 검수를 요청했습니다', () => s.tab('F-01')),
        issueBill: (s, m, p) => done(s, T.call('issueBill', get.user(s.uid).factory, p, m), '정산서를 발행했습니다'),
        year: (s, y) => { const ks = get.months(y), same = `${y}-${s.f.month.slice(5)}`; s.f.year = Number(y); s.f.month = ks.includes(same) ? same : ks[ks.length - 1]; s.draw(); },
        month: (s, k) => { Object.assign(s.f, period(k)); s.draw(); },
        gps: (s, v) => { s.f.gps = v; if (v !== 'ask') s.gps = v; s.draw(); },
        navStart: s => { const begin = () => { Object.assign(s.f, { nav: 'Y', wide: '', t: 0 }); s.draw(); }; return get.order(s.p).status === 'DELIVERY_ASSIGNED' ? done(s, T.call('depart', s.p), '배송을 출발했습니다', begin) : begin(); },
        navStop: s => { Object.assign(s.f, { nav: '', wide: '', t: 0 }); s.draw(); },
        depart: (s, id) => done(s, T.call('depart', id), '배송을 출발했습니다', () => s.screen === 'D-02' ? s.draw() : s.go('D-02', id)),
        addPhoto: s => { s.f.photos = [...s.f.photos, s.f.photos.length % 2 ? 'towel' : 'cart']; s.draw(); }, dropPhoto: (s, i) => { s.f.photos = s.f.photos.filter((x, n) => n !== Number(i)); s.draw(); },
        pickup: (s, id) => done(s, T.call('pickup', id, read(s.f), s.f.soil, s.f.photos, s.f.note), '수거를 완료했습니다', () => s.tab('D-01')),
        deliver: (s, id) => done(s, T.call('deliver', id, read(s.f), s.f.photos, s.f.sign, s.f.signer), '배송을 완료했습니다', () => s.tab('D-01')),
        report: (s, id) => done(s, T.call('report', id, s.uid, s.f.cause, s.f.content), '공장에 알렸습니다', () => s.back()),
        loadLast: s => { const o = T.db.orders.filter(x => x.partner === get.user(s.uid).partner && x.status !== 'CANCELED').pop(); if (!o) return s.toast('지난 요청이 없습니다', true); ITEMS.forEach(i => { s.f['q.' + i.id] = o.req[i.id] || 0; }); s.toast('지난 요청을 불러왔습니다'); },
        request: s => done(s, T.call('request', s.uid, s.f.factory, read(s.f), s.f.wish, s.f.memo), '수거를 요청했습니다', () => s.tab('P-01')),
        cancelOrder: (s, id) => done(s, T.call('cancel', id), '요청을 취소했습니다'),
        approve: (s, id) => done(s, T.call('approve', id), '승인했습니다', () => s.tab('P-01')),
        dispute: (s, id) => done(s, T.call('dispute', id, s.f.kind, s.f.content), '공장에 보냈습니다', () => s.tab('P-01'))
    };

    window.APP = { move, view: V, init: INIT, act: A, home: homeOf, pushCard: card };
})();
