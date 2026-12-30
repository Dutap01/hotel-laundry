/* 업체 담당자: 대시보드, 수거 요청, 배송 검수, 정산서 */
(function () {
    const { view, init, act } = window.APP;
    const T = window.STORE;
    const { LABEL, get, ITEMS, KIND } = T;
    const {
        me,
        page,
        root,
        ticket,
        words,
        chip,
        stripe,
        to,
        btn,
        qtyOf,
        last,
        on,
        empty,
        tabs,
        icon,
        panel,
        segment,
        e,
        count,
        choose,
        input,
        top,
        factory,
        photos,
        steps,
        notice,
        table,
        compare,
        sign,
        foot,
        sheet,
        period,
        sumOf,
        picker,
        amount,
        row,
        mon,
        val,
        won,
        num,
        ym,
        lines,
        done,
        read
    } = window.APP.ui;

    const RANK = ['DELIVERED', 'DISPUTED', 'DELIVERING', 'DELIVERY_ASSIGNED', 'READY', 'WASHING', 'PICKUP_ASSIGNED', 'REQUESTED'];
    const partnerLabel = s => ({ PICKUP_ASSIGNED: '수거 대기', READY: '세탁 중', DELIVERY_ASSIGNED: '세탁 중' })[s] || LABEL[s];
    const partnerOrder = o =>
        ({ PICKUP_ASSIGNED: 'REQUESTED', READY: 'WASHING', DELIVERY_ASSIGNED: 'WASHING' })[o.status] || o.status;

    view['P-01'] = c => {
        const p = me(c).partner,
            all = T.db.orders.filter(o => o.partner === p),
            live = all.filter(o => RANK.includes(o.status)).sort((a, b) => RANK.indexOf(a.status) - RANK.indexOf(b.status)),
            check = live.filter(o => o.status === 'DELIVERED'),
            rest = live.filter(o => o.status !== 'DELIVERED'),
            done = all.filter(o => o.status === 'APPROVED').reverse(),
            asks = get.joins(get.org(c.uid)).length;
        return page(
            root(T.db.partners[p].name),
            (asks
                ? panel('', row('직원 가입 요청이 있습니다', `${asks}명이 승인을 기다립니다`, icon('next', 'small'), to('C-04')))
                : '') +
                check
                    .map(o =>
                        ticket({
                            action: true,
                            name: '배송이 도착했습니다',
                            meta: `${o.id}, ${words(o.del)}`,
                            chip: chip('검수 필요', 'action'),
                            stripe: stripe(o, true),
                            at: to('P-03', o.id),
                            foot: btn('검수하기', to('P-03', o.id), 'btn--primary btn--block')
                        })
                    )
                    .join('') +
                (rest.length
                    ? '<h3 class="layout__heading">진행 중</h3>' +
                      rest
                          .map(o =>
                              ticket({
                                  name: words(qtyOf(o)),
                                  meta: `${o.id}, ${last(o)}`,
                                  chip: chip(partnerLabel(o.status)),
                                  stripe: stripe({ status: partnerOrder(o) }),
                                  at: to('P-03', o.id),
                                  foot:
                                      o.status === 'REQUESTED'
                                          ? btn('요청 취소', on('cancelOrder', o.id), 'btn--small btn--block')
                                          : ''
                              })
                          )
                          .join('')
                    : '') +
                (done.length
                    ? '<h3 class="layout__heading">최근 완료</h3>' +
                      done
                          .map(o =>
                              ticket({
                                  done: true,
                                  name: words(o.del),
                                  meta: `${o.id}, ${last(o)} 승인`,
                                  chip: chip('완료', 'done'),
                                  at: to('P-03', o.id)
                              })
                          )
                          .join('')
                    : '') +
                (live.length || done.length
                    ? ''
                    : empty(
                          '맡긴 세탁물이 없습니다',
                          '수거를 요청하면 여기에서 단계를 볼 수 있습니다.',
                          btn('수거 요청', on('tab', 'P-02'), 'btn--primary')
                      )),
            tabs('P', 'P-01')
        );
    };

    const WISH = ['오늘 오후 4시 ~ 6시', '내일 오전 9시 ~ 11시', '내일 오후 2시 ~ 4시'];

    init['P-02'] = c => ({
        'q.sheet': 0,
        'q.towel': 0,
        'q.robe': 0,
        'q.mat': 0,
        wish: WISH[1],
        memo: '',
        factory: (get.myLinks(c.uid, 'CONNECTED')[0] || {}).factory
    });

    view['P-02'] = c => {
        const ls = get.myLinks(c.uid, 'CONNECTED');
        if (!ls.length)
            return page(
                root('수거 요청'),
                empty(
                    '연결된 공장이 없습니다',
                    '공장의 승인을 받으면 요청할 수 있습니다.',
                    btn('공장 코드 입력', to('C-02'), 'btn--primary')
                ),
                tabs('P', 'P-02')
            );
        return page(
            root('수거 요청'),
            btn(icon('refresh', 'small') + '지난 요청 불러오기', on('loadLast'), 'btn--block') +
                (ls.length > 1
                    ? panel(
                          '맡길 공장',
                          segment(
                              c,
                              'factory',
                              ls.map(l => [l.factory, e(T.db.factories[l.factory].name)])
                          )
                      )
                    : '') +
                panel(
                    '품목과 수량',
                    ITEMS.map(
                        i => `
                            <div class="row">
                                <div class="row__text"><p class="row__name">${i.name}</p></div>
                                ${count(c, 'q.' + i.id)}
                            </div>
                        `
                    ).join('')
                ) +
                choose(c, 'wish', '희망 시간', WISH) +
                input(c, 'memo', '요청 사항', { hint: '예: 린넨실 앞에 두겠습니다' }) +
                btn('수거 요청', on('request'), 'btn--primary btn--block'),
            tabs('P', 'P-02')
        );
    };

    const P03 = (c, over = '') => {
        const o = get.order(c.p),
            check = o.status === 'DELIVERED',
            diff = Object.keys(o.pick).filter(k => (o.del[k] || 0) !== o.pick[k]);
        if (!T.sum(o.del))
            return page(
                top(c, `주문 ${o.id}`),
                ticket({
                    name: words(qtyOf(o)),
                    meta: factory(o).name,
                    chip: chip(partnerLabel(o.status)),
                    stripe: stripe({ status: partnerOrder(o) })
                }) +
                    (o.pickPhotos.length ? panel('수거 사진', photos(o.pickPhotos)) : '') +
                    panel('진행 기록', steps({ ...o, status: partnerOrder(o) }))
            );
        const text = diff
            .map(k => {
                const n = (o.del[k] || 0) - o.pick[k];
                return `${get.item(k).name} ${Math.abs(n)}${get.item(k).unit} ${n < 0 ? '적습니다' : '많습니다'}`;
            })
            .join(', ');
        const head =
            o.status === 'APPROVED'
                ? notice('승인했습니다. 이 수량으로 정산됩니다.', 'done', 'check')
                : o.status === 'DISPUTED'
                  ? notice('공장이 이의 내용을 확인하고 있습니다.', '', 'clock')
                  : (o.answer ? notice(`<span class="u-strong">공장의 답변</span><br>${e(o.answer)}`, '', 'list') : '') +
                    (diff.length
                        ? notice(`수거 때보다 ${text}. 확인한 뒤 승인하세요.`, 'action')
                        : notice('수거한 수량과 배송 수량이 같습니다.', 'done', 'check'));
        return page(
            top(c, check ? '배송 검수' : `주문 ${o.id}`),
            head +
                panel('명세서', table(['품목', '요청', '수거', '배송'], compare(o))) +
                panel('배송 사진', photos(o.delPhotos)) +
                panel('인수 서명', sign(o.sign) + `<p class="u-small u-muted">${e(o.signer)}</p>`) +
                panel('진행 기록', steps(o)),
            check
                ? foot(
                      btn('이의 제기', to('P-03-1', o.id), 'btn--danger') +
                          btn('승인하기', on('set', 'ask', 'Y'), 'btn--primary btn--grow')
                  )
                : '',
            over ||
                (c.f.ask && check
                    ? sheet(`
                          <h3 class="sheet__title">이대로 승인할까요?</h3>
                          <p>배송 수량 ${words(o.del)}으로 정산됩니다. 승인한 뒤에는 되돌릴 수 없습니다.</p>
                          <div class="sheet__actions">
                              ${btn('취소', on('set', 'ask', ''), 'btn--grow')}${btn('승인하기', on('approve', o.id), 'btn--primary btn--grow')}
                          </div>
                      `)
                    : '')
        );
    };

    view['P-03'] = c => P03(c);

    init['P-03-1'] = () => ({ kind: 'QTY', content: '' });

    view['P-03-1'] = c =>
        get.order(c.p).status === 'DELIVERED'
            ? P03(
                  c,
                  sheet(`
                      <h3 class="sheet__title">어떤 문제가 있나요?</h3>
                      ${segment(c, 'kind', Object.entries(KIND))}${input(c, 'content', '내용', { area: true, hint: '예: 수건이 4장 부족합니다' })}
                      <div class="sheet__actions">
                          ${btn('취소', on('back'), 'btn--grow')}${btn('공장에 보내기', on('dispute', c.p), 'btn--primary btn--grow')}
                      </div>
                  `)
              )
            : P03(c);

    init['P-04'] = c => period(c.p || '2026-11');

    view['P-04'] = c => {
        const p = me(c).partner,
            fs = get.myLinks(c.uid, 'CONNECTED').map(l => l.factory),
            of = m => fs.map(f => ({ f: T.db.factories[f], b: get.bill(f, p, m) })).filter(x => x.b.issued),
            k = c.f.month;
        if (c.f.by === 'year') {
            const rows = get
                    .months(c.f.year)
                    .map(m => ({ m, bills: of(m).map(x => x.b) }))
                    .filter(r => r.bills.length),
                items = {};
            rows.forEach(r =>
                r.bills.forEach(b =>
                    b.lines.forEach(l => {
                        const i = (items[l.item.id] = items[l.item.id] || { name: l.item.name, qty: 0, amount: 0 });
                        i.qty += l.qty;
                        i.amount += l.amount;
                    })
                )
            );
            const all = rows.reduce((n, r) => n + sumOf(r.bills), 0);
            return page(
                root('정산서'),
                picker(c) +
                    (rows.length
                        ? amount(`${c.f.year}년 청구 합계`, all, `정산서 ${rows.length}개월`) +
                          panel(
                              '월별 금액',
                              rows
                                  .slice()
                                  .reverse()
                                  .map(r =>
                                      row(mon(r.m), `${r.bills[0].issued} 발행`, val(won(sumOf(r.bills))), on('month', r.m))
                                  )
                                  .join('')
                          ) +
                          panel(
                              '품목별 합계',
                              table(
                                  ['품목', '수량', '금액'],
                                  Object.values(items).map(i => [i.name, num(i.qty), num(i.amount)]),
                                  ['합계', won(all)]
                              )
                          )
                        : empty(`${c.f.year}년 정산서가 없습니다`, '공장이 발행하면 알림으로 알려 드립니다.')),
                tabs('P', 'P-04')
            );
        }
        return page(
            root('정산서'),
            picker(c) +
                (of(k)
                    .map(
                        x =>
                            amount(`${e(x.f.name)} ${ym(k)} 청구 금액`, x.b.total) +
                            panel('품목별 내역', lines(x.b) + `<p class="u-small u-muted">${x.b.issued} 발행, 부가세 별도</p>`)
                    )
                    .join('') || empty(`${ym(k)} 정산서가 아직 없습니다`, '공장이 발행하면 알림으로 알려 드립니다.')),
            tabs('P', 'P-04')
        );
    };

    /* 버튼을 눌렀을 때 하는 일. s = 휴대폰 한 대 { uid, screen, p(대상), f(입력값), go, tab, back, toast } */
    Object.assign(act, {
        loadLast: s => {
            const o = T.db.orders.filter(x => x.partner === get.user(s.uid).partner && x.status !== 'CANCELED').pop();
            if (!o) return s.toast('지난 요청이 없습니다', true);
            ITEMS.forEach(i => {
                s.f['q.' + i.id] = o.req[i.id] || 0;
            });
            s.toast('지난 요청을 불러왔습니다');
        },
        request: s =>
            done(s, T.call('request', s.uid, s.f.factory, read(s.f), s.f.wish, s.f.memo), '수거를 요청했습니다', () =>
                s.tab('P-01')
            ),
        cancelOrder: (s, id) => done(s, T.call('cancel', id), '요청을 취소했습니다'),
        approve: (s, id) => done(s, T.call('approve', id, s.uid), '승인했습니다', () => s.tab('P-01')),
        dispute: (s, id) => done(s, T.call('dispute', id, s.uid, s.f.kind, s.f.content), '공장에 보냈습니다', () => s.tab('P-01'))
    });
})();
