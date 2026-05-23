import React, { useState, useEffect } from 'react';
import { Droplet, Settings, Plus } from 'lucide-react';
import { toast } from 'sonner';

export const WaterTracker: React.FC = () => {
  const [waterIntake, setWaterIntake] = useState(0);
  const [waterGoal, setWaterGoal] = useState<string | number>(2000);
  const [cupSize, setCupSize] = useState(250);
  const [customAmount, setCustomAmount] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const stored = localStorage.getItem(`waterTracker_${today}`);
    const settings = localStorage.getItem('waterSettings');
    
    if (stored) {
      setWaterIntake(JSON.parse(stored).amount);
    } else {
      localStorage.setItem(`waterTracker_${today}`, JSON.stringify({ date: today, amount: 0 }));
    }

    if (settings) {
      const { goal, cup } = JSON.parse(settings);
      setWaterGoal(goal);
      setCupSize(cup);
    }
  }, []);

  const handleAddWater = (amount: number) => {
    const goal = typeof waterGoal === 'string' ? 2000 : waterGoal;
    const newAmount = Math.min(waterIntake + amount, goal * 1.5);
    setWaterIntake(newAmount);
    const today = new Date().toISOString().split('T')[0];
    localStorage.setItem(`waterTracker_${today}`, JSON.stringify({ date: today, amount: newAmount }));
  };

  const handleAddCustom = () => {
    const amount = parseInt(customAmount) || 0;
    if (amount > 0) {
      handleAddWater(amount);
      setCustomAmount('');
    }
  };

  const handleSaveSettings = () => {
    const finalGoal = waterGoal === '' ? 2000 : (typeof waterGoal === 'string' ? parseInt(waterGoal) : waterGoal);
    localStorage.setItem('waterSettings', JSON.stringify({ goal: finalGoal, cup: cupSize }));
    setWaterGoal(finalGoal);
    setShowSettings(false);
    toast.success('Configurações salvas!');
  };

  const goal = typeof waterGoal === 'string' ? 2000 : waterGoal;
  const percentage = Math.min((waterIntake / goal) * 100, 100);
  const remaining = Math.max(goal - waterIntake, 0);

  return (
    <div className="glass-panel rounded-2xl p-5 border-white/5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Droplet size={20} className="text-blue-500" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-white font-syne">Hidratação</h3>
        </div>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="text-neutral-500 hover:text-blue-500 transition-colors p-1"
        >
          <Settings size={16} />
        </button>
      </div>

      {showSettings ? (
        <div className="space-y-3 bg-neutral-900/30 border border-white/5 p-3 rounded-lg">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Meta Diária (ml)</label>
            <input
              type="number"
              value={waterGoal}
              onChange={(e) => setWaterGoal(e.target.value === '' ? '' : parseInt(e.target.value) || 2000)}
              placeholder="2000"
              className="w-full h-8 bg-neutral-900/40 border border-white/5 text-white rounded-lg px-2 text-xs focus:outline-none focus:border-blue-500/50"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Tamanho do Copo (ml)</label>
            <select
              value={cupSize}
              onChange={(e) => setCupSize(parseInt(e.target.value))}
              className="w-full h-8 bg-neutral-900/40 border border-white/5 text-white rounded-lg px-2 text-xs focus:outline-none focus:border-blue-500/50"
            >
              <option value={250}>250ml</option>
              <option value={350}>350ml</option>
              <option value={500}>500ml</option>
            </select>
          </div>
          <button
            onClick={handleSaveSettings}
            className="w-full h-7 bg-blue-600/30 hover:bg-blue-600/50 border border-blue-500/40 text-blue-500 font-bold rounded-lg transition-all text-xs uppercase tracking-wider"
          >
            Salvar
          </button>
        </div>
      ) : (
        <>
          <div className="w-full bg-neutral-900 h-3 rounded-full overflow-hidden border border-white/5">
            <div 
              className="bg-blue-500 h-full rounded-full transition-all duration-300" 
              style={{ width: `${percentage}%` }}
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleAddWater(cupSize)}
              className="h-9 px-3 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-500 font-bold rounded-lg transition-all duration-200 text-xs uppercase tracking-wider flex items-center gap-1"
            >
              <Plus size={14} /> {cupSize}ml
            </button>
            <input
              type="number"
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
              placeholder="Digite ml"
              min="0"
              className="flex-1 h-9 bg-neutral-900/40 border border-white/5 text-white rounded-lg px-2 text-xs focus:outline-none focus:border-blue-500/50"
            />
            <button
              onClick={handleAddCustom}
              className="h-9 px-3 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-500 font-bold rounded-lg transition-all text-xs uppercase tracking-wider"
            >
              +
            </button>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-neutral-400">
              {remaining > 0 ? `Faltam ${remaining}ml` : '✓ Meta atingida!'}
            </span>
            <span className="text-neutral-500">{waterIntake}ml / {goal}ml</span>
          </div>
        </>
      )}
    </div>
  );
};
