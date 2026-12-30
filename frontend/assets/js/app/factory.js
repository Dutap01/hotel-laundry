/* 공장 운영자: 대시보드, 파트너, 주문과 배차, 이의 처리, 정산 */
(function () {
    const { view, init, act } = window.APP;
    const T = window.STORE;
    const { get, CAUSE, LABEL, ITEMS, KIND } = T;
    const {
        me,
        page,
        root,
        panel,
        row,
        partner,
        more,
        to,
        isPickup,
        on,
        chip,
        ticket,
        words,
        qtyOf,
        stripe,
        empty,
        btn,
        tabs,
        e,
        icon,
        sheet,
        fill,
        read,
        top,
        val,
        foot,
        segment,
        option,
        count,
        table,
        compare,
        notice,
        photos,
        steps,
        input,
        dutyChip,
        period,
        picker,
        amount,
        sumOf,
        mon,
        won,
        ym,
        lines,
        done
    } = window.APP.ui;

    const todo = o => o.status === 'REQUESTED' || o.status === 'READY';

    view['F-01'] = c => {
        const f = me(c).factory,
            all = T.db.orders.filter(o => o.factory === f),
            today = all.filter(o => o.status !== 'CANCELED');
        const pickAll = today.filter(o => o.id.startsWith('1230')),
            pickDone = pickAll.filter(o => T.sum(o.pick)),
            delAll = today.filter(o => T.sum(o.pick) && o.status !== 'WASHING'),
            delDone = delAll.filter(o => T.sum(o.del));
        const issues = get.openIssues(f),
            wait = all.filter(todo),
            joins = get.links(f, 'PENDING'),
            asks = get.joins(get.org(c.uid)),
            team = get.drivers(f),
            n = issues.length + [wait, joins, asks].filter(x => x.length).length;
        const live = all.filter(o => !['APPROVED', 'CANCELED'].includes(o.status)).reverse();
        return page(
            root(T.db.factories[f].name),
            `<section class="page-today">
                <p>12월 30일 수요일</p>
                <div class="page-today__pair">
                <div class="page-today__item">
                <p class="page-today__num">${pickDone.length} / ${pickAll.length}</p>
                <p>수거 완료</p></div>
                <div class="page-today__item">
                <p class="page-today__num">${delDone.length} / ${delAll.length}</p>
                <p>배송 완료</p></div></div></section>` +
                (n
                    ? panel(
                          '처리할 일',
                          issues
                              .map(i =>
                                  row(
                                      i.type === 'URGENT'
                                          ? `긴급: ${CAUSE[i.kind]}`
                                          : `${partner(get.order(i.order)).name} 이의 제기`,
                                      i.content || get.user(i.by).name + ' 기사',
                                      more(),
                                      to('F-04-1', i.id)
                                  )
                              )
                              .join('') +
                              (wait.length
                                  ? row(
                                        '기사 배차가 필요합니다',
                                        `수거 ${wait.filter(isPickup).length}건, 배송 ${wait.filter(o => !isPickup(o)).length}건`,
                                        more(),
                                        on('tab', 'F-03')
                                    )
                                  : '') +
                              (joins.length
                                  ? row(
                                        '연결 요청이 있습니다',
                                        `${joins.length}명이 승인을 기다립니다`,
                                        more(),
                                        on('tab', 'F-02')
                                    )
                                  : '') +
                              (asks.length
                                  ? row('직원 가입 요청이 있습니다', `${asks.length}명이 승인을 기다립니다`, more(), to('C-04'))
                                  : ''),
                          chip(`${n}건`, 'action')
                      )
                    : '') +
                (team.length
                    ? panel(
                          '오늘 기사',
                          team.map(d => row(d.user.name, d.text, dutyChip(d), to('F-02-2', d.link))).join(''),
                          `<span class="u-small u-muted">출근 ${team.filter(d => d.can).length} / ${team.length}</span>`
                      )
                    : '') +
                (live.length
                    ? '<h3 class="layout__heading">업체별 진행</h3>' +
                      live
                          .map(o =>
                              ticket({
                                  name: partner(o).name,
                                  meta: `${o.id}, ${words(qtyOf(o))}`,
                                  chip: chip(LABEL[o.status].replace('검수 필요', '검수 대기')),
                                  stripe: stripe(o),
                                  at: to('F-04', o.id)
                              })
                          )
                          .join('')
                    : empty(
                          '아직 주문이 없습니다',
                          '거래처와 기사에게 거래 초대 코드를 보내세요.',
                          btn('거래 초대 코드 보기', on('tab', 'F-02'), 'btn--primary')
                      )),
            tabs('F', 'F-01')
        );
    };

    const F02 = (c, over = '') => {
        const f = T.db.factories[me(c).factory],
            wait = get.links(f.id, 'PENDING'),
            ps = get.links(f.id, 'CONNECTED', 'P'),
            ds = get.drivers(f.id);
        const title = l => {
            const u = get.user(l.user);
            return u.partner ? T.db.partners[u.partner].name : u.name;
        };
        return page(
            root('파트너'),
            `<section class="code">
                <p>${e(f.name)} 거래 초대 코드</p>
                <p class="code__value">${f.code}</p>
                <div class="code__actions">
                ${btn(icon('share', 'small') + '코드 보내기', on('share', f.code, '거래'), 'btn--grow btn--small')}
                ${btn(icon('refresh', 'small') + '재발급', to('F-02-1'), 'btn--grow btn--small')}</div></section>` +
                (wait.length
                    ? panel(
                          '승인 대기',
                          wait
                              .map(l =>
                                  row(
                                      title(l),
                                      `${get.user(l.user).role === 'D' ? '배송자' : '업체'}, ${get.user(l.user).phone}`,
                                      btn('거절', on('answer', l.id, ''), 'btn--small') +
                                          btn('승인', on('answer', l.id, 'Y'), 'btn--small btn--primary')
                                  )
                              )
                              .join(''),
                          chip(`${wait.length}명`, 'action')
                      )
                    : '') +
                panel(
                    '거래처',
                    ps
                        .map(l => {
                            const none = !Object.keys(l.prices || {}).length;
                            return row(
                                title(l),
                                none ? '단가 미입력' : `이번 달 승인 ${get.bill(f.id, get.user(l.user).partner, T.NOW).count}건`,
                                none ? chip('단가 필요', 'action') : more(),
                                to('F-02-2', l.id)
                            );
                        })
                        .join('') || '<p class="u-muted">연결된 거래처가 없습니다</p>'
                ) +
                panel(
                    '배송기사',
                    ds.map(d => row(d.user.name, d.text, dutyChip(d), to('F-02-2', d.link))).join('') ||
                        '<p class="u-muted">연결된 기사가 없습니다</p>'
                ),
            tabs('F', 'F-02'),
            over
        );
    };

    view['F-02'] = c => F02(c);

    view['F-02-1'] = c =>
        F02(
            c,
            sheet(`
                <h3 class="sheet__title">거래 초대 코드를 새로 만들까요?</h3>
                <p>
                    지금 코드 ${T.db.factories[me(c).factory].code}은 바로 쓸 수 없게 됩니다. 이미 연결된 파트너는 그대로
                    유지됩니다.
                </p>
                <div class="sheet__actions">
                    ${btn('취소', on('back'), 'btn--grow')}${btn('재발급하기', on('reissue'), 'btn--primary btn--grow')}
                </div>
            `)
        );

    init['F-02-2'] = c => fill(get.link(c.p).prices || {}, 'price.');

    view['F-02-2'] = c => {
        const l = get.link(c.p),
            u = get.user(l.user),
            p = u.partner && T.db.partners[u.partner],
            d = !p && get.driver(u.id, l.factory),
            keys = Object.keys(read(c.f, 'price.')),
            rest = ITEMS.filter(i => !keys.includes(i.id));
        return page(
            top(c, p ? p.name : u.name),
            panel(
                p ? '업체 정보' : '기사 정보',
                row(u.name, u.phone, btn(icon('phone', 'small') + '전화', on('phone', u.phone), 'btn--small')) +
                    (p ? row('주소', `${p.address} ${p.place}`) : row('근무 상태', d.text, dutyChip(d)))
            ) +
                (d && d.stops.length
                    ? panel('남은 일감', d.stops.map(x => row(`${x.no}. ${x.name}`, '', val(x.kind))).join(''))
                    : '') +
                (p
                    ? panel(
                          '품목별 단가',
                          keys
                              .map(
                                  k => `
                                      <div class="row">
                                          <div class="row__text">
                                              <p class="row__name">${get.item(k).name}</p>
                                              <p class="row__sub">${get.item(k).unit}당</p>
                                          </div>
                                          <label class="price">
                                              <input
                                                  class="price__input"
                                                  data-f="price.${k}"
                                                  data-num
                                                  inputmode="numeric"
                                                  aria-label="${get.item(k).name} 단가"
                                                  value="${c.f['price.' + k] || 0}"
                                              />
                                              원
                                          </label>
                                      </div>
                                  `
                              )
                              .join('') +
                              rest
                                  .map(i =>
                                      btn(icon('plus', 'small') + i.name + ' 추가', on('addPrice', i.id), 'btn--block btn--small')
                                  )
                                  .join('')
                      )
                    : '') +
                btn('연결 해지', on('revoke', l.id), 'btn--danger btn--block'),
            p ? foot(btn('저장', on('savePrices', l.id), 'btn--primary btn--block')) : ''
        );
    };

    const GROUP = {
        wait: ['REQUESTED', 'READY'],
        run: ['PICKUP_ASSIGNED', 'WASHING', 'DELIVERY_ASSIGNED', 'DELIVERING'],
        check: ['DELIVERED', 'DISPUTED'],
        done: ['APPROVED', 'CANCELED']
    };

    init['F-03'] = init['F-03-1'] = () => ({ tab: 'wait' });
    const F03 = (c, over = '') => {
        const all = T.db.orders.filter(o => o.factory === me(c).factory),
            pick = k => all.filter(o => GROUP[k].includes(o.status)),
            list = pick(c.f.tab);
        if (c.f.tab !== 'wait') list.reverse();
        return page(
            root('주문'),
            segment(
                c,
                'tab',
                [
                    ['wait', '배차 전'],
                    ['run', '진행 중'],
                    ['check', '검수'],
                    ['done', '완료']
                ].map(([k, t]) => [k, `${t} ${pick(k).length}`])
            ) +
                (list
                    .map(o =>
                        ticket({
                            name: partner(o).name,
                            meta: `${o.id}, ${words(qtyOf(o))}`,
                            chip: chip(
                                todo(o)
                                    ? isPickup(o)
                                        ? '수거 배차 필요'
                                        : '배송 배차 필요'
                                    : LABEL[o.status].replace('검수 필요', '검수 대기'),
                                todo(o) || o.status === 'DISPUTED' ? 'action' : o.status === 'APPROVED' ? 'done' : ''
                            ),
                            stripe: stripe(o, todo(o)),
                            at: to('F-04', o.id),
                            foot: todo(o)
                                ? btn(
                                      isPickup(o) ? '수거 기사 지정' : '배송 기사 지정',
                                      to('F-03-1', o.id),
                                      'btn--primary btn--block'
                                  )
                                : ''
                        })
                    )
                    .join('') ||
                    empty(
                        c.f.tab === 'wait' ? '배차할 주문이 없습니다' : '주문이 없습니다',
                        '새 요청이 오면 알림으로 알려 드립니다.'
                    )),
            tabs('F', 'F-03'),
            over
        );
    };

    view['F-03'] = c => F03(c);

    init['F-03-1'] = c => {
        const d = get.drivers(get.order(c.p).factory).find(x => x.can);
        return { tab: 'wait', driver: d && d.user.id, visit: d ? d.left + 1 : 1 };
    };

    view['F-03-1'] = c => {
        const o = get.order(c.p),
            ds = get.drivers(o.factory),
            d = ds.find(x => x.user.id === c.f.driver && x.can);
        const plan = d
            ? `
                  <div class="row">
                      <div class="row__text">
                          <p class="row__name">방문 순서</p>
                          <p class="row__sub">
                              ${d.stops.map(x => `${x.no} ${e(x.name)} ${x.kind}`).join(', ') || '오늘 첫 일감입니다'}
                          </p>
                      </div>
                      ${count(c, 'visit')}
                  </div>
              `
            : '<p>출근한 기사가 없습니다. 기사에게 연락해 출근을 요청하세요.</p>';
        return F03(
            c,
            sheet(`
                <h3 class="sheet__title">${e(partner(o).name)} ${isPickup(o) ? '수거' : '배송'} 기사</h3>
                ${
                    ds.length
                        ? ds
                              .map(x =>
                                  option(x.user.name, x.text, d === x, x.can ? on('driver', x.user.id) : 'disabled', dutyChip(x))
                              )
                              .join('') + plan
                        : '<p>연결된 기사가 없습니다. 파트너 화면에서 거래 초대 코드를 보내세요.</p>'
                }
                <div class="sheet__actions">
                    ${btn('취소', on('back'), 'btn--grow')}${d ? btn('지정하기', on('assign'), 'btn--primary btn--grow') : ''}
                </div>
            `)
        );
    };

    view['F-04'] = c => {
        const o = get.order(c.p),
            picked = T.sum(o.pick),
            done = T.sum(o.del),
            issue = T.db.issues.find(i => i.order === o.id && i.open),
            who = o.delDriver || o.pickDriver;
        const action = issue
            ? btn(issue.type === 'URGENT' ? '긴급 이슈 처리' : '이의 처리', to('F-04-1', issue.id), 'btn--primary btn--block')
            : todo(o)
              ? btn(isPickup(o) ? '수거 기사 지정' : '배송 기사 지정', to('F-03-1', o.id), 'btn--primary btn--block')
              : o.status === 'WASHING'
                ? btn('세탁 완료', on('ready', o.id), 'btn--primary btn--block')
                : ['PICKUP_ASSIGNED', 'DELIVERY_ASSIGNED'].includes(o.status)
                  ? btn('기사 바꾸기', to('F-03-1', o.id), 'btn--block')
                  : '';
        return page(
            top(c, `주문 ${o.id}`),
            ticket({
                name: partner(o).name,
                meta: who ? `${get.user(who).name} 기사` : '기사 지정 전',
                chip: chip(
                    LABEL[o.status].replace('검수 필요', '검수 대기'),
                    o.status === 'DISPUTED' ? 'action' : o.status === 'APPROVED' ? 'done' : ''
                ),
                stripe: stripe(o)
            }) +
                panel(
                    '작업 지시',
                    done
                        ? table(['품목', '요청', '수거', '배송'], compare(o))
                        : table(
                              ['품목', '요청', '수거'],
                              compare(o).map(r => [r[0], r[1], picked ? r[2] : '-'])
                          ),
                    picked ? chip(`오염도 ${o.soil}`, o.soil === '심함' ? 'action' : '') : ''
                ) +
                (o.memo ? notice(e(o.memo), '', 'list') : '') +
                (o.pickPhotos.length
                    ? panel(
                          '수거 사진',
                          photos(o.pickPhotos) + (o.pickNote ? `<p class="u-small u-muted">${e(o.pickNote)}</p>` : '')
                      )
                    : '') +
                (o.delPhotos.length ? panel('배송 사진', photos(o.delPhotos)) : '') +
                panel('진행 기록', steps(o)),
            action ? foot(action) : ''
        );
    };

    init['F-04-1'] = c => {
        const i = get.issue(c.p);
        return { ...(i.type === 'DISPUTE' ? fill(get.order(i.order).del) : {}), answer: '' };
    };

    view['F-04-1'] = c => {
        const i = get.issue(c.p),
            o = get.order(i.order),
            u = get.user(i.by),
            urgent = i.type === 'URGENT';
        const head = notice(
            `
                <span class="u-strong">${e(urgent ? u.name + ' 기사' : partner(o).name)}, ${i.time}</span>
                <br />
                ${urgent ? CAUSE[i.kind] : KIND[i.kind]}${i.content ? '. ' + e(i.content) : ''}
            `,
            'action'
        );
        if (!i.open)
            return page(
                top(c, urgent ? '긴급 이슈' : '이의 처리'),
                head + notice(`처리했습니다. ${e(i.answer)}`, 'done', 'check') + btn('주문 보기', to('F-04', o.id), 'btn--block')
            );
        const canMove = ['PICKUP_ASSIGNED', 'DELIVERY_ASSIGNED', 'DELIVERING'].includes(o.status);
        return page(
            top(c, urgent ? '긴급 이슈' : '이의 처리'),
            head +
                (urgent
                    ? panel(
                          partner(o).name,
                          row(o.id, LABEL[o.status]) + (canMove ? btn('기사 다시 지정', to('F-03-1', o.id), 'btn--block') : '')
                      )
                    : panel(
                          '배송 수량',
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
                      )) +
                input(c, 'answer', '처리 내용', { area: true, hint: urgent ? '기사에게 전할 내용' : '업체에 전할 내용' }),
            foot(
                btn(icon('phone', 'small') + '전화', on('phone', u.phone)) +
                    btn(urgent ? '처리 완료' : '다시 검수 요청', on('resolve', i.id), 'btn--primary btn--grow')
            )
        );
    };

    init['F-05'] = () => period(T.NOW);

    view['F-05'] = c => {
        const f = me(c).factory,
            k = c.f.month,
            ps = get.links(f, 'CONNECTED', 'P').map(l => get.user(l.user).partner),
            wait = T.db.orders.filter(o => o.factory === f && GROUP.check.includes(o.status)).length;
        const none = '<p class="u-muted">연결된 거래처가 없습니다</p>';
        if (c.f.by === 'year') {
            const rows = get.months(c.f.year).map(m => ({ m, bills: ps.map(p => get.bill(f, p, m)) })),
                open = rows.some(r => r.bills.some(b => b.count && !b.issued));
            return page(
                root('정산'),
                picker(c) +
                    amount(
                        `${c.f.year}년 ${open ? '합계(청구 예정 포함)' : '청구 합계'}`,
                        rows.reduce((n, r) => n + sumOf(r.bills), 0)
                    ) +
                    panel(
                        '월별 금액',
                        rows
                            .slice()
                            .reverse()
                            .map(r =>
                                row(
                                    mon(r.m),
                                    r.bills.some(b => b.count && !b.issued)
                                        ? '발행 전'
                                        : `${r.bills.filter(b => b.issued).length}곳 발행`,
                                    val(won(sumOf(r.bills))),
                                    on('month', r.m)
                                )
                            )
                            .join('')
                    ) +
                    panel(
                        '업체별 합계',
                        ps
                            .map(p =>
                                row(T.db.partners[p].name, '', val(won(rows.reduce((n, r) => n + get.bill(f, p, r.m).total, 0))))
                            )
                            .join('') || none
                    ),
                tabs('F', 'F-05')
            );
        }
        const list = ps.map(p => ({ p, b: get.bill(f, p, k) }));
        return page(
            root('정산'),
            picker(c) +
                amount(`${ym(k)} ${list.some(x => x.b.count && !x.b.issued) ? '청구 예정' : '청구'}`, sumOf(list.map(x => x.b))) +
                panel(
                    '업체별 금액',
                    list
                        .map(x =>
                            row(
                                T.db.partners[x.p].name,
                                x.b.issued ? `${x.b.issued} 발행` : `승인 ${x.b.count}건`,
                                val(won(x.b.total)),
                                to('F-05-1', `${k}:${x.p}`)
                            )
                        )
                        .join('') || none
                ) +
                (k === T.NOW && wait ? notice(`검수가 끝나지 않은 ${wait}건은 금액에 들어가지 않았습니다.`, '', 'clock') : ''),
            tabs('F', 'F-05')
        );
    };

    view['F-05-1'] = c => {
        const [m, p] = c.p.split(':'),
            b = get.bill(me(c).factory, p, m),
            can = !b.issued && (m !== T.NOW || T.db.closed) && b.count;
        return page(
            top(c, `${ym(m)} 명세서`),
            panel(
                T.db.partners[p].name,
                (b.lines.length ? lines(b) : '<p class="u-muted">승인된 주문이 없습니다</p>') +
                    `<p class="u-small u-muted">승인 ${b.count}건, 부가세 별도</p>`,
                b.issued ? chip('발행함', 'done') : ''
            ) +
                (b.issued
                    ? notice(`${b.issued}에 발행했습니다. 금액은 바뀌지 않습니다.`, 'done', 'check')
                    : can || !b.count
                      ? ''
                      : notice('12월이 끝난 뒤, 1월 1일부터 발행할 수 있습니다.', '', 'clock')),
            b.issued ? '' : foot(btn('정산서 발행', on('issueBill', m, p), `btn--block ${can ? 'btn--primary' : 'is-disabled'}`))
        );
    };

    /* 버튼을 눌렀을 때 하는 일. s = 휴대폰 한 대 { uid, screen, p(대상), f(입력값), go, tab, back, toast } */
    Object.assign(act, {
        reissue: s => done(s, T.call('reissue', get.user(s.uid).factory), '거래 초대 코드를 새로 만들었습니다', () => s.back()),
        answer: (s, id, ok) => done(s, T.call('answerLink', id, !!ok), ok ? '연결을 승인했습니다' : '연결을 거절했습니다'),
        addPrice: (s, id) => {
            s.f['price.' + id] = 0;
            s.draw();
        },
        savePrices: (s, id) => done(s, T.call('prices', id, read(s.f, 'price.')), '단가를 저장했습니다', () => s.back()),
        revoke: (s, id) => done(s, T.call('revoke', id), '연결을 해지했습니다', () => s.back()),
        driver: (s, id) => {
            s.f.driver = id;
            s.f.visit = get.jobs(id).length + 1;
            s.draw();
        },
        assign: s =>
            done(s, T.call('assign', s.p, s.f.driver, Math.max(1, Number(s.f.visit) || 1)), '기사를 지정했습니다', () =>
                s.back()
            ),
        ready: (s, id) => done(s, T.call('ready', id), '세탁 완료로 바꿨습니다. 배송 기사를 지정하세요'),
        resolve: (s, id) =>
            done(
                s,
                T.call('resolve', id, read(s.f), s.f.answer),
                get.issue(id).type === 'URGENT' ? '처리했습니다' : '업체에 다시 검수를 요청했습니다',
                () => s.tab('F-01')
            ),
        issueBill: (s, m, p) => done(s, T.call('issueBill', get.user(s.uid).factory, p, m), '정산서를 발행했습니다')
    });
})();
