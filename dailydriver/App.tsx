
import { useState, useEffect, useRef } from 'react';
import type { FC, FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Clock, User, ChevronRight, RotateCcw, BarChart3, AlertCircle, CheckCircle2, MessageSquare, Calendar, ExternalLink, Settings2, Plus, X, ChevronDown } from 'lucide-react';
import { Participant, TimerState, StandupInsights, Blocker } from './types';
import { generateStandupNotes } from './services/geminiService';
import TimerDisplay from './components/TimerDisplay';
import PromptCard from './components/PromptCard';

const App: FC = () => {
  const [timePerPerson, setTimePerPerson] = useState(90); // Default 90s
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [manualBlockers, setManualBlockers] = useState<Blocker[]>([]);
  const [manualFollowUps, setManualFollowUps] = useState<string[]>([]);
  const [newName, setNewName] = useState('');
  const [newBlockerIssue, setNewBlockerIssue] = useState('');
  const [newBlockerOwner, setNewBlockerOwner] = useState('');
  const [newFollowUp, setNewFollowUp] = useState('');
  const [sessionActive, setSessionActive] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [totalSessionTime, setTotalSessionTime] = useState(0);
  const [timeLeft, setTimeLeft] = useState(timePerPerson);
  const [timerState, setTimerState] = useState<TimerState>(TimerState.IDLE);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [standupInsights, setStandupInsights] = useState<StandupInsights | null>(null);
  const [isGeneratingNotes, setIsGeneratingNotes] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showBlockerInput, setShowBlockerInput] = useState(false);
  const [showNoteInput, setShowNoteInput] = useState(false);

  // Use 'number' for browser-based timers
  const timerRef = useRef<number | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const sessionStartTimeRef = useRef<number>(0);

  const addParticipant = (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setParticipants([...participants, { id: Date.now().toString(), name: newName, isCompleted: false }]);
    setNewBlockerOwner(newName); // Auto-select for blocker entry
    setNewName('');
  };

  const addManualBlocker = (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!newBlockerIssue.trim()) return;
    
    let owner = newBlockerOwner.trim();
    
    // If in session, default to current speaker
    if (sessionActive && !owner) {
        owner = participants[currentIdx]?.name;
    }
    
    // Enforce owner selection in setup
    if (!owner) {
        if (participants.length > 0) return; 
        owner = 'General';
    }

    setManualBlockers([...manualBlockers, { owner, issue: newBlockerIssue.trim() }]);
    setNewBlockerIssue('');
    setNewBlockerOwner('');
    setShowBlockerInput(false);
  };

  const removeManualBlocker = (idx: number) => {
    setManualBlockers(manualBlockers.filter((_, i) => i !== idx));
  };

  const addManualFollowUp = (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!newFollowUp.trim()) return;
    setManualFollowUps([...manualFollowUps, newFollowUp.trim()]);
    setNewFollowUp('');
    setShowNoteInput(false);
  };

  const removeManualFollowUp = (idx: number) => {
    setManualFollowUps(manualFollowUps.filter((_, i) => i !== idx));
  };

  const removeParticipant = (id: string) => {
    setParticipants(participants.filter(p => p.id !== id));
  };

  const startStandup = async () => {
    if (participants.length === 0) return;
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.start();
      sessionStartTimeRef.current = Date.now();
      setSessionActive(true);
      setShowResults(false);
      setTimerState(TimerState.RUNNING);
      setTimeLeft(timePerPerson);
      setCurrentIdx(0);
      setStandupInsights(null);
    } catch (err) {
      console.error("Microphone access denied or error:", err);
      alert("Microphone access is required to generate standup notes. Please enable it and try again.");
    }
  };

  const stopStandup = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
    setSessionActive(false);
    setShowResults(false);
    setTimerState(TimerState.IDLE);
    setTimeLeft(timePerPerson);
    // Reset participant status
    setParticipants(participants.map(p => ({ ...p, isCompleted: false, timeSpent: undefined })));
    setManualBlockers([]);
    setManualFollowUps([]);
    setStandupInsights(null);
  };

  const toggleTimer = () => {
    if (timerState === TimerState.RUNNING) {
      setTimerState(TimerState.PAUSED);
    } else {
      setTimerState(TimerState.RUNNING);
    }
  };

  const processAudioAndGenerateNotes = async () => {
    if (audioChunksRef.current.length === 0) return;
    
    setIsGeneratingNotes(true);
    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
    
    const reader = new FileReader();
    reader.readAsDataURL(audioBlob);
    reader.onloadend = async () => {
      const base64Audio = (reader.result as string).split(',')[1];
      const insights = await generateStandupNotes(base64Audio, 'audio/webm');
      setStandupInsights(insights);
      setIsGeneratingNotes(false);
    };
  };

  const nextSpeaker = () => {
    const updated = [...participants];
    if (updated[currentIdx]) {
      updated[currentIdx].isCompleted = true;
      updated[currentIdx].timeSpent = timePerPerson - timeLeft;
      setParticipants(updated);
    }

    if (currentIdx < participants.length - 1) {
      setCurrentIdx(currentIdx + 1);
      setTimeLeft(timePerPerson); // Reset timer for the next team member
      setTimerState(TimerState.RUNNING);
    } else {
      setTimerState(TimerState.FINISHED);
      if (timerRef.current) clearInterval(timerRef.current);
      
      const totalTime = Math.floor((Date.now() - sessionStartTimeRef.current) / 1000);
      setTotalSessionTime(totalTime);
      setShowResults(true);

      // Stop recording when standup is complete
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
        mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
        processAudioAndGenerateNotes();
      }
    }
  };

  useEffect(() => {
    if (timerState === TimerState.RUNNING || timerState === TimerState.ALARM_HALFWAY || timerState === TimerState.ALARM_WRAPUP) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 0) {
            setTimerState(TimerState.FINISHED);
            if (timerRef.current) clearInterval(timerRef.current);
            return 0;
          }

          const nextVal = prev - 1;

          // Alert Logic - Halfway and Wrap-up
          const halfway = Math.floor(timePerPerson / 2);
          const wrapup = 30; // Always 30s wrap up if time allows, otherwise 1/4th

          if (nextVal === halfway) setTimerState(TimerState.ALARM_HALFWAY);
          if (nextVal === wrapup) setTimerState(TimerState.ALARM_WRAPUP);
          
          // Revert visual alarm state after 5 seconds
          if (nextVal === halfway - 5 && timerState === TimerState.ALARM_HALFWAY) setTimerState(TimerState.RUNNING);
          if (nextVal === wrapup - 5 && timerState === TimerState.ALARM_WRAPUP) setTimerState(TimerState.RUNNING);

          return nextVal;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerState]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Setup View
  if (!sessionActive && !showResults) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 max-w-3xl mx-auto text-center">
        <header className="mb-12">
          <div className="flex justify-center mb-6">
            <div className="relative w-20 h-20 flex items-center justify-center">
              {/* Blue Planet */}
              <div className="w-12 h-12 bg-blue-600 rounded-full shadow-[0_0_40px_rgba(37,99,235,0.4)] z-10 relative flex items-center justify-center overflow-hidden">
                <div className="w-full h-full bg-gradient-to-tr from-blue-700 to-blue-500 opacity-80"></div>
              </div>

              {/* Orbiting Dot Container */}
              <motion.div
                className="absolute w-full h-full"
                animate={{ rotate: 360 }}
                transition={{
                  duration: 12,
                  repeat: Infinity,
                  ease: "linear"
                }}
              >
                {/* The Dot */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 bg-white rounded-full shadow-[0_0_15px_rgba(255,255,255,1)]"></div>
              </motion.div>
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-light tracking-tight mb-4">Blue Dot Standup</h1>
          <p className="text-slate-400 text-lg font-light leading-relaxed max-w-md mx-auto">
            Focus your team's collective energy. A minimalist orbit for your daily standup.
          </p>
          
          <div className="mt-6 flex justify-center">
            <button 
              onClick={() => setShowSettings(!showSettings)}
              className="flex items-center gap-2 text-slate-500 hover:text-blue-400 transition-colors text-xs uppercase tracking-widest font-bold"
            >
              <Settings2 className="w-4 h-4" />
              {formatTime(timePerPerson)} per person
            </button>
          </div>
        </header>

        <AnimatePresence>
          {showSettings && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="w-full max-w-md mb-8 overflow-hidden"
            >
              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
                <label className="block text-slate-400 text-[10px] uppercase tracking-widest font-bold mb-4">Time Box Adjustment (Max 5m)</label>
                <input 
                  type="range" 
                  min="30" 
                  max="300" 
                  step="30"
                  value={timePerPerson}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    setTimePerPerson(val);
                    setTimeLeft(val);
                  }}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
                <div className="flex justify-between mt-2 text-[10px] font-mono text-slate-600">
                  <span>30s</span>
                  <span className="text-blue-400 font-bold">{formatTime(timePerPerson)}</span>
                  <span>5m</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="w-full bg-slate-900/40 p-6 md:p-8 rounded-3xl border border-slate-800 shadow-2xl backdrop-blur-md">
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-slate-400 text-[10px] uppercase tracking-widest font-bold">Team Members</h3>
              <span className="text-slate-600 text-[10px] font-mono">{participants.length} Synced</span>
            </div>
            <form onSubmit={addParticipant} className="flex flex-col sm:flex-row gap-3 mb-4">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Enter team member name..."
                className="flex-1 bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
              />
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl transition-all font-medium whitespace-nowrap w-full sm:w-auto flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Member
              </button>
            </form>

            <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
              {participants.map((p) => (
                <div key={p.id} className="flex items-center justify-between bg-slate-800/30 p-3 rounded-xl group border border-transparent hover:border-slate-700 transition-all">
                  <span className="text-slate-200 text-sm">{p.name}</span>
                  <button
                    onClick={() => removeParticipant(p.id)}
                    className="text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="mb-8 pt-6 border-t border-slate-800/50">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-slate-400 text-[10px] uppercase tracking-widest font-bold">Blockers</h3>
              <span className="text-slate-600 text-[10px] font-mono">{manualBlockers.length} Logged</span>
            </div>
            
            <div className="flex flex-col gap-3 mb-4">
              <div className="flex gap-2">
                {participants.length > 0 ? (
                  <div className="relative w-1/3">
                    <select
                      value={newBlockerOwner}
                      onChange={(e) => setNewBlockerOwner(e.target.value)}
                      className="w-full h-full appearance-none bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-sm"
                    >
                      <option value="" disabled>Select Owner</option>
                      {participants.map(p => (
                        <option key={p.id} value={p.name}>{p.name}</option>
                      ))}
                    </select>
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </div>
                ) : (
                   <div className="w-1/3 bg-slate-800/20 border border-slate-800 rounded-xl px-4 py-3 text-slate-600 text-sm italic flex items-center justify-center">
                     Add members
                   </div>
                )}
                <input
                  type="text"
                  value={newBlockerIssue}
                  onChange={(e) => setNewBlockerIssue(e.target.value)}
                  placeholder="Describe the blocker..."
                  className="flex-1 bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-sm"
                />
              </div>
              <button
                onClick={() => addManualBlocker()}
                disabled={!newBlockerIssue.trim() || (!newBlockerOwner && participants.length > 0)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 py-3 rounded-xl transition-all font-medium text-sm flex items-center justify-center gap-2 border border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Log
              </button>
            </div>

            <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
              {manualBlockers.map((b, idx) => (
                <div key={idx} className="flex items-center justify-between bg-amber-500/5 p-3 rounded-xl group border border-amber-500/10 hover:border-amber-500/20 transition-all">
                  <div className="flex flex-col text-left">
                    <span className="text-amber-400 text-[10px] uppercase tracking-widest font-bold">{b.owner}</span>
                    <span className="text-slate-300 text-sm">{b.issue}</span>
                  </div>
                  <button
                    onClick={() => removeManualBlocker(idx)}
                    className="text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="mb-8 pt-6 border-t border-slate-800/50">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-slate-400 text-[10px] uppercase tracking-widest font-bold">Notes</h3>
              <span className="text-slate-600 text-[10px] font-mono">{manualFollowUps.length} Logged</span>
            </div>
            
            <form onSubmit={addManualFollowUp} className="flex flex-col sm:flex-row gap-3 mb-4">
              <input
                type="text"
                value={newFollowUp}
                onChange={(e) => setNewFollowUp(e.target.value)}
                placeholder="Add a follow-up or note..."
                className="flex-1 bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-sm"
              />
              <button
                type="submit"
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-6 py-3 rounded-xl transition-all font-medium text-sm flex items-center justify-center gap-2 border border-slate-700"
              >
                <Plus className="w-4 h-4" />
                Add Note
              </button>
            </form>

            <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
              {manualFollowUps.map((f, idx) => (
                <div key={idx} className="flex items-center justify-between bg-slate-800/30 p-3 rounded-xl group border border-transparent hover:border-slate-700 transition-all">
                  <span className="text-slate-300 text-sm text-left">{f}</span>
                  <button
                    onClick={() => removeManualFollowUp(idx)}
                    className="text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={startStandup}
            disabled={participants.length === 0}
            className="w-full bg-white hover:bg-slate-100 text-slate-900 py-4 rounded-xl font-bold text-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-xl"
          >
            Commence Standup
          </button>
        </div>

        <footer className="mt-16 text-slate-600 text-[10px] tracking-[0.4em] uppercase font-bold">
          Blue Dot Technology &bull; Perspective Matters
        </footer>
      </div>
    );
  }

  // Active Session View
  const currentParticipant = participants[currentIdx];

  // Results View
  if (showResults || isGeneratingNotes || standupInsights || manualBlockers.length > 0 || manualFollowUps.length > 0) {
    const combinedBlockers = [
      ...manualBlockers,
      ...(standupInsights?.blockers || [])
    ];

    const combinedFollowUps = [
      ...manualFollowUps,
      ...(standupInsights?.followUps || [])
    ];

    const displayInsights = standupInsights || {
      summary: combinedBlockers.length > 0 || combinedFollowUps.length > 0
        ? `${combinedBlockers.length} blocker(s) and ${combinedFollowUps.length} note(s) surfaced manually.` 
        : "No significant signals detected in the session.",
      blockers: combinedBlockers,
      followUps: combinedFollowUps,
      health: combinedBlockers.length > 0 ? 'Attention needed' : 'Strong',
      healthReason: combinedBlockers.length > 0 ? 'Manual blockers logged' : 'No blockers detected'
    };

    return (
      <div className="min-h-screen bg-slate-950 flex flex-col p-6 md:p-12 relative overflow-hidden">
        {/* Background Decorative Elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-20">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 2 }}
            className="absolute -top-24 -left-24 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px]"
          />
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto w-full relative z-10"
        >
          <header className="text-center mb-12">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-blue-600/10 rounded-full flex items-center justify-center border border-blue-500/20">
                <Trophy className="w-8 h-8 text-blue-400" />
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl font-light text-white tracking-tight mb-2">Orbit Complete</h1>
            <p className="text-slate-500 font-mono text-[10px] uppercase tracking-[0.4em]">System Debrief & Action Signals</p>
          </header>

          {isGeneratingNotes ? (
            <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-12 backdrop-blur-md flex flex-col items-center justify-center text-center min-h-[400px]">
              <div className="w-12 h-12 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mb-6"></div>
              <p className="text-slate-400 font-light italic animate-pulse">Processing standup signals...</p>
              <div className="mt-4 text-[10px] uppercase tracking-widest text-slate-600 font-bold">Extracting actionable data</div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Signal Summary Card */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 bg-slate-900/40 border border-slate-800 rounded-3xl p-8 backdrop-blur-md">
                  <div className="text-blue-500 text-[10px] uppercase tracking-[0.4em] mb-4 font-black">Daily Signal Summary</div>
                  <p className="text-xl md:text-2xl text-slate-200 font-light leading-relaxed">
                    {displayInsights.summary}
                  </p>
                </div>
                
                <div className={`bg-slate-900/40 border border-slate-800 rounded-3xl p-8 backdrop-blur-md flex flex-col items-center justify-center text-center ${displayInsights.health === 'Strong' ? 'border-emerald-500/20' : 'border-amber-500/20'}`}>
                  <div className="text-slate-500 text-[10px] uppercase tracking-[0.4em] mb-4 font-black">Standup Health</div>
                  <div className={`flex items-center gap-2 text-2xl font-light mb-2 ${displayInsights.health === 'Strong' ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {displayInsights.health === 'Strong' ? <CheckCircle2 className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
                    {displayInsights.health}
                  </div>
                  <div className="text-slate-600 text-[10px] uppercase tracking-widest font-bold">{displayInsights.healthReason || (displayInsights.health === 'Strong' ? 'Goals clear & synced' : 'Attention required')}</div>
                </div>
              </div>

              {/* Blockers Section */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-8 backdrop-blur-md">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-amber-500" />
                    <h3 className="text-xl font-light text-white">System Blockers</h3>
                  </div>
                  <div className="bg-amber-500/10 text-amber-500 text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-widest">
                    {combinedBlockers.length} Raised
                  </div>
                </div>

                {combinedBlockers.length === 0 ? (
                  <div className="py-12 text-center border border-dashed border-slate-800 rounded-2xl">
                    <p className="text-slate-600 italic">No blockers detected in the signal.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {combinedBlockers.map((blocker, idx) => (
                      <div key={idx} className="bg-slate-800/30 border border-slate-800 rounded-2xl p-6 group hover:border-amber-500/30 transition-all">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-amber-400 font-mono text-xs uppercase tracking-widest font-bold">Blocker</span>
                              <span className="text-slate-500 text-xs">—</span>
                              <span className="text-slate-200 font-bold">{blocker.owner}</span>
                            </div>
                            <p className="text-slate-300 font-light">{blocker.issue}</p>
                          </div>
                          <div className="flex gap-2">
                            <button className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-xl text-[10px] uppercase tracking-widest font-bold transition-all border border-slate-700">
                              <MessageSquare className="w-3 h-3" />
                              Take Offline
                            </button>
                            <button className="flex items-center gap-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 px-4 py-2 rounded-xl text-[10px] uppercase tracking-widest font-bold transition-all border border-blue-500/20">
                              <Calendar className="w-3 h-3" />
                              Schedule
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Follow-ups Section */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-8 backdrop-blur-md">
                <div className="flex items-center gap-3 mb-8">
                  <ExternalLink className="w-5 h-5 text-blue-400" />
                  <h3 className="text-xl font-light text-white">Next Actions</h3>
                </div>
                <ul className="space-y-3">
                  {displayInsights.followUps.map((action, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-slate-400 font-light">
                      <div className="mt-1.5 w-1.5 h-1.5 bg-blue-500 rounded-full shrink-0" />
                      {action}
                    </li>
                  ))}
                  {displayInsights.followUps.length === 0 && (
                    <li className="text-slate-600 italic">No specific follow-ups extracted.</li>
                  )}
                </ul>
              </div>

              <div className="flex flex-col md:flex-row gap-4 pt-6">
                <button
                  onClick={stopStandup}
                  className="flex-1 px-8 py-5 bg-white hover:bg-slate-100 text-slate-900 rounded-2xl font-bold transition-all shadow-xl uppercase tracking-widest text-xs flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Return to Orbit
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col p-6 md:p-12 relative overflow-hidden">
      {/* Background Decorative Element */}
      <div className="absolute top-0 right-0 p-12 opacity-10">
        <div className="w-64 h-64 border border-blue-500 rounded-full"></div>
      </div>

      <div className="flex justify-between items-center mb-4 md:mb-12 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div>
          <span className="text-slate-400 font-mono text-xs tracking-[0.3em] uppercase font-bold">Session Active</span>
        </div>
        <button
          onClick={stopStandup}
          className="text-slate-500 hover:text-white transition-colors text-xs font-bold border border-slate-800 px-5 py-2 rounded-full uppercase tracking-widest bg-slate-900/50 backdrop-blur-sm"
        >
          End Session
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center max-w-6xl mx-auto w-full relative z-10">
        <div className="text-center mb-4 md:mb-8">
          <div className="text-blue-500 text-[10px] md:text-xs uppercase tracking-[0.4em] mb-2 md:mb-3 font-black">Speaking Now</div>
          <h2 className="text-3xl md:text-7xl font-light text-slate-100 tracking-tight">{currentParticipant?.name}</h2>
          
          <div className="mt-4 md:mt-8 flex justify-center gap-3">
             {participants.map((p, idx) => (
               <div 
                key={p.id} 
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  idx === currentIdx ? 'bg-blue-500 w-12' : p.isCompleted ? 'bg-blue-900/40 w-4' : 'bg-slate-800 w-4'
                }`}
               />
             ))}
          </div>
        </div>

        <div className="my-4 md:my-8">
          <TimerDisplay secondsRemaining={timeLeft} totalSeconds={timePerPerson} state={timerState} />
        </div>

        {timerState === TimerState.ALARM_HALFWAY && (
          <div className="mb-6 text-blue-400 mono text-xs tracking-widest uppercase animate-pulse font-bold">Halfway Point &bull; Stay Concise</div>
        )}
        {timerState === TimerState.ALARM_WRAPUP && (
          <div className="mb-6 text-amber-500 mono text-xs tracking-widest uppercase animate-pulse font-bold">1 Minute Left &bull; Wrap Up Speech</div>
        )}
        {timerState === TimerState.FINISHED && (
          <div className="mb-6 text-red-500 mono text-xs tracking-widest uppercase animate-bounce font-bold">Time Expired</div>
        )}

        <div className="w-full">
          <PromptCard />
        </div>

        <div className="mt-6 md:mt-16 flex flex-col md:flex-row gap-4 w-full max-w-lg">
          <button
            onClick={() => setShowBlockerInput(!showBlockerInput)}
            className="flex-1 px-4 py-3 md:px-6 md:py-4 bg-slate-900 border border-slate-800 rounded-xl md:rounded-2xl text-slate-300 hover:bg-slate-800 transition-all font-bold uppercase tracking-widest text-[10px] flex items-center justify-center gap-2"
          >
            <AlertCircle className="w-4 h-4 text-amber-500" />
            Raise Blocker
          </button>
          <button
            onClick={() => setShowNoteInput(!showNoteInput)}
            className="flex-1 px-4 py-3 md:px-6 md:py-4 bg-slate-900 border border-slate-800 rounded-xl md:rounded-2xl text-slate-300 hover:bg-slate-800 transition-all font-bold uppercase tracking-widest text-[10px] flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4 text-blue-400" />
            Add Note
          </button>
          <button
            onClick={nextSpeaker}
            className="flex-[2] px-6 py-3 md:px-10 md:py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl md:rounded-2xl font-bold transition-all shadow-[0_10px_40px_rgba(37,99,235,0.3)] uppercase tracking-widest text-[10px]"
          >
            {currentIdx < participants.length - 1 ? 'Next Speaker' : 'Complete Standup'}
          </button>
        </div>

        <AnimatePresence>
          {showBlockerInput && (
            <motion.div 
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="fixed bottom-12 left-1/2 -translate-x-1/2 w-full max-w-lg z-50 p-6"
            >
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl backdrop-blur-xl">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-amber-500 text-[10px] uppercase tracking-widest font-bold">Raise Active Blocker</h3>
                  <button onClick={() => setShowBlockerInput(false)} className="text-slate-500 hover:text-white"><X className="w-4 h-4" /></button>
                </div>
                <div className="flex flex-col gap-4">
                  <input
                    autoFocus
                    type="text"
                    value={newBlockerIssue}
                    onChange={(e) => setNewBlockerIssue(e.target.value)}
                    placeholder="What's blocking the system?"
                    className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all"
                  />
                  <button
                    onClick={() => addManualBlocker()}
                    className="bg-amber-600 hover:bg-amber-500 text-white py-3 rounded-xl font-bold uppercase tracking-widest text-xs"
                  >
                    Log Blocker
                  </button>
                </div>
              </div>
            </motion.div>
          )}
          
          {showNoteInput && (
            <motion.div 
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="fixed bottom-12 left-1/2 -translate-x-1/2 w-full max-w-lg z-50 p-6"
            >
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl backdrop-blur-xl">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-blue-400 text-[10px] uppercase tracking-widest font-bold">Add Manual Note</h3>
                  <button onClick={() => setShowNoteInput(false)} className="text-slate-500 hover:text-white"><X className="w-4 h-4" /></button>
                </div>
                <div className="flex flex-col gap-4">
                  <input
                    autoFocus
                    type="text"
                    value={newFollowUp}
                    onChange={(e) => setNewFollowUp(e.target.value)}
                    placeholder="Capture a follow-up or action..."
                    className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                  />
                  <button
                    onClick={() => addManualFollowUp()}
                    className="bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-xl font-bold uppercase tracking-widest text-xs"
                  >
                    Log Action
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-12 text-center relative z-10">
        <div className="text-slate-600 font-mono text-[10px] uppercase tracking-[0.2em]">
          Team Progress: <span className="text-slate-400">{currentIdx + 1}</span> of <span className="text-slate-400">{participants.length}</span>
        </div>
      </div>
    </div>
  );
};

export default App;
