import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, 
  Zap, 
  Flame, 
  Heart, 
  Shield, 
  Info,
  ArrowRight,
  RefreshCw,
  Sparkles,
  Loader2,
  LayoutDashboard,
  MessageSquare,
  Trophy,
  Users,
  Bell,
  Calendar,
  Send,
  ChevronRight,
  Menu,
  X,
  User,
  PieChart,
  FileText
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { 
  ASSESSMENT_QUESTIONS, 
  DRIVER_DEFINITIONS, 
  DriverType 
} from '@/src/constants';
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  Cell
} from 'recharts';
import { getDriverAnalysis, getTeamAnalysis, getRelationalAnalysis } from '@/src/services/geminiService';
import Markdown from 'react-markdown';
import { Download, Plus, Trash2, ArrowRightLeft } from 'lucide-react';

type UserRole = 'admin' | 'leader' | 'user';
type View = 'setup' | 'intro' | 'assessment' | 'dashboard' | 'debrief' | 'coach' | 'challenges' | 'team' | 'admin_dashboard' | 'leader_dashboard';

interface UserProfile {
  name: string;
  team: string;
  role: UserRole;
}

interface TeamResponse {
  name: string;
  team: string;
  dominant: DriverType;
  scores: Record<DriverType, number>;
}

export default function App() {
  const [view, setView] = React.useState<View>('setup');
  const [adminSubView, setAdminSubView] = React.useState<'summary' | 'relation'>('summary');
  const [profile, setProfile] = React.useState<UserProfile>({ name: '', team: '', role: 'user' });
  const [questions, setQuestions] = React.useState<typeof ASSESSMENT_QUESTIONS>([]);
  const [answers, setAnswers] = React.useState<Record<number, number>>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = React.useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  // Initialize questions
  React.useEffect(() => {
    if (view === 'setup' && questions.length === 0) {
      const shuffled = [...ASSESSMENT_QUESTIONS].sort(() => Math.random() - 0.5);
      setQuestions(shuffled);
    }
  }, [view, questions.length]);

  const { results, dominantDriver } = React.useMemo(() => {
    const scores: Record<DriverType, number> = {
      [DriverType.BE_PERFECT]: 0,
      [DriverType.HURRY_UP]: 0,
      [DriverType.TRY_HARD]: 0,
      [DriverType.PLEASE_ME]: 0,
      [DriverType.BE_STRONG]: 0
    };

    // Note: total possible score per driver depends on questions available.
    // In our case, 6 questions * 5 max = 30 max per driver.
    Object.entries(answers).forEach(([qId, score]) => {
      const q = ASSESSMENT_QUESTIONS.find(item => item.id === parseInt(qId));
      if (q) scores[q.type] += score;
    });

    const calculatedResults = Object.entries(scores).map(([type, score]) => ({
      subject: DRIVER_DEFINITIONS[type as DriverType].koreanName,
      fullScore: Math.round((score / 30) * 100), // Normalize 0-30 to 0-100
      type: type as DriverType,
      rawScore: score
    }));

    const isAssessmentComplete = Object.keys(answers).length === 30;
    let dominant: DriverType | null = null;
    
    if (isAssessmentComplete) {
      const sorted = [...calculatedResults].sort((a, b) => b.fullScore - a.fullScore);
      dominant = sorted[0].type;
      
      // Save result for team map
      const teamData: TeamResponse & { id: string; createdAt: string } = {
        id: Math.random().toString(36).substr(2, 9),
        createdAt: new Date().toISOString(),
        name: profile.name,
        team: profile.team,
        dominant: dominant,
        scores: scores
      };
      
      const existing = JSON.parse(localStorage.getItem('driver_responses') || '[]');
      // Accumulate all responses
      localStorage.setItem('driver_responses', JSON.stringify([...existing, teamData]));
    }

    return { results: calculatedResults, dominantDriver: dominant };
  }, [answers, profile.name, profile.team]);

  const handleAnswer = (score: number) => {
    const questionId = questions[currentQuestionIndex].id;
    setAnswers(prev => ({ ...prev, [questionId]: score }));
    
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setView('dashboard');
    }
  };

  const reset = () => {
    setAnswers({});
    setCurrentQuestionIndex(0);
    setQuestions([]);
    setView('intro');
  };

  const activeTheme = dominantDriver ? DRIVER_DEFINITIONS[dominantDriver].theme : {
    primary: '#141414',
    secondary: '#5A5A40',
    accent: '#5A5A40',
    bg: '#F5F5F0',
    cardBg: '#ffffff',
    uiStyle: 'grid' as const
  };

  return (
    <div 
      className="min-h-screen transition-colors duration-700 flex flex-col md:flex-row overflow-hidden shadow-2xl rounded-[3rem] m-2 md:m-4 border border-black/5" 
      style={{ backgroundColor: activeTheme.bg, color: activeTheme.primary }}
    >
      {/* Mobile Header */}
      <div className="md:hidden p-4 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-black/5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-black flex items-center justify-center text-white font-bold">D</div>
          <span className="font-bold tracking-tight">DriverBalance</span>
        </div>
        <button onClick={() => setIsSidebarOpen(true)} className="p-2">
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Sidebar Navigation */}
      <AnimatePresence>
        {(isSidebarOpen || window.innerWidth >= 768) && (
          <motion.nav 
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            className={cn(
              "fixed inset-0 z-[60] bg-white border-r border-black/5 w-64 p-6 flex flex-col md:relative md:translate-x-0 md:bg-transparent transition-all",
              !isSidebarOpen && "hidden md:flex",
              view === 'setup' && "pointer-events-none opacity-20"
            )}
          >
            <div className="flex justify-between items-center mb-12">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-black flex items-center justify-center text-white font-bold text-xl">D</div>
                <div className="flex flex-col">
                  <span className="font-bold text-lg leading-none">Driver</span>
                  <span className="text-[10px] uppercase tracking-widest opacity-40 font-bold">Coach Agent</span>
                </div>
              </div>
              <button className="md:hidden" onClick={() => setIsSidebarOpen(false)}>
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 space-y-2">
              {profile.role === 'admin' ? (
                <>
                  <NavItem icon={LayoutDashboard} label="관리자 대시보드" active={view === 'admin_dashboard' && adminSubView === 'summary'} onClick={() => { setView('admin_dashboard'); setAdminSubView('summary'); setIsSidebarOpen(false); }} />
                  <NavItem icon={ArrowRightLeft} label="관계 분석" active={view === 'admin_dashboard' && adminSubView === 'relation'} onClick={() => { setView('admin_dashboard'); setAdminSubView('relation'); setIsSidebarOpen(false); }} />
                </>
              ) : profile.role === 'leader' ? (
                <>
                  <NavItem icon={LayoutDashboard} label="진단 개요" active={view === 'dashboard'} onClick={() => { setView('dashboard'); setIsSidebarOpen(false); }} disabled={!dominantDriver} />
                  <NavItem icon={Users} label="팀 마인드 맵" active={view === 'team'} onClick={() => { setView('team'); setIsSidebarOpen(false); }} disabled={!dominantDriver} />
                  <NavItem icon={Sparkles} label="팀 리더십 가이드" active={view === 'leader_dashboard'} onClick={() => { setView('leader_dashboard'); setIsSidebarOpen(false); }} disabled={!dominantDriver} />
                  <NavItem icon={Bell} label="팀원 모니터링" active={view === 'leader_dashboard'} onClick={() => { setView('leader_dashboard'); setIsSidebarOpen(false); }} disabled={!dominantDriver} />
                </>
              ) : (
                <>
                  <NavItem icon={LayoutDashboard} label="대시보드" active={view === 'dashboard'} onClick={() => { setView('dashboard'); setIsSidebarOpen(false); }} disabled={!dominantDriver} />
                  <NavItem icon={FileText} label="진단 결과 디브리핑" active={view === 'debrief'} onClick={() => { setView('debrief'); setIsSidebarOpen(false); }} disabled={!dominantDriver} />
                  <NavItem icon={MessageSquare} label="AI 코치" active={view === 'coach'} onClick={() => { setView('coach'); setIsSidebarOpen(false); }} disabled={!dominantDriver} />
                  <NavItem icon={Trophy} label="드라이버 챌린지" active={view === 'challenges'} onClick={() => { setView('challenges'); setIsSidebarOpen(false); }} disabled={!dominantDriver} />
                  <NavItem icon={Users} label="팀 마인드 맵" active={view === 'team'} onClick={() => { setView('team'); setIsSidebarOpen(false); }} disabled={!dominantDriver} />
                </>
              )}
            </div>

            <div className="pt-6 border-t border-black/5 space-y-4">
              <div className="px-4 py-2 bg-white/50 rounded-xl">
                 <p className="text-[10px] font-bold opacity-30 uppercase tracking-widest">Active Hunter</p>
                 <p className="text-sm font-bold truncate">{profile.name || 'Anonymous'}</p>
                 <p className="text-[10px] opacity-40">{profile.team || 'No Team'}</p>
              </div>
              <button 
                onClick={reset}
                className="w-full flex items-center gap-3 p-3 rounded-xl text-sm font-bold opacity-40 hover:opacity-100 hover:bg-black/5 transition-all"
              >
                <RefreshCw className="w-4 h-4" /> 리셋하기
              </button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto font-sans relative">
        <div className="max-w-5xl mx-auto px-6 py-8 md:py-16">
          <AnimatePresence mode="wait">
            {view === 'setup' && (
              <AdminSetup 
                onComplete={(p) => { 
                  setProfile(p); 
                  if (p.role === 'admin') {
                    setView('admin_dashboard');
                    setIsSidebarOpen(false);
                  } else {
                    setView('intro'); 
                  }
                }} 
              />
            )}
            {view === 'intro' && <Intro profile={profile} onStart={() => setView('assessment')} />}
            {view === 'assessment' && (
              <Assessment 
                currentIdx={currentQuestionIndex} 
                total={questions.length}
                question={questions[currentQuestionIndex]}
                onAnswer={handleAnswer}
              />
            )}
            {view === 'dashboard' && <Dashboard results={results} dominant={dominantDriver!} />}
            {view === 'debrief' && <Debriefing results={results} dominant={dominantDriver!} name={profile.name} />}
            {view === 'coach' && <Coach dominant={dominantDriver!} results={results} />}
            {view === 'challenges' && <Challenges dominant={dominantDriver!} />}
            {view === 'team' && <TeamMap profile={profile} results={results} />}
            {view === 'admin_dashboard' && <AdminDashboard subView={adminSubView} onExit={() => setView('setup')} />}
            {view === 'leader_dashboard' && <LeaderDashboard profile={profile} teamResponses={JSON.parse(localStorage.getItem('driver_responses') || '[]')} />}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function NavItem({ icon: Icon, label, active, onClick, disabled }: any) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "w-full flex items-center gap-4 p-4 rounded-[1.25rem] transition-all text-left group relative",
        disabled ? "opacity-20 cursor-not-allowed" : "hover:bg-white hover:shadow-sm",
        active ? "bg-white shadow-md text-black" : "text-black/40"
      )}
    >
      <Icon className={cn("w-5 h-5", active ? "text-black" : "group-hover:text-black")} />
      <span className={cn("font-bold text-sm", active ? "opacity-100" : "opacity-80")}>{label}</span>
      {active && <motion.div layoutId="nav-active" className="absolute left-0 w-1 h-6 bg-black rounded-full" />}
    </button>
  );
}

function AdminSetup({ onComplete }: { onComplete: (p: UserProfile) => void }) {
  const [profile, setProfile] = React.useState<UserProfile>({ name: '', team: '', role: 'user' });

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-md mx-auto py-20 space-y-12"
    >
      <div className="text-center space-y-4">
        <div className="w-20 h-20 bg-black text-white rounded-3xl mx-auto flex items-center justify-center text-3xl font-bold shadow-xl rotate-3">D</div>
        <h1 className="text-3xl font-display font-black tracking-tight">사용자 역할 설정</h1>
        <p className="opacity-50 text-sm">진단을 진행하기 전, 당신의 역할을 선택해 주세요.</p>
      </div>

      <div className="bg-white p-8 rounded-[2.5rem] border border-black/5 shadow-xl space-y-6">
        <div className="space-y-4">
          <label className="text-[10px] font-black uppercase tracking-widest opacity-30 ml-2">역할 선택</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'user', label: '학습자', icon: User },
              { id: 'leader', label: '팀장', icon: Users },
              { id: 'admin', label: '관리자', icon: Shield }
            ].map((r) => (
              <button
                key={`role-${r.id}`}
                onClick={() => setProfile(prev => ({ ...prev, role: r.id as UserRole }))}
                className={cn(
                  "flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all",
                  profile.role === r.id ? "bg-black text-white border-black" : "bg-gray-50 border-transparent opacity-60 hover:opacity-100"
                )}
              >
                <r.icon className="w-5 h-5" />
                <span className="text-[10px] font-bold">{r.label}</span>
              </button>
            ))}
          </div>
        </div>

        {profile.role !== 'admin' && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="space-y-6"
          >
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest opacity-30 ml-2">사용자 이름</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 opacity-30" />
                <input 
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="이름을 입력하세요"
                  className="w-full bg-[#F5F5F0] p-4 pl-12 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black/5 transition-all font-bold"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest opacity-30 ml-2">소속 팀/부서</label>
              <div className="relative">
                <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 opacity-30" />
                <input 
                  type="text"
                  value={profile.team}
                  onChange={(e) => setProfile(prev => ({ ...prev, team: e.target.value }))}
                  placeholder="팀명을 입력하세요 (예: 전략기획팀)"
                  className="w-full bg-[#F5F5F0] p-4 pl-12 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black/5 transition-all font-bold"
                />
              </div>
            </div>
          </motion.div>
        )}

        {profile.role === 'admin' && (
          <div className="p-6 bg-gray-50 rounded-2xl border border-black/5 text-center space-y-2">
            <Shield className="w-6 h-6 mx-auto opacity-20" />
            <p className="text-xs font-bold opacity-40">관리자 권한으로 접속합니다.<br />별도의 개인정보 입력이 필요하지 않습니다.</p>
          </div>
        )}

        <button 
          onClick={() => {
            const finalProfile = profile.role === 'admin' 
              ? { ...profile, name: profile.name || '시스템 관리자', team: profile.team || '관리' }
              : profile;
            onComplete(finalProfile);
          }}
          disabled={profile.role !== 'admin' && (!profile.name || !profile.team)}
          className="w-full py-5 bg-black text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-20"
        >
          저장 후 시작하기
        </button>
      </div>
    </motion.div>
  );
}

function Intro({ profile, onStart }: { profile: UserProfile, onStart: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      className="space-y-16"
    >
      <div className="space-y-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full text-[10px] font-black uppercase tracking-widest border border-black/5 shadow-sm">
          <Sparkles className="w-3 h-3" /> Professional Corporate Edition
        </div>
        <h1 className="text-6xl md:text-9xl font-display font-black tracking-tighter leading-none">
          Work <br /> Design <span className="opacity-20">&amp;</span> <br /> Coaching
        </h1>
        <p className="text-xl md:text-2xl font-light opacity-60 max-w-xl leading-relaxed">
          반갑습니다 <span className="font-bold text-black border-b-2 border-black/10">{profile.name}</span>님, <br />
          당신의 마인드셋을 워크 디자인 관점에서 분석합니다.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button 
          onClick={onStart}
          className="bg-black text-white p-8 rounded-[3rem] flex flex-col justify-between items-start h-64 group hover:scale-[1.02] transition-transform"
        >
          <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center">
            <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
          </div>
          <div className="text-left">
            <h3 className="text-2xl font-bold mb-2">진단 스캔</h3>
            <p className="text-sm opacity-50">30개의 직관적 질문으로 <br /> 주된 드라이버를 판별합니다.</p>
          </div>
        </button>
        <div className="p-8 border border-black/5 bg-white/50 rounded-[3rem] flex flex-col justify-end space-y-4">
                <div className="flex -space-x-4">
                  {[1,2,3,4,5].map(i => (
                    <div key={`avatar-stack-${i}`} className="w-10 h-10 rounded-full border-2 border-white bg-gray-200" />
                  ))}
                  <div className="w-10 h-10 rounded-full border-2 border-white bg-black flex items-center justify-center text-[10px] text-white font-bold opacity-80">+1.2k</div>
                </div>
          <p className="text-xs font-bold opacity-30 uppercase tracking-widest">실시간 코칭 진행 중인 기업인들</p>
        </div>
      </div>
    </motion.div>
  );
}

function Assessment({ currentIdx, total, question, onAnswer }: any) {
  const progress = ((currentIdx + 1) / total) * 100;

  if (!question) return null;

  return (
    <div className="space-y-16 py-12">
      <div className="space-y-4">
        <div className="flex justify-between items-end">
          <h2 className="text-xs font-black uppercase tracking-[0.3em] opacity-30">Self Assessment (Total 30)</h2>
          <span className="text-sm font-bold opacity-40">{currentIdx + 1} / {total}</span>
        </div>
        <div className="h-1.5 w-full bg-black/5 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-black" 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <motion.div 
        key={question.id}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-20"
      >
        <h3 className="text-3xl md:text-5xl font-medium tracking-tight leading-tight md:max-w-3xl">
          {question.text}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((score) => (
            <button
              key={score}
              onClick={() => onAnswer(score)}
              className="p-8 rounded-[2.5rem] bg-white border border-black/5 hover:border-black hover:bg-black hover:text-white transition-all text-center group"
            >
              <div className="text-4xl font-bold mb-2 group-hover:scale-125 transition-transform">{score}</div>
              <div className="text-[10px] font-black uppercase tracking-widest opacity-30 group-hover:opacity-100">
                {score === 1 ? '전혀 아님' : score === 5 ? '매우 그러함' : score === 3 ? '보통' : ''}
              </div>
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

function Dashboard({ results, dominant }: { results: any[], dominant: DriverType }) {
  const info = DRIVER_DEFINITIONS[dominant];
  if (!info) return null;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-12"
    >
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
             <div className="p-3 bg-white rounded-2xl shadow-sm border border-black/5">
                <DriverIcon name={info.icon} className="w-6 h-6" sx={{ color: info.color }} />
             </div>
             <h2 className="text-5xl font-display font-black tracking-tighter">My Driver Metrics</h2>
          </div>
          <p className="text-xl font-light opacity-60">
            당신을 추동하는 핵심 동력과 심리적 기제를 시각화했습니다.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-[3rem] p-10 border border-black/5 shadow-sm space-y-8">
          <div className="flex justify-between items-center px-4">
            <h3 className="text-sm font-black uppercase tracking-widest opacity-30">Distribution Analysis</h3>
            <PieChart className="w-5 h-5 opacity-20" />
          </div>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={results}>
                <PolarGrid stroke="#000" strokeOpacity={0.05} />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 13, fontWeight: 700, fill: '#000', opacity: 0.4 }} />
                <Radar name="Driver" dataKey="fullScore" stroke="#141414" fill="#141414" fillOpacity={0.1} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div 
          className="bg-black text-white rounded-[3rem] p-10 flex flex-col justify-between space-y-8 shadow-2xl relative overflow-hidden"
          style={{ backgroundColor: info.theme.primary }}
        >
          <div className="space-y-4 relative z-10">
            <div className="inline-flex gap-2 items-center text-[10px] font-black uppercase tracking-widest opacity-40">
               <Trophy className="w-3 h-3" /> Primary Driver
            </div>
            <h3 className="text-4xl font-display font-black leading-none">{info.koreanName}</h3>
            <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-md">
              <p className="text-xs font-black uppercase tracking-widest opacity-40 mb-2">Psychological Motive</p>
              <p className="text-sm font-bold">{info.motivation}</p>
            </div>
            <p className="text-2xl font-display italic opacity-80 leading-tight">
              "{info.allowerKorean}"
            </p>
          </div>
          
          <div className="grid grid-cols-2 gap-4 relative z-10">
            <div className="space-y-2">
              <span className="text-[10px] font-black uppercase tracking-widest opacity-30">Core Strengths</span>
              <div className="flex flex-wrap gap-1">
                {info.strengths.map(s => <span key={`strength-${s}`} className="text-[10px] bg-white/10 px-2 py-0.5 rounded-full">{s}</span>)}
              </div>
            </div>
            <div className="space-y-2">
              <span className="text-[10px] font-black uppercase tracking-widest opacity-30">Key Risks</span>
              <div className="flex flex-wrap gap-1">
                {info.risks.map(r => <span key={`risk-${r}`} className="text-[10px] bg-red-400/20 text-red-100 px-2 py-0.5 rounded-full">{r}</span>)}
              </div>
            </div>
          </div>

          <div className="absolute bottom-0 right-0 p-8 opacity-10 blur-sm transform translate-x-1/3 translate-y-1/3">
             <DriverIcon name={info.icon} className="w-48 h-48" />
          </div>
        </div>
      </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {results.map((item) => {
            const d = DRIVER_DEFINITIONS[item.type];
            return (
              <motion.div 
                key={`stat-bar-${item.type}`} 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 bg-white rounded-[2rem] border border-black/5 space-y-4"
              >
                  <div className="flex justify-between items-center text-black">
                    <DriverIcon name={d.icon} className="w-4 h-4 opacity-40" />
                    <span className="text-[10px] font-black">{item.fullScore}%</span>
                </div>
                <h4 className="font-bold text-sm">{d.koreanName}</h4>
                <div className="h-1 w-full bg-black/5 rounded-full">
                    <div className="h-full bg-black rounded-full" style={{ width: `${item.fullScore}%`, opacity: 0.1 + (item.fullScore / 100) }} />
                </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

function Debriefing({ results, dominant, name }: { results: any[], dominant: DriverType, name: string }) {
  const [analysis, setAnalysis] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const info = DRIVER_DEFINITIONS[dominant];

  React.useEffect(() => {
    const fetchDebrief = async () => {
      setLoading(true);
      try {
        const scores: Record<string, number> = {};
        results.forEach(r => scores[r.subject] = r.fullScore);
        const report = await getDriverAnalysis(scores, 'debrief');
        setAnalysis(report);
      } catch (err: any) {
        setError(err.message || '리포트를 생성하는 중 오류가 발생했습니다.');
      } finally {
        setLoading(false);
      }
    };
    if (!analysis) fetchDebrief();
  }, [results, analysis]);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-4xl mx-auto space-y-12 pb-20"
    >
      <div className="text-center space-y-4">
        <h2 className="text-5xl font-display font-black tracking-tight">Diagnosis Debriefing</h2>
        <p className="opacity-50 text-xl font-light italic">"{info.koreanName}"를 중심으로 본 당신의 워크 스타일</p>
      </div>

      {loading ? (
        <div className="h-80 flex flex-col items-center justify-center gap-4 bg-white rounded-[3rem] border border-black/5 shadow-sm">
           <Loader2 className="w-10 h-10 animate-spin opacity-20" />
           <p className="text-sm font-bold opacity-30 animate-pulse">심리 통계 엔진이 개인 맞춤 보고서를 생성하고 있습니다...</p>
        </div>
      ) : analysis ? (
        <div className="space-y-12">
          {/* Main Analysis Card */}
          <div className="prose prose-stone max-w-none bg-white p-10 md:p-16 rounded-[4rem] border border-black/10 shadow-2xl overflow-hidden relative">
             <div className="absolute top-0 right-0 p-10 opacity-5">
                <FileText className="w-40 h-40" />
             </div>
             <div className="markdown-body font-sans text-lg leading-relaxed relative z-10">
                <Markdown>{analysis}</Markdown>
             </div>
          </div>

          {/* Behavior Symptoms Section */}
          <div className="space-y-6">
            <h3 className="text-2xl font-bold flex items-center gap-3 px-6">
              <Zap className="w-6 h-6 text-yellow-500" /> 업무 장면 행동 징후
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {info.symptoms.map((s, i) => (
                <div key={`symptom-${i}`} className="p-8 bg-white border border-black/5 rounded-[2.5rem] space-y-4 hover:shadow-lg transition-all">
                  <div className="text-[10px] font-black uppercase tracking-widest opacity-30">{s.context}</div>
                  <blockquote className="text-sm font-bold italic leading-relaxed">"{s.dialogue}"</blockquote>
                  <p className="text-xs opacity-50">{s.case}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Allower & Feedback Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-10 bg-[#141414] text-white rounded-[3rem] space-y-8">
              <h3 className="text-2xl font-bold flex items-center gap-3">
                <Sparkles className="w-6 h-6 text-yellow-400" /> 허용 메시지 (Allowers)
              </h3>
              <p className="text-sm opacity-60 font-light">드라이버는 "조건부 자기 규칙(OK if)"입니다. 이를 깨기 위한 무조건적 허용이 필요합니다.</p>
              <div className="space-y-4">
                <div className="p-6 bg-white/5 rounded-2xl border border-white/10 border-l-4 border-l-yellow-400">
                  <p className="text-lg font-display italic">"{info.allowerKorean}"</p>
                </div>
              </div>
            </div>

            <div className="p-10 bg-white rounded-[3rem] border border-black/5 space-y-8">
              <h3 className="text-2xl font-bold flex items-center gap-3">
                <Users className="w-6 h-6 opacity-40" /> 매니저 피드백 가이드
              </h3>
              <div className="space-y-4">
                {info.feedbackStrategies.map((s, i) => (
                  <div key={`feedback-${i}`} className="flex gap-4 items-start">
                    <div className="w-5 h-5 rounded-full bg-black/5 flex items-center justify-center text-[10px] font-bold mt-1">{i+1}</div>
                    <p className="text-sm font-medium leading-snug">{s}</p>
                  </div>
                ))}
              </div>
              <div className="p-4 bg-gray-50 rounded-2xl text-[10px] font-bold opacity-40 uppercase tracking-widest text-center">
                Team Leader Coaching Tip
              </div>
            </div>
          </div>

          {/* Quick Challenges */}
          <div className="p-10 bg-black text-white rounded-[3rem] space-y-8">
            <h3 className="text-2xl font-bold flex items-center gap-3">
              <Trophy className="w-6 h-6 text-yellow-400" /> 드라이버 완화 챌린지
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {info.challenges.map((c, i) => (
                <div key={`challenge-${i}`} className="p-6 bg-white/5 rounded-2xl border border-white/10 space-y-4">
                   <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold">{i+1}</div>
                   <p className="text-sm font-medium leading-snug">{c}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center p-20 bg-red-50 rounded-[3rem] text-red-500 font-bold">{error}</div>
      )}
    </motion.div>
  );
}

function Coach({ dominant, results }: { dominant: DriverType, results: any[] }) {
  const [input, setInput] = React.useState('');
  const [chat, setChat] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(false);

  const info = DRIVER_DEFINITIONS[dominant];
  if (!info) return null;

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg = input;
    setInput('');
    setChat(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const scores: Record<string, number> = {};
      results.forEach(r => scores[r.subject] = r.fullScore);
      
      const analysis = await getDriverAnalysis(scores, 'coach', userMsg);
      setChat(prev => [...prev, { role: 'ai', text: analysis }]);
    } catch (err: any) {
      setChat(prev => [...prev, { role: 'ai', text: err.message || '죄송합니다. 코칭 세션을 연결하는 중 오류가 발생했습니다.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto space-y-8"
    >
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-display font-black tracking-tight">Driver Focus Coaching</h2>
        <div className="flex items-center justify-center gap-3">
          <div className="px-4 py-1.5 bg-black text-white rounded-full text-[10px] font-black uppercase tracking-widest" style={{ backgroundColor: info.theme.primary }}>
            {info.koreanName} Focus
          </div>
        </div>
        <p className="opacity-50 text-sm">가장 활성화된 드라이버 패턴을 기반으로 맞춤 상담을 제공합니다.</p>
      </div>

      <div className="bg-white rounded-[3rem] border border-black/5 p-8 min-h-[500px] flex flex-col shadow-xl">
        <div className="flex-1 space-y-6 overflow-y-auto mb-8 max-h-[550px] pr-4 scrollbar-hide py-4">
          {chat.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center p-12 space-y-6">
               <div className="w-16 h-16 bg-black/5 rounded-3xl flex items-center justify-center opacity-20">
                  <MessageSquare className="w-8 h-8" />
               </div>
               <p className="text-sm opacity-30 italic leading-relaxed">
                  "현재 어떤 상황에서 압박감을 느끼시나요? <br />
                  업무 마감, 팀원과의 소통, 사소한 실수 등 <br /> 
                  당신을 힘들게 하는 상황을 자유롭게 말씀해 주세요."
               </p>
            </div>
          )}
          {chat.map((msg, i) => (
            <div key={`chat-msg-${i}`} className={cn("flex", msg.role === 'user' ? "justify-end" : "justify-start")}>
              <div className={cn(
                "p-8 rounded-[2.5rem] max-w-[90%] text-[15px] leading-relaxed shadow-sm",
                msg.role === 'user' ? "bg-black text-white rounded-tr-sm" : "bg-[#F5F5F0] text-black rounded-tl-sm markdown-body prose prose-stone"
              )}>
                {msg.role === 'ai' ? <Markdown>{msg.text}</Markdown> : msg.text}
              </div>
            </div>
          ))}
          {loading && (
             <div className="flex justify-start">
               <div className="bg-white border border-black/5 p-8 rounded-[2.5rem] rounded-tl-sm flex items-center gap-3 shadow-sm">
                 <Loader2 className="w-5 h-5 animate-spin opacity-40 text-black" />
                 <span className="text-xs font-bold opacity-40">AI 코치가 당신의 드라이버를 분석 중입니다...</span>
               </div>
             </div>
          )}
        </div>

        <div className="relative group">
          <input 
            type="text" 
            value={input}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            onChange={(e) => setInput(e.target.value)}
            placeholder="코치에게 말을 걸어보세요..."
            className="w-full bg-[#F5F5F0] border border-black/5 p-6 rounded-3xl pr-20 focus:outline-none focus:ring-4 focus:ring-black/5 transition-all text-sm font-medium"
          />
          <button 
            onClick={handleSend}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-4 bg-black text-white rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-lg"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function Challenges({ dominant }: { dominant: DriverType }) {
  const info = DRIVER_DEFINITIONS[dominant];
  if (!info) return null;
  
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-12"
    >
      <div className="space-y-4">
        <h2 className="text-4xl font-display font-black tracking-tight">Driver Challenge</h2>
        <p className="opacity-50">자율적인 워킹 디자인을 위한 행동 수정 미션</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {info.challenges.map((challenge, i) => (
          <div key={`challenge-card-${i}`} className="group p-10 bg-white rounded-[3.5rem] border border-black/5 hover:border-black transition-all space-y-8 flex flex-col justify-between shadow-sm relative overflow-hidden">
            <div className="space-y-6 relative z-10">
              <div className="w-14 h-14 bg-black/5 rounded-3xl flex items-center justify-center font-black text-2xl group-hover:bg-black group-hover:text-white transition-colors">
                {String(i+1).padStart(2, '0')}
              </div>
              <h4 className="text-xl font-bold leading-tight">{challenge}</h4>
            </div>
            <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest opacity-30 hover:opacity-100 transition-opacity">
              미션 시작하기 <ChevronRight className="w-3 h-3 text-black" />
            </button>
            <div className="absolute top-0 right-0 p-8 opacity-[0.02] rotate-12 group-hover:scale-150 transition-transform">
               <Trophy className="w-32 h-32" />
            </div>
          </div>
        ))}
      </div>

      <div className="p-12 md:p-20 bg-black text-white rounded-[4rem] relative overflow-hidden group">
         <div className="max-w-2xl space-y-8 relative z-10">
            <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center">
               <Info className="w-6 h-6" />
            </div>
            <h3 className="text-4xl font-display font-black">Why Challenges?</h3>
            <p className="text-xl opacity-60 leading-relaxed font-light">
               기업 현장의 반복적인 관성은 우리의 드라이버를 더욱 견고하게 만듭니다. <br />
               작은 미션을 통해 '완벽하지 않아도 큰 일이 나지 않는다'는 사실을 뇌가 직접 경험하게 하는 것이 워크 디자인의 핵심입니다.
            </p>
         </div>
         <div className="absolute top-0 right-0 p-12 opacity-5 translate-x-1/4 -translate-y-1/4">
            <Trophy className="w-96 h-96 rotate-12" />
         </div>
      </div>
    </motion.div>
  );
}

function TeamMap({ profile, results }: { profile: UserProfile, results: any[] }) {
  const [teamResponses, setTeamResponses] = React.useState<TeamResponse[]>([]);

  React.useEffect(() => {
    const raw = localStorage.getItem('driver_responses');
    if (raw) {
      const data: TeamResponse[] = JSON.parse(raw);
      // Filter by user's team
      setTeamResponses(data.filter(r => r.team === profile.team));
    }
  }, [profile.team]);

  const aggregate = React.useMemo(() => {
    const counts: Record<string, number> = {
      [DriverType.BE_PERFECT]: 0,
      [DriverType.HURRY_UP]: 0,
      [DriverType.TRY_HARD]: 0,
      [DriverType.PLEASE_ME]: 0,
      [DriverType.BE_STRONG]: 0
    };

    if (teamResponses.length === 0) return [];

    teamResponses.forEach(r => {
      counts[r.dominant]++;
    });

    return Object.entries(counts).map(([type, count]) => ({
      name: DRIVER_DEFINITIONS[type as DriverType].koreanName,
      count: count,
      color: DRIVER_DEFINITIONS[type as DriverType].color,
      type: type as DriverType
    })).filter(d => d.count > 0);
  }, [teamResponses]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-16"
    >
      <div className="flex flex-col md:flex-row justify-between items-end gap-6">
        <div className="space-y-4">
          <h2 className="text-5xl font-display font-black tracking-tight">Team Mind Map</h2>
          <p className="opacity-50 text-xl font-light">
            동일 소속 <span className="font-bold text-black border-b-2 border-black/10">"{profile.team}"</span> 동료들의 성향 분석
          </p>
        </div>
        <div className="flex items-center gap-3 p-3 bg-white rounded-3xl border border-black/5 shadow-sm px-8">
            <Users className="w-5 h-5 opacity-40" />
            <span className="text-sm font-black uppercase tracking-widest opacity-60">
              {teamResponses.length} Members Participated
            </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="bg-white p-12 rounded-[4rem] border border-black/5 shadow-2xl space-y-10">
          <h3 className="text-[10px] font-black uppercase tracking-widest opacity-30 text-center">Team dominant distribution</h3>
          {aggregate.length > 0 ? (
            <div className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={aggregate} layout="vertical">
                  <XAxis type="number" hide />
                  <Bar dataKey="count" radius={[0, 20, 20, 0]} barSize={50}>
                      {aggregate.map((entry) => (
                        <Cell key={`team-chart-cell-${entry.type}`} fill={entry.color} fillOpacity={0.6} />
                      ))}
                  </Bar>
                  <Tooltip cursor={{fill: 'transparent'}} content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white p-4 rounded-2xl shadow-xl border border-black/5 font-bold text-xs">
                          {payload[0].payload.name}: {payload[0].value}명
                        </div>
                      );
                    }
                    return null;
                  }} />
                </BarChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap justify-center gap-4 mt-8">
                  {aggregate.map(a => (
                    <div key={`aggregate-legend-${a.type}`} className="flex items-center gap-2">
                       <div className="w-2 h-2 rounded-full" style={{ backgroundColor: a.color }} />
                       <span className="text-[10px] font-black opacity-40 uppercase tracking-tighter">{a.name} ({a.count})</span>
                    </div>
                  ))}
              </div>
            </div>
          ) : (
            <div className="h-[350px] flex items-center justify-center text-center p-12 opacity-30 text-sm italic">
               아직 이 팀에서 참여한 동료가 없습니다. <br /> 동료들에게 진단을 공유해 보세요.
            </div>
          )}
        </div>

        <div className="space-y-6">
          <h3 className="text-sm font-black uppercase tracking-widest opacity-30 px-4">Team Collaboration Blueprint</h3>
          <div className="space-y-4">
             {aggregate.length > 0 ? aggregate.map((a) => (
               <div key={`team-blueprint-${a.type}`} className="p-8 bg-white rounded-[2.5rem] border border-black/5 hover:border-black/20 transition-all space-y-3 group">
                   <h4 className="font-black text-lg flex items-center gap-3">
                     <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: a.color }} />
                     {a.name} 비율이 높은 경우
                   </h4>
                   <p className="text-sm opacity-50 leading-relaxed font-light">
                      {a.type === DriverType.BE_PERFECT && "품질 관리는 뛰어나 지만 결정이 늦어질 수 있습니다. 팀 차원에서 '실행 후 수정' 원칙을 명문화하는 것이 좋습니다."}
                      {a.type === DriverType.HURRY_UP && "전개 속도는 빠르나 공유 누락이 생길 수 있습니다. 킥오프 미팅 시 10분간의 충분한 배경 설명 세션을 가지세요."}
                      {a.type === DriverType.PLEASE_ME && "결속력은 강하나 쓴소리가 부족할 수 있습니다. 익명 건의함이나 '악마의 변호인' 역할을 세션마다 지정해 보세요."}
                      {a.type === DriverType.BE_STRONG && "독립적 수행은 강하나 병목 현상이 발생해도 알리지 않을 수 있습니다. 정기적인 1:1 체크인 시 심리적 안전감을 확인하세요."}
                      {a.type === DriverType.TRY_HARD && "활동성은 높으나 실질적 성과 연결이 약할 수 있습니다. 주간 회의 시 'Done' 리스트를 명확히 정의하세요."}
                   </p>
               </div>
             )) : (
              <div className="p-12 border-2 border-dashed border-black/5 rounded-[3rem] text-center opacity-20">
                 데이터가 쌓이면 협업 가이드가 오픈됩니다.
              </div>
             )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function AdminDashboard({ subView, onExit }: { subView: 'summary' | 'relation', onExit: () => void }) {
  const [responses, setResponses] = React.useState<TeamResponse[]>([]);
  const [selectedUser, setSelectedUser] = React.useState<TeamResponse | null>(null);
  const [targets, setTargets] = React.useState<{ name: string; team: string }[]>([]);
  const [newTarget, setNewTarget] = React.useState({ name: '', team: '' });
  const [relationalModal, setRelationalModal] = React.useState<{ leader: TeamResponse | null; member: TeamResponse | null }>({ leader: null, member: null });
  const [relationalResult, setRelationalResult] = React.useState<string | null>(null);
  const [analyzingRelational, setAnalyzingRelational] = React.useState(false);

  const loadData = () => {
    const data = JSON.parse(localStorage.getItem('driver_responses') || '[]');
    const targetData = JSON.parse(localStorage.getItem('target_respondents') || '[]');
    setResponses(data);
    setTargets(targetData);
  };

  React.useEffect(() => {
    loadData();
    // Listen for storage changes in other tabs
    window.addEventListener('storage', loadData);
    return () => window.removeEventListener('storage', loadData);
  }, []);

  const resetData = () => {
    if (confirm('모든 진단 데이터와 응답 대상 설정을 초기화하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
      try {
        localStorage.removeItem('driver_responses');
        localStorage.removeItem('target_respondents');
        setResponses([]);
        setTargets([]);
        setSelectedUser(null);
        setRelationalResult(null);
        // Force state update by triggering a dummy storage event if needed (optional)
        alert('데이터가 초기화되었습니다.');
      } catch (err) {
        console.error('Reset failed:', err);
        alert('초기화 중 오류가 발생했습니다.');
      }
    }
  };

  const addTarget = () => {
    if (!newTarget.name || !newTarget.team) return;
    const updated = [...targets, newTarget];
    setTargets(updated);
    localStorage.setItem('target_respondents', JSON.stringify(updated));
    setNewTarget({ name: '', team: '' });
  };

  const removeTarget = (index: number) => {
    const updated = targets.filter((_, i) => i !== index);
    setTargets(updated);
    localStorage.setItem('target_respondents', JSON.stringify(updated));
  };

  const downloadData = () => {
    if (responses.length === 0) {
      alert('다운로드할 데이터가 없습니다.');
      return;
    }
    const headers = ['이름', '팀', '진단일시', '주요 드라이버', '완벽해라', '서둘러라', '애를써라', '기쁘게해라', '강해져라'];
    const rows = responses.map((r: any) => [
      r.name,
      r.team,
      r.createdAt ? new Date(r.createdAt).toLocaleString() : '-',
      DRIVER_DEFINITIONS[r.dominant].koreanName,
      r.scores[DriverType.BE_PERFECT],
      r.scores[DriverType.HURRY_UP],
      r.scores[DriverType.TRY_HARD],
      r.scores[DriverType.PLEASE_ME],
      r.scores[DriverType.BE_STRONG]
    ]);
    
    const csvContent = "\uFEFF" + [headers.join(','), ...rows.map(row => row.join(',').replace(/\n/g, ' '))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `driver_results_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const analyzeRelation = async () => {
    if (!relationalModal.leader || !relationalModal.member) return;
    setAnalyzingRelational(true);
    try {
      const result = await getRelationalAnalysis(relationalModal.leader, relationalModal.member);
      setRelationalResult(result);
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzingRelational(false);
    }
  };

  return (
    <div className="space-y-16 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <button 
              onClick={onExit}
              className="px-4 py-2 bg-white border border-black/10 rounded-xl hover:bg-black hover:text-white transition-all shadow-sm flex items-center gap-2 font-bold text-xs"
            >
              <X className="w-4 h-4" /> 앱 홈으로
            </button>
            <h2 className="text-5xl font-display font-black tracking-tight">Admin Console</h2>
          </div>
          <p className="opacity-50">조직 단위의 진단 관리 및 관계 분석 대시보드입니다.</p>
        </div>
        <div className="flex gap-3">
           <button 
            onClick={resetData}
            className="flex items-center gap-2 px-6 py-4 bg-white border border-red-100 text-red-500 rounded-2xl text-xs font-bold shadow-sm hover:bg-red-50 transition-all"
          >
            <Trash2 className="w-4 h-4" /> 데이터 초기화
          </button>
           <button 
            onClick={downloadData}
            className="flex items-center gap-2 px-6 py-4 bg-white border border-black/10 rounded-2xl text-xs font-bold shadow-sm hover:shadow-md transition-all"
          >
            <Download className="w-4 h-4" /> Raw Data 다운로드 (CSV)
          </button>
           <button 
            onClick={() => {
              const confirmText = responses.length > 0 ? "기존 데이터를 삭제하고 샘플 데이터를 생성하시겠습니까?" : "샘플 데이터를 생성하시겠습니까?";
              if (!confirm(confirmText)) return;

              let dummy: any[] = [];
              if (targets.length > 0) {
                // If the user has set targets, generate results for those specific targets
                dummy = targets.map(t => {
                  const randomScores = {
                    [DriverType.BE_PERFECT]: Math.floor(Math.random() * 15) + 15,
                    [DriverType.HURRY_UP]: Math.floor(Math.random() * 15) + 15,
                    [DriverType.TRY_HARD]: Math.floor(Math.random() * 15) + 15,
                    [DriverType.PLEASE_ME]: Math.floor(Math.random() * 15) + 15,
                    [DriverType.BE_STRONG]: Math.floor(Math.random() * 15) + 15,
                  };
                  const dominant = (Object.entries(randomScores).sort((a, b) => b[1] - a[1])[0][0]) as DriverType;
                  return {
                    id: Math.random().toString(36).substr(2, 9),
                    createdAt: new Date().toISOString(),
                    name: t.name,
                    team: t.team,
                    dominant,
                    scores: randomScores as any
                  };
                });
              } else {
                // If no targets exist, create default dummy data and add them to targets too
                const now = new Date().toISOString();
                dummy = [
                  { id: 'd1', createdAt: now, name: '김철수', team: '전략기획', dominant: DriverType.BE_PERFECT, scores: { [DriverType.BE_PERFECT]: 28, [DriverType.HURRY_UP]: 15, [DriverType.TRY_HARD]: 20, [DriverType.PLEASE_ME]: 10, [DriverType.BE_STRONG]: 12 } as any },
                  { id: 'd2', createdAt: now, name: '이영희', team: '전략기획', dominant: DriverType.PLEASE_ME, scores: { [DriverType.BE_PERFECT]: 12, [DriverType.HURRY_UP]: 10, [DriverType.TRY_HARD]: 15, [DriverType.PLEASE_ME]: 29, [DriverType.BE_STRONG]: 18 } as any },
                  { id: 'd3', createdAt: now, name: '박민수', team: '개발1팀', dominant: DriverType.BE_STRONG, scores: { [DriverType.BE_PERFECT]: 20, [DriverType.HURRY_UP]: 25, [DriverType.TRY_HARD]: 18, [DriverType.PLEASE_ME]: 12, [DriverType.BE_STRONG]: 27 } as any },
                ];
                const newTargets = dummy.map(d => ({ name: d.name, team: d.team }));
                localStorage.setItem('target_respondents', JSON.stringify(newTargets));
                setTargets(newTargets);
              }
              localStorage.setItem('driver_responses', JSON.stringify(dummy));
              setResponses(dummy);
            }}
            className="p-4 bg-black text-white rounded-2xl text-xs font-bold shadow-xl"
          >
            샘플 데이터 생성
          </button>
        </div>
      </div>

      {subView === 'summary' ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Respondent Management */}
            <div className="p-10 bg-white rounded-[3rem] border border-black/5 shadow-sm space-y-8">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-black">응답 대상 셋팅</h3>
                <span className="px-3 py-1 bg-gray-100 rounded-full text-[10px] font-bold opacity-40">Target List</span>
              </div>
              
              <div className="flex gap-2">
                <input 
                  placeholder="이름" 
                  className="flex-1 p-4 bg-gray-50 border-none rounded-2xl text-sm font-bold"
                  value={newTarget.name}
                  onChange={e => setNewTarget(p => ({ ...p, name: e.target.value }))}
                />
                <input 
                  placeholder="소속 팀" 
                  className="flex-1 p-4 bg-gray-50 border-none rounded-2xl text-sm font-bold"
                  value={newTarget.team}
                  onChange={e => setNewTarget(p => ({ ...p, team: e.target.value }))}
                />
                <button onClick={addTarget} className="p-4 bg-black text-white rounded-2xl"><Plus className="w-5 h-5" /></button>
              </div>

              <div className="max-h-60 overflow-y-auto space-y-2 pr-2">
                {targets.map((t, i) => (
                  <div key={`target-${t.name}-${i}`} className="flex justify-between items-center p-4 bg-gray-50/50 rounded-2xl group">
                    <div className="flex gap-4 items-center">
                      <p className="font-bold text-sm">{t.name}</p>
                      <p className="text-[10px] opacity-30 font-black uppercase tracking-widest">{t.team}</p>
                    </div>
                    <button onClick={() => removeTarget(i)} className="opacity-0 group-hover:opacity-30 transition-opacity hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
                {targets.length === 0 && <p className="text-xs opacity-30 italic text-center py-4">대상자가 없습니다.</p>}
              </div>
            </div>

            {/* Aggregate Summary */}
            <div className="p-10 bg-[#141414] text-white rounded-[3rem] space-y-8 shadow-2xl relative overflow-hidden">
               <div className="relative z-10 space-y-6">
                  <h3 className="text-2xl font-black">조직 진단 요약</h3>
                  <div className="grid grid-cols-2 gap-4">
                     {Object.values(DriverType).map(type => {
                       const count = responses.filter(r => r.dominant === type).length;
                       const def = DRIVER_DEFINITIONS[type];
                       return (
                         <div key={`summary-stat-${type}`} className="p-6 bg-white/5 rounded-2xl border border-white/5 space-y-1">
                            <div className="flex justify-between items-center">
                               <p className="text-[10px] font-black opacity-30 uppercase tracking-widest">{def.koreanName}</p>
                               <p className="text-xl font-display font-black text-white/80">{count}</p>
                            </div>
                            <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                               <div 
                                className="h-full" 
                                style={{ 
                                  backgroundColor: def.color, 
                                  width: `${responses.length ? (count/responses.length)*100 : 0}%` 
                                }} 
                               />
                            </div>
                         </div>
                       );
                     })}
                  </div>
               </div>
               <div className="absolute top-0 right-0 p-10 opacity-5 rotate-12">
                  <LayoutDashboard className="w-48 h-48" />
               </div>
            </div>
          </div>

          {/* Existing Learner Detail View */}
          <div className="space-y-6 pt-12">
            <h3 className="text-sm font-black uppercase tracking-widest opacity-30 ml-4">Individual Report List ({responses.length})</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {responses.map((r, i) => (
                <div key={`learner-report-${r.name}-${i}`} className="bg-white p-8 rounded-[2.5rem] border border-black/5 shadow-sm hover:shadow-xl transition-all group flex justify-between items-center">
                  <div className="space-y-1">
                    <h4 className="text-lg font-bold">{r.name}</h4>
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-30">{r.team} | {DRIVER_DEFINITIONS[r.dominant].koreanName}</p>
                  </div>
                  <button 
                    onClick={() => setSelectedUser(r)}
                    className="px-6 py-3 bg-black text-white rounded-2xl text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-all transform translate-x-4 group-hover:translate-x-0"
                  >
                    상세 보기
                  </button>
                </div>
              ))}
              {responses.length === 0 && (
                <div className="col-span-full py-20 bg-white/50 rounded-[3rem] border border-dashed border-black/10 text-center">
                  <p className="text-sm opacity-30 italic">진단 완료 데이터가 아직 없습니다.</p>
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        /* Relational Analysis Section */
        <div className="p-10 bg-white rounded-[3rem] border border-black/5 shadow-sm space-y-8">
          <div className="space-y-4">
            <h3 className="text-2xl font-black flex items-center gap-3">
              <ArrowRightLeft className="w-6 h-6 opacity-40" /> 리더-팀원 상호 교류 분석
            </h3>
            <p className="text-sm opacity-50">두 구성원의 드라이버 조합을 통해 시너지와 리스크, 관리 포인트를 도출합니다.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest opacity-30">Leader Select</label>
                   <select 
                    className="w-full p-4 bg-gray-50 border-none rounded-2xl text-sm font-bold appearance-none"
                    onChange={e => setRelationalModal(p => ({ ...p, leader: responses.find(r => r.name === e.target.value) || null }))}
                    value={relationalModal.leader?.name || ''}
                   >
                     <option value="">팀장 선택</option>
                     {responses.map((r, i) => <option key={`leader-opt-${r.name}-${r.team}-${i}`} value={r.name}>{r.name} ({r.team})</option>)}
                   </select>
                 </div>
                 <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest opacity-30">Member Select</label>
                   <select 
                    className="w-full p-4 bg-gray-50 border-none rounded-2xl text-sm font-bold appearance-none"
                    onChange={e => setRelationalModal(p => ({ ...p, member: responses.find(r => r.name === e.target.value) || null }))}
                    value={relationalModal.member?.name || ''}
                   >
                     <option value="">팀원 선택</option>
                     {responses.map((r, i) => <option key={`member-opt-${r.name}-${r.team}-${i}`} value={r.name}>{r.name} ({r.team})</option>)}
                   </select>
                 </div>
              </div>

              <button 
                disabled={!relationalModal.leader || !relationalModal.member || analyzingRelational}
                onClick={analyzeRelation}
                className="w-full p-6 bg-black text-white rounded-3xl font-bold flex items-center justify-center gap-3 disabled:opacity-30 transition-all hover:bg-gray-900"
              >
                {analyzingRelational ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5 text-yellow-400" />}
                AI 관계 분석 시작
              </button>

              {relationalModal.leader && relationalModal.member && (
                <div className="flex items-center gap-4 p-6 bg-gray-50 rounded-[2.5rem]">
                   <div className="flex-1 text-center space-y-1">
                      <p className="text-[10px] font-black opacity-30">LEADER</p>
                      <p className="font-bold">{relationalModal.leader.name}</p>
                      <p className="text-[10px] px-2 py-0.5 rounded-full bg-white border border-black/5 inline-block">{DRIVER_DEFINITIONS[relationalModal.leader.dominant].koreanName}</p>
                   </div>
                   <ArrowRightLeft className="w-5 h-5 opacity-20" />
                   <div className="flex-1 text-center space-y-1">
                      <p className="text-[10px] font-black opacity-30">MEMBER</p>
                      <p className="font-bold">{relationalModal.member.name}</p>
                      <p className="text-[10px] px-2 py-0.5 rounded-full bg-white border border-black/5 inline-block">{DRIVER_DEFINITIONS[relationalModal.member.dominant].koreanName}</p>
                   </div>
                </div>
              )}
            </div>

            <div className={cn(
              "p-10 rounded-[3rem] min-h-[300px] border border-black/5 flex flex-col",
              relationalResult ? "bg-gray-50/50" : "bg-gray-50/20 items-center justify-center border-dashed"
            )}>
              {relationalResult ? (
                <div className="prose prose-stone prose-sm max-w-none animate-in fade-in slide-in-from-bottom-4">
                   <Markdown>{relationalResult}</Markdown>
                </div>
              ) : (
                <div className="text-center space-y-4 opacity-20 italic">
                  <Sparkles className="w-12 h-12 mx-auto" />
                  <p className="text-sm font-display leading-tight">분석 버튼을 눌러 <br /> 매니지먼트 가이드를 생성하세요.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* User Detail Modal */}
      <AnimatePresence>
        {selectedUser && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-gray-50 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[4rem] p-12 relative"
            >
              <button onClick={() => setSelectedUser(null)} className="absolute top-10 right-10 p-4 bg-white rounded-2xl shadow-xl"><X className="w-6 h-6" /></button>
              
              <div className="space-y-12">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                  <div className="space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-30">{selectedUser.team}</p>
                    <h4 className="text-5xl font-display font-black leading-none">{selectedUser.name} <span className="opacity-20">Map</span></h4>
                  </div>
                  <div 
                    className="px-6 py-3 rounded-2xl text-sm font-bold text-white shadow-xl"
                    style={{ backgroundColor: DRIVER_DEFINITIONS[selectedUser.dominant].color }}
                  >
                    Primary: {DRIVER_DEFINITIONS[selectedUser.dominant].koreanName}
                  </div>
                </div>

                <div className="h-64 bg-white p-8 rounded-[3rem] border border-black/5">
                   <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={Object.entries(selectedUser.scores).map(([k, v]) => ({ name: DRIVER_DEFINITIONS[k as DriverType].koreanName, score: v, color: DRIVER_DEFINITIONS[k as DriverType].color }))}>
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                        <Tooltip cursor={{ fill: 'rgba(0,0,0,0.02)' }} contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }} />
                        <Bar dataKey="score" radius={[8, 8, 0, 0]}>
                          {Object.entries(selectedUser.scores).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={DRIVER_DEFINITIONS[entry[0] as DriverType].color} />
                          ))}
                        </Bar>
                      </BarChart>
                   </ResponsiveContainer>
                </div>

                 <div className="space-y-8 bg-white p-12 rounded-[3.5rem] border border-black/5 shadow-sm">
                    <Debriefing 
                     results={Object.entries(selectedUser.scores).map(([k, v]) => ({
                       subject: DRIVER_DEFINITIONS[k as DriverType].koreanName,
                       fullScore: Math.round(((v as number) / 30) * 100),
                       type: k as DriverType
                     }))} 
                     dominant={selectedUser.dominant} 
                     name={selectedUser.name}
                    />
                 </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


function LeaderDashboard({ profile, teamResponses }: { profile: UserProfile, teamResponses: TeamResponse[] }) {
  const [teamAnalysis, setTeamAnalysis] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  
  const myTeamResponses = teamResponses.filter(r => r.team === profile.team);

  React.useEffect(() => {
    const fetchTeamAnalysis = async () => {
      if (myTeamResponses.length === 0) return;
      setLoading(true);
      try {
        const report = await getTeamAnalysis(myTeamResponses);
        setTeamAnalysis(report);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (!teamAnalysis && myTeamResponses.length > 0) fetchTeamAnalysis();
  }, [myTeamResponses, teamAnalysis]);

  return (
    <div className="space-y-12">
      <div className="space-y-4">
        <h2 className="text-5xl font-display font-black tracking-tight">{profile.team} 리더 코칭</h2>
        <p className="opacity-50">팀 전체의 드라이버 분포를 분석하고 리더십 방향을 제안합니다.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-10 rounded-[3rem] border border-black/5 shadow-sm space-y-8">
           <h3 className="text-xl font-bold flex items-center gap-3">
             <Trophy className="w-5 h-5 text-yellow-500" /> 팀 리더십 인사이트
           </h3>
           {loading ? (
             <div className="py-20 flex flex-col items-center gap-4 text-center">
                <Loader2 className="w-8 h-8 animate-spin opacity-20" />
                <p className="text-xs font-bold opacity-30">AI가 팀원들의 데이터를 <br /> 종합 분석 중입니다...</p>
             </div>
           ) : teamAnalysis ? (
             <div className="prose prose-stone prose-sm max-w-none">
                <Markdown>{teamAnalysis}</Markdown>
             </div>
           ) : (
             <p className="text-sm opacity-40 italic text-center py-10">팀원들의 진단 데이터가 충분하지 않습니다.</p>
           )}
        </div>

        <div className="space-y-8">
          <div className="bg-black text-white p-10 rounded-[3rem] shadow-xl space-y-6">
            <h3 className="text-xl font-bold">팀 마인드 맵 모니터링</h3>
            <div className="flex gap-2">
              {myTeamResponses.map((r, i) => (
                <div key={`leader-monitor-member-${r.name}-${i}`} className="group relative">
                  <div 
                    className="w-10 h-10 rounded-full border-2 border-white/20 flex items-center justify-center font-bold text-[10px] overflow-hidden"
                    style={{ backgroundColor: DRIVER_DEFINITIONS[r.dominant].color }}
                  >
                    {r.name.slice(0, 1)}
                  </div>
                  <div className="absolute top-12 left-1/2 -translate-x-1/2 bg-white text-black px-2 py-1 rounded-md text-[8px] font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xl">
                    {r.name} ({DRIVER_DEFINITIONS[r.dominant].koreanName})
                  </div>
                </div>
              ))}
              {myTeamResponses.length === 0 && <p className="text-xs opacity-40">등록된 팀원이 없습니다.</p>}
            </div>
          </div>

          <div className="bg-white p-10 rounded-[3rem] border border-black/5 space-y-6">
            <h3 className="text-xl font-bold">리더십 가이드</h3>
            <div className="space-y-4">
              <div className="p-6 bg-gray-50 rounded-[2rem] space-y-2">
                <p className="text-[10px] font-black uppercase tracking-widest opacity-30">One-on-One Tip</p>
                <p className="text-sm leading-relaxed">
                  "팀원 개개인의 드라이버를 고려한 칭찬과 교정 피드백이 필요합니다. '완벽해라' 팀원에게는 완료선을, '기쁘게 해라' 팀원에게는 관계 안전을 먼저 확인하세요."
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DriverIcon({ name, className, sx }: { name: string, className?: string, sx?: any }) {
  const Icon = {
    CheckCircle2,
    Zap,
    Flame,
    Heart,
    Shield
  }[name] || Info;

  return <Icon className={className} style={sx} />;
}
