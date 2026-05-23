import React, { useState, useEffect, useRef } from 'react';
import { Clock, Play, Pause, RotateCcw } from 'lucide-react';

export const PomodoroTimer: React.FC = () => {
  const [workMinutes, setWorkMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [selectedMinutes, setSelectedMinutes] = useState(25);
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const playBell = () => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  };

  const recordSession = () => {
    const today = new Date().toISOString().split('T')[0];
    const key = `pomodoroCount_${today}`;
    const current = parseInt(localStorage.getItem(key) || '0');
    localStorage.setItem(key, (current + 1).toString());
  };

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            playBell();
            recordSession();
            setIsRunning(false);
            setIsBreak(!isBreak);
            return isBreak ? workMinutes * 60 : breakMinutes * 60;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, isBreak, workMinutes, breakMinutes]);

  const toggleTimer = () => setIsRunning(!isRunning);
  const reset = () => {
    setIsRunning(false);
    setIsBreak(false);
    setTimeLeft(workMinutes * 60);
  };

  const handleWorkMinutesChange = (min: number) => {
    setWorkMinutes(min);
    setSelectedMinutes(min);
    if (!isRunning) setTimeLeft(min * 60);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="glass-panel rounded-2xl p-5 border-white/5 space-y-4">
      <div className="flex items-center gap-2">
        <Clock size={20} className="text-orange-500" />
        <h3 className="text-sm font-bold uppercase tracking-wider text-white font-syne">Pomodoro</h3>
      </div>

      {/* Seletor de Minutos */}
      <div className="space-y-2">
        <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Tempo de Foco (min)</label>
        <div className="flex gap-2">
          {[15, 25, 45, 60].map(min => (
            <button
              key={min}
              onClick={() => handleWorkMinutesChange(min)}
              disabled={isRunning}
              className={`flex-1 h-8 rounded-lg text-xs font-bold transition-all ${
                selectedMinutes === min && !isBreak
                  ? 'bg-orange-500/30 border border-orange-500/60 text-orange-400'
                  : 'bg-neutral-900/40 border border-white/5 text-neutral-400 hover:border-orange-500/30 disabled:opacity-50'
              }`}
            >
              {min}m
            </button>
          ))}
        </div>
      </div>

      <div className="bg-neutral-900/30 border border-white/5 rounded-lg p-4 text-center space-y-3">
        <div className="text-4xl font-black text-orange-500 font-syne tracking-wider">
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </div>
        <span className="text-xs uppercase tracking-wider text-neutral-400 block">
          {isBreak ? 'Descanso' : 'Foco'}
        </span>
      </div>

      <div className="flex gap-2 justify-center">
        <button
          onClick={toggleTimer}
          className="h-9 px-4 bg-orange-600/20 hover:bg-orange-600/30 border border-orange-500/40 text-orange-500 font-bold rounded-lg transition-all text-xs uppercase tracking-wider flex items-center gap-1"
        >
          {isRunning ? <Pause size={14} /> : <Play size={14} />}
          {isRunning ? 'Pausar' : 'Iniciar'}
        </button>
        <button
          onClick={reset}
          className="h-9 px-4 bg-neutral-700/30 hover:bg-neutral-700/50 border border-white/10 text-neutral-400 font-bold rounded-lg transition-all text-xs uppercase tracking-wider flex items-center gap-1"
        >
          <RotateCcw size={14} /> Reset
        </button>
      </div>
    </div>
  );
};
