/* 예시 데이터와 동작. 모든 휴대폰이 이 데이터를 함께 쓴다. 새로 고치면 처음으로 돌아간다 */
(function () {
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
    const SIGN = 'M60 58c14-34 26-36 24-8s14 12 24-6 14 24 26 4 16-20 20 0 26 4 40-10M70 72c50-8 100-8 150-4';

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
            uidSeq: 10,
            touched: null,
            factories: { hb: { id: 'hb', name: '한빛세탁', code: 'HB7K2M' }, sr: { id: 'sr', name: '새롬린넨', code: 'SR4N8P' } },
            partners: {
                maru: { id: 'maru', name: '호텔 마루', address: '서울 중구 예시로 12', place: '지하 1층 린넨실, 후문 이용' },
                stay: { id: 'stay', name: '스테이 온', address: '서울 마포구 예시길 8', place: '1층 안내 데스크' },
                sea: { id: 'sea', name: '바다호텔', address: '서울 용산구 예시로 40', place: '지하 2층 하역장' },
                may: { id: 'may', name: '오월 스테이', address: '서울 성동구 예시길 5', place: '정문' },
                dam: { id: 'dam', name: '게스트하우스 담', address: '서울 종로구 예시길 21', place: '마당 창고' }
            },
            users: {
                u1: { id: 'u1', role: 'F', name: '윤지호', phone: '010-0000-1000', pw: 'test1234', factory: 'hb', push: true },
                u2: { id: 'u2', role: 'P', name: '최서윤', phone: '010-0000-3021', pw: 'test1234', partner: 'maru', push: true },
                u3: { id: 'u3', role: 'D', name: '이하람', phone: '010-0000-2207', pw: 'test1234', push: true },
                u4: { id: 'u4', role: 'D', name: '강도윤', phone: '010-0000-2210', pw: 'test1234', push: true },
                u5: { id: 'u5', role: 'D', name: '정민재', phone: '010-0000-1204', pw: 'test1234', push: true },
                u6: { id: 'u6', role: 'P', name: '한지우', phone: '010-0000-3055', pw: 'test1234', partner: 'stay', push: true },
                u7: { id: 'u7', role: 'P', name: '오세린', phone: '010-0000-3077', pw: 'test1234', partner: 'sea', push: true },
                u8: { id: 'u8', role: 'P', name: '문가온', phone: '010-0000-3088', pw: 'test1234', partner: 'may', push: true },
                u9: { id: 'u9', role: 'P', name: '서다온', phone: '010-0000-3099', pw: 'test1234', partner: 'dam', push: true }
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
                { id: 'l9', factory: 'sr', user: 'u9', status: 'CONNECTED', date: '2026.12.10', prices: { ...std } }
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
                        sign: SIGN,
                        signer: '최서윤',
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
                        sign: SIGN,
                        signer: '최서윤',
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

    const get = {
        item: id => ITEMS.find(i => i.id === id),
        user: id => db.users[id],
        order: id => db.orders.find(o => o.id === id),
        link: id => db.links.find(l => l.id === id),
        links: (factory, status, role) =>
            db.links.filter(l => l.factory === factory && l.status === status && (!role || db.users[l.user].role === role)),
        myLinks: (uid, status) => db.links.filter(l => l.user === uid && (!status || l.status === status)),
        contact: partner => Object.values(db.users).find(u => u.partner === partner),
        jobs: uid =>
            db.orders
                .filter(
                    o =>
                        (o.status === 'PICKUP_ASSIGNED' && o.pickDriver === uid) ||
                        (['DELIVERY_ASSIGNED', 'DELIVERING'].includes(o.status) && o.delDriver === uid)
                )
                .sort((a, b) => a.visit - b.visit),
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

    const push = (uid, title, body, go, urgent) => {
        const u = db.users[uid];
        if (!u || (!u.push && !urgent)) return;
        const p = { user: uid, title, body, time: time(), go };
        db.pushes.unshift(p);
        pushed(p);
    };

    const pushFactory = (factory, ...a) =>
        Object.values(db.users)
            .filter(u => u.factory === factory)
            .forEach(u => push(u.id, ...a));
    const log = (o, text) => {
        o.history.push([time(), text]);
        db.touched = o.id;
    };

    const newCode = () => {
        const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let c;
        do {
            c = Array.from({ length: 6 }, () => abc[Math.floor(Math.random() * abc.length)]).join('');
        } while (Object.values(db.factories).some(f => f.code === c));
        return c;
    };

    /* 모든 동작은 성공하면 값, 실패하면 { fail: '사유' } 를 돌려준다 */
    const run = {
        login: (phone, pw) => {
            const u = Object.values(db.users).find(x => x.phone.replace(/\D/g, '') === phone.replace(/\D/g, '') && x.pw === pw);
            return u || { fail: '번호 또는 비밀번호가 맞지 않습니다' };
        },
        signup: f => {
            if (Object.values(db.users).some(u => u.phone.replace(/\D/g, '') === f.phone.replace(/\D/g, '')))
                return { fail: '이미 가입한 번호입니다' };
            const id = 'u' + db.uidSeq++;
            const u = { id, role: f.role, name: f.name, phone: f.phone, pw: f.pw, push: true };
            if (f.role === 'F') {
                db.factories[id] = { id, name: f.company, code: newCode() };
                u.factory = id;
            }
            if (f.role === 'P') {
                db.partners[id] = { id, name: f.company, address: f.address, place: '' };
                u.partner = id;
            }
            db.users[id] = u;
            return u;
        },
        connect: (uid, code) => {
            const f = Object.values(db.factories).find(x => x.code === code.toUpperCase());
            if (!f) return { fail: '사용할 수 없는 코드입니다. 공장에 새 코드를 물어보세요' };
            const old = db.links.find(l => l.user === uid && l.factory === f.id);
            if (old && old.status === 'CONNECTED') return { fail: `${f.name}과 이미 연결되어 있습니다` };
            if (old && old.status === 'PENDING') return old;
            const u = db.users[uid];
            const link = old || { id: 'l' + (db.links.length + 1), factory: f.id, user: uid, prices: {} };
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
            push(
                u.id,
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
            db.factories[factory].code = newCode();
            return true;
        },
        prices: (id, prices) => {
            if (Object.values(prices).some(n => !(n > 0))) return { fail: '단가는 0보다 커야 합니다' };
            get.link(id).prices = prices;
            return true;
        },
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
            push(get.contact(o.partner).id, '세탁물을 수거했습니다', `${db.factories[o.factory].name}에서 세탁을 시작합니다.`, [
                'P-01'
            ]);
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
            push(
                get.contact(o.partner).id,
                '배송을 출발했습니다',
                `${db.users[o.delDriver].name} 기사가 ${db.partners[o.partner].name}로 가고 있습니다.`,
                ['P-01']
            );
            return true;
        },
        deliver: (id, qty, photos, sign, signer) => {
            if (!photos.length) return { fail: '하역 사진을 한 장 이상 찍어 주세요' };
            if (!signer.trim()) return { fail: '서명하는 분의 이름을 입력하세요' };
            if (!sign) return { fail: '업체 담당자의 서명을 받아 주세요' };
            const o = get.order(id);
            Object.assign(o, { del: clean(qty), delPhotos: photos, sign, signer, status: 'DELIVERED' });
            log(o, `${db.users[o.delDriver].name} 배송 완료`);
            push(get.contact(o.partner).id, '배송 검수가 필요합니다', '사진과 수량을 확인하고 승인하세요.', ['P-03', id]);
            pushFactory(o.factory, '배송이 끝났습니다', `${db.partners[o.partner].name} ${id}, 검수 대기`, ['F-04', id]);
            return true;
        },
        approve: id => {
            const o = get.order(id);
            o.status = 'APPROVED';
            log(o, `${get.contact(o.partner).name} 승인`);
            pushFactory(o.factory, '배송이 승인되었습니다', `${db.partners[o.partner].name} ${id}, 정산에 포함됩니다.`, ['F-05']);
            return true;
        },
        dispute: (id, kind, content) => {
            if (content.trim().length < 5) return { fail: '내용을 5자 이상 적어 주세요' };
            const o = get.order(id),
                u = get.contact(o.partner);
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
                push(get.contact(o.partner).id, '다시 검수해 주세요', answer, ['P-03', o.id]);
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
        issueBill: (factory, partner, month) => {
            if (month === NOW && !db.closed) return { fail: '12월이 끝난 뒤에 발행할 수 있습니다' };
            const b = get.bill(factory, partner, month);
            db.issued[`${month}:${factory}:${partner}`] = {
                date: '2027.01.01',
                count: b.count,
                qty: { ...b.qty },
                prices: { ...b.prices }
            };
            push(
                get.contact(partner).id,
                `${Number(month.slice(5))}월 정산서가 도착했습니다`,
                `${db.factories[factory].name}이 정산서를 발행했습니다.`,
                ['P-04', month]
            );
            return true;
        },
        profile: (uid, patch) => {
            Object.assign(db.users[uid], patch);
            return true;
        },
        leave: uid => {
            const u = db.users[uid];
            if (u.partner && db.orders.some(o => o.partner === u.partner && !['APPROVED', 'CANCELED'].includes(o.status)))
                return { fail: '진행 중인 주문이 있어 탈퇴할 수 없습니다' };
            if (u.role === 'D' && get.jobs(uid).length) return { fail: '남은 일감이 있어 탈퇴할 수 없습니다' };
            if (u.role === 'F') return { fail: '연결된 파트너가 있어 탈퇴할 수 없습니다' };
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
