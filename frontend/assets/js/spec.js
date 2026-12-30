/* 화면 설명 원본: 기능 · 규칙 · API · 화면 이동. 화면 모양은 app 폴더(역할별), 데이터와 동작은 store.js */
window.SPEC = {
    title: '호텔 세탁 수거 배송 관리 앱',
    version: 'v1.0',
    date: '2026-12-30',
    overview:
        '세탁 공장, 배송기사, 거래 업체가 초대 코드로 연결되어 수거 요청부터 월별 정산까지 한 앱에서 처리한다. 화면은 직접 눌러 쓸 수 있고, 모든 휴대폰이 같은 예시 데이터를 함께 쓴다.',
    groups: [
        {
            id: 'common',
            name: '공통',
            text: '가입하고 공장과 연결하기까지. 배송자와 업체는 공장이, 직원은 회사 관리자가 승인해야 주문을 볼 수 있다.',
            rows: [
                ['C-01', 'C-01-1', 'C-01-2', 'C-02'],
                ['C-02-1', 'N-01', 'C-03', 'C-04']
            ]
        },
        {
            id: 'factory',
            name: '공장 운영자',
            text: '요청 확인, 배차, 세탁 완료, 이의 처리, 정산 발행.',
            rows: [
                ['F-01', 'F-03', 'F-03-1', 'F-04'],
                ['F-02', 'F-02-1', 'F-02-2', 'F-04-1'],
                ['F-05', 'F-05-1']
            ]
        },
        {
            id: 'driver',
            name: '배송자',
            text: '오늘 갈 곳을 순서대로 처리한다. 한 손으로 누를 수 있게 버튼을 아래에 둔다.',
            rows: [
                ['D-01', 'D-02', 'D-02-1', 'D-04'],
                ['D-03', 'D-05']
            ]
        },
        {
            id: 'partner',
            name: '업체 담당자',
            text: '맡긴 세탁물의 단계를 보고, 도착한 배송을 검수한다.',
            rows: [['P-02', 'P-01', 'P-03', 'P-03-1'], ['P-04']]
        }
    ],
    /* 주문 하나가 지나가는 순서 [화면, 하는 일] */
    flow: [
        ['P-02', '업체가 수거 요청'],
        ['F-03', '공장이 수거 배차'],
        ['D-03', '기사가 수거 완료'],
        ['F-04', '공장이 세탁 완료'],
        ['F-03-1', '공장이 배송 배차'],
        ['D-01', '기사가 배송 출발'],
        ['D-04', '사진을 찍고 배송 완료'],
        ['P-03', '업체가 검수, 서명, 승인'],
        ['F-05-1', '공장이 정산서 발행'],
        ['P-04', '업체가 정산서 확인']
    ],
    screens: [
        {
            id: 'C-01',
            group: 'common',
            name: '로그인',
            path: '/login',
            features: ['휴대폰 번호와 비밀번호로 로그인한다', '로그인 상태를 유지한다'],
            rules: [
                '번호는 숫자 10~11자리',
                '5번 틀리면 10분 동안 막는다',
                '번호와 비밀번호 중 무엇이 틀렸는지 알려 주지 않는다'
            ],
            api: [['POST /api/auth/login', '{ phone, password } → { token, user: { userId, name, role } }']],
            moves: [
                ['회원가입', 'C-01-1'],
                ['로그인', 'F-01', '공장'],
                ['로그인', 'D-01', '배송자'],
                ['로그인', 'P-01', '업체']
            ]
        },
        {
            id: 'C-01-1',
            group: 'common',
            name: '회원가입: 직종 선택',
            path: '/signup',
            features: ['공장 운영자, 배송자, 업체 담당자 중 하나를 고른다', '고른 직종에 맞는 정보 입력 화면으로 넘어간다'],
            rules: ['직종을 골라야 다음으로 갈 수 있다', '직종은 가입 뒤에 바꿀 수 없다'],
            api: [],
            moves: [
                ['다음', 'C-01-2'],
                ['뒤로', 'C-01']
            ]
        },
        {
            id: 'C-01-2',
            group: 'common',
            name: '회원가입: 정보 입력',
            path: '/signup/info',
            features: [
                '고른 직종에 필요한 정보만 입력한다',
                '공장은 상호, 업체는 상호와 주소를 더 입력한다',
                '이미 등록된 회사의 직원은 상호 대신 직원 초대 코드를 입력한다'
            ],
            rules: [
                '휴대폰 번호는 숫자 10~11자리',
                '비밀번호는 8자 이상, 영문과 숫자 포함',
                '이미 가입한 번호는 거절한다',
                '직원 초대 코드(8자리)만 받는다. 거래 초대 코드(6자리)나 다른 직종의 코드를 넣으면 가입할 수 없다',
                '코드가 맞아도 회사 관리자가 승인하기 전에는 아무 주문도 볼 수 없다',
                '약관과 개인정보 동의는 필수',
                '뒤로 가도 입력한 값은 남는다'
            ],
            api: [
                [
                    'POST /api/auth/signup',
                    '{ role, name, phone, password, companyName?, address?, staffCode? } → { token, user, joinStatus? }'
                ]
            ],
            moves: [
                ['가입하기', 'C-02', '배송자, 업체'],
                ['가입하기', 'F-01', '공장'],
                ['직원으로 가입', 'C-02-1'],
                ['뒤로', 'C-01-1']
            ]
        },
        {
            id: 'C-02',
            group: 'common',
            name: '공장 코드 입력',
            path: '/connect',
            features: [
                '공장에서 받은 6자리 거래 초대 코드를 입력해 연결을 요청한다',
                '배송자는 여러 공장에 요청할 수 있다',
                '회사에 들어가지 못한 직원에게는 직원 초대 코드 입력으로 보인다'
            ],
            rules: [
                '영문 대문자와 숫자 6자리. 소문자는 대문자로 바꾼다',
                '없는 코드와 재발급 전의 코드는 "사용할 수 없는 코드"로 안내한다',
                '직원 초대 코드를 넣으면 연결하지 않고 거래 초대 코드를 받으라고 안내한다',
                '이미 연결됐거나 대기 중인 공장에는 다시 요청할 수 없다'
            ],
            api: [['POST /api/connections', '{ code } → { connectionId, factoryName, status: "PENDING" }']],
            moves: [
                ['연결 요청', 'C-02-1'],
                ['나중에 하기', 'C-03']
            ]
        },
        {
            id: 'C-02-1',
            group: 'common',
            name: '승인 대기',
            path: '/connect/pending',
            features: [
                '연결을 요청한 공장이나 가입을 요청한 회사의 상태를 보여 준다',
                '승인되면 푸시가 오고 첫 화면으로 넘어간다'
            ],
            rules: [
                '공장 연결은 공장마다 따로, 직원 가입은 회사 관리자에게 승인받는다',
                '승인 전에는 주문과 연락처를 볼 수 없다',
                '거절되면 이유 없이 "연결되지 않았습니다"와 다시 입력 버튼을 보여 준다'
            ],
            api: [
                ['GET /api/connections', '→ { totalRaw, data: [{ connectionId, factoryName, status, requestDttm }] }'],
                ['DELETE /api/connections/{id}', '→ true']
            ],
            moves: [
                ['승인됨', 'P-01', '업체'],
                ['승인됨', 'D-01', '배송자'],
                ['요청 취소', 'C-02']
            ]
        },
        {
            id: 'C-03',
            group: 'common',
            name: '마이페이지',
            path: '/me',
            features: ['내 정보와 연결된 공장을 보고 연락처를 고친다', '알림을 켜고 끈다', '로그아웃, 탈퇴한다'],
            rules: [
                '공장에는 연결된 공장 대신 상호 정보를 보여 준다',
                '진행 중인 주문이 있으면 탈퇴할 수 없다',
                '탈퇴해도 지난 주문과 정산의 상호는 남는다'
            ],
            api: [
                ['GET /api/me', '→ { userId, name, phone, role, companyName, pushYn }'],
                ['PUT /api/me', '{ phone, pushYn } → true'],
                ['DELETE /api/me', '→ true | 실패 사유']
            ],
            moves: [
                ['직원 관리', 'C-04'],
                ['공장 코드 추가', 'C-02'],
                ['로그아웃', 'C-01']
            ]
        },
        {
            id: 'C-04',
            group: 'common',
            name: '직원 관리',
            path: '/me/staff',
            features: [
                '우리 회사의 직원 초대 코드를 보고 동료에게 보낸다',
                '직원 가입 요청을 승인하거나 거절한다',
                '직원 목록을 보고 관리자를 지정하거나 해제한다',
                '그만둔 직원을 내보낸다'
            ],
            rules: [
                '공장과 업체만 쓴다. 배송자는 개인이라 없다',
                '초대, 승인, 내보내기, 재발급, 관리자 지정은 관리자만 한다. 다른 직원에게는 직원 목록만 보인다',
                '관리자는 여러 명일 수 있다. 회사를 처음 등록한 사람이 첫 관리자다',
                '마지막 관리자는 다른 직원을 관리자로 지정해야 탈퇴할 수 있다',
                '가입 요청 알림은 그 회사의 관리자 모두에게 간다',
                '직원 초대 코드는 8자리, 거래 초대 코드는 6자리라 서로 바꿔 쓸 수 없다',
                '재발급하면 옛 코드는 바로 쓸 수 없고, 이미 들어온 직원은 그대로다',
                '자기 자신은 내보내거나 관리자에서 해제할 수 없다. 내보내면 바로 회사 화면을 볼 수 없다',
                '같은 회사 직원은 주문, 검수, 정산서를 함께 보고 알림도 모두 받는다'
            ],
            api: [
                [
                    'GET /api/staff',
                    '→ { staffCode, requests: [{ userId, name, phone }], data: [{ userId, name, phone, adminYn }] }'
                ],
                ['PUT /api/staff/{userId}/admin', '{ adminYn } → true'],
                ['POST /api/staff/{userId}/approve', '→ true'],
                ['POST /api/staff/{userId}/reject', '→ true'],
                ['DELETE /api/staff/{userId}', '→ true'],
                ['POST /api/staff/code/reissue', '→ { staffCode, issuedDttm }']
            ],
            moves: [['뒤로', 'C-03']]
        },
        {
            id: 'N-01',
            group: 'common',
            name: '푸시 알림',
            path: '(잠금 화면)',
            features: ['단계가 바뀌면 관련된 사람에게 알린다', '알림을 누르면 해당 화면이 바로 열린다'],
            rules: [
                '긴급 이슈는 알림을 꺼도 공장에 보낸다',
                '알림에 연락처와 금액을 넣지 않는다',
                '로그아웃하면 그 기기에는 보내지 않는다'
            ],
            api: [['POST /api/push-tokens', '{ token, platform: "ANDROID" | "IOS" } → true']],
            moves: [
                ['검수 요청', 'P-03'],
                ['배송 출발', 'P-01'],
                ['정산서', 'P-04']
            ]
        },
        {
            id: 'F-01',
            group: 'factory',
            name: '공장 대시보드',
            path: '/factory',
            features: [
                '오늘 수거와 배송의 끝난 건수와 전체 건수를 보여 준다',
                '업체마다 진행 단계를 줄무늬로 보여 준다',
                '바로 처리할 일(이슈, 이의, 배차)을 맨 위에 둔다',
                '오늘 기사의 근무 상태와 지금 하는 일을 보여 준다'
            ],
            rules: [
                '오늘은 한국 시간 0시 기준',
                '처리할 일은 긴급 이슈, 이의 제기, 배차 필요 순서',
                '거래처가 없으면 초대 코드 안내를 보여 준다',
                '화면을 당기면 새로 고친다'
            ],
            api: [
                [
                    'GET /api/dashboard',
                    '→ { pickup: { done, total }, delivery: { done, total }, todos: [{ type, orderId, title }], partners: [{ partnerId, name, orderId, status }] }'
                ]
            ],
            moves: [
                ['이의, 긴급 이슈', 'F-04-1'],
                ['배차 필요', 'F-03'],
                ['연결 요청', 'F-02'],
                ['직원 가입 요청', 'C-04'],
                ['업체별 진행', 'F-04']
            ]
        },
        {
            id: 'F-02',
            group: 'factory',
            name: '파트너 관리',
            path: '/factory/partners',
            features: [
                '거래처와 배송자에게 보낼 거래 초대 코드를 보고 메신저로 보낸다',
                '연결 요청을 승인하거나 거절한다',
                '거래처와 배송기사 목록을 본다'
            ],
            rules: [
                '연결 승인은 코드를 받은 공장이 직접 한다. 다른 공장의 요청은 보이지 않는다',
                '거래 초대 코드는 공장마다 하나이고 만료되지 않는다. 직원 초대 코드(C-04)와 다르다',
                '승인 대기가 있을 때만 해당 칸을 보여 준다',
                '단가가 없는 거래처에는 "단가 필요"를 표시한다'
            ],
            api: [
                ['GET /api/invite-code', '→ { code, issuedDttm }'],
                ['GET /api/connections', '?status → { totalRaw, data: [{ connectionId, name, role, phone, status }] }'],
                ['POST /api/connections/{id}/approve', '→ true'],
                ['POST /api/connections/{id}/reject', '→ true']
            ],
            moves: [
                ['재발급', 'F-02-1'],
                ['거래처', 'F-02-2'],
                ['코드 보내기', '', '기기의 공유 창']
            ]
        },
        {
            id: 'F-02-1',
            group: 'factory',
            name: '코드 재발급 확인',
            path: '/factory/partners (시트)',
            features: ['새 코드를 만들기 전에 무엇이 바뀌는지 알려 준다'],
            rules: [
                '재발급하면 옛 코드는 바로 쓸 수 없다',
                '이미 연결된 파트너와 승인 대기는 그대로 둔다',
                '겹치지 않는 코드가 나올 때까지 다시 만든다. 헷갈리는 0, O, 1, I 는 쓰지 않는다'
            ],
            api: [['POST /api/invite-code/reissue', '→ { code, issuedDttm }']],
            moves: [
                ['취소', 'F-02'],
                ['재발급하기', 'F-02']
            ]
        },
        {
            id: 'F-02-2',
            group: 'factory',
            name: '거래처 상세, 단가',
            path: '/factory/partners/:id',
            features: [
                '거래처 정보와 품목별 단가를 관리한다',
                '배송기사는 연락처, 근무 상태, 남은 일감을 보여 준다',
                '연결을 해지한다'
            ],
            rules: [
                '단가는 0보다 큰 원 단위 정수',
                '바꾼 단가는 다음 수거분부터 적용하고 지난 주문은 그대로 둔다',
                '진행 중인 주문이 있으면 해지할 수 없다',
                '해지해도 지난 주문과 정산은 남는다'
            ],
            api: [
                ['GET /api/connections/{id}', '→ { name, phone, address, prices: [{ itemId, itemName, price }] }'],
                ['PUT /api/connections/{id}/prices', '[{ itemId, price }] → true'],
                ['DELETE /api/connections/{id}', '→ true | 실패 사유']
            ],
            moves: [
                ['저장', 'F-02'],
                ['연결 해지', 'F-02'],
                ['뒤로', 'F-02']
            ]
        },
        {
            id: 'F-03',
            group: 'factory',
            name: '주문, 배차',
            path: '/factory/orders',
            features: ['주문을 배차 전, 진행 중, 검수, 완료로 나눠 본다', '수거와 배송에 각각 기사를 지정한다'],
            rules: [
                '배차 전은 오래된 요청부터, 나머지는 최신순 20건씩',
                '배송 배차는 세탁 완료 뒤에만 할 수 있다',
                '주문이 없으면 "배차할 주문이 없습니다"'
            ],
            api: [
                [
                    'GET /api/orders',
                    '?page&row&tab → { totalRaw, data: [{ orderId, orderNo, partnerName, status, requestDttm }] }'
                ]
            ],
            moves: [
                ['기사 지정', 'F-03-1'],
                ['주문', 'F-04']
            ]
        },
        {
            id: 'F-03-1',
            group: 'factory',
            name: '기사 지정',
            path: '/factory/orders (시트)',
            features: [
                '연결된 기사 중 한 명을 고르고 방문 순서를 정한다',
                '기사마다 근무 상태, 지금 하는 일, 남은 일감을 보여 준다'
            ],
            rules: [
                '승인된 기사만 나온다. 출근, 휴식, 퇴근 순서이고 같으면 남은 일감이 적은 기사부터',
                '퇴근한 기사는 고를 수 없다. 휴식 중인 기사는 고를 수 있다',
                '상태는 대기 중, 일감 있음, 배송 중, 이슈 발생, 휴식, 퇴근',
                '다른 공장의 일은 건수에 넣되 거래처 이름은 보이지 않는다',
                '방문 순서는 마지막으로 들어가고 바꿀 수 있다',
                '지정하면 기사에게 푸시를 보낸다',
                '기사가 출발하기 전까지 바꿀 수 있다'
            ],
            api: [
                [
                    'GET /api/drivers',
                    '→ { data: [{ userId, name, dutyState, state, leftCount, stops: [{ visitOrder, name, type }] }] }'
                ],
                ['POST /api/orders/{id}/assign', '{ type: "PICKUP" | "DELIVERY", driverId, visitDate, visitOrder } → true']
            ],
            moves: [
                ['지정하기', 'F-03'],
                ['취소', 'F-03']
            ]
        },
        {
            id: 'F-04',
            group: 'factory',
            name: '주문 상세',
            path: '/factory/orders/:id',
            features: ['품목, 수량, 오염도를 보는 작업 지시서', '수거 사진과 진행 기록을 본다', '세탁 완료를 처리한다'],
            rules: [
                '오염도는 보통, 심함 두 가지',
                '세탁 완료 버튼은 세탁 중일 때만 보인다',
                '요청과 수거 수량이 다르면 수거 수량을 강조한다'
            ],
            api: [
                [
                    'GET /api/orders/{id}',
                    '→ { orderNo, partnerName, status, items: [{ itemName, requestQty, pickupQty, deliveryQty, soilLevel }], files: [{ type, url }], history: [{ status, name, dttm }] }'
                ],
                ['POST /api/orders/{id}/ready', '→ true']
            ],
            moves: [
                ['기사 지정', 'F-03-1'],
                ['이의 처리', 'F-04-1'],
                ['세탁 완료', 'F-03'],
                ['뒤로', 'F-03']
            ]
        },
        {
            id: 'F-04-1',
            group: 'factory',
            name: '이의, 이슈 처리',
            path: '/factory/orders/:id/issue',
            features: [
                '업체의 이의와 기사의 긴급 이슈를 확인하고 처리한다',
                '이의는 수량을 고쳐 다시 검수를 요청한다',
                '긴급 이슈는 기사를 다시 지정하거나 처리 완료로 닫는다'
            ],
            rules: [
                '처리 내용은 5자 이상 필수',
                '다시 요청하면 상태가 검수 대기로 돌아간다',
                '고치기 전 수량도 진행 기록에 남긴다'
            ],
            api: [
                ['GET /api/issues', '?orderId → { totalRaw, data: [{ issueId, type, content, userName, dttm }] }'],
                ['POST /api/orders/{id}/resolve', '{ items: [{ itemId, deliveryQty }], answer } → true'],
                ['POST /api/issues/{id}/close', '{ answer } → true']
            ],
            moves: [
                ['기사 다시 지정', 'F-03-1'],
                ['다시 검수 요청', 'F-01'],
                ['뒤로', 'F-01']
            ]
        },
        {
            id: 'F-05',
            group: 'factory',
            name: '업체별 정산',
            path: '/factory/settlements',
            features: [
                '연도와 월을 골라 업체별 청구 금액을 본다',
                '연도별로 바꾸면 한 해 합계, 월별 금액, 업체별 합계를 본다',
                '정산서를 발행한다'
            ],
            rules: [
                '승인된 주문만 합산한다',
                '검수 대기와 이의 중인 주문은 건수로 따로 알려 준다',
                '달이 끝난 뒤에 발행할 수 있고, 발행하면 금액이 고정된다. 나중에 단가를 바꿔도 지난 정산서는 그대로다',
                '처음에는 현재 달을 보여 준다. 화살표로 한 달씩 넘기거나, 달 이름을 눌러 펼친 달력에서 고른다',
                '달을 고르면 달력이 접힌다',
                '자료가 없는 연도와 월은 누를 수 없다'
            ],
            api: [
                [
                    'GET /api/settlements',
                    '?month=2026-12 → { totalAmount, data: [{ settlementId, partnerName, orderCount, amount, status }] }'
                ],
                [
                    'GET /api/settlements/yearly',
                    '?year=2026 → { totalAmount, months: [{ month, amount, status }], partners: [{ partnerName, amount }] }'
                ]
            ],
            moves: [['업체', 'F-05-1']]
        },
        {
            id: 'F-05-1',
            group: 'factory',
            name: '정산 명세서',
            path: '/factory/settlements/:id',
            features: ['품목별 수량, 단가, 금액을 확인하고 발행한다'],
            rules: [
                '금액은 배송 수량 × 수거일의 단가',
                '부가세 별도로 표시한다',
                '발행하면 업체에 푸시를 보낸다',
                '발행 뒤에는 고칠 수 없다'
            ],
            api: [
                [
                    'GET /api/settlements/{id}',
                    '→ { month, partnerName, items: [{ itemName, qty, price, amount }], totalAmount, status }'
                ],
                ['POST /api/settlements/issue', '{ month, partnerId } → { settlementId }']
            ],
            moves: [
                ['정산서 발행', 'F-05'],
                ['뒤로', 'F-05']
            ]
        },
        {
            id: 'D-01',
            group: 'driver',
            name: '오늘 일정',
            path: '/driver',
            features: [
                '출근, 휴식, 퇴근을 직접 고르고 공장에 보여 준다',
                '오늘 배차된 수거와 배송을 방문 순서대로 보여 준다',
                '여러 공장의 일감을 함께 보고 공장으로 거를 수 있다',
                '배송 출발을 처리한다'
            ],
            rules: [
                '처음 상태는 퇴근이고, 밤 12시가 지나면 자동으로 퇴근이 된다',
                '남은 일감이 있으면 퇴근할 수 없다',
                '근무 상태는 연결된 모든 공장에 똑같이 보인다. GPS 위치는 공장에 보내지 않는다',
                '순서는 공장이 정한 방문 순서, 같으면 배차 시각 순',
                '끝낸 일은 이번 달 것까지 "끝낸 일"에서 본다',
                '일감이 없으면 "오늘 배차된 일이 없습니다"'
            ],
            api: [
                [
                    'GET /api/orders',
                    '?tab=today&factoryId → { totalRaw, data: [{ orderId, type, visitOrder, partnerName, factoryName, address, status }] }'
                ],
                ['PUT /api/me/duty', '{ dutyState: "ON" | "REST" | "OFF" } → true | 실패 사유'],
                ['POST /api/orders/{id}/depart', '→ true']
            ],
            moves: [
                ['배송 출발', 'D-02', '업체에 푸시'],
                ['일감', 'D-02']
            ]
        },
        {
            id: 'D-02',
            group: 'driver',
            name: '작업 상세',
            path: '/driver/jobs/:id',
            features: [
                '주소, 담당자, 품목과 수량을 확인한다',
                '가는 길과 예상 시간을 작은 지도로 본다',
                '전화를 걸고 길 안내를 연다'
            ],
            rules: ['자신에게 배차된 일감만 볼 수 있다', '배송 완료는 출발 처리 뒤에 할 수 있다'],
            api: [
                [
                    'GET /api/orders/{id}',
                    '→ { partnerName, address, contactName, contactPhone, memo, items: [{ itemName, qty }] }'
                ]
            ],
            moves: [
                ['수거 완료하기', 'D-03'],
                ['배송 완료하기', 'D-04'],
                ['긴급 이슈', 'D-05'],
                ['뒤로', 'D-01'],
                ['지도로 길 안내', 'D-02-1']
            ]
        },
        {
            id: 'D-02-1',
            group: 'driver',
            name: '길 안내',
            path: '/driver/jobs/:id/map',
            features: [
                '내 위치를 GPS 로 받아 지도에 실시간으로 보여 준다',
                '방문할 곳까지의 경로, 다음에 꺾을 곳, 남은 거리와 도착 시각을 안내한다',
                '오늘 갈 다른 곳도 방문 순서 번호로 함께 보여 준다',
                '도착하면 수거 완료나 배송 완료로 이어진다'
            ],
            rules: [
                '위치 권한은 처음 한 번만 묻는다. 거절하면 이유와 함께 다른 지도 앱으로 열 수 있게 한다',
                '위치는 안내하는 동안에만 쓰고 저장하지 않는다. 공장과 업체에는 보이지 않는다',
                '경로에서 50m 넘게 벗어나면 경로를 다시 찾는다',
                'GPS 가 약하면 마지막 위치를 흐리게 두고 "위치를 찾고 있습니다"를 보여 준다',
                '안내 중에는 화면이 꺼지지 않게 한다',
                '배송 출발 전이면 안내를 시작할 때 출발도 함께 처리한다',
                '이 문서의 지도와 이동은 예시다. 앱에서는 실제 지도와 GPS 를 쓴다'
            ],
            api: [
                [
                    'GET /api/orders/{id}/route',
                    '?lat&lng → { distance, duration, path: [{ lat, lng }], guides: [{ type, roadName, distance }] }'
                ],
                ['POST /api/orders/{id}/depart', '→ true']
            ],
            moves: [
                ['수거 완료하기', 'D-03'],
                ['배송 완료하기', 'D-04'],
                ['뒤로', 'D-02'],
                ['다른 지도 앱으로 열기', '', '휴대폰의 지도 앱']
            ]
        },
        {
            id: 'D-03',
            group: 'driver',
            name: '수거 완료',
            path: '/driver/jobs/:id/pickup',
            features: ['실제 수거 수량을 입력한다', '오염, 파손 사진을 찍어 올린다'],
            rules: [
                '처음 값은 요청 수량',
                '사진은 1장 이상 5장 이하, 올리기 전에 긴 쪽 1600px 로 줄인다',
                '심한 오염이 있으면 사진이 있어야 한다',
                '저장에 실패하면 입력한 값을 남기고 다시 시도하게 한다'
            ],
            api: [
                ['POST /api/files', '파일 → { fileId, url }'],
                ['POST /api/orders/{id}/pickup', '{ items: [{ itemId, pickupQty, soilLevel }], fileIds, memo } → true']
            ],
            moves: [
                ['수거 완료', 'D-01'],
                ['뒤로', 'D-01']
            ]
        },
        {
            id: 'D-04',
            group: 'driver',
            name: '배송 완료',
            path: '/driver/jobs/:id/deliver',
            features: ['하역한 세탁물 사진을 찍는다', '직접 전달했는지, 보관 장소에 두었는지 고른다'],
            rules: [
                '사진이 1장 이상 있어야 완료된다',
                '받을 사람이 없으면 보관 장소에 두고 둔 곳을 적는다. 업체에 등록된 보관 장소가 먼저 들어가 있다',
                '기사는 서명하지 않는다. 서명은 업체 담당자가 검수할 때 한다',
                '완료하면 업체와 공장에 푸시를 보낸다'
            ],
            api: [
                ['POST /api/files', '파일 → { fileId, url }'],
                [
                    'POST /api/orders/{id}/deliver',
                    '{ items: [{ itemId, qty }], fileIds, handoverType: "HAND" | "LEFT", handoverPlace? } → true'
                ]
            ],
            moves: [
                ['배송 완료', 'D-01'],
                ['뒤로', 'D-02']
            ]
        },
        {
            id: 'D-05',
            group: 'driver',
            name: '긴급 이슈 보고',
            path: '/driver/jobs/:id/issue',
            features: ['차량 고장, 업체 휴무 같은 일을 공장에 바로 알린다'],
            rules: [
                '그 일감을 지시한 공장에만 보낸다',
                '종류는 필수, 기타를 고르면 내용도 필수',
                '보내도 일감의 단계는 바뀌지 않는다'
            ],
            api: [['POST /api/issues', '{ orderId, type: "VEHICLE" | "CLOSED" | "DELAY" | "ETC", content } → { issueId }']],
            moves: [
                ['공장에 알리기', 'D-02'],
                ['뒤로', 'D-02']
            ]
        },
        {
            id: 'P-01',
            group: 'partner',
            name: '업체 대시보드',
            path: '/partner',
            features: ['맡긴 세탁물이 어느 단계인지 보여 준다', '검수할 배송을 맨 위에 둔다', '배차 전인 요청을 취소한다'],
            rules: [
                '검수 필요, 배송 출발, 세탁 중, 수거 대기 순서',
                '완료된 주문은 7일 동안 보여 준다',
                '주문이 없으면 수거 요청 버튼을 보여 준다'
            ],
            api: [
                ['GET /api/dashboard', '→ { orders: [{ orderId, orderNo, status, items: [{ itemName, qty }], dttm }] }'],
                ['POST /api/orders/{id}/cancel', '→ true | 실패 사유']
            ],
            moves: [
                ['검수하기', 'P-03'],
                ['주문', 'P-03'],
                ['수거 요청', 'P-02'],
                ['직원 가입 요청', 'C-04']
            ]
        },
        {
            id: 'P-02',
            group: 'partner',
            name: '수거 요청',
            path: '/partner/request',
            features: ['품목과 수량을 정해 수거를 요청한다', '지난 요청을 불러와 같은 내용으로 요청한다'],
            rules: [
                '수량이 1 이상인 품목이 하나는 있어야 한다',
                '희망 시간은 오늘부터 7일 안',
                '공장이 여러 곳이면 공장을 먼저 고른다',
                '배차 전까지 취소할 수 있다'
            ],
            api: [
                ['GET /api/orders', '?tab=last → { data: [{ items }] }'],
                ['POST /api/orders', '{ factoryId, wishDttm, memo, items: [{ itemId, requestQty }] } → { orderId, orderNo }']
            ],
            moves: [['수거 요청', 'P-01']]
        },
        {
            id: 'P-03',
            group: 'partner',
            name: '배송 검수, 승인',
            path: '/partner/orders/:id/inspect',
            features: [
                '명세서, 배송 사진, 전달 방법을 한 화면에서 확인한다',
                '이상이 없으면 서명하고 승인하고, 있으면 이의를 제기한다'
            ],
            rules: [
                '배송 승인은 그 세탁물을 맡긴 업체만 할 수 있다',
                '수거와 배송 수량이 다르면 맨 위에 알리고 해당 숫자를 강조한다',
                '서명해야 승인된다. 서명한 사람은 로그인한 담당자 이름으로 남는다',
                '승인하면 되돌릴 수 없다고 서명 창에서 알린다',
                '자동 승인은 없다. 다음 날 오전 10시에 다시 알린다',
                '승인한 배송 수량이 정산에 쓰인다'
            ],
            api: [
                [
                    'GET /api/orders/{id}',
                    '→ { orderNo, items: [{ itemName, requestQty, pickupQty, deliveryQty }], files: [{ type, url }], handoverType, handoverPlace, signerName?, deliveredDttm }'
                ],
                ['POST /api/orders/{id}/approve', '{ signFileId } → true']
            ],
            moves: [
                ['서명하고 승인', 'P-01'],
                ['이의 제기', 'P-03-1'],
                ['뒤로', 'P-01']
            ]
        },
        {
            id: 'P-03-1',
            group: 'partner',
            name: '이의 제기',
            path: '/partner/orders/:id/inspect (시트)',
            features: ['문제의 종류와 내용을 적어 공장에 보낸다'],
            rules: [
                '종류와 5자 이상의 내용이 필수',
                '보내면 상태가 "확인 중"으로 바뀌고 정산에서 빠진다',
                '공장이 처리하면 다시 검수한다'
            ],
            api: [['POST /api/orders/{id}/dispute', '{ type: "QTY" | "DAMAGE" | "STAIN" | "ETC", content } → { issueId }']],
            moves: [
                ['공장에 보내기', 'P-01'],
                ['취소', 'P-03']
            ]
        },
        {
            id: 'P-04',
            group: 'partner',
            name: '정산서(월별, 연도별)',
            path: '/partner/settlements',
            features: [
                '연도와 월을 골라 공장이 발행한 청구 내역을 본다',
                '연도별로 바꾸면 한 해 합계, 월별 금액, 품목별 합계를 본다',
                '품목별 수량과 단가를 확인한다'
            ],
            rules: [
                '처음에는 현재 달을 보여 준다. 화살표로 한 달씩 넘기거나, 달 이름을 눌러 펼친 달력에서 고른다',
                '달을 고르면 달력이 접힌다',
                '발행된 정산서만 보인다',
                '연결한 첫 달부터 지금까지 모두 볼 수 있다',
                '발행 전인 달은 "정산서가 아직 없습니다"와 가장 최근 정산서로 가는 버튼을 보여 준다'
            ],
            api: [
                ['GET /api/settlements', '?month=2026-11 → { data: [{ settlementId, factoryName, amount, issuedDttm }] }'],
                [
                    'GET /api/settlements/yearly',
                    '?year=2026 → { totalAmount, months: [{ month, amount, issuedDttm }], items: [{ itemName, qty, amount }] }'
                ],
                ['GET /api/settlements/{id}', '→ { items: [{ itemName, qty, price, amount }], totalAmount }']
            ],
            moves: []
        }
    ]
};
