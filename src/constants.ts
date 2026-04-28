export enum DriverType {
  BE_PERFECT = 'Be Perfect',
  HURRY_UP = 'Hurry Up',
  TRY_HARD = 'Try Hard',
  PLEASE_ME = 'Please Me',
  BE_STRONG = 'Be Strong'
}

export interface DriverTheme {
  primary: string;
  secondary: string;
  accent: string;
  bg: string;
  cardBg: string;
  uiStyle: 'grid' | 'minimal' | 'warm';
}

export interface DriverData {
  id: DriverType;
  name: string;
  koreanName: string;
  description: string;
  motivation: string;
  strengths: string[];
  risks: string[];
  corporateContext: string;
  symptoms: { context: string; dialogue: string; case: string }[];
  allower: string;
  allowerKorean: string;
  feedbackStrategies: string[];
  color: string;
  icon: string;
  theme: DriverTheme;
  challenges: string[];
}

export const DRIVER_DEFINITIONS: Record<DriverType, DriverData> = {
  [DriverType.BE_PERFECT]: {
    id: DriverType.BE_PERFECT,
    name: 'Be Perfect',
    koreanName: '완벽하게 해라',
    description: '“정확하고 흠 없게 해야 괜찮다” - 통제감과 오류 회피를 중심으로 하는 드라이버입니다.',
    motivation: '통제감, 오류 회피, 기준 충족',
    strengths: ['정확성', '계획성', '신뢰성', '품질 관리'],
    risks: ['과잉 검토', '마감 지연', '자기·타인 비판', '실패 공포'],
    corporateContext: '보고서 오타에 집착하거나, 마감 직전까지 수정을 반복하여 팀의 전체 속도를 저하시킬 수 있습니다.',
    symptoms: [
      { context: '보고 시', dialogue: '“세 가지 포인트로 나눠 말씀드리겠습니다.”', case: '손가락을 꼽아 구조화해 설명한다.' },
      { context: '업무 착수', dialogue: '“평가 기준이 정확히 무엇인지 먼저 정리해 주세요.”', case: '기준이 모호하면 시작을 늦춘다.' },
      { context: '초안 공유', dialogue: '“아직 완전하지 않아서 공유가 조금 이릅니다.”', case: '90% 완성본도 검표를 계속한다.' }
    ],
    allower: 'You are good enough as you are.',
    allowerKorean: '지금도 충분히 괜찮다. 초안으로 시작해도 된다.',
    feedbackStrategies: [
      '기준·근거·완료선을 명확히 제시',
      '“충분히 좋음(Good Enough)”의 기준 합의',
      '실수를 정체성이 아닌 학습 정보로 정의'
    ],
    color: '#6366f1',
    icon: 'CheckCircle2',
    theme: {
      primary: '#1e1b4b',
      secondary: '#4338ca',
      accent: '#6366f1',
      bg: '#f8fafc',
      cardBg: '#ffffff',
      uiStyle: 'grid'
    },
    challenges: [
      '오타 1개 무시하고 메일 발송하기',
      '90% 완성도에서 상급자에게 중간 보고하기',
      '‘완벽’보다 ‘합의된 완료 기준’까지만 작업하기'
    ]
  },
  [DriverType.HURRY_UP]: {
    id: DriverType.HURRY_UP,
    name: 'Hurry Up',
    koreanName: '서둘러라',
    description: '“빨라야 괜찮다” - 속도와 효율, 긴급감 해소를 최우선으로 하는 드라이버입니다.',
    motivation: '속도, 효율, 긴급감 해소',
    strengths: ['빠른 실행', '높은 산출량', '마감 적극 대응'],
    risks: ['성급한 오류', '조급함', '깊이 부족', '막판 몰아치기'],
    corporateContext: '회의 중 말을 자르거나, 충분한 검토 없이 실행하여 신뢰도를 떨어뜨릴 수 있습니다.',
    symptoms: [
      { context: '회의 시작', dialogue: '“시간 없으니 바로 결론부터 가죠.”', case: '맥락 설명을 생략하고 결론으로 바로 간다.' },
      { context: '일정 관리', dialogue: '“이건 오늘 안에 끝내죠.”', case: '여유가 있어도 긴급한 톤을 만든다.' },
      { context: '멀티태스킹', dialogue: '“회의 들으면서 메일도 처리할게요.”', case: '동시에 여러 작업을 건드린다.' }
    ],
    allower: 'Take your time.',
    allowerKorean: '시간을 가져도 된다. 잠깐 멈춰도 괜찮다.',
    feedbackStrategies: [
      '속도보다 순서와 맥락 강조',
      '제출 전 5분 검토 버퍼 의무화',
      '한 번에 한 가지씩 처리하도록 가이드'
    ],
    color: '#f59e0b',
    icon: 'Zap',
    theme: {
      primary: '#451a03',
      secondary: '#92400e',
      accent: '#f59e0b',
      bg: '#fffbeb',
      cardBg: '#ffffff',
      uiStyle: 'minimal'
    },
    challenges: [
      '회의 중 마지막까지 경청하기',
      '제출 전 반드시 3분간 마지막 검토하기',
      '일부러 5분 일찍 도착해서 여유 즐기기'
    ]
  },
  [DriverType.TRY_HARD]: {
    id: DriverType.TRY_HARD,
    name: 'Try Hard',
    koreanName: '애를 써라',
    description: '“계속 애써야 가치가 있다” - 결과보다 노력의 과정 자체에서 안도를 느끼는 드라이버입니다.',
    motivation: '노력의 가시화, 에너지 투입 자체에서 안도',
    strengths: ['열정', '끈기', '아이디어 개시', '자발성'],
    risks: ['산만함', '과제 확장', '미완결', '소진(Burn-out)'],
    corporateContext: '필요 이상으로 많은 일을 자처하지만, 정작 마무리가 흐지부지될 위험이 있습니다.',
    symptoms: [
      { context: '과제 수락', dialogue: '“제가 한번 해보겠습니다.”', case: '먼저 자원하고 에너지를 크게 투입한다.' },
      { context: '브레인스토밍', dialogue: '“이것도 해볼 수 있고 저것도 붙여볼 수 있어요.”', case: '작은 과제를 점점 큰 프로젝트로 만든다.' },
      { context: '마무리 단계', dialogue: '“잠깐만요, 다른 가능성도 떠올랐습니다.”', case: '끝내기 전 새로운 가지를 친다.' }
    ],
    allower: 'Just do it and enjoy.',
    allowerKorean: '해내도 된다. 한 번에 하나씩만 해도 충분하다.',
    feedbackStrategies: [
      '노력보다 ‘완료’ 기준 명확화',
      '우선순위 축소와 범위(Scope) 제한',
      '‘해보겠다’보다 ‘언제까지 하겠다’는 약속 유도'
    ],
    color: '#ec4899',
    icon: 'Flame',
    theme: {
      primary: '#500724',
      secondary: '#9d174d',
      accent: '#ec4899',
      bg: '#fff1f2',
      cardBg: '#ffffff',
      uiStyle: 'warm'
    },
    challenges: [
      '추가 아이디어 내지 않고 현재 안 닫기',
      '노력하지 않아도 성과가 난 일 칭찬하기',
      '오늘 할 일 목록에서 중요하지 않은 2개 삭제하기'
    ]
  },
  [DriverType.PLEASE_ME]: {
    id: DriverType.PLEASE_ME,
    name: 'Please Others',
    koreanName: '기쁘게 해라',
    description: '“남을 만족시켜야 괜찮다” - 타인의 승인과 관계 유지를 위해 자신을 억누르는 드라이버입니다.',
    motivation: '승인, 관계 유지, 조화',
    strengths: ['공감', '팀 결속', '배려', '조정력'],
    risks: ['경계 약화', '거절의 어려움', '이견 회피', '자기 의견 축소'],
    corporateContext: '부당한 업무 지시에도 거절하지 못하고 과부하가 걸려 번아웃이 올 수 있습니다.',
    symptoms: [
      { context: '의견 제시', dialogue: '“이 방향 괜찮으시죠?”', case: '자기 의견도 질문형으로 낸다.' },
      { context: '추가 요청', dialogue: '“네, 제가 도와드릴게요.”', case: '자기 일정이 차 있어도 거절을 미룬다.' },
      { context: '갈등 상황', dialogue: '“제가 불편하게 해드린 건 아니죠?”', case: '내용보다 상대 기분부터 살핀다.' }
    ],
    allower: 'Please yourself.',
    allowerKorean: '자신을 생각해도 된다. 반대해도 관계는 유지된다.',
    feedbackStrategies: [
      '관계 안전을 확인한 뒤 자기 의견 유도',
      '거절이 무례함이 아닌 ‘일정 보호’임을 강조',
      '사과보다 판단을 먼저 말하도록 연습'
    ],
    color: '#10b981',
    icon: 'Heart',
    theme: {
      primary: '#064e3b',
      secondary: '#065f46',
      accent: '#10b981',
      bg: '#f0fdf4',
      cardBg: '#ffffff',
      uiStyle: 'warm'
    },
    challenges: [
      '회의에서 반대 의견 1번 말해보기',
      '부탁받을 때 "검토 후 말씀드릴게요"라고 시간 끌기',
      '오늘 점심은 오직 내가 먹고 싶은 것으로 제안하기'
    ]
  },
  [DriverType.BE_STRONG]: {
    id: DriverType.BE_STRONG,
    name: 'Be Strong',
    koreanName: '강해져라',
    description: '“약해 보이면 안 된다” - 취약성을 통제하고 혼자서 모든 것을 해결하려는 드라이버입니다.',
    motivation: '취약성 통제, 자율성, 위기 대응',
    strengths: ['침착함', '책임감', '위기 안정화'],
    risks: ['도움 요청 회피', '감정 거리두기', '냉정함'],
    corporateContext: '팀원과의 정서적 교류가 단절되거나, 감당하기 어려운 상황에서도 도움을 청하지 않습니다.',
    symptoms: [
      { context: '장애 대응', dialogue: '“우선 복구부터 하죠.”', case: '표정 변화 없이 위기 수습을 주도한다.' },
      { context: '상태 확인', dialogue: '“괜찮습니다. 처리 가능합니다.”', case: '과부하 상태여도 문제없다고 답한다.' },
      { context: '실수 후', dialogue: '“수정하겠습니다.”', case: '변명은 없지만 감정도 공유하지 않는다.' }
    ],
    allower: 'Be open and express your needs.',
    allowerKorean: '마음을 열어도 된다. 필요를 말해도 괜찮다.',
    feedbackStrategies: [
      '도움 요청을 책임감 있는 ‘리소스 관리’로 정의',
      '객관적 언어뿐 아니라 감정 언어도 수용',
      '혼자 버티지 않도록 정기적 1:1 체크인'
    ],
    color: '#3b82f6',
    icon: 'Shield',
    theme: {
      primary: '#172554',
      secondary: '#1e3a8a',
      accent: '#3b82f6',
      bg: '#eff6ff',
      cardBg: '#ffffff',
      uiStyle: 'grid'
    },
    challenges: [
      '동료에게 사소한 도움 1개 요청하기',
      '오늘 힘들었던 점을 동료에게 솔직히 말하기',
      '모르는 것을 즉시 "모르겠다"고 인정해보기'
    ]
  }
};

export const ASSESSMENT_QUESTIONS = [
  // Be Perfect (완벽하게 해라)
  { id: 1, type: DriverType.BE_PERFECT, text: '보고서나 메일을 보낼 때 사소한 오타도 절대 용납할 수 없다.' },
  { id: 2, type: DriverType.BE_PERFECT, text: '상대방이 모호하게 말하면 정확한 정의와 기준이 무엇인지 꼭 되묻는다.' },
  { id: 3, type: DriverType.BE_PERFECT, text: '업무 초안을 공유하기보다 완벽하게 다듬어진 최종본을 보여주는 것이 안심된다.' },
  { id: 4, type: DriverType.BE_PERFECT, text: '실수를 하면 그것이 내 역량 전체의 부족함처럼 느껴져 괴롭다.' },
  { id: 5, type: DriverType.BE_PERFECT, text: '복잡한 일을 설명할 때 항상 체계적이고 구조화된 방식을 선호한다.' },
  { id: 6, type: DriverType.BE_PERFECT, text: '동료의 작업물을 볼 때도 세부적인 오류가 가장 먼저 눈에 들어온다.' },

  // Hurry Up (서둘러라)
  { id: 7, type: DriverType.HURRY_UP, text: '회의 결론을 빨리 내고 싶어 다른 사람의 말을 자를 때가 있다.' },
  { id: 8, type: DriverType.HURRY_UP, text: '맥락 설명보다는 당장 무엇을 해야 하는지(Action Item)부터 듣고 싶다.' },
  { id: 9, type: DriverType.HURRY_UP, text: '여유가 있는 상황에서도 왠지 모르게 긴급한 톤으로 업무를 처리한다.' },
  { id: 10, type: DriverType.HURRY_UP, text: '업무 중 시계를 자주 확인하며 다음 할 일로 넘어가려 서두른다.' },
  { id: 11, type: DriverType.HURRY_UP, text: '동시에 여러 가지 작업을 처리해야 비로소 효율적이라고 느낀다.' },
  { id: 12, type: DriverType.HURRY_UP, text: '느리게 진행되는 동료와의 작업보다는 나 혼자 빨리 끝내는 게 편하다.' },

  // Try Hard (애를 써라)
  { id: 13, type: DriverType.TRY_HARD, text: '새로운 과제가 주어지면 일단 "해보겠다"며 자원하는 편이다.' },
  { id: 14, type: DriverType.TRY_HARD, text: '업무를 끝내기 직전에 더 좋은 아이디어가 떠올라 과제를 확장하곤 한다.' },
  { id: 15, type: DriverType.TRY_HARD, text: '결과가 어떠하든 내가 이 일에 얼마나 많은 에너지를 썼는지가 중요하다.' },
  { id: 16, type: DriverType.TRY_HARD, text: '단순한 업무보다는 고생해서 얻어야 하는 어려운 과제에 더 흥미를 느낀다.' },
  { id: 17, type: DriverType.TRY_HARD, text: '업무 마무리를 짓는 것보다 새로운 가능성을 탐색하는 과정이 즐겁다.' },
  { id: 18, type: DriverType.TRY_HARD, text: '쉬는 시간에도 무언가 생산적인 시도를 하지 않으면 불안함을 느낀다.' },

  // Please Me (기쁘게 해라)
  { id: 19, type: DriverType.PLEASE_ME, text: '반대 의견을 낼 때 상대방이 기분 나빠할까 봐 매우 조심스럽다.' },
  { id: 20, type: DriverType.PLEASE_ME, text: '내 업무가 밀려 있어도 동료의 부탁을 거절하는 것이 몹시 어렵다.' },
  { id: 21, type: DriverType.PLEASE_ME, text: '회의에서 내 판단을 말하기 전, 다른 사람들의 표정이나 분위기를 먼저 살핀다.' },
  { id: 22, type: DriverType.PLEASE_ME, text: '동료에게 교정 피드백을 받으면 비판이 아니라 나에 대한 실망으로 느껴진다.' },
  { id: 23, type: DriverType.PLEASE_ME, text: '결정권자에게 "이 방향으로 가도 괜찮을까요?"라고 자주 확인을 구한다.' },
  { id: 24, type: DriverType.PLEASE_ME, text: '팀의 조화를 위해 내 개인적인 욕구나 일정은 뒤로 미루는 편이다.' },

  // Be Strong (강해져라)
  { id: 25, type: DriverType.BE_STRONG, text: '위기 상황이 닥칠수록 감정을 배제하고 더 객관적·냉정하게 행동한다.' },
  { id: 26, type: DriverType.BE_STRONG, text: '업무가 과부하 상태여도 동료에게 도움을 요청하는 것은 책임 회피처럼 느껴진다.' },
  { id: 27, type: DriverType.BE_STRONG, text: '힘든 감정을 밖으로 드러내는 것은 프로답지 못한 나약함이라고 생각한다.' },
  { id: 28, type: DriverType.BE_STRONG, text: '문제가 생겼을 때 상황을 객관적으로 분석할 뿐, 정서적 공감은 불필요하다고 믿는다.' },
  { id: 29, type: DriverType.BE_STRONG, text: '누군가 나를 도와주려 하면 고맙기보다 내 영역을 침범당하는 기분이 든다.' },
  { id: 30, type: DriverType.BE_STRONG, text: '심리적으로 고통스러운 상황에서도 묵묵히 버텨내는 것이 당연하다고 생각한다.' }
];

