import { useState, useEffect } from 'react';
import { generateProblemSet, type Problem, type FractionType, generateProblem } from './lib/problems';
import { Fraction } from './components/Fraction';
import { NumberLine } from './components/NumberLine';
import { CircularProgress } from './components/CircularProgress';
import { Flame, Info, CheckCircle2, ChevronRight } from 'lucide-react';

function App() {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [currentProblemIndex, setCurrentProblemIndex] = useState(0);
  const [streak, setStreak] = useState(0);
  
  // Drawer state
  const [showDrawer, setShowDrawer] = useState(false);
  
  // Track correct/incorrect for the progress bar and dashboard
  const [history, setHistory] = useState<boolean[]>([]);
  
  const [masteryProfile, setMasteryProfile] = useState<Record<FractionType, { correct: number; total: number }>>({
    same_denominator: { correct: 0, total: 0 },
    same_numerator: { correct: 0, total: 0 },
    benchmarks: { correct: 0, total: 0 },
    unlike: { correct: 0, total: 0 }
  });

  const [isSessionComplete, setIsSessionComplete] = useState(false);

  useEffect(() => {
    // Initialize session
    startNewSession();
  }, []);

  const startNewSession = () => {
    setProblems(generateProblemSet(10));
    setCurrentProblemIndex(0);
    setHistory([]);
    setIsSessionComplete(false);
  };

  const currentProblem = problems[currentProblemIndex];

  const playDing = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // High pitch (A5)
      
      gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.3, audioCtx.currentTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.3);
      
      // Prevent AudioContext exhaustion
      setTimeout(() => {
        if (audioCtx.state !== 'closed') {
           audioCtx.close();
        }
      }, 500);
    } catch (e) {
      console.error("Audio API not supported or failed to play");
    }
  };

  const handleAnswer = (answer: '<' | '=' | '>') => {
    if (!currentProblem || showDrawer) return;
    
    const isCorrect = answer === currentProblem.correctAnswer;
    
    // Update mastery profile
    setMasteryProfile(prev => ({
      ...prev,
      [currentProblem.type]: {
        correct: prev[currentProblem.type].correct + (isCorrect ? 1 : 0),
        total: prev[currentProblem.type].total + 1
      }
    }));

    if (isCorrect) {
      playDing();
      setStreak(s => s + 1);
      setHistory(h => [...h, true]);
      
      // Move to next problem or end session
      setTimeout(() => {
        if (currentProblemIndex < problems.length - 1) {
          setCurrentProblemIndex(i => i + 1);
        } else {
          setIsSessionComplete(true);
        }
      }, 500);
    } else {
      setStreak(0);
      setHistory(h => [...h, false]);
      setShowDrawer(true);
      
      // Stealth assessment engine: if wrong on same_numerator, flag and add one more
      if (currentProblem.type === 'same_numerator') {
        const nextProblem = generateProblem('same_numerator');
        setProblems(prev => {
          const newProblems = [...prev];
          newProblems.splice(currentProblemIndex + 1, 0, nextProblem);
          return newProblems;
        });
      }
    }
  };

  const handleUnderstand = () => {
    setShowDrawer(false);
    if (currentProblemIndex < problems.length - 1) {
      setCurrentProblemIndex(i => i + 1);
    } else {
      setIsSessionComplete(true);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      <header className="p-4 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10 flex flex-col max-w-2xl mx-auto w-full">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-xl font-bold tracking-tight text-slate-100">Magnitude <span className="text-teal-400">Pro</span></h1>
          
          <div className="flex items-center gap-2">
             <div className="text-teal-400 font-bold flex items-center gap-1 text-lg">
               <Flame className="w-5 h-5 fill-current" />
               {streak}
             </div>
          </div>
        </div>
        
        {/* Session Status Bar */}
        <div className="flex gap-1 h-2 w-full">
           {Array.from({ length: Math.max(10, problems.length) }).map((_, i) => {
              const isPast = i < history.length;
              const isCorrect = isPast ? history[i] : null;
              
              let bgColor = "bg-slate-800";
              if (isPast) {
                 bgColor = isCorrect ? "bg-teal-400" : "bg-slate-600";
              }
              
              return (
                <div key={i} className={`flex-1 rounded-full ${bgColor} transition-colors duration-300`}></div>
              );
           })}
        </div>
      </header>
      
      <main className="flex-1 w-full max-w-2xl mx-auto p-4 flex flex-col justify-center relative overflow-hidden">
        {!isSessionComplete && currentProblem ? (
          <div className="flex-1 flex flex-col justify-center items-center w-full animate-in fade-in zoom-in-95 duration-500">
            {/* Main Practice Stage */}
            <div className="flex items-center justify-center gap-12 sm:gap-24 mb-16 bg-slate-800/50 p-10 rounded-3xl border border-slate-800 shadow-xl w-full">
              <Fraction fraction={currentProblem.fraction1} />
              <div className="w-8 h-8 rounded-full border border-slate-700 bg-slate-800 flex items-center justify-center text-slate-500 font-bold">
                 ?
              </div>
              <Fraction fraction={currentProblem.fraction2} />
            </div>

            {/* Control Panel */}
            <div className={`grid grid-cols-3 gap-4 w-full max-w-md transition-opacity duration-300 ${showDrawer ? 'opacity-30 pointer-events-none' : 'opacity-100'}`}>
              <button 
                onClick={() => handleAnswer('<')}
                className="py-6 rounded-2xl bg-slate-800 border-2 border-slate-700 hover:border-teal-400 hover:text-teal-400 hover:bg-slate-800/80 hover:shadow-[0_0_15px_rgba(45,212,191,0.2)] transition-all duration-200 text-3xl font-bold active:scale-95 text-slate-300"
              >
                &lt;
              </button>
              <button 
                onClick={() => handleAnswer('=')}
                className="py-6 rounded-2xl bg-slate-800 border-2 border-slate-700 hover:border-teal-400 hover:text-teal-400 hover:bg-slate-800/80 hover:shadow-[0_0_15px_rgba(45,212,191,0.2)] transition-all duration-200 text-3xl font-bold active:scale-95 text-slate-300"
              >
                =
              </button>
              <button 
                onClick={() => handleAnswer('>')}
                className="py-6 rounded-2xl bg-slate-800 border-2 border-slate-700 hover:border-teal-400 hover:text-teal-400 hover:bg-slate-800/80 hover:shadow-[0_0_15px_rgba(45,212,191,0.2)] transition-all duration-200 text-3xl font-bold active:scale-95 text-slate-300"
              >
                &gt;
              </button>
            </div>
          </div>
        ) : isSessionComplete ? (
          <div className="flex-1 w-full max-w-xl mx-auto flex flex-col items-center justify-center animate-in fade-in zoom-in-95 duration-700">
            <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-teal-400" />
              Session Complete
            </h2>
            
            <div className="grid grid-cols-2 gap-6 w-full mb-12">
               <CircularProgress 
                 value={masteryProfile.same_denominator.total === 0 ? 0 : Math.round((masteryProfile.same_denominator.correct / masteryProfile.same_denominator.total) * 100)} 
                 label="Same Denom" 
               />
               <CircularProgress 
                 value={masteryProfile.same_numerator.total === 0 ? 0 : Math.round((masteryProfile.same_numerator.correct / masteryProfile.same_numerator.total) * 100)} 
                 label="Same Numerator" 
               />
               <CircularProgress 
                 value={masteryProfile.benchmarks.total === 0 ? 0 : Math.round((masteryProfile.benchmarks.correct / masteryProfile.benchmarks.total) * 100)} 
                 label="Benchmarks" 
               />
               <CircularProgress 
                 value={masteryProfile.unlike.total === 0 ? 0 : Math.round((masteryProfile.unlike.correct / masteryProfile.unlike.total) * 100)} 
                 label="Unlike" 
               />
            </div>
            
            <button 
              onClick={startNewSession}
              className="px-8 py-4 bg-teal-500 hover:bg-teal-400 text-slate-900 font-bold rounded-xl transition-colors duration-200 text-lg flex items-center gap-2"
            >
              Start Next Session <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-center items-center">
             <p className="text-slate-400 text-xl font-medium animate-pulse">Loading problem...</p>
          </div>
        )}
      </main>

      {/* Logic Breakdown Drawer */}
      <div className={`fixed bottom-0 left-0 right-0 bg-slate-900 border-t-2 border-slate-700 p-6 shadow-2xl transition-transform duration-300 ease-out z-50 ${showDrawer ? 'translate-y-0' : 'translate-y-full'}`}>
         <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-2 text-rose-400 font-bold mb-6 text-lg">
              <Info className="w-5 h-5" /> Logic Breakdown
            </div>
            
            {currentProblem && (
              <div className="mb-8">
                <NumberLine 
                  fraction={currentProblem.fraction1} 
                  colorClass="text-teal-400" 
                  fillColorClass="bg-teal-400" 
                />
                <NumberLine 
                  fraction={currentProblem.fraction2} 
                  colorClass="text-slate-400" 
                  fillColorClass="bg-slate-500" 
                />
              </div>
            )}
            
            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 mb-6">
              <p className="text-slate-200 text-lg">{currentProblem?.strategyText}</p>
            </div>
            
            <button 
              onClick={handleUnderstand}
              className="w-full py-4 bg-slate-800 border-2 border-slate-700 hover:bg-slate-700 text-slate-100 font-bold rounded-xl transition-colors duration-200 text-lg flex items-center justify-center gap-2"
            >
              I understand <ChevronRight className="w-5 h-5" />
            </button>
         </div>
      </div>
    </div>
  );
}

export default App;
