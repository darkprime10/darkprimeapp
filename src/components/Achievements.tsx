import React, { useState, useEffect } from 'react';
import { Trophy, Flame, Droplet, Zap } from 'lucide-react';

interface Badge {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
  unlocked: boolean;
  requirement: string;
}

export const Achievements: React.FC = () => {
  const [badges, setBadges] = useState<Badge[]>([]);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const stored = localStorage.getItem('achievements') || '{}';
    const achievements = JSON.parse(stored);

    // Verificar streak de foco (Pomodoro)
    const pomodoroKey = `pomodoroCount_${today}`;
    const pomodoroCount = parseInt(localStorage.getItem(pomodoroKey) || '0');

    // Verificar água
    const waterKey = `waterTracker_${today}`;
    const waterData = localStorage.getItem(waterKey);
    const waterAmount = waterData ? JSON.parse(waterData).amount : 0;
    const waterGoal = parseInt(localStorage.getItem('waterSettings') || '{}') ? JSON.parse(localStorage.getItem('waterSettings') || '{}').goal : 2000;

    // Verificar sono
    const sleepKey = `sleepTracker_${today}`;
    const sleepData = localStorage.getItem(sleepKey);
    const sleepHours = sleepData ? JSON.parse(sleepData).hours : 0;

    const newBadges: Badge[] = [
      {
        id: 'focus_3',
        name: 'Focado',
        icon: <Flame size={24} />,
        color: 'bg-orange-500/20 border-orange-500/40',
        unlocked: pomodoroCount >= 3,
        requirement: '3 Pomodoros'
      },
      {
        id: 'focus_7',
        name: 'Mestre do Foco',
        icon: <Zap size={24} />,
        color: 'bg-yellow-500/20 border-yellow-500/40',
        unlocked: pomodoroCount >= 7,
        requirement: '7 Pomodoros'
      },
      {
        id: 'water_goal',
        name: 'Hidratado',
        icon: <Droplet size={24} />,
        color: 'bg-blue-500/20 border-blue-500/40',
        unlocked: waterAmount >= waterGoal,
        requirement: 'Meta de Água'
      },
      {
        id: 'champion',
        name: 'Campeão',
        icon: <Trophy size={24} />,
        color: 'bg-purple-500/20 border-purple-500/40',
        unlocked: pomodoroCount >= 5 && waterAmount >= waterGoal && sleepHours >= 7,
        requirement: 'Tudo Perfeito'
      }
    ];

    setBadges(newBadges);
    localStorage.setItem('achievements', JSON.stringify(newBadges));
  }, []);

  return (
    <div className="glass-panel rounded-2xl p-5 border-white/5 space-y-4">
      <div className="flex items-center gap-2">
        <Trophy size={20} className="text-yellow-500" />
        <h3 className="text-sm font-bold uppercase tracking-wider text-white font-syne">Conquistas</h3>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {badges.map((badge) => (
          <div
            key={badge.id}
            className={`p-3 rounded-lg border transition-all duration-200 ${
              badge.unlocked
                ? `${badge.color} text-white`
                : 'bg-neutral-900/20 border-neutral-700/40 text-neutral-500'
            }`}
          >
            <div className="flex flex-col items-center gap-2 text-center">
              <div className={badge.unlocked ? 'text-yellow-400' : 'text-neutral-600'}>
                {badge.icon}
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider">{badge.name}</p>
                <p className="text-[9px] text-neutral-400 mt-0.5">{badge.requirement}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
