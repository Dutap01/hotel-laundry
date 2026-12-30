/* 디자인가이드 원본: 토큰 설명과 부품 예시. 모양은 css, 부품을 만드는 함수는 js/app/ui.js 에 있다.
   예시는 앱 화면이 쓰는 함수를 그대로 부르거나(ui), 화면에서 떼어 온다(from). 그래서 화면과 어긋나지 않는다 */
(function () {
    const { ui, pushCard } = window.APP;
    const { btn, chip, row, val, more, icon } = ui;
    const { from, pick } = window.DOC;

    /* 예시용 화면 상태 */
    const c = (f = {}, os = 'android') => ({ uid: 'u2', os, f, past: [] });
    const months = f => pick(ui.picker(c({ month: '2026-12', by: 'month', open: '', year: 2026, ...f })), '.period');
    const SIGN = 'M60 58c14-34 26-36 24-8s14 12 24-6 14 24 26 4 16-20 20 0 26 4 40-10M70 72c50-8 100-8 150-4';
    const order = status => ({ status });
    const push = { title: '배송 검수가 필요합니다', body: '사진과 수량을 확인하고 서명하세요.', time: '14:39', go: ['P-03'] };

    window.PARTS = {
        principles: [
            [
                '남색은 누를 곳과 머리',
                '가장 중요한 버튼, 오늘 요약, 초대 코드에만 넓게 쓴다. 화면이나 카드 하나에 남색 버튼은 하나만 둔다.'
            ],
            ['황동은 가는 선으로만', '남색 면의 아래 선, 줄무늬, 지도의 내 위치에 쓴다. 글자에는 쓰지 않는다.'],
            [
                '석류색은 처리할 일에만',
                '배차 필요, 검수 필요, 이의, 오류처럼 사람이 손대야 하는 곳에만 쓴다. 꾸미는 데 쓰지 않는다.'
            ],
            ['진행은 수건 줄무늬로', '수거, 세탁, 배송, 검수 네 칸을 어느 화면에서나 같은 모양으로 보여 준다.']
        ],

        colors: [
            [
                '바탕과 글자',
                [
                    ['bg', '화면 바탕'],
                    ['surface', '카드, 입력 창, 탭 바'],
                    ['sunken', '입력 칸'],
                    ['ink', '본문 글자'],
                    ['muted', '보조 글자'],
                    ['line', '나누는 선']
                ]
            ],
            [
                '브랜드',
                [
                    ['primary', '주 버튼, 요약, 고른 항목'],
                    ['on-primary', '남색 위의 글자'],
                    ['soft', '남색의 옅은 면'],
                    ['brass', '가는 선. 글자 금지'],
                    ['stripe', '아직 채워지지 않은 칸']
                ]
            ],
            [
                '상태',
                [
                    ['action', '처리할 일, 오류'],
                    ['action-soft', '처리할 일의 옅은 면'],
                    ['done', '끝난 일'],
                    ['done-soft', '끝난 일의 옅은 면'],
                    ['scrim', '확인 창 뒤를 덮는 막']
                ]
            ]
        ],

        /* 글자색, 바탕색, 쓰는 곳 */
        contrast: [
            ['ink', 'surface', '본문'],
            ['ink', 'bg', '바탕 위 제목'],
            ['muted', 'surface', '보조 글자'],
            ['muted', 'bg', '바탕 위 보조 글자'],
            ['on-primary', 'primary', '주 버튼'],
            ['primary', 'soft', '칩'],
            ['ink', 'stripe', '나눔 버튼'],
            ['action', 'action-soft', '처리할 일'],
            ['surface', 'action', '오류 알림'],
            ['done', 'done-soft', '끝난 일']
        ],

        fonts: [
            ['fs-clock', '14:33', '잠금 화면 시계'],
            ['fs-code', 'HB7K2M', '초대 코드'],
            ['fs-title', '9,077,000원', '금액, 요약 숫자'],
            ['fs-head', '이대로 승인할까요?', '탭 화면 제목, 확인 창 제목'],
            ['fs-lead', '배송이 도착했습니다', '카드와 묶음 제목'],
            ['fs-body', '수건이 4장 적습니다', '본문, 버튼'],
            ['fs-small', '1230-03, 시트 118', '보조 글자, 칩'],
            ['fs-tab', '파트너', '아래 탭 이름']
        ],
        weights: [
            [400, '본문'],
            [600, '이름, 버튼, 숫자'],
            [700, '제목, 금액']
        ],
        spaces: ['sp-1', 'sp-2', 'sp-3', 'sp-4', 'sp-5', 'sp-6', 'sp-8'],
        radii: [
            ['radius-s', '입력 칸, 칩'],
            ['radius', '버튼, 카드'],
            ['radius-l', '확인 창, iPhone 알림']
        ],

        /* 부품. block = 클래스 이름, app = 앱에서 만들 컴포넌트, samples = [이름, HTML], classes = [클래스, 쓰임], rules = [1 이렇게 / 0 하지 않기, 제목, 설명]
           full = 문서 너비를 다 쓰는 부품, wide = 휴대폰 너비를 꽉 채우는 부품, tall, mid = 높이가 필요한 부품, everywhere = 어느 화면에서나 뜨는 부품 */
        groups: [
            {
                id: 'base',
                name: '기본',
                parts: [
                    {
                        block: 'btn',
                        name: '버튼',
                        app: 'AppButton',
                        text: '누르면 무슨 일이 일어나는지 그대로 적는다. "확인"보다 "승인하기"처럼 쓴다. 누르는 높이는 4.4rem 아래로 줄이지 않는다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '하는 일을 적는다', '수거 요청, 승인하기, 재발급하기'],
                            [0, '남색 버튼 두 개를 나란히', '덜 중요한 쪽은 기본 버튼으로 둔다']
                        ],
                        samples: [
                            ['주 버튼', btn('수거 요청', '', 'btn--primary btn--block')],
                            ['기본, 위험', btn('취소', '', 'btn--grow') + btn('내보내기', '', 'btn--danger btn--grow')],
                            [
                                '작은 버튼, 글자 버튼',
                                btn(icon('phone', 'small') + '전화', '', 'btn--small') +
                                    btn('로그아웃', '', 'btn--text btn--small')
                            ],
                            ['지금 누를 수 없음', btn('정산서 발행', '', 'btn--block is-disabled')]
                        ],
                        classes: [
                            ['btn--primary', '화면이나 카드에서 가장 중요한 일. 하나만 둔다'],
                            ['btn--danger', '되돌리기 어려운 일'],
                            ['btn--text', '테두리 없는 버튼'],
                            ['btn--small', '줄 안에 넣는 버튼'],
                            ['btn--block', '가로로 꽉 채움'],
                            ['btn--grow', '나란히 둘 때 같은 너비로 나눔'],
                            ['is-disabled', '조건이 안 됨. 누르면 이유를 알려 준다']
                        ]
                    },
                    {
                        block: 'chip',
                        name: '칩',
                        app: 'AppChip',
                        text: '지금 상태를 한마디로 알린다. 누르는 용도로 쓰지 않는다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '짧은 상태 한마디', '세탁 중, 검수 필요, 승인 완료'],
                            [0, '색만 바꾸기', '색을 못 알아봐도 글자로 알 수 있어야 한다']
                        ],
                        samples: [
                            [
                                '기본, 처리할 일, 끝난 일',
                                chip('세탁 중') + chip('배송 배차 필요', 'action') + chip('승인 완료', 'done')
                            ]
                        ],
                        classes: [
                            ['chip--action', '사람이 처리해야 하는 상태'],
                            ['chip--done', '끝난 상태, 관리자 표시']
                        ]
                    },
                    {
                        block: 'icon',
                        name: '아이콘',
                        app: 'AppIcon',
                        text: '선 두께가 같은 24칸 그림이다. 글자색을 따라간다. 뜻이 분명하지 않으면 글자를 함께 쓴다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '글자와 함께', '전화 버튼은 그림과 "전화"를 같이 쓴다'],
                            [0, '다른 그림체 섞기', '이모지나 두께가 다른 그림을 넣지 않는다']
                        ],
                        full: true,
                        samples: [
                            ['크기: 작게, 기본, 크게', icon('truck', 'small') + icon('truck') + icon('truck', 'large')],
                            ['전체', ui.ICONS.map(n => icon(n)).join('')]
                        ],
                        classes: [
                            ['icon--small', '버튼과 줄 안'],
                            ['icon--large', '빈 화면, 대기 화면']
                        ]
                    }
                ]
            },
            {
                id: 'input',
                name: '입력',
                parts: [
                    {
                        block: 'field',
                        name: '입력 칸',
                        app: 'AppField',
                        text: '이름표를 항상 위에 둔다. 예시 글자로 이름표를 대신하지 않는다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '이름표는 항상 위에', '입력하는 동안에도 무슨 칸인지 보인다'],
                            [0, '예시 글자로 이름표 대신하기', '글자를 적으면 사라져서 무슨 칸인지 알 수 없다']
                        ],
                        samples: [
                            ['기본', ui.input(c({ name: '최서윤' }), 'name', '이름')],
                            ['예시 글자', ui.input(c(), 'phone', '휴대폰 번호', { hint: '010-0000-0000' })],
                            ['오류', ui.input(c({ pw: '1234', err: 'pw' }), 'pw', '비밀번호', { type: 'password' })],
                            ['고르기', ui.choose(c(), 'wish', '희망 시간', ['내일 오전 9시 ~ 11시'])],
                            ['여러 줄', ui.input(c(), 'memo', '메모', { area: true, hint: '얼룩, 파손이 있으면 적어 주세요' })]
                        ],
                        classes: [
                            ['field__area', '여러 줄 입력'],
                            ['is-error', '값이 잘못됨. 이유는 알림(토스트)으로 알린다']
                        ]
                    },
                    {
                        block: 'count',
                        name: '수량',
                        app: 'AppCount',
                        text: '더하고 빼거나 숫자를 바로 적는다. 0보다 작아지지 않는다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '요청 수량을 옆에', '얼마나 다른지 바로 비교한다'],
                            [0, '버튼만 두기', '120장을 하나씩 누르게 하지 않는다. 숫자도 적을 수 있게 한다']
                        ],
                        samples: [['줄 안에서', row('시트', '요청 60', ui.count(c({ 'q.sheet': 60 }), 'q.sheet'))]],
                        classes: []
                    },
                    {
                        block: 'price',
                        name: '단가',
                        app: 'AppPrice',
                        text: '원 단위 정수만 받는다. 숫자는 오른쪽에 맞춘다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '단위를 붙인다', '900 원처럼 숫자 옆에 적는다'],
                            [0, '소수점 받기', '원 단위 정수만 받는다']
                        ],
                        samples: [['기본', from('F-02-2', '.price')]],
                        classes: []
                    },
                    {
                        block: 'segment',
                        name: '나눔 버튼',
                        app: 'AppSegment',
                        text: '둘에서 넷 가운데 하나를 바로 바꾼다. 다섯 개가 넘으면 고르기 칸을 쓴다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '둘에서 넷까지', '월별과 연도별, 출근과 휴식과 퇴근'],
                            [0, '다섯 개 넘게 넣기', '글자가 잘린다. 고르기 칸을 쓴다']
                        ],
                        samples: [
                            [
                                '두 개',
                                ui.segment(c({ by: 'month' }), 'by', [
                                    ['month', '월별'],
                                    ['year', '연도별']
                                ])
                            ],
                            [
                                '세 개',
                                ui.segment(c({ duty: 'ON' }), 'duty', [
                                    ['ON', '출근'],
                                    ['REST', '휴식'],
                                    ['OFF', '퇴근']
                                ])
                            ]
                        ],
                        classes: [['is-selected', '고른 항목']]
                    },
                    {
                        block: 'option',
                        name: '선택지',
                        app: 'AppOption',
                        text: '설명이 필요한 선택에 쓴다. 고를 수 없는 것도 감추지 않고 이유를 보여 준다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '못 고르는 이유를 보여 준다', '12:00 퇴근'],
                            [0, '못 고르는 것을 숨기기', '왜 없는지 물어보게 된다']
                        ],
                        samples: [
                            ['고름', ui.option('이하람', '바다호텔 배송 중, 남은 일감 4곳', true, '', chip('배송 중'))],
                            ['고르지 않음', ui.option('강도윤', '맡은 일감 없음', false, '', chip('휴식'))],
                            ['고를 수 없음', ui.option('조하늘', '12:00 퇴근', false, 'disabled', chip('퇴근'))]
                        ],
                        classes: [['is-selected', '고른 선택지']]
                    },
                    {
                        block: 'switch',
                        name: '켜고 끄기',
                        app: 'AppSwitch',
                        text: '누르는 즉시 바뀌는 설정에만 쓴다. 저장 버튼이 따로 있으면 쓰지 않는다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '바로 바뀌는 설정에', '알림 받기'],
                            [0, '저장 버튼과 함께', '언제 바뀌는지 헷갈린다. 선택지를 쓴다']
                        ],
                        samples: [
                            [
                                '켬, 끔',
                                from('C-03', '.switch') +
                                    from('C-03', '.switch')
                                        .replace(' is-on', '')
                                        .replace('aria-checked="true"', 'aria-checked="false"')
                            ]
                        ],
                        classes: [['is-on', '켜짐']]
                    },
                    {
                        block: 'codebox',
                        name: '초대 코드 입력',
                        app: 'AppCodeInput',
                        text: '소문자는 대문자로 바꾼다. 거래 초대 코드는 6자리, 직원 초대 코드는 8자리다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '붙여 넣기를 받는다', '빈칸을 빼고 대문자로 바꾼다'],
                            [0, '"오류"라고만 알리기', '거래용 코드인지 직원용 코드인지까지 알려 준다']
                        ],
                        samples: [
                            ['비어 있음', from('C-02', '.codebox')],
                            [
                                '잘못된 코드',
                                from('C-02', '.codebox')
                                    .replace('class="codebox"', 'class="codebox is-error"')
                                    .replace('value=""', 'value="ZZZZ22"')
                            ]
                        ],
                        classes: [['is-error', '쓸 수 없는 코드']]
                    },
                    {
                        block: 'sign',
                        name: '서명',
                        app: 'AppSign',
                        everywhere: 'P-03 에서 승인할 때 확인 창 안에 뜨고, 승인한 뒤에는 P-03 과 F-04 에 남는다',
                        text: '업체 담당자가 검수를 마치고 승인할 때 쓴다. 서명한 뒤에는 고칠 수 없다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '업체가 검수한 뒤에', '받은 사람이 직접 확인하고 서명한다'],
                            [0, '기사가 대신 서명', '받을 사람이 없으면 두고 간 곳의 사진을 남긴다']
                        ],
                        samples: [
                            ['서명하기 전', ui.sign('', true)],
                            ['서명한 뒤', ui.sign(SIGN)]
                        ],
                        classes: [['sign--edit', '지금 서명할 수 있음']]
                    },
                    {
                        block: 'period',
                        name: '기간 고르기',
                        app: 'AppPeriod',
                        text: '현재 달부터 보여 준다. 화살표로 한 달씩 넘기고, 달 이름을 누르면 달력이 펼쳐진다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '현재 달부터', '지난달은 화살표 한 번이면 된다'],
                            [0, '오지 않은 달로 넘기기', '다음 화살표를 눌리지 않게 한다']
                        ],
                        samples: [
                            ['접힘', months({})],
                            ['펼침', months({ open: 'Y' })],
                            ['연도별', months({ by: 'year' })]
                        ],
                        classes: [['is-selected', '고른 달']]
                    }
                ]
            },
            {
                id: 'list',
                name: '목록과 내용',
                parts: [
                    {
                        block: 'ticket',
                        name: '주문 카드',
                        app: 'AppTicket',
                        text: '주문 하나가 카드 하나다. 이름, 상태 칩, 줄무늬, 할 일 버튼 순서로 둔다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '할 일 버튼은 하나', '검수하기, 배차하기'],
                            [0, '모든 카드에 석류색 테두리', '지금 처리할 주문에만 두른다']
                        ],
                        samples: [
                            ['할 일이 있음', from('P-01', '.ticket--action')],
                            ['방문 순서', from('D-01', '.ticket')],
                            [
                                '끝남',
                                ui.ticket({
                                    done: true,
                                    name: '바다호텔',
                                    meta: '한빛세탁, 시트 80',
                                    chip: chip('배송 완료', 'done')
                                })
                            ]
                        ],
                        classes: [
                            ['ticket--action', '지금 처리해야 하는 주문'],
                            ['is-finished', '끝난 주문']
                        ]
                    },
                    {
                        block: 'stripe',
                        name: '진행 줄무늬',
                        app: 'AppStripe',
                        text: '세탁물이 어디까지 왔는지 네 칸으로 보여 준다. 진행 표시는 모두 이것을 쓴다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '어디서나 같은 네 칸', '공장, 배송자, 업체가 같은 말로 이야기한다'],
                            [0, '퍼센트로 바꾸기', '세탁이 몇 퍼센트인지는 아무도 모른다']
                        ],
                        samples: [
                            ['세탁 중', ui.stripe(order('WASHING'))],
                            ['사람을 기다림', ui.stripe(order('READY'), true)],
                            ['모두 끝남', ui.stripe(order('APPROVED'))]
                        ],
                        classes: [
                            ['is-filled', '끝난 칸'],
                            ['is-current', '지금 진행 중인 칸'],
                            ['is-waiting', '누군가 처리해야 넘어가는 칸']
                        ]
                    },
                    {
                        block: 'panel',
                        name: '묶음',
                        app: 'AppPanel',
                        text: '관련 있는 줄을 제목 아래 묶는다. 묶음 안에 묶음을 넣지 않는다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '제목 하나에 내용 하나', '처리할 일, 직원, 방문할 곳'],
                            [0, '묶음 안에 묶음', '줄로 나눈다']
                        ],
                        samples: [
                            [
                                '제목과 칩',
                                ui.panel(
                                    '처리할 일',
                                    row('기사 배차가 필요합니다', '수거 2건, 배송 1건', more()),
                                    chip('1건', 'action')
                                )
                            ]
                        ],
                        classes: []
                    },
                    {
                        block: 'row',
                        name: '줄',
                        app: 'AppRow',
                        text: '왼쪽에 이름과 설명, 오른쪽에 값이나 버튼 하나를 둔다. 누르는 줄에는 화살표를 붙인다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '오른쪽에는 하나만', '값, 버튼, 화살표 가운데 하나'],
                            [0, '누를 수 없는 줄에 화살표', '눌러도 되는 줄로 보인다']
                        ],
                        samples: [
                            [
                                '값, 버튼, 이동',
                                row('호텔 마루', '승인 41건', val('4,077,000원')) +
                                    row('이하람', '010-0000-2207', btn(icon('phone', 'small') + '전화', '', 'btn--small')) +
                                    row('직원 관리', '2명', more())
                            ]
                        ],
                        classes: []
                    },
                    {
                        block: 'table',
                        name: '표',
                        app: 'AppTable',
                        text: '숫자는 오른쪽에 맞춘다. 앞 단계와 다른 수량은 석류색으로 알린다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '숫자는 오른쪽 맞춤', '자릿수가 한눈에 비교된다'],
                            [0, '네 칸 넘게 넣기', '휴대폰 너비에서 줄이 바뀐다']
                        ],
                        samples: [
                            [
                                '수량 비교',
                                ui.table(
                                    ['품목', '요청', '수거', '배송'],
                                    [
                                        ['시트', 120, 118, 118],
                                        ['수건', 200, 200, '!196']
                                    ]
                                )
                            ],
                            [
                                '합계',
                                ui.table(['품목', '수량', '금액'], [['시트', '2,100', '1,890,000']], ['합계', '1,890,000원'])
                            ]
                        ],
                        classes: [['is-diff', '앞 단계와 다른 값']]
                    },
                    {
                        block: 'steps',
                        name: '진행 기록',
                        app: 'AppSteps',
                        text: '누가 언제 했는지 순서대로 남긴다. 마지막 줄은 지금 상태다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '누가 했는지 남긴다', '이하람 기사, 수거 완료'],
                            [0, '시간만 적기', '문제가 생겼을 때 누구에게 물을지 알 수 없다']
                        ],
                        samples: [['기본', from('F-04', '.steps')]],
                        classes: [['is-next', '지금 상태']]
                    },
                    {
                        block: 'notice',
                        name: '안내',
                        app: 'AppNotice',
                        text: '화면 안에 계속 남아야 하는 안내에 쓴다. 잠깐 알릴 일은 알림(토스트)을 쓴다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '무엇을 할지까지', '확인한 뒤 서명하세요'],
                            [0, '한 화면에 여러 개', '가장 급한 것 하나만 둔다']
                        ],
                        samples: [
                            ['기본', ui.notice('12월이 끝난 뒤, 1월 1일부터 발행할 수 있습니다.', '', 'clock')],
                            ['처리할 일', ui.notice('수거 때보다 수건 4장 적습니다. 확인한 뒤 서명하세요.', 'action')],
                            ['끝난 일', ui.notice('수거한 수량과 배송 수량이 같습니다.', 'done', 'check')]
                        ],
                        classes: [
                            ['notice--action', '확인이 필요한 안내'],
                            ['notice--done', '문제없다는 안내']
                        ]
                    },
                    {
                        block: 'empty',
                        name: '빈 화면',
                        app: 'AppEmpty',
                        text: '비었다고만 하지 않고 다음에 할 일을 알려 준다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '다음 할 일을 준다', '수거 요청 버튼'],
                            [0, '"데이터가 없습니다"', '무엇이 없고 어떻게 채우는지 적는다']
                        ],
                        samples: [
                            [
                                '버튼 있음',
                                ui.empty(
                                    '맡긴 세탁물이 없습니다',
                                    '수거를 요청하면 여기에서 단계를 볼 수 있습니다.',
                                    btn('수거 요청', '', 'btn--primary')
                                )
                            ]
                        ],
                        classes: []
                    },
                    {
                        block: 'code',
                        name: '초대 코드 카드',
                        app: 'AppInviteCode',
                        text: '거래 초대 코드와 직원 초대 코드가 같은 모양을 쓴다. 어떤 코드인지 위에 꼭 적는다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '어떤 코드인지 적는다', '거래 초대 코드, 직원 초대 코드'],
                            [0, '두 코드를 한 카드에', '잘못 보내기 쉽다']
                        ],
                        samples: [
                            ['거래 초대 코드', from('F-02', '.code')],
                            ['직원 초대 코드', from('C-04', '.code')]
                        ],
                        classes: []
                    },
                    {
                        block: 'photos',
                        name: '사진',
                        app: 'AppPhotos',
                        text: '한 줄에 세 장, 다섯 장까지 붙인다. 앱에서는 카메라로 바로 찍는다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '찍은 사진을 바로 보여 준다', '흔들렸으면 지우고 다시 찍는다'],
                            [0, '사진 없이 완료하기', '한 장 이상 있어야 완료할 수 있다']
                        ],
                        samples: [
                            ['찍는 중', ui.photos(['cart', 'towel'], true)],
                            ['보기만', ui.photos(['towel'])]
                        ],
                        classes: []
                    }
                ]
            },
            {
                id: 'frame',
                name: '화면 틀과 알림',
                parts: [
                    {
                        block: 'topbar',
                        name: '위쪽 막대',
                        app: 'AppTopbar',
                        wide: true,
                        text: '기종의 습관을 따른다. Android 는 제목이 왼쪽, iPhone 은 가운데에 온다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '제목은 짧게', '배송 검수, 직원 관리'],
                            [0, '제목 옆에 버튼 늘리기', '할 일은 아래 버튼에 둔다']
                        ],
                        samples: [
                            ['탭 화면', ui.root('오늘 일정')],
                            ['Android', ui.top(c(), '배송 검수')],
                            ['iPhone', ui.top(c({}, 'ios'), '배송 검수')]
                        ],
                        classes: [
                            ['topbar--root', '탭에서 바로 여는 화면. 뒤로 버튼이 없다'],
                            ['topbar--ios', 'iPhone 모양']
                        ]
                    },
                    {
                        block: 'tabbar',
                        name: '아래 탭',
                        app: 'AppTabbar',
                        wide: true,
                        text: '직종마다 탭이 다르다. 아이콘과 이름을 함께 쓴다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '다섯 개까지', '직종마다 자주 쓰는 것만'],
                            [0, '그림만 두기', '이름을 함께 적는다']
                        ],
                        samples: [
                            ['공장', ui.tabs('F', 'F-01')],
                            ['배송자', ui.tabs('D', 'D-01')],
                            ['업체', ui.tabs('P', 'P-01')]
                        ],
                        classes: [['is-selected', '지금 탭']]
                    },
                    {
                        block: 'sheet',
                        name: '확인 창',
                        app: 'AppSheet',
                        wide: true,
                        mid: true,
                        text: '되돌리기 어려운 일 앞에서 무엇이 바뀌는지 알려 준다. 왼쪽이 취소, 오른쪽이 하려던 일이다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '무엇이 바뀌는지', '지금 코드는 바로 쓸 수 없게 됩니다'],
                            [0, '모든 버튼에 확인 창', '되돌릴 수 있는 일은 바로 처리한다']
                        ],
                        samples: [
                            [
                                '기본',
                                ui.dialog(
                                    '거래 초대 코드를 새로 만들까요?',
                                    '<p>지금 코드는 바로 쓸 수 없게 됩니다. 이미 연결된 파트너는 그대로입니다.</p>',
                                    btn('취소', '', 'btn--grow') + btn('재발급하기', '', 'btn--primary btn--grow')
                                )
                            ]
                        ],
                        classes: []
                    },
                    {
                        block: 'toast',
                        name: '알림(토스트)',
                        app: 'AppToast',
                        wide: true,
                        mid: true,
                        everywhere: '버튼을 누른 결과로 어느 화면에서나 뜬다',
                        text: '2.6초 동안 보이고 사라진다. 실패하면 무엇을 고치면 되는지 적는다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '고치는 방법까지', '사진을 한 장 이상 찍어 주세요'],
                            [0, '꼭 읽어야 할 내용', '곧 사라지므로 안내를 쓴다']
                        ],
                        samples: [
                            ['성공', '<p class="toast" role="status">배송을 완료했습니다</p>'],
                            ['실패', '<p class="toast toast--bad" role="status">사진을 한 장 이상 찍어 주세요</p>']
                        ],
                        classes: [['toast--bad', '하지 못한 일']]
                    },
                    {
                        block: 'push',
                        name: '푸시 알림',
                        app: '운영체제가 그린다',
                        everywhere: '앱을 쓰는 중에는 어느 화면에서나 위에 뜬다',
                        text: '실제 앱에서는 휴대폰이 그린다. 제목과 본문 문장만 이 기준을 따른다. 연락처와 금액은 넣지 않는다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '누르면 그 화면으로', '배송 검수 알림은 검수 화면을 연다'],
                            [0, '연락처와 금액 넣기', '잠금 화면에서 다른 사람이 볼 수 있다']
                        ],
                        samples: [
                            ['Android', pushCard(c(), push)],
                            ['iPhone', pushCard(c({}, 'ios'), push)]
                        ],
                        classes: [['push--ios', 'iPhone 모양']]
                    }
                ]
            },
            {
                id: 'map',
                name: '지도',
                parts: [
                    {
                        block: 'map',
                        name: '지도',
                        app: 'AppMap',
                        wide: true,
                        text: '화면명세서에서는 예시 그림이다. 앱에서는 지도 서비스를 쓰고 길, 내 위치, 핀의 색만 이 기준에 맞춘다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '지금 가는 곳만 석류색', '다음 방문지는 흐리게 둔다'],
                            [0, '공장에 내 위치 보내기', '위치는 기사 본인 화면에서만 쓴다']
                        ],
                        samples: [['길, 내 위치, 방문할 곳', from('D-02-1', '.map')]],
                        classes: [
                            ['map__route', '갈 길'],
                            ['map__dot', '내 위치'],
                            ['map__pin', '방문할 곳과 순서'],
                            ['is-target', '지금 가는 곳']
                        ]
                    },
                    {
                        block: 'map-card',
                        name: '작은 지도',
                        app: 'AppMapCard',
                        text: '일감 상세에서 길 안내로 들어가는 문이다. 거리와 시간을 함께 보여 준다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '거리와 시간을 함께', '5.3km, 약 15분'],
                            [0, '작은 지도에서 움직이기', '누르면 큰 지도로 간다']
                        ],
                        samples: [['기본', from('D-02', '.map-card')]],
                        classes: []
                    }
                ]
            },
            {
                id: 'layout',
                name: '화면 배치',
                parts: [
                    {
                        block: 'layout',
                        name: '기본 배치',
                        app: 'AppPage',
                        wide: true,
                        tall: true,
                        text: '위쪽 막대, 스크롤되는 본문, 아래 버튼 순서다. 본문만 움직이고 할 일 버튼은 늘 엄지가 닿는 곳에 남는다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '할 일 버튼은 아래', '엄지가 닿는 곳에 붙여 둔다'],
                            [0, '본문 끝에 버튼 두기', '내려 봐야 할 일이 보인다']
                        ],
                        samples: [['작업 상세', from('D-02', '.layout')]],
                        classes: [
                            ['layout__body', '스크롤되는 본문. 좌우 1.6rem'],
                            ['layout__foot', '아래에 붙는 버튼'],
                            ['layout__line', '양 끝으로 나누는 줄']
                        ]
                    },
                    {
                        block: 'page-today',
                        name: '요약',
                        app: 'AppSummary',
                        text: '화면에서 가장 먼저 볼 숫자 하나 또는 둘을 크게 보여 준다. 한 화면에 하나만 둔다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '숫자 하나나 둘', '오늘 수거, 오늘 배송'],
                            [0, '한 화면에 두 번', '남색 면이 겹치면 무엇이 먼저인지 모른다']
                        ],
                        samples: [
                            ['오늘 건수', from('F-01', '.page-today')],
                            ['금액', from('F-05', '.page-today')]
                        ],
                        classes: []
                    },
                    {
                        block: 'page-start',
                        name: '로그인 배치',
                        app: 'LoginView 안에서만',
                        wide: true,
                        tall: true,
                        text: '이름과 한 줄 소개 아래 입력 칸을 둔다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '바로 입력할 수 있게', '로그인 칸이 첫 화면에 보인다'],
                            [0, '광고와 공지', '로그인을 가로막지 않는다']
                        ],
                        samples: [['기본', from('C-01', '.layout')]],
                        classes: []
                    },
                    {
                        block: 'page-wait',
                        name: '대기 배치',
                        app: 'WaitView 안에서만',
                        wide: true,
                        tall: true,
                        text: '승인을 기다릴 때 상태와 할 수 있는 일을 가운데에 둔다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '기다리는 상대를 적는다', '한빛세탁의 승인을 기다리고 있습니다'],
                            [0, '빠져나갈 길 없애기', '요청 취소를 항상 둔다']
                        ],
                        thumb: from('C-02-1', '.page-wait'),
                        samples: [['공장 승인 대기', from('C-02-1', '.layout')]],
                        classes: []
                    },
                    {
                        block: 'route',
                        name: '길 안내 배치',
                        app: 'RouteView 안에서만',
                        wide: true,
                        tall: true,
                        text: '지도가 화면을 채우고, 다음 안내는 위, 남은 시간과 버튼은 아래에 둔다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '다음 안내 하나만 크게', '1.8km 앞 우회전'],
                            [0, '운전 중에 누를 것 늘리기', '버튼은 세 개를 넘기지 않는다']
                        ],
                        samples: [
                            ['안내 중', from('D-02-1', '.layout', { nav: 'Y', gps: 'on' })],
                            ['도착', from('D-02-1', '.layout', { t: 1, gps: 'on' })]
                        ],
                        classes: [['is-arrived', '도착한 뒤의 안내']]
                    },
                    {
                        block: 'page-lock',
                        name: '잠금 화면',
                        app: '운영체제가 그린다',
                        wide: true,
                        tall: true,
                        text: '푸시가 어떻게 보이는지 확인하는 예시다. 앱에서는 만들지 않는다.',
                        files: [
                            ['css/common.css', '토큰, 초기화, 글꼴'],
                            ['css/style.css', '부품'],
                            ['css/main.css', '화면마다 다른 배치'],
                            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
                            ['js/app/', '부품과 화면을 만드는 함수'],
                            ['js/spec.js', '화면명세서 내용'],
                            ['js/parts.js', '디자인가이드 내용'],
                            ['화면명세서.html', '화면과 이동 순서'],
                            ['디자인가이드.html', '이 문서']
                        ],
                        rules: [
                            [1, '제목만 봐도 알게', '배송 검수가 필요합니다'],
                            [0, '같은 알림 반복', '주문 하나의 단계마다 한 번만 보낸다']
                        ],
                        samples: [['기본', from('N-01', '.layout')]],
                        classes: []
                    }
                ]
            }
        ],

        files: [
            ['css/common.css', '토큰, 초기화, 글꼴'],
            ['css/style.css', '부품'],
            ['css/main.css', '화면마다 다른 배치'],
            ['css/doc.css', '두 문서의 틀. 앱은 쓰지 않는다'],
            ['js/app/', '부품과 화면을 만드는 함수'],
            ['js/spec.js', '화면명세서 내용'],
            ['js/parts.js', '디자인가이드 내용'],
            ['화면명세서.html', '화면과 이동 순서'],
            ['디자인가이드.html', '이 문서']
        ],
        rules: [
            [
                '이름',
                '부품은 .btn, 자식은 .btn__이름, 변형은 .btn--이름, 상태는 .is-이름 으로 짓는다. 자식의 자식은 만들지 않는다'
            ],
            ['색과 간격', 'var(--color-이름), var(--sp-숫자)만 쓴다. 색 번호를 부품에 직접 적지 않는다'],
            ['크기', '너비와 높이는 %나 flex 비율로, 간격과 글자는 rem 으로 쓴다(1rem = 10px). 누르는 곳은 4.4rem 이상이다'],
            ['새 부품', '먼저 있는 부품의 변형으로 만든다. 정말 없을 때만 style.css 와 parts.js 에 함께 더한다'],
            ['문장', '짧은 존댓말로 쓴다. 누르면 일어나는 일, 고치는 방법을 적고 사과하는 말은 넣지 않는다']
        ],
        app: [
            ['부품', '부품 하나를 mobile/src/components/ui 의 컴포넌트 하나로 옮긴다. 이름은 각 부품에 적힌 것을 쓴다'],
            [
                '토큰',
                '앱(React Native)은 CSS 파일을 읽지 못한다. common.css 의 토큰을 theme.ts 로 옮겨 만들고, 색을 바꿀 때는 common.css 만 고친다'
            ],
            ['단위', '1rem 을 10으로 바꾼다. 4.8rem 버튼은 앱에서 높이 48이다'],
            ['웹', '앱을 웹으로도 내보내 웹 페이지의 휴대폰 틀 안에 띄운다. 휴대폰과 웹이 같은 코드를 쓴다'],
            ['다크', '휴대폰 설정을 따라간다. 토큰 이름은 그대로이고 값만 바뀐다']
        ]
    };
})();
