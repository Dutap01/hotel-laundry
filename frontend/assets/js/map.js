/* 길 안내 지도. 화면명세서용 예시 지도이고, 앱에서는 지도 서비스와 휴대폰 GPS 로 바꾼다 */
(function () {
    /* 길 위의 꺾는 지점들 [x, y, 이어지는 길 이름]. 1칸 = 8m */
    const ROUTE = {
        sea: [[70, 540, '공장길'], [70, 310, '가운데로'], [330, 310, '예시로'], [330, 135]],
        stay: [[70, 540, '아랫길'], [190, 540, '예시길'], [190, 190, '윗길'], [270, 190]],
        dam: [[70, 540, '아랫길'], [450, 540, '예시길'], [450, 250]],
        may: [[70, 540, '아랫길'], [330, 540, '예시로'], [330, 430, '시장길'], [550, 430, '강변길'], [550, 360]],
        maru: [[70, 540, '공장길'], [70, 430, '시장길'], [450, 430, '예시길'], [450, 190, '윗길'], [510, 190]]
    };
    const SCALE = 8, SPEED = 22;
    const route = id => ROUTE[id] || ROUTE.maru;
    const size = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
    const total = r => r.slice(1).reduce((n, p, i) => n + size(r[i], p), 0);
    const meters = m => m >= 1000 ? (m / 1000).toFixed(1) + 'km' : Math.max(10, Math.round(m / 10) * 10) + 'm';

    /* 간 비율 t(0~1) 에서의 위치 · 방향 · 다음 안내 */
    const at = (id, t) => {
        const r = route(id), all = total(r), gone = all * Math.min(1, t); let left = gone, i = 0;
        while (i < r.length - 2 && left >= size(r[i], r[i + 1])) { left -= size(r[i], r[i + 1]); i += 1; }
        const a = r[i], b = r[i + 1], len = size(a, b), f = Math.min(1, left / len), next = r[i + 2], rest = (all - gone) * SCALE;
        const cross = next ? (b[0] - a[0]) * (next[1] - b[1]) - (b[1] - a[1]) * (next[0] - b[0]) : 0;
        const min = Math.max(1, Math.round(rest / 1000 / SPEED * 60));
        return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, angle: Math.atan2(b[0] - a[0], a[1] - b[1]) * 180 / Math.PI, turn: t >= 1 ? 'end' : !next ? 'straight' : cross > 0 ? 'right' : 'left', ahead: meters((len - left) * SCALE), road: next ? b[2] : '', rest: meters(rest), min, done: t >= 1 };
    };
    const view = (id, t, follow) => {
        if (follow) { const p = at(id, t); return `${p.x - 120} ${p.y - 150} 240 240`; }
        const r = route(id), xs = r.map(p => p[0]), ys = r.map(p => p[1]), x = Math.min(...xs), y = Math.min(...ys);
        /* 위쪽은 안내 상자가 덮는 만큼 비운다 */
        return `${x - 60} ${y - 130} ${Math.max(...xs) - x + 120} ${Math.max(...ys) - y + 180}`;
    };
    const XS = [70, 190, 330, 450, 550], YS = [80, 190, 310, 430, 540];
    const NAMES = [['예시로', 330, 480], ['예시길', 450, 370], ['공장길', 70, 370], ['시장길', 260, 430], ['윗길', 380, 190], ['가운데로', 130, 310], ['아랫길', 260, 540]];
    const pin = (id, no, now) => { const p = route(id).at(-1); return `<g class="map__pin${now ? ' is-target' : ''}" transform="translate(${p[0]} ${p[1]})"><path d="M0 0c-9-12-13-17-13-24a13 13 0 0126 0c0 7-4 12-13 24z"/><text y="-19">${no}</text></g>`; };

    /* o = { id, t, follow, pins: [[업체, 순서]], label } */
    const draw = o => {
        const p = at(o.id, o.t), line = r => 'M' + r.map(q => `${q[0]} ${q[1]}`).join('L');
        return `<svg class="map" viewBox="${view(o.id, o.t, o.follow)}" role="img" aria-label="${o.label}" data-map>
            <path class="map__park" d="M205 205h110v90H205zM465 445h70v80h-70z"/><path class="map__water" d="M-900 20C-300-40 200 50 620-10S1300 0 1500-20"/>
            <path class="map__road" d="${XS.map(x => `M${x} 40V1500`).join('')}${YS.map(y => `M-900 ${y}H1500`).join('')}"/><path class="map__lane" d="M130 40V1500M260 190V540M390 80V430M-900 250H190M330 250H1500M190 370H550M-900 485H330"/>
            <path class="map__route" d="${line(route(o.id))}"/>${NAMES.map(([t, x, y]) => `<text class="map__name" x="${x}" y="${y + 3}">${t}</text>`).join('')}${o.pins.filter(q => q[0] !== o.id).map(q => pin(q[0], q[1])).join('')}${pin(o.id, (o.pins.find(q => q[0] === o.id) || [0, ''])[1], true)}
            ${o.hideMe ? '' : `<g data-car transform="translate(${p.x} ${p.y}) rotate(${p.angle})"><circle class="map__range" r="20"/><circle class="map__dot" r="10"/><path class="map__head" d="M0-6L4.500 4.500L0 2L-4.500 4.500z"/></g>`}</svg>`;
    };
    window.MAP = { at, view, draw };
})();
