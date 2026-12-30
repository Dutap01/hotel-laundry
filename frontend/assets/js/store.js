/* 예시 데이터와 동작. 모든 휴대폰이 이 데이터를 함께 쓴다. 새로 고치면 처음으로 돌아간다 */
(function () {
    /* ───── 정해진 값 ───── */
    const ITEMS = [
        { id: 'sheet', name: '시트', unit: '장' },
        { id: 'towel', name: '수건', unit: '장' },
        { id: 'robe', name: '가운', unit: '벌' },
        { id: 'mat', name: '발매트', unit: '장' }
    ];

    const LABEL = {
        REQUESTED: '수거 대기',
        PICKUP_ASSIGNED: '수거 예정',
        WASHING: '세탁 중',
        READY: '세탁 완료',
        DELIVERY_ASSIGNED: '배송 예정',
        DELIVERING: '배송 출발',
        DELIVERED: '검수 필요',
        DISPUTED: '확인 중',
        APPROVED: '완료',
        CANCELED: '취소'
    };
    /* 줄무늬 [끝난 칸 수, 지금 칸] */
    const STAGE = {
        REQUESTED: [0, 0],
        PICKUP_ASSIGNED: [0, 0],
        WASHING: [1, 1],
        READY: [2, 2],
        DELIVERY_ASSIGNED: [2, 2],
        DELIVERING: [2, 2],
        DELIVERED: [3, 3],
        DISPUTED: [3, 3],
        APPROVED: [4],
        CANCELED: [0]
    };

    const CAUSE = { VEHICLE: '차량 고장', CLOSED: '업체 휴무', DELAY: '도착 지연', ETC: '기타' };
    const KIND = { QTY: '수량', DAMAGE: '파손', STAIN: '오염', OTHER: '기타' };
    const NOW = '2026-12';

    /* ───── 예시 데이터 ───── */
    const seed = () => {
        const order = (id, factory, partner, status, req, more) => ({
            id,
            factory,
            partner,
            status,
            req,
            pick: {},
            del: {},
            soil: '보통',
            memo: '',
            pickPhotos: [],
            delPhotos: [],
            history: [],
            ...more
        });
        const std = { sheet: 900, towel: 350, robe: 1200 };
        /* 2025년 10월부터 지난달까지는 11월 실적에 달마다 비율을 곱해 만든다 */
        const nov = {
            maru: { count: 38, qty: { sheet: 2100, towel: 3800, robe: 550 } },
            stay: { count: 16, qty: { sheet: 900, towel: 1900, robe: 80 } },
            sea: { count: 28, qty: { sheet: 1650, towel: 3200, robe: 180 } }
        };
        const past = {
                '2026-12': {
                    maru: { count: 41, qty: { sheet: 2240, towel: 3900, robe: 580 } },
                    stay: { count: 18, qty: { sheet: 1100, towel: 2300, robe: 100 } },
                    sea: { count: 31, qty: { sheet: 1800, towel: 3500, robe: 200 } }
                }
            },
            issued = {};
        [0.8, 0.85, 1.1, 0.75, 0.7, 0.8, 0.9, 1.05, 0.95, 1.15, 1.2, 0.95, 1.1, 1].forEach((rate, i) => {
            const y = 2025 + Math.floor((9 + i) / 12),
                m = ((9 + i) % 12) + 1,
                key = `${y}-${String(m).padStart(2, '0')}`,
                date = `${m === 12 ? y + 1 : y}.${String((m % 12) + 1).padStart(2, '0')}.01`;
            past[key] = Object.fromEntries(
                Object.entries(nov).map(([p, v]) => [
                    p,
                    {
                        count: Math.round(v.count * rate),
                        qty: Object.fromEntries(Object.entries(v.qty).map(([k, n]) => [k, Math.round((n * rate) / 10) * 10]))
                    }
                ])
            );
            Object.entries(past[key]).forEach(([p, v]) => {
                issued[`${key}:hb:${p}`] = { date, ...v, prices: { ...std } };
            });
        });
        return {
            clock: 14 * 60 + 33,
            closed: false,
            seq: 8,
            uidSeq: 20,
            touched: null,
            factories: {
                hb: { id: 'hb', name: '한빛세탁', code: 'HB7K2M', staffCode: 'HBS4T9QW' },
                sr: { id: 'sr', name: '새롬린넨', code: 'SR4N8P', staffCode: 'SRW8K3MN' }
            },
            partners: {
                maru: {
                    id: 'maru',
                    staffCode: 'MR6XD2PA',
                    name: '호텔 마루',
                    address: '서울 중구 예시로 12',
                    place: '지하 1층 린넨실, 후문 이용'
                },
                stay: {
                    id: 'stay',
                    staffCode: 'STA7C5YV',
                    name: '스테이 온',
                    address: '서울 마포구 예시길 8',
                    place: '1층 안내 데스크'
                },
                sea: {
                    id: 'sea',
                    staffCode: 'SEB9H4KT',
                    name: '바다호텔',
                    address: '서울 용산구 예시로 40',
                    place: '지하 2층 하역장'
                },
                may: { id: 'may', staffCode: 'MYE3R8UF', name: '오월 스테이', address: '서울 성동구 예시길 5', place: '정문' },
                dam: {
                    id: 'dam',
                    staffCode: 'DAN5W7GJ',
                    name: '게스트하우스 담',
                    address: '서울 종로구 예시길 21',
                    place: '마당 창고'
                }
            },
            users: {
                u1: {
                    id: 'u1',
                    role: 'F',
                    name: '윤지호',
                    phone: '010-0000-1000',
                    pw: 'test1234',
                    factory: 'hb',
                    push: true,
                    admin: true
                },
                u2: {
                    id: 'u2',
                    role: 'P',
                    name: '최서윤',
                    phone: '010-0000-3021',
                    pw: 'test1234',
                    partner: 'maru',
                    push: true,
                    admin: true
                },
                u3: {
                    id: 'u3',
                    role: 'D',
                    name: '이하람',
                    phone: '010-0000-2207',
                    pw: 'test1234',
                    push: true,
                    duty: 'ON',
                    dutyAt: '08:30'
                },
                u4: {
                    id: 'u4',
                    role: 'D',
                    name: '강도윤',
                    phone: '010-0000-2210',
                    pw: 'test1234',
                    push: true,
                    duty: 'REST',
                    dutyAt: '13:40'
                },
                u5: {
                    id: 'u5',
                    role: 'D',
                    name: '정민재',
                    phone: '010-0000-1204',
                    pw: 'test1234',
                    push: true,
                    duty: 'OFF',
                    dutyAt: ''
                },
                u6: {
                    id: 'u6',
                    role: 'P',
                    name: '한지우',
                    phone: '010-0000-3055',
                    pw: 'test1234',
                    partner: 'stay',
                    push: true,
                    admin: true
                },
                u7: {
                    id: 'u7',
                    role: 'P',
                    name: '오세린',
                    phone: '010-0000-3077',
                    pw: 'test1234',
                    partner: 'sea',
                    push: true,
                    admin: true
                },
                u8: {
                    id: 'u8',
                    role: 'P',
                    name: '문가온',
                    phone: '010-0000-3088',
                    pw: 'test1234',
                    partner: 'may',
                    push: true,
                    admin: true
                },
                u9: {
                    id: 'u9',
                    role: 'P',
                    name: '서다온',
                    phone: '010-0000-3099',
                    pw: 'test1234',
                    partner: 'dam',
                    push: true,
                    admin: true
                },
                u10: {
                    id: 'u10',
                    role: 'F',
                    name: '서지안',
                    phone: '010-0000-1001',
                    pw: 'test1234',
                    factory: 'hb',
                    push: true,
                    admin: true
                },
                u11: {
                    id: 'u11',
                    role: 'P',
                    name: '백나래',
                    phone: '010-0000-3022',
                    pw: 'test1234',
                    partner: 'maru',
                    push: true
                },
                u12: {
                    id: 'u12',
                    role: 'P',
                    name: '남도현',
                    phone: '010-0000-3023',
                    pw: 'test1234',
                    push: true,
                    join: { kind: 'partner', id: 'maru', status: 'PENDING' }
                },
                u13: {
                    id: 'u13',
                    role: 'D',
                    name: '조하늘',
                    phone: '010-0000-2231',
                    pw: 'test1234',
                    push: true,
                    duty: 'OFF',
                    dutyAt: '12:00'
                }
            },
            links: [
                { id: 'l1', factory: 'hb', user: 'u2', status: 'CONNECTED', date: '2025.09.22', prices: { ...std } },
                { id: 'l2', factory: 'hb', user: 'u6', status: 'CONNECTED', date: '2025.09.24', prices: { ...std } },
                { id: 'l3', factory: 'hb', user: 'u7', status: 'CONNECTED', date: '2025.09.24', prices: { ...std } },
                { id: 'l4', factory: 'hb', user: 'u8', status: 'CONNECTED', date: '2026.12.29', prices: {} },
                { id: 'l5', factory: 'hb', user: 'u3', status: 'CONNECTED', date: '2025.09.22' },
                { id: 'l6', factory: 'hb', user: 'u4', status: 'CONNECTED', date: '2025.10.13' },
                { id: 'l7', factory: 'hb', user: 'u5', status: 'PENDING', date: '2026.12.30' },
                { id: 'l8', factory: 'sr', user: 'u3', status: 'CONNECTED', date: '2026.12.10' },
                { id: 'l9', factory: 'sr', user: 'u9', status: 'CONNECTED', date: '2026.12.10', prices: { ...std } },
                { id: 'l10', factory: 'hb', user: 'u13', status: 'CONNECTED', date: '2026.11.02' }
            ],
            orders: [
                order(
                    '1229-01',
                    'hb',
                    'maru',
                    'DISPUTED',
                    { sheet: 80, towel: 120 },
                    {
                        pick: { sheet: 80, towel: 120 },
                        del: { sheet: 80, towel: 116 },
                        pickDriver: 'u3',
                        delDriver: 'u3',
                        pickPhotos: ['towel'],
                        delPhotos: ['cart'],
                        handover: { how: 'HAND', spot: '' },
                        history: [
                            ['어제 09:00', '최서윤 수거 요청'],
                            ['어제 10:20', '이하람 수거 완료'],
                            ['11:30', '이하람 배송 완료'],
                            ['14:05', '최서윤 이의 제기']
                        ]
                    }
                ),
                order(
                    '1229-02',
                    'hb',
                    'sea',
                    'READY',
                    { sheet: 80, towel: 140 },
                    {
                        pick: { sheet: 80, towel: 140 },
                        pickDriver: 'u4',
                        pickPhotos: ['towel'],
                        history: [
                            ['어제 13:00', '오세린 수거 요청'],
                            ['어제 15:10', '강도윤 수거 완료'],
                            ['13:50', '세탁 완료']
                        ]
                    }
                ),
                order(
                    '1229-04',
                    'hb',
                    'stay',
                    'DELIVERY_ASSIGNED',
                    { sheet: 40, towel: 70 },
                    {
                        pick: { sheet: 40, towel: 70 },
                        pickDriver: 'u4',
                        delDriver: 'u3',
                        visit: 2,
                        pickPhotos: ['towel'],
                        history: [
                            ['어제 14:00', '한지우 수거 요청'],
                            ['어제 16:30', '강도윤 수거 완료'],
                            ['12:10', '세탁 완료'],
                            ['13:20', '이하람 배송 배차']
                        ]
                    }
                ),
                order(
                    '1230-01',
                    'hb',
                    'sea',
                    'DELIVERING',
                    { sheet: 60, towel: 100, robe: 20 },
                    {
                        pick: { sheet: 60, towel: 100, robe: 20 },
                        pickDriver: 'u3',
                        delDriver: 'u3',
                        visit: 1,
                        pickPhotos: ['towel'],
                        history: [
                            ['07:30', '오세린 수거 요청'],
                            ['08:20', '이하람 수거 완료'],
                            ['13:40', '세탁 완료'],
                            ['14:20', '이하람 배송 출발']
                        ]
                    }
                ),
                order(
                    '1230-03',
                    'hb',
                    'maru',
                    'DELIVERED',
                    { sheet: 120, towel: 200, robe: 30 },
                    {
                        pick: { sheet: 118, towel: 200, robe: 30 },
                        del: { sheet: 118, towel: 196, robe: 30 },
                        pickDriver: 'u3',
                        delDriver: 'u3',
                        pickPhotos: ['towel'],
                        delPhotos: ['cart', 'towel'],
                        handover: { how: 'LEFT', spot: '지하 1층 린넨실 안쪽 선반' },
                        history: [
                            ['08:10', '최서윤 수거 요청'],
                            ['08:25', '이하람 수거 배차'],
                            ['09:40', '이하람 수거 완료'],
                            ['13:10', '세탁 완료'],
                            ['13:50', '이하람 배송 출발'],
                            ['14:32', '이하람 배송 완료']
                        ]
                    }
                ),
                order(
                    '1230-05',
                    'hb',
                    'maru',
                    'WASHING',
                    { sheet: 90, towel: 150 },
                    {
                        pick: { sheet: 88, towel: 150 },
                        soil: '심함',
                        pickNote: '수건 일부에 커피 얼룩',
                        pickDriver: 'u3',
                        pickPhotos: ['towel', 'cart'],
                        history: [
                            ['08:50', '최서윤 수거 요청'],
                            ['09:05', '이하람 수거 배차'],
                            ['10:15', '이하람 수거 완료']
                        ]
                    }
                ),
                order(
                    '1230-06',
                    'hb',
                    'stay',
                    'REQUESTED',
                    { sheet: 60, towel: 90 },
                    { memo: '1층 데스크에 말씀해 주세요', history: [['11:20', '한지우 수거 요청']] }
                ),
                order(
                    '1230-07',
                    'hb',
                    'sea',
                    'PICKUP_ASSIGNED',
                    { sheet: 70, towel: 110 },
                    {
                        pickDriver: 'u3',
                        visit: 3,
                        history: [
                            ['12:00', '오세린 수거 요청'],
                            ['12:15', '이하람 수거 배차']
                        ]
                    }
                ),
                order('1230-08', 'hb', 'maru', 'REQUESTED', { robe: 20 }, { history: [['13:40', '최서윤 수거 요청']] }),
                order(
                    '1230-02',
                    'sr',
                    'dam',
                    'PICKUP_ASSIGNED',
                    { sheet: 24, towel: 48 },
                    {
                        pickDriver: 'u3',
                        visit: 4,
                        history: [
                            ['10:00', '서다온 수거 요청'],
                            ['10:30', '이하람 수거 배차']
                        ]
                    }
                )
            ],
            issues: [
                {
                    id: 'i1',
                    type: 'DISPUTE',
                    order: '1229-01',
                    kind: 'QTY',
                    content: '수건이 4장 부족합니다. 다시 확인해 주세요.',
                    by: 'u2',
                    time: '14:05',
                    open: true
                }
            ],
            /* 이미 승인된 지난 주문의 합계. 여기에 지금 승인하는 주문이 더해진다 */
            base: past,
            issued,
            pushes: [
                {
                    user: 'u2',
                    title: '배송 검수가 필요합니다',
                    body: '한빛세탁이 세탁물을 배송했습니다. 사진과 수량을 확인하세요.',
                    time: '14:32',
                    go: ['P-03', '1230-03']
                },
                {
                    user: 'u2',
                    title: '배송을 출발했습니다',
                    body: '이하람 기사가 호텔 마루로 가고 있습니다.',
                    time: '13:50',
                    go: ['P-01']
                },
                {
                    user: 'u2',
                    title: '11월 정산서가 도착했습니다',
                    body: '한빛세탁이 정산서를 발행했습니다.',
                    time: '12월 1일',
                    go: ['P-04', '2026-11']
                }
            ]
        };
    };

    let db = seed();
    let changed = () => {};
    let pushed = () => {};
    const time = () => `${String(Math.floor(db.clock / 60) % 24).padStart(2, '0')}:${String(db.clock % 60).padStart(2, '0')}`;
    const tick = () => {
        db.clock += 1;
    };

    const sum = q => Object.values(q).reduce((a, b) => a + b, 0);
    const clean = q => Object.fromEntries(Object.entries(q).filter(([, n]) => n > 0));

    /* ───── 찾기, 계산 ───── */
    const get = {
        item: id => ITEMS.find(i => i.id === id),
        user: id => db.users[id],
        order: id => db.orders.find(o => o.id === id),
        link: id => db.links.find(l => l.id === id),
        links: (factory, status, role) =>
            db.links.filter(l => l.factory === factory && l.status === status && (!role || db.users[l.user].role === role)),
        /* 업체의 연결은 그 업체 직원이 함께 쓴다 */
        myLinks: (uid, status) => {
            const p = db.users[uid].partner;
            return db.links.filter(
                l => (l.user === uid || (p && db.users[l.user].partner === p)) && (!status || l.status === status)
            );
        },
        contact: partner => Object.values(db.users).find(u => u.partner === partner),
        /* 회사 = { kind: 'factory' | 'partner', id, name, staffCode }. 배송자와 승인 전 직원은 없다 */
        org: uid => {
            const u = db.users[uid],
                kind = u.factory ? 'factory' : u.partner ? 'partner' : '';
            return kind && { kind, ...(kind === 'factory' ? db.factories : db.partners)[u[kind]] };
        },
        staff: org => Object.values(db.users).filter(u => u[org.kind] === org.id && u.pw !== null),
        joins: org =>
            Object.values(db.users).filter(
                u => u.join && u.join.status === 'PENDING' && u.join.kind === org.kind && u.join.id === org.id
            ),
        /* 관리자가 처리할 가입 요청. 관리자가 아니면 비어 있다 */
        asks: uid => (db.users[uid].admin ? get.joins(get.org(uid)) : []),
        joinOrg: u => (u.join.kind === 'factory' ? db.factories : db.partners)[u.join.id],
        jobs: uid =>
            db.orders
                .filter(
                    o =>
                        (o.status === 'PICKUP_ASSIGNED' && o.pickDriver === uid) ||
                        (['DELIVERY_ASSIGNED', 'DELIVERING'].includes(o.status) && o.delDriver === uid)
                )
                .sort((a, b) => a.visit - b.visit),
        /* 공장이 보는 기사 상태. 근무는 기사가 고르고, 나머지는 맡은 일감에서 나온다.
           다른 공장의 일은 거래처 이름을 감추고 건수에만 넣는다 */
        driver: (uid, factory) => {
            const u = db.users[uid],
                jobs = get.jobs(uid),
                run = jobs.find(o => o.status === 'DELIVERING'),
                issue = db.issues.some(i => i.open && i.type === 'URGENT' && i.by === uid),
                at = o => (o.factory === factory ? db.partners[o.partner].name : '다른 공장 일');
            const state = u.duty !== 'ON' ? u.duty : issue ? 'ISSUE' : run ? 'RUN' : jobs.length ? 'BUSY' : 'FREE';
            const now = run ? `${at(run)} 배송 중` : jobs.length ? `다음 ${at(jobs[0])}` : '맡은 일감 없음';
            return {
                user: u,
                state,
                can: u.duty !== 'OFF',
                left: jobs.length,
                text:
                    u.duty === 'OFF'
                        ? u.dutyAt
                            ? `${u.dutyAt} 퇴근`
                            : '아직 출근하지 않음'
                        : jobs.length
                          ? `${now}, 남은 일감 ${jobs.length}곳`
                          : now,
                stops: jobs.map(o => ({ no: o.visit, name: at(o), kind: o.status === 'PICKUP_ASSIGNED' ? '수거' : '배송' }))
            };
        },
        /* 배차하기 좋은 순서: 출근, 휴식, 퇴근. 같으면 남은 일감이 적은 기사부터 */
        drivers: factory => {
            const rank = d => ({ REST: 1, ISSUE: 2, OFF: 3 })[d.state] || 0;
            return get
                .links(factory, 'CONNECTED', 'D')
                .map(l => ({ ...get.driver(l.user, factory), link: l.id }))
                .sort((a, b) => rank(a) - rank(b) || a.left - b.left);
        },
        doneJobs: uid => db.orders.filter(o => (o.pickDriver === uid && sum(o.pick)) || (o.delDriver === uid && sum(o.del))),
        issue: id => db.issues.find(i => i.id === id),
        openIssues: factory =>
            db.issues
                .filter(i => i.open && get.order(i.order).factory === factory)
                .sort((a, b) => (a.type === 'URGENT' ? 0 : 1) - (b.type === 'URGENT' ? 0 : 1)),
        /* month 는 '2026-12' 꼴. 발행한 정산서는 발행할 때의 수량과 단가를 그대로 쓴다 */
        bill: (factory, partner, month) => {
            const done = db.issued[`${month}:${factory}:${partner}`],
                base = done || (factory === 'hb' && db.base[month] && db.base[month][partner]) || { count: 0, qty: {} };
            const qty = { ...base.qty };
            let count = base.count;
            if (!done && month === NOW)
                db.orders
                    .filter(o => o.factory === factory && o.partner === partner && o.status === 'APPROVED')
                    .forEach(o => {
                        count += 1;
                        Object.entries(o.del).forEach(([k, n]) => {
                            qty[k] = (qty[k] || 0) + n;
                        });
                    });
            const link = db.links.find(l => l.factory === factory && db.users[l.user].partner === partner),
                prices = done ? done.prices : (link && link.prices) || {};
            const lines = Object.entries(qty)
                .filter(([, n]) => n)
                .map(([k, n]) => ({ item: get.item(k), qty: n, price: prices[k] || 0, amount: n * (prices[k] || 0) }));
            return {
                month,
                count,
                qty,
                prices,
                lines,
                total: lines.reduce((a, l) => a + l.amount, 0),
                issued: done && done.date
            };
        },
        months: year =>
            Object.keys(db.base)
                .filter(k => k.startsWith(year + '-'))
                .sort(),
        years: () => [...new Set(Object.keys(db.base).map(k => Number(k.slice(0, 4))))].sort()
    };

    /* ───── 알림, 기록 ───── */
    const push = (uid, title, body, go, urgent) => {
        const u = db.users[uid];
        if (!u || (!u.push && !urgent)) return;
        const p = { user: uid, title, body, time: time(), go };
        db.pushes.unshift(p);
        pushed(p);
    };

    const pushFactory = (factory, ...a) =>
        Object.values(db.users)
            .filter(u => u.factory === factory && u.pw !== null)
            .forEach(u => push(u.id, ...a));
    const pushPartner = (partner, ...a) =>
        Object.values(db.users)
            .filter(u => u.partner === partner && u.pw !== null)
            .forEach(u => push(u.id, ...a));
    const log = (o, text) => {
        o.history.push([time(), text]);
        db.touched = o.id;
    };

    /* ───── 초대 코드, 직원 ───── */
    /* 거래 초대 코드는 6자리, 직원 초대 코드는 8자리. 길이가 달라 서로 바꿔 쓸 수 없다 */
    const orgs = () => [...Object.values(db.factories), ...Object.values(db.partners)];
    const newCode = size => {
        const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let c;
        do {
            c = Array.from({ length: size }, () => abc[Math.floor(Math.random() * abc.length)]).join('');
        } while (orgs().some(o => o.code === c || o.staffCode === c));
        return c;
    };

    /* 직원 초대 코드로 회사를 찾는다 */
    const staffOrg = code => {
        const own = list => Object.values(list).find(o => o.staffCode === code.toUpperCase());
        const f = own(db.factories),
            p = own(db.partners);
        return f ? { kind: 'factory', org: f } : p ? { kind: 'partner', org: p } : null;
    };
    const checkStaffCode = (role, code) => {
        const found = staffOrg(code);
        if (Object.values(db.factories).some(f => f.code === code.toUpperCase()))
            return { fail: '거래처용 코드입니다. 회사 동료에게 여덟 자리 직원 초대 코드를 받으세요' };
        if (!found) return { fail: '사용할 수 없는 코드입니다. 회사 동료에게 새 코드를 물어보세요' };
        if (found.kind !== (role === 'F' ? 'factory' : 'partner')) return { fail: '고른 직종에서 쓸 수 없는 코드입니다' };
        return null;
    };
    const askJoin = (u, code) => {
        const { kind, org } = staffOrg(code);
        u.join = { kind, id: org.id, status: 'PENDING' };
        get.staff({ kind, id: org.id })
            .filter(x => x.admin)
            .forEach(x => push(x.id, '직원 가입 요청이 있습니다', `${u.name}님의 요청을 확인하세요.`, ['C-04']));
        return u;
    };
    /* 업체 직원이 나가면 그 직원 이름으로 된 공장 연결을 남은 직원에게 넘긴다 */
    const handOver = u => {
        const next = Object.values(db.users).find(x => x.id !== u.id && u.partner && x.partner === u.partner && x.pw !== null);
        if (next)
            db.links
                .filter(l => l.user === u.id)
                .forEach(l => {
                    l.user = next.id;
                });
    };

    /* ───── 동작 ───── */
    /* 모든 동작은 성공하면 값, 실패하면 { fail: '사유' } 를 돌려준다 */
    const NOT_ADMIN = { fail: '관리자만 할 수 있습니다' };
    const run = {
        /* ── 가입, 로그인 ── */
        login: (phone, pw) => {
            const u = Object.values(db.users).find(x => x.phone.replace(/\D/g, '') === phone.replace(/\D/g, '') && x.pw === pw);
            return u || { fail: '번호 또는 비밀번호가 맞지 않습니다' };
        },
        signup: f => {
            if (Object.values(db.users).some(u => u.phone.replace(/\D/g, '') === f.phone.replace(/\D/g, '')))
                return { fail: '이미 가입한 번호입니다' };
            if (f.join) {
                const wrong = checkStaffCode(f.role, f.code);
                if (wrong) return { ...wrong, key: 'code' };
            }
            const id = 'u' + db.uidSeq++;
            const u = { id, role: f.role, name: f.name, phone: f.phone, pw: f.pw, push: true };
            if (f.role === 'D') Object.assign(u, { duty: 'OFF', dutyAt: '' });
            if (f.join) {
                db.users[id] = u;
                return askJoin(u, f.code);
            }
            if (f.role === 'F') {
                db.factories[id] = { id, name: f.company, code: newCode(6), staffCode: newCode(8) };
                u.factory = id;
                u.admin = true;
            }
            if (f.role === 'P') {
                db.partners[id] = { id, name: f.company, address: f.address, place: '', staffCode: newCode(8) };
                u.partner = id;
                u.admin = true;
            }
            db.users[id] = u;
            return u;
        },
        /* ── 공장과 연결 ── */
        connect: (uid, code) => {
            const f = Object.values(db.factories).find(x => x.code === code.toUpperCase());
            if (!f && staffOrg(code)) return { fail: '직원 초대 코드입니다. 공장에 여섯 자리 거래 초대 코드를 물어보세요' };
            if (!f) return { fail: '사용할 수 없는 코드입니다. 공장에 새 코드를 물어보세요' };
            const old = get.myLinks(uid).find(l => l.factory === f.id);
            if (old && old.status === 'CONNECTED') return { fail: `${f.name}과 이미 연결되어 있습니다` };
            if (old && old.status === 'PENDING') return old;
            const u = db.users[uid];
            const link = old || { id: 'l' + db.uidSeq++, factory: f.id, user: uid, prices: {} };
            link.status = 'PENDING';
            link.date = '2026.12.30';
            if (!old) db.links.push(link);
            pushFactory(
                f.id,
                '새 연결 요청이 있습니다',
                `${u.partner ? db.partners[u.partner].name : u.name + ' 기사'}의 요청을 확인하세요.`,
                ['F-02']
            );
            return link;
        },
        cancelLink: id => {
            db.links = db.links.filter(l => l.id !== id);
            return true;
        },
        answerLink: (id, ok) => {
            const l = get.link(id);
            l.status = ok ? 'CONNECTED' : 'REJECTED';
            const u = db.users[l.user],
                f = db.factories[l.factory];
            (u.partner ? pushPartner : push)(
                u.partner || u.id,
                ok ? `${f.name}과 연결되었습니다` : `${f.name}과 연결되지 않았습니다`,
                ok ? '이제 일감과 주문을 볼 수 있습니다.' : '공장에 확인한 뒤 다시 요청하세요.',
                [ok ? (u.role === 'D' ? 'D-01' : 'P-01') : 'C-02']
            );
            return true;
        },
        revoke: id => {
            const l = get.link(id),
                u = db.users[l.user];
            const busy = db.orders.some(
                o =>
                    o.factory === l.factory &&
                    !['APPROVED', 'CANCELED'].includes(o.status) &&
                    (u.partner
                        ? o.partner === u.partner
                        : (o.status === 'PICKUP_ASSIGNED'
                              ? o.pickDriver
                              : ['DELIVERY_ASSIGNED', 'DELIVERING'].includes(o.status)
                                ? o.delDriver
                                : null) === u.id)
            );
            if (busy) return { fail: '진행 중인 주문이 있어 해지할 수 없습니다' };
            l.status = 'REVOKED';
            return true;
        },
        reissue: factory => {
            db.factories[factory].code = newCode(6);
            return true;
        },
        prices: (id, prices) => {
            if (Object.values(prices).some(n => !(n > 0))) return { fail: '단가는 0보다 커야 합니다' };
            get.link(id).prices = prices;
            return true;
        },
        /* ── 주문: 요청부터 승인까지 ── */
        request: (uid, factory, req, wish, memo) => {
            req = clean(req);
            if (!sum(req)) return { fail: '품목 수량을 하나 이상 입력하세요' };
            const u = db.users[uid];
            db.seq += 1;
            const o = {
                id: `1230-${String(db.seq).padStart(2, '0')}`,
                factory,
                partner: u.partner,
                status: 'REQUESTED',
                req,
                pick: {},
                del: {},
                soil: '보통',
                memo,
                wish,
                pickPhotos: [],
                delPhotos: [],
                history: []
            };
            db.orders.push(o);
            log(o, `${u.name} 수거 요청`);
            pushFactory(factory, '새 수거 요청이 있습니다', `${db.partners[u.partner].name}에서 수거를 요청했습니다.`, [
                'F-04',
                o.id
            ]);
            return o;
        },
        cancel: id => {
            const o = get.order(id);
            if (o.status !== 'REQUESTED') return { fail: '기사가 배정되어 취소할 수 없습니다' };
            o.status = 'CANCELED';
            log(o, '요청 취소');
            pushFactory(o.factory, '수거 요청이 취소되었습니다', `${db.partners[o.partner].name} ${o.id}`, ['F-04', id]);
            return true;
        },
        assign: (id, driver, visit) => {
            const o = get.order(id),
                pickup = ['REQUESTED', 'PICKUP_ASSIGNED'].includes(o.status),
                before = pickup ? o.pickDriver : o.delDriver;
            if (!pickup && !['READY', 'DELIVERY_ASSIGNED', 'DELIVERING'].includes(o.status))
                return { fail: '지금은 기사를 지정할 수 없습니다' };
            if (!driver || db.users[driver].duty === 'OFF') return { fail: '퇴근한 기사는 지정할 수 없습니다' };
            if (pickup) {
                o.pickDriver = driver;
                o.status = 'PICKUP_ASSIGNED';
            } else {
                o.delDriver = driver;
                o.status = 'DELIVERY_ASSIGNED';
            }
            o.visit = visit;
            log(o, `${db.users[driver].name} ${pickup ? '수거' : '배송'} 배차`);
            push(
                driver,
                `새 ${pickup ? '수거' : '배송'} 일감이 있습니다`,
                `${db.factories[o.factory].name}, ${db.partners[o.partner].name}`,
                ['D-02', id]
            );
            if (before && before !== driver)
                push(before, '배차가 변경되었습니다', `${db.partners[o.partner].name} 일감을 다른 기사가 맡습니다.`, ['D-01']);
            return true;
        },
        pickup: (id, qty, soil, photos, note) => {
            if (!sum(qty)) return { fail: '수거한 수량을 입력하세요' };
            if (!photos.length) return { fail: '사진을 한 장 이상 찍어 주세요' };
            const o = get.order(id);
            Object.assign(o, { pick: clean(qty), soil, pickPhotos: photos, pickNote: note, status: 'WASHING' });
            log(o, `${db.users[o.pickDriver].name} 수거 완료`);
            pushPartner(o.partner, '세탁물을 수거했습니다', `${db.factories[o.factory].name}에서 세탁을 시작합니다.`, ['P-01']);
            pushFactory(o.factory, '수거가 끝났습니다', `${db.partners[o.partner].name} ${id}`, ['F-04', id]);
            return true;
        },
        ready: id => {
            const o = get.order(id);
            o.status = 'READY';
            log(o, '세탁 완료');
            return true;
        },
        depart: id => {
            const o = get.order(id);
            o.status = 'DELIVERING';
            log(o, `${db.users[o.delDriver].name} 배송 출발`);
            pushPartner(
                o.partner,
                '배송을 출발했습니다',
                `${db.users[o.delDriver].name} 기사가 ${db.partners[o.partner].name}로 가고 있습니다.`,
                ['P-01']
            );
            return true;
        },
        /* how: HAND 직접 전달, LEFT 받을 사람이 없어 보관 장소에 둠 */
        deliver: (id, qty, photos, how, spot) => {
            if (!photos.length) return { fail: '하역 사진을 한 장 이상 찍어 주세요' };
            if (how === 'LEFT' && !spot.trim()) return { fail: '세탁물을 둔 곳을 적어 주세요' };
            const o = get.order(id);
            Object.assign(o, {
                del: clean(qty),
                delPhotos: photos,
                handover: { how, spot: how === 'LEFT' ? spot.trim() : '' },
                status: 'DELIVERED'
            });
            log(o, `${db.users[o.delDriver].name} 배송 완료`);
            pushPartner(
                o.partner,
                '배송 검수가 필요합니다',
                how === 'LEFT' ? `${spot.trim()}에 두었습니다. 확인하고 서명하세요.` : '사진과 수량을 확인하고 서명하세요.',
                ['P-03', id]
            );
            pushFactory(o.factory, '배송이 끝났습니다', `${db.partners[o.partner].name} ${id}, 검수 대기`, ['F-04', id]);
            return true;
        },
        /* 서명은 로그인한 업체 담당자가 한다. 서명해야 승인된다 */
        approve: (id, uid, sign) => {
            if (!sign) return { fail: '서명해 주세요' };
            const o = get.order(id);
            Object.assign(o, { sign, signer: db.users[uid].name, status: 'APPROVED' });
            log(o, `${db.users[uid].name} 서명, 승인`);
            pushFactory(o.factory, '배송이 승인되었습니다', `${db.partners[o.partner].name} ${id}, 정산에 포함됩니다.`, ['F-05']);
            return true;
        },
        /* ── 이의, 긴급 이슈 ── */
        dispute: (id, uid, kind, content) => {
            if (content.trim().length < 5) return { fail: '내용을 5자 이상 적어 주세요' };
            const o = get.order(id),
                u = db.users[uid];
            o.status = 'DISPUTED';
            log(o, `${u.name} 이의 제기`);
            const i = {
                id: 'i' + (db.issues.length + 1),
                type: 'DISPUTE',
                order: id,
                kind,
                content,
                by: u.id,
                time: time(),
                open: true
            };
            db.issues.push(i);
            pushFactory(o.factory, `${db.partners[o.partner].name}가 이의를 제기했습니다`, content, ['F-04-1', i.id]);
            return i;
        },
        resolve: (iid, qty, answer) => {
            if (answer.trim().length < 5) return { fail: '처리 내용을 5자 이상 적어 주세요' };
            const i = get.issue(iid),
                o = get.order(i.order);
            i.open = false;
            i.answer = answer;
            if (i.type === 'DISPUTE') {
                const before = Object.entries(o.del)
                    .filter(([k, n]) => n !== qty[k])
                    .map(([k, n]) => `${get.item(k).name} ${n} → ${qty[k]}`)
                    .join(', ');
                o.del = clean(qty);
                o.status = 'DELIVERED';
                o.answer = answer;
                log(o, `공장 확인, 다시 검수 요청${before ? ` (${before})` : ''}`);
                pushPartner(o.partner, '다시 검수해 주세요', answer, ['P-03', o.id]);
            } else {
                log(o, `긴급 이슈 처리: ${answer}`);
                push(i.by, '공장이 이슈를 확인했습니다', answer, ['D-01']);
            }
            return true;
        },
        report: (id, uid, cause, content) => {
            if (cause === 'ETC' && !content.trim()) return { fail: '무슨 일인지 적어 주세요' };
            const o = get.order(id),
                u = db.users[uid];
            const i = {
                id: 'i' + (db.issues.length + 1),
                type: 'URGENT',
                order: id,
                kind: cause,
                content,
                by: uid,
                time: time(),
                open: true
            };
            db.issues.push(i);
            log(o, `${u.name} 긴급 이슈: ${CAUSE[cause]}`);
            pushFactory(
                o.factory,
                `긴급: ${CAUSE[cause]}`,
                `${u.name} 기사, ${db.partners[o.partner].name}${content ? '. ' + content : ''}`,
                ['F-04-1', i.id],
                true
            );
            return i;
        },
        /* ── 정산 ── */
        issueBill: (factory, partner, month) => {
            if (month === NOW && !db.closed) return { fail: '12월이 끝난 뒤에 발행할 수 있습니다' };
            const b = get.bill(factory, partner, month);
            db.issued[`${month}:${factory}:${partner}`] = {
                date: '2027.01.01',
                count: b.count,
                qty: { ...b.qty },
                prices: { ...b.prices }
            };
            pushPartner(
                partner,
                `${Number(month.slice(5))}월 정산서가 도착했습니다`,
                `${db.factories[factory].name}이 정산서를 발행했습니다.`,
                ['P-04', month]
            );
            return true;
        },
        /* ── 직원 ── */
        joinStaff: (uid, code) => checkStaffCode(db.users[uid].role, code) || askJoin(db.users[uid], code),
        cancelJoin: uid => {
            delete db.users[uid].join;
            return true;
        },
        /* by = 승인하는 직원. 자기 회사의 요청만 처리할 수 있다 */
        answerJoin: (by, uid, ok) => {
            const org = get.org(by),
                u = db.users[uid];
            if (!db.users[by].admin) return NOT_ADMIN;
            if (!get.joins(org).includes(u)) return { fail: '이미 처리한 요청입니다' };
            u.join.status = ok ? 'DONE' : 'REJECTED';
            if (ok) u[org.kind] = org.id;
            push(
                uid,
                ok ? `${org.name} 직원으로 승인되었습니다` : `${org.name}에서 요청을 거절했습니다`,
                ok ? '이제 회사의 주문을 함께 볼 수 있습니다.' : '회사 동료에게 확인하세요.',
                [ok ? (org.kind === 'factory' ? 'F-01' : 'P-01') : 'C-02']
            );
            return true;
        },
        removeStaff: (by, uid) => {
            const org = get.org(by),
                u = db.users[uid];
            if (!db.users[by].admin) return NOT_ADMIN;
            if (by === uid || u[org.kind] !== org.id) return { fail: '내보낼 수 없는 직원입니다' };
            handOver(u);
            delete u[org.kind];
            u.admin = false;
            u.join = { kind: org.kind, id: org.id, status: 'REMOVED' };
            return true;
        },
        /* 관리자는 여러 명일 수 있다. 자기 자신은 바꿀 수 없어 관리자가 한 명은 남는다 */
        setAdmin: (by, uid, admin) => {
            const org = get.org(by),
                u = db.users[uid];
            if (!db.users[by].admin) return NOT_ADMIN;
            if (by === uid || u[org.kind] !== org.id) return { fail: '바꿀 수 없는 직원입니다' };
            u.admin = admin;
            push(
                uid,
                admin ? `${org.name} 관리자가 되었습니다` : `${org.name} 관리자에서 해제되었습니다`,
                admin ? '직원을 초대하고 승인할 수 있습니다.' : '주문과 정산서는 그대로 볼 수 있습니다.',
                ['C-04']
            );
            return true;
        },
        reissueStaff: by => {
            if (!db.users[by].admin) return NOT_ADMIN;
            const org = get.org(by);
            (org.kind === 'factory' ? db.factories : db.partners)[org.id].staffCode = newCode(8);
            return true;
        },
        /* ── 기사 근무 ── */
        /* 기사가 직접 고르는 근무 상태: ON 출근, REST 휴식, OFF 퇴근 */
        duty: (uid, state) => {
            const n = get.jobs(uid).length;
            if (state === 'OFF' && n) return { fail: `남은 일감 ${n}곳을 마치거나 공장에 기사 변경을 요청하세요` };
            Object.assign(db.users[uid], { duty: state, dutyAt: time() });
            return true;
        },
        /* ── 내 정보 ── */
        profile: (uid, patch) => {
            Object.assign(db.users[uid], patch);
            return true;
        },
        leave: uid => {
            const u = db.users[uid],
                org = get.org(uid),
                alone = org && get.staff(org).length === 1;
            if (
                alone &&
                u.partner &&
                db.orders.some(o => o.partner === u.partner && !['APPROVED', 'CANCELED'].includes(o.status))
            )
                return { fail: '진행 중인 주문이 있어 탈퇴할 수 없습니다' };
            if (u.role === 'D' && get.jobs(uid).length) return { fail: '남은 일감이 있어 탈퇴할 수 없습니다' };
            if (org && !alone && u.admin && !get.staff(org).some(x => x.id !== uid && x.admin))
                return { fail: '다른 직원을 관리자로 지정한 뒤 탈퇴할 수 있습니다' };
            if (alone && u.factory) return { fail: '다른 직원이 없어 탈퇴할 수 없습니다' };
            if (!alone) handOver(u);
            u.pw = null;
            return true;
        },
        nextMonth: () => {
            db.closed = true;
            return true;
        }
    };

    const call = (name, ...a) => {
        const r = run[name](...a);
        if (r && r.fail) return r;
        tick();
        changed();
        return r;
    };

    window.STORE = {
        NOW,
        get db() {
            return db;
        },
        ITEMS,
        LABEL,
        STAGE,
        CAUSE,
        KIND,
        get,
        call,
        time,
        sum,
        reset: () => {
            db = seed();
            changed();
        },
        onChange: f => {
            changed = f;
        },
        onPush: f => {
            pushed = f;
        }
    };
})();
