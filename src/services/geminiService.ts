import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function getDriverAnalysis(scores: Record<string, number>, mode: 'debrief' | 'coach' = 'debrief', userInput?: string) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not configured.');
  }

  const scoresText = Object.entries(scores).map(([name, score]) => `- ${name}: ${score}점`).join('\n');
  
  let prompt = '';
  if (mode === 'debrief') {
    prompt = `
      당신은 진단 결과를 기반으로 하는 전문 AI 코치입니다.
      아래의 '다섯 드라이버' 진단 데이터를 바탕으로 '직장용 워크 디자인 & 디브리핑 보고서'를 작성해 주세요.

      [사용자 진단 결과 (100점 만점)]
      ${scoresText}

      [보고서 구성 가이드]
      1. **종합 결과 분석**: 상위 드라이버들의 상관관계를 분석하여 사용자의 현재 업무 스타일을 정의하십시오.
      2. **강점과 리스크**: 각 드라이버가 업무에서 발휘하는 긍정적 측면과 스트레스 상황에서 발생할 수 있는 리스크를 명확히 기술해 주세요.
      3. **관찰 가능한 징후**: 업무 장면에서 보일 수 있는 말투, 제스처, 업무 태도를 예측하여 적어주세요.
      4. **워크 디자인 제안 (이렇게 해보면 어떨까요?)**: 드라이버를 완화하고 업무 효율을 높일 수 있는 구체적인 행동 변화(챌린지)를 3가지 제안해 주세요.
      5. **허용(Allower) 메시지**: 사용자가 스스로에게 해줄 수 있는 '무조건적 허용 메시지'를 상황과 함께 제시하십시오.

      [톤앤매너]
      - 당신의 어려움을 도와줄 따뜻한 코칭 톤
      - 비낙인(Non-labeling), 행동 중심의 언어 사용
      - 한국어 마크다운 형식
    `;
  } else {
    prompt = `
      당신은 진단 결과를 기반으로 하는 당신의 어려움을 도와줄 AI 코치입니다.
      사용자의 진단 데이터: ${scoresText}
      사용자의 실시간 고민/상황: "${userInput}"

      가장 점수가 높은 주된 드라이버(Dominant Driver)를 기준으로, 사용자의 현재 상황에 대해 '허용 중심 코칭'을 제공해 주세요.

      [코칭 가이드]
      1. **상황 공감**: 사용자가 느끼는 압박에 대해 깊이 공감해 주세요.
      2. **심리적 기제 설명**: 왜 스트레스 상황에서 이런 행동 패턴이 튀어나오는지 부드럽게 설명해 주세요.
      3. **즉각적 조절 전략**: 지금 당장 이 압박에서 벗어나기 위해 시도할 수 있는 '작은 행동 수정(Mini-action)'을 제안하십시오.
      4. **따뜻한 허용 메시지**: 드라이버를 잠재우는 allower 메시지를 건네며 대화를 마무리하십시오.

      [톤앤매너]
      - 친절하고 통찰력 있는 대화체
      - 한국어 마크다운 형식
    `;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    
    return response.text || '';
  } catch (error: any) {
    console.error('Gemini Analysis Error:', error);
    
    const statusCode = error?.status || error?.code || error?.error?.code;
    if (statusCode === 429) {
      throw new Error('현재 AI 서비스 사용량이 많아 응답이 지연되고 있습니다. 잠시 후 다시 시도해 주세요.');
    }
    if (statusCode === 404) {
      throw new Error('요청한 AI 모델을 찾을 수 없거나 접근할 수 없습니다. 모델 설정을 확인해 주세요.');
    }
    throw new Error('분석 중 오류가 발생했습니다. 네트워크 상태를 확인해 주세요.');
  }
}

export async function getTeamAnalysis(teamData: any[]) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not configured.');
  }

  const summary = teamData.map(member => 
    `- ${member.name} (주요 동인: ${member.dominant}): ${Object.entries(member.scores).map(([k, v]) => `${k} ${v}점`).join(', ')}`
  ).join('\n');

  const prompt = `
    당신은 조직 문화 전문가이자 리더십 AI 코치입니다.
    우리 팀원들의 진단 결과는 다음과 같습니다:
    ${summary}

    이 데이터를 종합하여 팀장님을 위한 '팀 리더십 전략 보고서'를 작성해 주세요:
    1. **팀 성향 종합 진단**: 우리 팀이 전체적으로 어떤 드라이버에 의해 움직이고 있는지, 팀의 분위기와 업무 스타일을 정의하세요.
    2. **팀 내 협업 리스크**: 현재 구성원들의 드라이버 조합으로 볼 때 발생할 수 있는 잠재적 갈등이나 병목 현상을 짚어주세요.
    3. **팀장님을 위한 리더십 방향**: 이 팀원들을 효과적으로 이끌기 위해 팀장님이 취해야 할 구체적인 관리 전략 3가지를 제안해 주세요.
    4. **팀 심리적 안전감 강화 방안**: 팀 전체의 드라이버 압박을 낮추고 더 건강한 조직 문화를 만들기 위한 조언을 적어주세요.

    한국어 마크다운 형식으로 작성해 주세요.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    
    return response.text || '';
  } catch (error: any) {
    console.error('Team Analysis Error:', error);
    throw new Error('팀 분석 중 오류가 발생했습니다.');
  }
}

export async function getRelationalAnalysis(leader: any, member: any) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not configured.');
  }

  const prompt = `
    당신은 조직 심리 전문가이자 코칭 전문가입니다.
    아래 두 사람의 '드라이버' 진단 결과를 바탕으로, 팀장이 팀원을 관리할 때의 핵심 포인트와 상호작용 가이드를 작성해 주세요.

    [팀장 정보]
    이름: ${leader.name}
    상세 점수: ${Object.entries(leader.scores).map(([k, v]) => `${k}: ${v}`).join(', ')}

    [팀원 정보]
    이름: ${member.name}
    상세 점수: ${Object.entries(member.scores).map(([k, v]) => `${k}: ${v}`).join(', ')}

    [요청 사항]
    1. **상호작용 스타일 예측**: 두 사람의 드라이버 패턴이 충돌하거나 시너지를 낼 수 있는 지점(예: 속도차이, 기준차이 등)을 분석해 주세요.
    2. **팀장을 위한 관리 포인트**: 팀장이 이 팀원의 드라이버를 억압하지 않으면서 성과를 극대화할 수 있는 소통 방식(Feedback)을 제안해 주세요.
    3. **갈등 예방 조언**: 스트레스 상황에서 두 사람이 보일 수 있는 부정적 패턴과 이를 방지하기 위한 '심리적 안전장치'를 추천해 주세요.

    한국어 마크다운 형식으로 작성해 주세요.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    
    return response.text || '';
  } catch (error: any) {
    console.error('Relational Analysis Error:', error);
    throw new Error('상호 관계 분석 중 오류가 발생했습니다.');
  }
}

