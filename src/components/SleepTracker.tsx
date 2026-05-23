import React, { useState, useEffect } from 'react';
import { Moon, Settings } from 'lucide-react';

export const SleepTracker: React.FC = () => {
  const [sleepHours, setSleepHours] = useState(0);
  const [sleepGoal, setSleepGoal] = useState(8);
  const [inputValue, setInputValue] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const stored = localStorage.getItem(`sleepTracker_${today}`);
    const settings = localStorage.getItem('sleepSettings');
    
    if (stored) {
      const hours = JSON.parse(stored).hours;
      setSleepHours(hours);
      setInputValue(String(hours));
    } else {
      localStorage.setItem(`sleepTracker_${today}`, JSON.stringify({ date: today, hours: 0 }));
    }

    if (settings) {
      const { goal } = JSON.parse(settings);
      setSleepGoal(goal);
    }
  }, []);

  const handleSave = () => {
    const hours = Math.min(parseFloat(inputValue) || 0, 12);
    setSleepHours(hours);
    const today = new Date().toISOString().split('T')[0];
    localStorage.setItem(`sleepTracker_${today}`, JSON.stringify({ date: today, hours }));
    setInputValue(String(hours));
  };

  const handleSaveSettings = () => {
    localStorage.setItem('sleepSettings', JSON.stringify({ goal: sleepGoal }));
    setShowSettings(false);
  };

  const percentage = Math.min((sleepHours / sleepGoal) * 100, 100);
  const status = sleepHours >= sleepGoal ? '✓ Meta atingida!' : `Faltam ${(sleepGoal - sleepHours).toFixed(1)}h`;

  return (
    <div className="glass-panel rounded-2xl p-5 border-white/5 space-y-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Moon size={20} className="text-purple-500" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-white font-syne">Sono</h3>
        </div>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="text-neutral-500 hover:text-purple-500 transition-colors p-1"
        >
          <Settings size={16} />
        </button>
      </div>

      {showSettings ? (
        <div className="space-y-3 bg-neutral-900/30 border border-white/5 p-3 rounded-lg">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Meta de Horas</label>
            <select
              value={sleepGoal}
              onChange={(e) => setSleepGoal(parseInt(e.target.value))}
              className="w-full h-8 bg-neutral-900/40 border border-white/5 text-white rounded-lg px-2 text-xs focus:outline-none focus:border-purple-500/50"
            >
              <option value={7}>7 horas</option>
              <option value={8}>8 horas</option>
              <option value={9}>9 horas</option>
            </select>
          </div>
          <button
            onClick={handleSaveSettings}
            className="w-full h-7 bg-purple-600/30 hover:bg-purple-600/50 border border-purple-500/40 text-purple-500 font-bold rounded-lg transition-all text-xs uppercase tracking-wider"
          >
            Salvar
          </button>
        </div>
      ) : (
        <>
          <div className="w-full bg-neutral-900 h-3 rounded-full overflow-hidden border border-white/5">
            <div 
              className="bg-purple-500 h-full rounded-full transition-all duration-300" 
              style={{ width: `${percentage}%` }}
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="number"
              min="0"
              max="12"
              step="0.5"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Horas"
              className="flex-1 h-9 bg-neutral-900/40 border border-white/5 text-white rounded-lg px-3 text-xs focus:outline-none focus:border-purple-500/50"
            />
            <button
              onClick={handleSave}
              className="h-9 px-4 bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-500 font-bold rounded-lg transition-all text-xs uppercase tracking-wider"
            >
              Salvar
            </button>
          </div>

          <span className="text-xs text-neutral-400 block">
            {sleepHours}h / {sleepGoal}h — {status}
          </span>
        </>
      )}
    </div>
  );
};
