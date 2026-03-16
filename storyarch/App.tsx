import React, { useState } from 'react';
import Layout from './components/Layout';
import { UserStory, AcceptanceCriterion, Step, StoryAnalysis } from './types';
import { analyzeStory, generateDraftStory, generateAcceptanceCriteria } from './services/geminiService';
import { 
  CheckCircle, 
  AlertCircle, 
  Sparkles, 
  ChevronRight, 
  ChevronLeft, 
  Plus, 
  Trash2, 
  Loader2, 
  Info, 
  X, 
  Wand2, 
  CopyCheck, 
  Gauge 
} from 'lucide-react';

interface FieldExplanation {
  title: string;
  description: string;
  goodExample: string;
  badExample: string;
}

const explanations: Record<string, FieldExplanation> = {
  role: {
    title: "The Persona",
    description: "Who is the protagonist? Specificity helps the team understand context and technical constraints.",
    goodExample: "As a 'Premium Subscriber'",
    badExample: "As a 'User' (Too vague)"
  },
  goal: {
    title: "The Intent",
    description: "What action is being taken? Focus on the capability, not the UI element.",
    goodExample: "I want to 'filter results by date'",
    badExample: "I want to 'click the dropdown'"
  },
  benefit: {
    title: "The Value",
    description: "Why does this matter? This clause drives prioritization and business impact.",
    goodExample: "so that 'I find relevant info faster'",
    badExample: "so that 'it looks better'"
  }
};

const App: React.FC = () => {
  const [step, setStep] = useState<Step>(Step.INTRODUCTION);
  const [story, setStory] = useState<UserStory>({ role: '', goal: '', benefit: '' });
  const [criteria, setCriteria] = useState<AcceptanceCriterion[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGeneratingCriteria, setIsGeneratingCriteria] = useState(false);
  const [analysis, setAnalysis] = useState<StoryAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeExplanation, setActiveExplanation] = useState<keyof typeof explanations | null>(null);
  
  const [isHelperOpen, setIsHelperOpen] = useState(false);
  const [isEstimationModalOpen, setIsEstimationModalOpen] = useState(false);
  const [helperInput, setHelperInput] = useState('');
  const [isGeneratingHelper, setIsGeneratingHelper] = useState(false);
  const [helperDraft, setHelperDraft] = useState<UserStory | null>(null);

  const addCriterion = () => {
    setCriteria([...criteria, { id: crypto.randomUUID(), text: '' }]);
  };

  const removeCriterion = (id: string) => {
    setCriteria(criteria.filter(c => c.id !== id));
  };

  const updateCriterion = (id: string, text: string) => {
    setCriteria(criteria.map(c => c.id === id ? { ...c, text } : c));
  };

  const handleAnalysis = async () => {
    if (criteria.length === 0) {
      setError("Please add at least one acceptance criterion.");
      return;
    }
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await analyzeStory(story, criteria);
      setAnalysis(result);
      setIsEstimationModalOpen(true);
    } catch (err) {
      setError("Failed to analyze. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGenerateCriteria = async () => {
    setIsGeneratingCriteria(true);
    setError(null);
    try {
      const generated = await generateAcceptanceCriteria(story);
      const newCriteria = generated.map(text => ({ id: crypto.randomUUID(), text }));
      setCriteria(newCriteria);
    } catch (err) {
      setError("Failed to generate criteria.");
    } finally {
      setIsGeneratingCriteria(false);
    }
  };

  const handleGenerateDraft = async () => {
    if (!helperInput.trim()) return;
    setIsGeneratingHelper(true);
    setError(null);
    try {
      const draft = await generateDraftStory(helperInput);
      if (draft && draft.role && draft.goal && draft.benefit) {
        setHelperDraft(draft);
      } else {
        throw new Error("Invalid draft format received.");
      }
    } catch (err) {
      setError("Failed to generate a draft. Please try describing your idea differently.");
    } finally {
      setIsGeneratingHelper(false);
    }
  };

  const applyHelperDraft = () => {
    if (helperDraft) {
      setStory({
        role: helperDraft.role || '',
        goal: helperDraft.goal || '',
        benefit: helperDraft.benefit || ''
      });
      setIsHelperOpen(false);
      setHelperDraft(null);
      setHelperInput('');
    }
  };

  const renderExplanationPanel = () => {
    if (!activeExplanation) return null;
    const info = explanations[activeExplanation];

    return (
      <>
        {/* Backdrop - transparent on desktop for "margin note" feel, but captures clicks to close */}
        <div 
            className="fixed inset-0 z-40 bg-[#111111]/20 backdrop-blur-[1px] transition-all md:bg-transparent md:backdrop-blur-none" 
            onClick={() => setActiveExplanation(null)}
        />
        
        <div 
          className="fixed top-0 left-0 h-full w-full md:w-[440px] z-50 bg-[#0F0F0F] border-r border-[#F4F1EA]/10 p-12 shadow-[20px_0_40px_rgba(0,0,0,0.5)] animate-in slide-in-from-left duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <button onClick={() => setActiveExplanation(null)} className="absolute top-8 right-8 p-2 text-[#7A7A7A] hover:text-[#F4F1EA] transition-colors group">
            <X className="w-5 h-5 group-hover:rotate-90 transition-transform" />
          </button>
          
          <div className="mt-16 space-y-12">
            <div className="space-y-4">
                <div className="flex items-center space-x-3 text-[#B0413E] mb-6">
                <div className="w-1.5 h-1.5 rounded-full bg-[#B0413E]"></div>
                <h3 className="text-[10px] uppercase tracking-[0.3em] font-bold">Facilitator Note</h3>
                </div>
                
                <h2 className="text-5xl font-serif text-[#F4F1EA]">{info.title}</h2>
                <p className="text-[#7A7A7A] text-lg leading-relaxed font-light">{info.description}</p>
            </div>
            
            <div className="space-y-10 pt-10 border-t border-[#F4F1EA]/5">
              <div className="space-y-4">
                <p className="text-[10px] uppercase tracking-widest text-[#7A7A7A] font-bold">Better Pattern</p>
                <p className="text-2xl text-[#F4F1EA] font-serif italic border-l-2 border-[#F4F1EA] pl-6 py-1">"{info.goodExample}"</p>
              </div>
              <div className="space-y-4">
                <p className="text-[10px] uppercase tracking-widest text-[#B0413E] font-bold">Avoid</p>
                <p className="text-xl text-[#7A7A7A] font-serif italic border-l-2 border-[#B0413E]/30 pl-6 py-1">"{info.badExample}"</p>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  };

  const renderHelperModal = () => {
    if (!isHelperOpen) return null;

    return (
      <div 
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 bg-[#111111]/95 backdrop-blur-md animate-in fade-in duration-300" 
        onClick={(e) => {
          if (e.target === e.currentTarget) setIsHelperOpen(false);
        }}
      >
        <div 
          className="bg-[#111111] w-full max-w-2xl rounded-[2rem] md:rounded-[3rem] border border-[#F4F1EA]/10 p-6 md:p-12 shadow-2xl relative animate-in zoom-in-95 duration-300 overflow-y-auto max-h-[90vh]"
        >
          <button 
            type="button"
            onClick={() => setIsHelperOpen(false)} 
            className="absolute top-4 right-4 md:top-8 md:right-8 p-2 md:p-4 text-[#7A7A7A] hover:text-[#F4F1EA] transition-colors z-[110]"
          >
            <X className="w-6 h-6" />
          </button>
          
          <div className="space-y-8 md:space-y-10">
            <div className="space-y-3">
              <div className="flex items-center space-x-3 text-[#7A7A7A]">
                <Wand2 className="w-5 h-5" />
                <h3 className="text-[10px] uppercase tracking-widest font-black">Facilitator Blueprint</h3>
              </div>
              <h2 className="text-3xl md:text-4xl font-serif text-[#F4F1EA]">Drafting Companion</h2>
              <p className="text-[#7A7A7A] font-light max-w-md text-sm md:text-base">Describe your idea. The facilitator will help you structure it.</p>
            </div>

            {!helperDraft ? (
              <div className="space-y-6">
                <textarea 
                  value={helperInput}
                  onChange={(e) => setHelperInput(e.target.value)}
                  placeholder="e.g. users should be able to save their favorite products..."
                  className="w-full h-32 md:h-40 bg-[#111111] border border-[#F4F1EA]/10 rounded-2xl md:rounded-3xl p-6 md:p-8 text-[#F4F1EA] outline-none focus:border-[#F4F1EA]/30 transition-all resize-none placeholder:text-[#7A7A7A]/30 text-base md:text-lg"
                />
                <button 
                  type="button"
                  onClick={handleGenerateDraft}
                  disabled={isGeneratingHelper || !helperInput.trim()}
                  className="w-full bg-[#F4F1EA] hover:bg-white text-[#111111] py-4 md:py-5 rounded-full font-bold uppercase tracking-[0.2em] text-[10px] flex items-center justify-center space-x-3 transition-all disabled:opacity-30 cursor-pointer"
                >
                  {isGeneratingHelper ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  <span>Architect Structure</span>
                </button>
              </div>
            ) : (
              <div className="space-y-8 md:space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="bg-[#111111] p-6 md:p-10 rounded-2xl md:rounded-3xl border border-[#F4F1EA]/5 space-y-6 md:space-y-8">
                  <div className="space-y-2">
                    <p className="text-[10px] uppercase tracking-widest text-[#7A7A7A] font-black">Role</p>
                    <p className="text-xl md:text-2xl text-[#F4F1EA] font-serif italic">"As a {helperDraft.role}"</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] uppercase tracking-widest text-[#7A7A7A] font-black">Goal</p>
                    <p className="text-xl md:text-2xl text-[#F4F1EA] font-serif italic">"I want to {helperDraft.goal}"</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] uppercase tracking-widest text-[#7A7A7A] font-black">Benefit</p>
                    <p className="text-xl md:text-2xl text-[#F4F1EA] font-serif italic">"So that {helperDraft.benefit}"</p>
                  </div>
                </div>

                <div className="flex flex-col space-y-4">
                  <button 
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      applyHelperDraft();
                    }}
                    className="w-full bg-[#F4F1EA] hover:bg-white text-[#111111] py-4 md:py-5 rounded-full font-bold uppercase tracking-[0.2em] text-[10px] flex items-center justify-center space-x-3 transition-all active:scale-[0.98] cursor-pointer relative z-[120]"
                  >
                    <CopyCheck className="w-5 h-5" />
                    <span>Apply Structure</span>
                  </button>
                  <button 
                    type="button"
                    onClick={() => { setHelperDraft(null); setHelperInput(''); }}
                    className="w-full text-[#7A7A7A] hover:text-[#F4F1EA] py-2 text-[10px] uppercase tracking-widest transition-colors font-bold cursor-pointer"
                  >
                    Discard and Retry
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderEstimationModal = () => {
    if (!isEstimationModalOpen || !analysis?.estimation) return null;
    const isTooLarge = analysis.estimation.points > 8;

    return (
      <div 
        className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#111111]/95 backdrop-blur-md animate-in fade-in duration-300" 
        onClick={() => setIsEstimationModalOpen(false)}
      >
        <div 
          className="bg-[#111111] w-full max-w-2xl rounded-[3rem] border border-[#F4F1EA]/10 p-12 shadow-2xl relative animate-in zoom-in-95 duration-300"
          onClick={(e) => e.stopPropagation()}
        >
          <button 
            onClick={() => setIsEstimationModalOpen(false)} 
            className="absolute top-8 right-8 p-4 text-[#7A7A7A] hover:text-[#F4F1EA] transition-colors z-[110]"
          >
            <X className="w-6 h-6" />
          </button>
          
          <div className="space-y-10">
            <div className="space-y-3">
              <div className="flex items-center space-x-3 text-[#7A7A7A]">
                <Gauge className="w-5 h-5" />
                <h3 className="text-[10px] uppercase tracking-widest font-black">Facilitator Estimation</h3>
              </div>
              <h2 className="text-4xl font-serif text-[#F4F1EA]">Complexity Audit</h2>
              <p className="text-[#7A7A7A] font-light max-w-md">The facilitator has calculated the relative effort for this unit of work.</p>
            </div>

            <div className="flex flex-col items-center space-y-8">
              <div className="relative group">
                <div className="absolute inset-0 bg-[#F4F1EA]/5 blur-3xl rounded-full group-hover:bg-[#F4F1EA]/10 transition-all duration-1000"></div>
                <div className="relative w-48 h-48 rounded-full border border-[#F4F1EA]/10 flex flex-col items-center justify-center bg-[#111111] shadow-2xl">
                  <span className="text-[10px] uppercase tracking-[0.4em] text-[#7A7A7A] font-black mb-2">Points</span>
                  <span className="text-7xl font-serif text-[#F4F1EA] leading-none">{analysis.estimation.points}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 w-full">
                {Object.entries(analysis.estimation.breakdown).map(([key, val]) => (
                  <div key={key} className="bg-[#111111] p-6 rounded-2xl border border-[#F4F1EA]/5 flex flex-col items-center">
                    <span className="text-[10px] uppercase tracking-widest text-[#7A7A7A] font-black mb-1">{key}</span>
                    <span className={`text-xs font-bold tracking-widest uppercase ${
                      val === 'High' ? 'text-[#B0413E]' : 'text-[#F4F1EA]'
                    }`}>{val}</span>
                  </div>
                ))}
              </div>

              <div className="w-full p-8 bg-[#F4F1EA]/2 rounded-3xl border border-[#F4F1EA]/5">
                <p className="text-[10px] uppercase tracking-widest text-[#7A7A7A] font-black mb-4">Reasoning</p>
                <p className="text-[#F4F1EA] font-serif italic leading-relaxed text-lg">"{analysis.estimation.reasoning}"</p>
              </div>

              {isTooLarge && (
                <div className="w-full bg-[#B0413E]/5 border border-[#B0413E]/20 p-6 rounded-3xl flex items-start space-x-4">
                  <AlertCircle className="w-5 h-5 text-[#B0413E] shrink-0" />
                  <div className="space-y-1">
                    <p className="font-bold text-[#B0413E] text-sm">Structural Warning: Large Story</p>
                    <p className="text-xs text-[#7A7A7A] leading-relaxed">This story exceeds the recommended size. We suggest breaking this into smaller units.</p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col space-y-4">
              <button 
                onClick={() => { setIsEstimationModalOpen(false); setStep(Step.REVIEW); }}
                className="w-full bg-[#F4F1EA] hover:bg-white text-[#111111] py-5 rounded-full font-bold uppercase tracking-[0.2em] text-[10px] transition-all"
              >
                Proceed to Final Audit
              </button>
              {isTooLarge && (
                <button 
                  onClick={() => { setIsEstimationModalOpen(false); setStep(Step.BUILDER); }}
                  className="w-full text-[#7A7A7A] hover:text-[#F4F1EA] py-2 text-[10px] uppercase tracking-widest transition-colors font-bold"
                >
                  Return to Builder to Refine
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderStep = () => {
    switch (step) {
      case Step.INTRODUCTION:
        return (
          <div className="max-w-3xl text-center space-y-16 mt-20 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <div className="space-y-6">
              <h1 className="text-7xl md:text-9xl font-serif leading-tight text-[#F4F1EA]">
                Story <span className="italic">Architect</span>
              </h1>
              <p className="text-xl text-[#7A7A7A] leading-relaxed max-w-xl mx-auto font-light">
                Good user stories are a skill. Let’s practice.
              </p>
            </div>
            <div className="pt-8">
              <button 
                onClick={() => setStep(Step.BUILDER)}
                className="bg-[#F4F1EA] text-[#111111] px-16 py-6 rounded-full font-bold uppercase tracking-[0.3em] text-[10px] flex items-center space-x-4 mx-auto hover:bg-white transition-all group"
              >
                <span>Start Practicing</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
              </button>
            </div>
          </div>
        );

      case Step.BUILDER:
        return (
          <div className="w-full max-w-5xl space-y-16 animate-in fade-in duration-700">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
              <div className="space-y-4">
                <h2 className="text-4xl font-serif text-[#F4F1EA]">The Story Framework</h2>
                <p className="text-[#7A7A7A] text-sm font-light">Synthesizing role, intent, and value in a unified perspective.</p>
              </div>
            </div>

            <div className="space-y-16 bg-[#111111] p-16 rounded-[4rem] border border-[#F4F1EA]/5 shadow-2xl relative">
              {/* Persona */}
              <div className="space-y-8">
                <button onClick={() => setActiveExplanation('role')} className="flex items-center space-x-4 text-lg uppercase tracking-[0.4em] text-[#7A7A7A] font-black hover:text-[#F4F1EA] transition-colors">
                  <span>01 Persona</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-[#B0413E]"></div>
                </button>
                <div className="flex flex-col md:flex-row md:items-start space-y-4 md:space-y-0 md:space-x-8">
                  <span className="text-3xl md:text-4xl font-serif text-[#7A7A7A]/40 shrink-0 select-none mt-4">As a</span>
                  <textarea 
                    placeholder="e.g. Frequent Traveler"
                    value={story.role}
                    rows={1}
                    onChange={(e) => setStory({ ...story, role: e.target.value })}
                    className="w-full bg-transparent border-b border-[#F4F1EA]/10 focus:border-[#F4F1EA]/40 outline-none text-6xl md:text-8xl py-2 transition-all placeholder:text-2xl md:placeholder:text-3xl placeholder:text-[#F4F1EA]/10 resize-none font-serif italic text-[#F4F1EA]"
                  />
                </div>
              </div>

              {/* Intent */}
              <div className="space-y-8">
                <button onClick={() => setActiveExplanation('goal')} className="flex items-center space-x-4 text-lg uppercase tracking-[0.4em] text-[#7A7A7A] font-black hover:text-[#F4F1EA] transition-colors">
                  <span>02 Intent</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-[#B0413E]"></div>
                </button>
                <div className="flex flex-col md:flex-row md:items-start space-y-4 md:space-y-0 md:space-x-8">
                  <span className="text-3xl md:text-4xl font-serif text-[#7A7A7A]/40 shrink-0 select-none mt-4">I want to</span>
                  <textarea 
                    placeholder="e.g. bookmark available flights"
                    value={story.goal}
                    rows={2}
                    onChange={(e) => setStory({ ...story, goal: e.target.value })}
                    className="w-full bg-transparent border-b border-[#F4F1EA]/10 focus:border-[#F4F1EA]/40 outline-none text-6xl md:text-8xl py-2 transition-all placeholder:text-2xl md:placeholder:text-3xl placeholder:text-[#F4F1EA]/10 resize-none font-serif italic leading-tight text-[#F4F1EA]"
                  />
                </div>
              </div>

              {/* Value */}
              <div className="space-y-8">
                <button onClick={() => setActiveExplanation('benefit')} className="flex items-center space-x-4 text-lg uppercase tracking-[0.4em] text-[#7A7A7A] font-black hover:text-[#F4F1EA] transition-colors">
                  <span>03 Value</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-[#B0413E]"></div>
                </button>
                <div className="flex flex-col md:flex-row md:items-start space-y-4 md:space-y-0 md:space-x-8">
                  <span className="text-3xl md:text-4xl font-serif text-[#7A7A7A]/40 shrink-0 select-none mt-4">so that</span>
                  <textarea 
                    placeholder="e.g. I can compare costs later"
                    value={story.benefit}
                    rows={2}
                    onChange={(e) => setStory({ ...story, benefit: e.target.value })}
                    className="w-full bg-transparent border-b border-[#F4F1EA]/10 focus:border-[#F4F1EA]/40 outline-none text-6xl md:text-8xl py-2 transition-all placeholder:text-2xl md:placeholder:text-3xl placeholder:text-[#F4F1EA]/10 resize-none font-serif italic leading-tight text-[#F4F1EA]"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-center pt-4">
              <button 
                onClick={() => { setActiveExplanation(null); setIsHelperOpen(true); }} 
                className="flex items-center space-x-4 text-[#7A7A7A] hover:text-[#F4F1EA] transition-all group py-4 px-8 rounded-full hover:bg-[#F4F1EA]/5"
              >
                <Wand2 className="w-4 h-4 opacity-40 group-hover:opacity-100 transition-opacity" />
                <span className="text-[10px] uppercase tracking-[0.4em] font-black">Stuck? Consult the Facilitator</span>
              </button>
            </div>

            <div className="flex justify-between items-center pt-8">
              <button onClick={() => setStep(Step.INTRODUCTION)} className="text-[#7A7A7A] hover:text-[#F4F1EA] flex items-center space-x-3 text-[10px] uppercase tracking-[0.2em] font-bold transition-colors">
                <ChevronLeft className="w-4 h-4" />
                <span>Reset</span>
              </button>
              <button 
                disabled={!story.role || !story.goal || !story.benefit}
                onClick={() => setStep(Step.CRITERIA)}
                className="bg-[#F4F1EA] text-[#111111] px-12 py-5 rounded-full font-bold uppercase tracking-[0.2em] text-[10px] flex items-center space-x-3 hover:bg-white transition-all disabled:opacity-10 active:scale-95"
              >
                <span>Define Constraints</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        );

      case Step.CRITERIA:
        return (
          <div className="w-full max-w-4xl space-y-16 animate-in fade-in duration-700">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
              <div className="space-y-4">
                <h2 className="text-4xl font-serif text-[#F4F1EA]">Acceptance Criteria</h2>
                <p className="text-[#7A7A7A] text-sm font-light">Determining the boundaries of completion for the system.</p>
              </div>
              <button 
                onClick={handleGenerateCriteria}
                disabled={isGeneratingCriteria}
                className="shrink-0 flex items-center space-x-3 bg-[#F4F1EA]/5 hover:bg-[#F4F1EA]/10 text-[#F4F1EA] px-8 py-4 rounded-full border border-[#F4F1EA]/10 transition-all group disabled:opacity-30"
              >
                {isGeneratingCriteria ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4 text-[#7A7A7A]" />}
                <span className="text-[10px] uppercase tracking-widest font-black">Generate Boundaries</span>
              </button>
            </div>

            <div className="space-y-6">
              {criteria.map((c, index) => (
                <div key={c.id} className="group flex items-center space-x-6 bg-[#111111] p-8 rounded-3xl border border-[#F4F1EA]/5 hover:border-[#F4F1EA]/20 transition-all">
                  <span className="text-[#7A7A7A] font-serif italic text-2xl w-8 select-none">{(index + 1).toString().padStart(2, '0')}</span>
                  <input 
                    type="text" 
                    value={c.text}
                    placeholder="Define a success condition..."
                    onChange={(e) => updateCriterion(c.id, e.target.value)}
                    className="flex-grow bg-transparent outline-none text-[#F4F1EA] placeholder:text-[#7A7A7A]/10 text-xl font-light"
                  />
                  <button onClick={() => removeCriterion(c.id)} className="opacity-0 group-hover:opacity-100 p-2 text-[#7A7A7A] hover:text-[#B0413E] transition-all">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
              
              <button onClick={addCriterion} className="w-full py-8 border-2 border-dashed border-[#F4F1EA]/5 rounded-3xl text-[#7A7A7A] hover:border-[#F4F1EA]/20 hover:text-[#F4F1EA] transition-all flex items-center justify-center space-x-3 group">
                <Plus className="w-5 h-5" />
                <span className="text-[10px] uppercase tracking-[0.3em] font-black">Append Boundary</span>
              </button>
            </div>

            <div className="flex justify-between items-center pt-8">
              <button onClick={() => setStep(Step.BUILDER)} className="text-[#7A7A7A] hover:text-[#F4F1EA] flex items-center space-x-3 text-[10px] uppercase tracking-[0.2em] font-bold transition-colors">
                <ChevronLeft className="w-4 h-4" />
                <span>Narrative</span>
              </button>
              <button 
                onClick={handleAnalysis}
                disabled={isAnalyzing || criteria.length === 0}
                className="bg-[#F4F1EA] text-[#111111] px-12 py-5 rounded-full font-bold uppercase tracking-[0.2em] text-[10px] flex items-center space-x-4 hover:bg-white transition-all disabled:opacity-10"
              >
                {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>System Audit</span>
              </button>
            </div>
          </div>
        );

      case Step.REVIEW:
        if (!analysis) return null;
        return (
          <div className="w-full max-w-7xl space-y-16 animate-in fade-in slide-in-from-bottom-8 duration-1000 pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              
              {/* Audit Results */}
              <div className="lg:col-span-8 space-y-12">
                <div className="bg-[#111111] p-16 rounded-[4rem] border border-[#F4F1EA]/10 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-12 opacity-5 select-none pointer-events-none">
                    <CheckCircle className="w-32 h-32 text-[#F4F1EA]" />
                  </div>
                  <h3 className="text-[10px] uppercase tracking-[0.4em] text-[#7A7A7A] font-black mb-12">Architecture Blueprint</h3>
                  <div className="space-y-4">
                    <p className="text-5xl md:text-7xl font-serif leading-relaxed text-[#F4F1EA]">
                      As a <span className="italic border-b border-[#B0413E]/40 pb-1">{story.role}</span>, 
                      I want to <span className="italic border-b border-[#B0413E]/40 pb-1">{story.goal}</span> 
                      so that <span className="italic border-b border-[#B0413E]/40 pb-1">{story.benefit}</span>.
                    </p>
                  </div>
                  
                  {analysis.refinedStory && (
                    <div className="mt-16 pt-12 border-t border-[#F4F1EA]/5">
                      <p className="text-[10px] uppercase tracking-[0.3em] text-[#7A7A7A] mb-6 font-black flex items-center space-x-3">
                        <Sparkles className="w-4 h-4" />
                        <span>System Refinement</span>
                      </p>
                      <p className="text-2xl text-[#7A7A7A] italic font-serif leading-relaxed">"{analysis.refinedStory}"</p>
                    </div>
                  )}
                </div>

                {/* Nodes */}
                <div className="space-y-6">
                  <h4 className="text-[10px] uppercase tracking-[0.4em] text-[#7A7A7A] font-black ml-4">Audit Nodes</h4>
                  <div className="grid grid-cols-1 gap-4">
                    {analysis.feedback.map((f, i) => (
                      <div key={i} className={`p-8 rounded-[2rem] border flex items-start space-x-6 transition-all hover:scale-[1.01] ${
                        f.type === 'warning' ? 'bg-[#B0413E]/5 border-[#B0413E]/20' : 'bg-[#F4F1EA]/2 border-[#F4F1EA]/5'
                      }`}>
                        {f.type === 'success' ? <CheckCircle className="w-6 h-6 text-[#F4F1EA] shrink-0" /> : 
                         f.type === 'warning' ? <AlertCircle className="w-6 h-6 text-[#B0413E] shrink-0" /> : 
                         <Info className="w-6 h-6 text-[#7A7A7A] shrink-0" />}
                        <div className="space-y-2">
                          <p className={`font-bold text-lg ${f.type === 'warning' ? 'text-[#B0413E]' : 'text-[#F4F1EA]'}`}>{f.message}</p>
                          <p className="text-sm text-[#7A7A7A] leading-relaxed font-light">{f.suggestion}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Complexity Vector */}
                {analysis.estimation && (
                  <div className="bg-[#111111] p-12 rounded-[3rem] border border-[#F4F1EA]/10 shadow-xl space-y-12">
                    <div className="flex items-center space-x-4 text-[#F4F1EA]">
                      <Gauge className="w-6 h-6 text-[#7A7A7A]" />
                      <h3 className="text-[10px] uppercase tracking-[0.4em] font-black">Complexity Vector</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
                      <div className="md:col-span-1 flex flex-col items-center justify-center p-10 bg-[#F4F1EA]/2 rounded-3xl border border-[#F4F1EA]/10">
                        <span className="text-[10px] uppercase tracking-widest text-[#7A7A7A] font-bold mb-4">Points</span>
                        <span className="text-8xl font-serif text-[#F4F1EA] leading-none">{analysis.estimation.points}</span>
                        <span className="text-[10px] text-[#7A7A7A] uppercase mt-4 tracking-tighter">Scale</span>
                      </div>
                      
                      <div className="md:col-span-3 space-y-8">
                        <div className="grid grid-cols-3 gap-6">
                          {Object.entries(analysis.estimation.breakdown).map(([key, val]) => (
                            <div key={key} className="bg-[#111111] p-6 rounded-2xl border border-[#F4F1EA]/5 flex flex-col items-center">
                              <span className="text-[10px] uppercase tracking-widest text-[#7A7A7A] font-black mb-2">{key}</span>
                              <span className={`text-sm font-bold tracking-widest uppercase ${
                                val === 'High' ? 'text-[#B0413E]' : 'text-[#7A7A7A]'
                              }`}>{val}</span>
                            </div>
                          ))}
                        </div>
                        <div className="p-8 bg-[#111111] rounded-2xl border border-[#F4F1EA]/2">
                           <p className="text-sm text-[#7A7A7A] italic leading-relaxed font-light">"{analysis.estimation.reasoning}"</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* INVEST Sidebar */}
              <div className="lg:col-span-4 space-y-8">
                <div className="bg-[#111111] p-10 rounded-[3rem] border border-[#F4F1EA]/15 sticky top-12 shadow-2xl">
                  <div className="flex items-center justify-between mb-12">
                    <h3 className="text-[10px] uppercase tracking-[0.3em] text-[#7A7A7A] font-black">INVEST Audit</h3>
                    <div className="px-4 py-2 bg-[#F4F1EA]/5 text-[#F4F1EA] text-[10px] font-black rounded-full border border-[#F4F1EA]/10">
                      {Math.round((analysis.investChecks.filter(c => c.passed).length / 6) * 100)}% PASS
                    </div>
                  </div>
                  
                  <div className="space-y-6">
                    {analysis.investChecks.map(check => (
                      <div key={check.id} className="group cursor-help">
                        <div className="flex items-center justify-between p-2">
                          <div className="flex items-center space-x-4">
                            <div className={`w-1.5 h-1.5 rounded-full ${check.passed ? 'bg-[#F4F1EA]' : 'bg-[#B0413E] shadow-[0_0_15px_rgba(176,65,62,0.4)]'}`}></div>
                            <span className="font-black text-[10px] uppercase tracking-widest text-[#7A7A7A] group-hover:text-[#F4F1EA] transition-colors">{check.label}</span>
                          </div>
                          {!check.passed && <AlertCircle className="w-3 h-3 text-[#B0413E]" />}
                        </div>
                        <div className="ml-6 overflow-hidden max-h-0 group-hover:max-h-60 transition-all duration-500 ease-in-out">
                          <div className="p-6 bg-[#111111] rounded-2xl mt-4 space-y-3 border border-[#F4F1EA]/5">
                            <p className="text-[9px] text-[#7A7A7A] uppercase font-black tracking-widest">Logic</p>
                            <p className="text-xs text-[#7A7A7A] leading-relaxed font-light">{check.reasoning}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-16 pt-10 border-t border-[#F4F1EA]/10 space-y-6 text-center">
                    <button onClick={() => setStep(Step.BUILDER)} className="w-full py-4 text-[#7A7A7A] hover:text-[#F4F1EA] text-[10px] uppercase tracking-[0.3em] font-black transition-all">
                      Re-Construct
                    </button>
                    <button onClick={() => window.print()} className="w-full bg-[#F4F1EA] hover:bg-white text-[#111111] py-5 rounded-full font-bold uppercase tracking-[0.2em] text-[10px] transition-all active:scale-95 shadow-xl">
                      Export Blueprint
                    </button>
                  </div>
                </div>
              </div>

            </div>
          </div>
        );
    }
  };

  return (
    <Layout>
      {error && (
        <div className="fixed top-32 left-1/2 -translate-x-1/2 bg-[#B0413E] text-[#F4F1EA] px-8 py-4 rounded-full flex items-center space-x-4 backdrop-blur-md z-50 shadow-2xl animate-in slide-in-from-top-4">
          <AlertCircle className="w-5 h-5" />
          <span className="text-[10px] font-black uppercase tracking-widest">{error}</span>
          <button onClick={() => setError(null)} className="ml-2 opacity-50 hover:opacity-100"><X className="w-4 h-4"/></button>
        </div>
      )}
      
      {/* Progress */}
      {step !== Step.INTRODUCTION && (
        <div className="w-full max-w-2xl mx-auto flex items-center justify-between mb-24 px-8 mt-12 animate-in fade-in duration-1000">
          {[Step.BUILDER, Step.CRITERIA, Step.REVIEW].map((s, i) => {
            const steps = [Step.BUILDER, Step.CRITERIA, Step.REVIEW];
            const currentIndex = steps.indexOf(step);
            const active = steps.indexOf(s) <= currentIndex;
            return (
              <React.Fragment key={s}>
                <div className={`relative flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all duration-700 ${
                  active ? 'border-[#F4F1EA] bg-[#F4F1EA]/2 text-[#F4F1EA]' : 'border-[#F4F1EA]/5 text-[#7A7A7A]'
                }`}>
                  <span className="text-[10px] font-black">{(i + 1).toString().padStart(2, '0')}</span>
                  {active && s === step && <div className="absolute inset-0 rounded-full animate-ping bg-[#F4F1EA]/10"></div>}
                </div>
                {i < 2 && (
                  <div className={`flex-grow h-0.5 mx-6 transition-all duration-1000 ${
                    steps.indexOf(steps[i+1]) <= currentIndex ? 'bg-[#F4F1EA]/10' : 'bg-[#F4F1EA]/2'
                  }`}></div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      )}

      {renderStep()}
      {renderExplanationPanel()}
      {renderHelperModal()}
      {renderEstimationModal()}
    </Layout>
  );
};

export default App;