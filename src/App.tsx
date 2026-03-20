import React, { useState, useEffect, useRef } from 'react';
import { 
  Briefcase, 
  Github, 
  Linkedin, 
  FileText, 
  Target, 
  BookOpen, 
  MessageSquare, 
  ChevronRight, 
  Download, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  Send,
  Sparkles,
  TrendingUp,
  Award,
  Zap,
  ArrowRight,
  BrainCircuit,
  DollarSign,
  Globe,
  Menu,
  X,
  User
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeSkills, chatAssistant, AnalysisResult } from './services/geminiService';
import ReactMarkdown from 'react-markdown';
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell
} from 'recharts';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'input' | 'dashboard' | 'resume' | 'roadmap' | 'interview'>('input');
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [githubConnected, setGithubConnected] = useState(false);
  const [linkedinConnected, setLinkedinConnected] = useState(false);
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'assistant', content: string }[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [showChat, setShowChat] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        if (event.data.provider === 'github') {
          setGithubConnected(true);
          setResumeText(prev => prev + "\n\n[GitHub Profile Connected]\nFeatured Projects:\n- CloudScale: Distributed systems monitoring tool\n- AI-Gen: Neural network visualization library\n- DevFlow: CI/CD pipeline automation script");
        }
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleConnectGithub = async () => {
    try {
      const response = await fetch('/api/auth/github/url');
      const { url } = await response.json();
      window.open(url, 'github_oauth', 'width=600,height=700');
    } catch (error) {
      console.error('GitHub Auth Error:', error);
    }
  };

  const handleConnectLinkedin = () => {
    setLinkedinConnected(true);
    setResumeText(prev => prev + "\n\n[LinkedIn Profile Connected]\nExperience:\n- Senior Frontend Engineer at InnovateTech\n- Full Stack Developer at StartupX\nCertifications:\n- AWS Certified Solutions Architect\n- Google Data Analytics Professional Certificate");
  };

  const handleAnalyze = async () => {
    if (!resumeText || !jobDescription) return;
    setIsAnalyzing(true);
    try {
      const analysis = await analyzeSkills(resumeText, jobDescription);
      setResult(analysis);
      setActiveTab('dashboard');
    } catch (error) {
      console.error('Analysis Error:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;
    const userMsg = inputMessage;
    setChatMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInputMessage('');
    
    try {
      const context = result ? `Match Score: ${result.matchScore}%. Gaps: ${result.gaps.map(g => g.skill).join(', ')}` : 'No analysis yet.';
      const response = await chatAssistant(userMsg, context);
      setChatMessages(prev => [...prev, { role: 'assistant', content: response || 'I am sorry, I could not process that.' }]);
    } catch (error) {
      console.error('Chat Error:', error);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen font-sans selection:bg-brand-100 selection:text-brand-900">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 glass border-b border-slate-200/50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3 group cursor-pointer" onClick={() => setActiveTab('input')}>
            <div className="bg-brand-600 p-2.5 rounded-2xl shadow-lg shadow-brand-500/20 group-hover:scale-110 transition-transform">
              <Sparkles className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight font-display text-slate-900">SkillBridge</h1>
              <p className="text-[10px] font-bold uppercase tracking-widest text-brand-600 opacity-80">Career Navigator</p>
            </div>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <div className="flex gap-4 mr-6 border-r border-slate-200 pr-6">
              <button 
                onClick={handleConnectLinkedin}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${linkedinConnected ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-white text-slate-700 border border-slate-200 hover:border-brand-400 hover:bg-brand-50/30'}`}
              >
                <Linkedin className="w-3.5 h-3.5" />
                {linkedinConnected ? 'LinkedIn Sync' : 'Sync LinkedIn'}
              </button>
              <button 
                onClick={handleConnectGithub}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${githubConnected ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-white text-slate-700 border border-slate-200 hover:border-brand-400 hover:bg-brand-50/30'}`}
              >
                <Github className="w-3.5 h-3.5" />
                {githubConnected ? 'GitHub Sync' : 'Sync GitHub'}
              </button>
            </div>
            <button className="p-2 text-slate-500 hover:text-brand-600 transition-colors">
              <Globe className="w-5 h-5" />
            </button>
            <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden">
              <User className="w-5 h-5 text-slate-400" />
            </div>
          </div>

          {/* Mobile Menu Toggle */}
          <button className="md:hidden p-2" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass border-b border-slate-200 overflow-hidden"
          >
            <div className="p-6 space-y-4">
              <button onClick={handleConnectLinkedin} className="w-full flex items-center justify-center gap-2 p-3 rounded-xl border border-slate-200 font-bold text-sm">
                <Linkedin className="w-4 h-4" /> LinkedIn
              </button>
              <button onClick={handleConnectGithub} className="w-full flex items-center justify-center gap-2 p-3 rounded-xl border border-slate-200 font-bold text-sm">
                <Github className="w-4 h-4" /> GitHub
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Header Section */}
        <div className="mb-12 text-center md:text-left">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="px-4 py-1.5 rounded-full bg-brand-50 text-brand-600 text-[10px] font-bold uppercase tracking-widest border border-brand-100 mb-4 inline-block">
              AI-Powered Career Intelligence
            </span>
            <h2 className="text-4xl md:text-5xl font-bold font-display text-slate-900 mb-4 tracking-tight">
              Bridge the gap to your <span className="text-gradient">dream role.</span>
            </h2>
            <p className="text-slate-500 max-w-2xl text-lg">
              Analyze your current skill set against any job description. Get a personalized roadmap, tailored resume, and mock interview prep in seconds.
            </p>
          </motion.div>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-2 mb-12 bg-slate-100/50 p-1.5 rounded-2xl w-fit mx-auto md:mx-0 border border-slate-200/50">
          {[
            { id: 'input', label: 'Input', icon: FileText },
            { id: 'dashboard', label: 'Analysis', icon: Target },
            { id: 'resume', label: 'Resume', icon: Briefcase },
            { id: 'roadmap', label: 'Roadmap', icon: BookOpen },
            { id: 'interview', label: 'Interview', icon: BrainCircuit },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === tab.id ? 'bg-white text-brand-600 shadow-xl shadow-brand-500/5 border border-slate-200' : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'}`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'input' && (
            <motion.div 
              key="input"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="grid grid-cols-1 lg:grid-cols-2 gap-8"
            >
              <motion.div variants={itemVariants} className="space-y-4">
                <div className="flex justify-between items-end mb-2">
                  <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                    <User className="w-4 h-4 text-brand-500" />
                    Your Current Profile
                  </label>
                  <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Markdown Supported</span>
                </div>
                <div className="relative group">
                  <textarea 
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder="Paste your resume, LinkedIn summary, or list of skills..."
                    className="w-full h-[450px] p-6 bg-white border border-slate-200 rounded-3xl focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 outline-none transition-all resize-none shadow-sm font-sans text-slate-600 leading-relaxed"
                  />
                  {!resumeText && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
                      <FileText className="w-24 h-24 text-slate-300" />
                    </div>
                  )}
                </div>
              </motion.div>

              <motion.div variants={itemVariants} className="space-y-4">
                <div className="flex justify-between items-end mb-2">
                  <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-brand-500" />
                    Target Job Description
                  </label>
                  <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Paste JD Here</span>
                </div>
                <div className="relative group">
                  <textarea 
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the full job description of your target role..."
                    className="w-full h-[450px] p-6 bg-white border border-slate-200 rounded-3xl focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 outline-none transition-all resize-none shadow-sm font-sans text-slate-600 leading-relaxed"
                  />
                  {!jobDescription && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
                      <Target className="w-24 h-24 text-slate-300" />
                    </div>
                  )}
                </div>
              </motion.div>

              <motion.div variants={itemVariants} className="lg:col-span-2 flex justify-center pt-8">
                <button 
                  onClick={handleAnalyze}
                  disabled={isAnalyzing || !resumeText || !jobDescription}
                  className="group relative bg-brand-600 hover:bg-brand-700 disabled:bg-slate-300 text-white px-16 py-5 rounded-2xl font-bold text-lg shadow-2xl shadow-brand-500/20 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center gap-4 overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-6 h-6 animate-spin" />
                      Synthesizing Data...
                    </>
                  ) : (
                    <>
                      <Zap className="w-6 h-6 fill-white" />
                      Generate Career Intelligence
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </motion.div>
            </motion.div>
          )}

          {activeTab === 'dashboard' && result && (
            <motion.div 
              key="dashboard"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 md:grid-cols-12 gap-6"
            >
              {/* Score Card */}
              <motion.div variants={itemVariants} className="md:col-span-4 glass p-8 rounded-[2.5rem] flex flex-col items-center justify-center text-center relative overflow-hidden">
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-brand-500/5 rounded-full blur-3xl" />
                <div className="relative w-48 h-48 mb-6">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-100" />
                    <motion.circle 
                      cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" 
                      strokeDasharray={552.9}
                      initial={{ strokeDashoffset: 552.9 }}
                      animate={{ strokeDashoffset: 552.9 - (552.9 * result.matchScore) / 100 }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                      className="text-brand-600"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-5xl font-bold font-display text-slate-900">{result.matchScore}%</span>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">Match Score</span>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">ATS Alignment</h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Your profile is <span className="text-brand-600 font-bold">{result.matchScore}%</span> compatible with the requirements.
                </p>
              </motion.div>

              {/* Radar Chart */}
              <motion.div variants={itemVariants} className="md:col-span-8 glass p-8 rounded-[2.5rem] min-h-[400px]">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-xl font-bold font-display flex items-center gap-2">
                    <BrainCircuit className="text-brand-500 w-5 h-5" />
                    Skill Competency Matrix
                  </h3>
                  <div className="flex gap-4 text-[10px] font-bold uppercase tracking-widest">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-brand-500" />
                      <span className="text-slate-600">Current</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-slate-200" />
                      <span className="text-slate-400">Required</span>
                    </div>
                  </div>
                </div>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={result.radarData}>
                      <PolarGrid stroke="#e2e8f0" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10, fontWeight: 600 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                      <Radar
                        name="Required"
                        dataKey="required"
                        stroke="#cbd5e1"
                        fill="#f1f5f9"
                        fillOpacity={0.6}
                      />
                      <Radar
                        name="Current"
                        dataKey="current"
                        stroke="#3354ff"
                        fill="#3354ff"
                        fillOpacity={0.3}
                      />
                      <Tooltip 
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontSize: '12px' }}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>

              {/* Market Insights */}
              <motion.div variants={itemVariants} className="md:col-span-12 grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="glass p-6 rounded-3xl flex items-center gap-4 card-hover">
                  <div className="bg-brand-50 p-3 rounded-2xl text-brand-600">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Market Demand</p>
                    <p className="text-lg font-bold text-slate-900">{result.marketDemand}</p>
                  </div>
                </div>
                <div className="glass p-6 rounded-3xl flex items-center gap-4 card-hover">
                  <div className="bg-emerald-50 p-3 rounded-2xl text-emerald-600">
                    <DollarSign className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Est. Salary Range</p>
                    <p className="text-lg font-bold text-slate-900">{result.salaryRange}</p>
                  </div>
                </div>
                <div className="glass p-6 rounded-3xl flex items-center gap-4 card-hover">
                  <div className="bg-amber-50 p-3 rounded-2xl text-amber-600">
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Competitiveness</p>
                    <p className="text-lg font-bold text-slate-900">Moderate</p>
                  </div>
                </div>
              </motion.div>

              {/* Strengths & Feedback */}
              <motion.div variants={itemVariants} className="md:col-span-12 glass p-8 rounded-[2.5rem]">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                  <div>
                    <h3 className="text-xl font-bold font-display mb-6 flex items-center gap-2">
                      <CheckCircle2 className="text-emerald-500 w-5 h-5" />
                      Core Strengths
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {result.strengths.map((s, i) => (
                        <span key={i} className="px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl text-xs font-bold border border-emerald-100/50">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">AI Strategic Feedback</h4>
                    <p className="text-slate-600 text-sm leading-relaxed italic">
                      "{result.feedback}"
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}

          {activeTab === 'resume' && result && (
            <motion.div 
              key="resume"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="max-w-4xl mx-auto"
            >
              <div className="glass p-12 rounded-[3rem] shadow-2xl relative">
                <div className="absolute top-8 right-8 flex gap-2">
                  <button className="p-3 bg-slate-900 text-white rounded-2xl hover:bg-slate-800 transition-all shadow-lg">
                    <Download className="w-5 h-5" />
                  </button>
                </div>
                <div className="prose prose-slate max-w-none prose-headings:font-display prose-headings:tracking-tight prose-a:text-brand-600">
                  <ReactMarkdown>{result.tailoredResume}</ReactMarkdown>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'roadmap' && result && (
            <motion.div 
              key="roadmap"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-8"
            >
              <div className="glass p-12 rounded-[3rem] bg-gradient-to-br from-brand-600 to-indigo-700 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <h2 className="text-3xl font-bold font-display mb-4 relative z-10">Your Learning Roadmap</h2>
                <p className="text-brand-100 opacity-90 max-w-2xl relative z-10">
                  We've mapped out the exact steps you need to take to bridge your skill gaps. Focus on these high-priority areas to maximize your chances.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {result.gaps.map((gap, i) => (
                  <motion.div 
                    key={i} 
                    variants={itemVariants}
                    className="glass p-8 rounded-[2.5rem] card-hover border-l-4 border-l-brand-500"
                  >
                    <div className="flex justify-between items-start mb-6">
                      <div className="bg-brand-50 text-brand-600 px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest">
                        {gap.category}
                      </div>
                      <span className={`text-[10px] font-bold uppercase tracking-widest ${
                        gap.importance === 'High' ? 'text-rose-500' : 'text-amber-500'
                      }`}>
                        {gap.importance} Priority
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">{gap.skill}</h3>
                    <p className="text-xs text-slate-400 mb-6 flex items-center gap-1.5">
                      <Loader2 className="w-3 h-3" />
                      Estimated {gap.estimatedTime} to mastery
                    </p>
                    <div className="space-y-3">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Curated Resources</p>
                      {gap.learningPath.map((path, j) => (
                        <div key={j} className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100 group cursor-pointer hover:border-brand-200 hover:bg-white transition-all">
                          <div className="w-1.5 h-1.5 rounded-full bg-brand-400 group-hover:scale-150 transition-transform" />
                          <span className="text-sm text-slate-600 font-medium">{path}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'interview' && result && (
            <motion.div 
              key="interview"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="max-w-4xl mx-auto space-y-8"
            >
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold font-display mb-4">Mock Technical Interview</h2>
                <p className="text-slate-500">Practice with questions specifically generated to test your identified gaps.</p>
              </div>

              <div className="space-y-6">
                {result.interviewPrep.map((item, i) => (
                  <motion.div 
                    key={i} 
                    variants={itemVariants}
                    className="glass p-8 rounded-[2.5rem] space-y-6"
                  >
                    <div className="flex gap-4">
                      <div className="w-10 h-10 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center font-bold shrink-0">
                        Q{i+1}
                      </div>
                      <div className="space-y-2">
                        <p className="text-[10px] font-bold text-brand-500 uppercase tracking-widest">Technical Question</p>
                        <h4 className="text-lg font-bold text-slate-900 leading-tight">{item.question}</h4>
                      </div>
                    </div>
                    
                    <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Context / Why they ask this</p>
                      <p className="text-sm text-slate-600">{item.context}</p>
                    </div>

                    <details className="group">
                      <summary className="flex items-center justify-between cursor-pointer list-none p-4 rounded-2xl bg-brand-600 text-white font-bold text-sm shadow-lg shadow-brand-500/20 hover:bg-brand-700 transition-all">
                        <span>Reveal Suggested Answer</span>
                        <ChevronRight className="w-4 h-4 group-open:rotate-90 transition-transform" />
                      </summary>
                      <div className="mt-4 p-6 rounded-3xl bg-emerald-50 border border-emerald-100 text-slate-700 text-sm leading-relaxed">
                        <ReactMarkdown>{item.suggestedAnswer}</ReactMarkdown>
                      </div>
                    </details>
                  </motion.div>
                ))}
              </div>

              <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <h4 className="text-xl font-bold mb-2">Ready for a live session?</h4>
                  <p className="text-slate-400 text-sm">Use our AI Career Coach to practice these questions in real-time.</p>
                </div>
                <button 
                  onClick={() => setShowChat(true)}
                  className="px-8 py-4 bg-white text-slate-900 rounded-2xl font-bold text-sm hover:bg-slate-100 transition-all shrink-0"
                >
                  Start Practice Session
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Chat Assistant */}
      <div className="fixed bottom-8 right-8 z-50">
        <AnimatePresence>
          {showChat && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="glass w-[400px] h-[600px] rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden mb-6 border border-white/40"
            >
              <div className="bg-brand-600 p-6 text-white flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                    <BrainCircuit className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="font-bold block">Career Coach</span>
                    <span className="text-[10px] opacity-80 uppercase tracking-widest font-bold">AI Assistant</span>
                  </div>
                </div>
                <button onClick={() => setShowChat(false)} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
                {chatMessages.length === 0 && (
                  <div className="text-center text-slate-400 mt-20 px-8">
                    <div className="w-16 h-16 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-slate-100">
                      <Sparkles className="w-8 h-8 text-brand-500 opacity-30" />
                    </div>
                    <p className="text-sm font-medium leading-relaxed">
                      "Ask me about your gap analysis, how to improve your resume, or practice for your interview."
                    </p>
                  </div>
                )}
                {chatMessages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed ${
                      msg.role === 'user' ? 'bg-brand-600 text-white rounded-tr-none shadow-lg shadow-brand-500/20' : 'bg-slate-100 text-slate-800 rounded-tl-none border border-slate-200/50'
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              <div className="p-6 border-t border-slate-100 bg-white/50 flex gap-3">
                <input 
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ask your career coach..."
                  className="flex-1 bg-white border border-slate-200 rounded-2xl px-5 py-3 text-sm outline-none focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 transition-all shadow-inner"
                />
                <button 
                  onClick={handleSendMessage}
                  className="bg-brand-600 text-white p-3.5 rounded-2xl hover:bg-brand-700 transition-all shadow-lg shadow-brand-500/20 active:scale-90"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <button 
          onClick={() => setShowChat(!showChat)}
          className={`p-5 rounded-full shadow-2xl transition-all hover:scale-110 active:scale-95 flex items-center gap-3 group ${showChat ? 'bg-slate-900 text-white' : 'bg-brand-600 text-white'}`}
        >
          <MessageSquare className="w-6 h-6" />
          {!showChat && <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 font-bold text-sm whitespace-nowrap">Chat with Coach</span>}
        </button>
      </div>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-20 border-t border-slate-100 mt-20">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-brand-600 p-2 rounded-xl">
                <Sparkles className="text-white w-5 h-5" />
              </div>
              <h1 className="text-lg font-bold tracking-tight font-display text-slate-900">SkillBridge</h1>
            </div>
            <p className="text-slate-400 text-sm max-w-sm leading-relaxed">
              Empowering the next generation of professionals with AI-driven career intelligence. Bridge the gap between where you are and where you want to be.
            </p>
          </div>
          <div>
            <h5 className="font-bold text-slate-900 mb-6 text-sm uppercase tracking-widest">Platform</h5>
            <ul className="space-y-4 text-sm text-slate-500">
              <li><button onClick={() => setActiveTab('dashboard')} className="hover:text-brand-600 transition-colors">Gap Analysis</button></li>
              <li><button onClick={() => setActiveTab('resume')} className="hover:text-brand-600 transition-colors">Resume Tailoring</button></li>
              <li><button onClick={() => setActiveTab('roadmap')} className="hover:text-brand-600 transition-colors">Learning Roadmap</button></li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold text-slate-900 mb-6 text-sm uppercase tracking-widest">Support</h5>
            <ul className="space-y-4 text-sm text-slate-500">
              <li><a href="#" className="hover:text-brand-600 transition-colors">Help Center</a></li>
              <li><a href="#" className="hover:text-brand-600 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-brand-600 transition-colors">Terms of Service</a></li>
            </ul>
          </div>
        </div>
        <div className="flex flex-col md:flex-row justify-between items-center pt-12 border-t border-slate-100 gap-6">
          <p className="text-slate-400 text-xs">© 2026 Skill-Bridge Career Navigator. All rights reserved.</p>
          <div className="flex gap-6">
            <Github className="w-5 h-5 text-slate-300 hover:text-slate-900 cursor-pointer transition-colors" />
            <Linkedin className="w-5 h-5 text-slate-300 hover:text-slate-900 cursor-pointer transition-colors" />
            <Globe className="w-5 h-5 text-slate-300 hover:text-slate-900 cursor-pointer transition-colors" />
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
