import React, { useState, useEffect, useRef } from 'react';
import { Dumbbell, Play, Pause, RotateCcw, Check, Pencil, Trash2 } from 'lucide-react';

export const WorkoutTimer: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [workoutName, setWorkoutName] = useState('');
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const stored = localStorage.getItem(`workouts_${today}`);
    if (stored) setWorkouts(JSON.parse(stored));
  }, []);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeElapsed(prev => prev + 1);
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  const handleFinish = () => {
    if (timeElapsed === 0) return;
    const today = new Date().toISOString().split('T')[0];
    const newWorkout = {
      id: Date.now().toString(),
      name: workoutName || 'Treino',
      duration: timeElapsed,
      date: today
    };
    const updated = [...workouts, newWorkout];
    setWorkouts(updated);
    localStorage.setItem(`workouts_${today}`, JSON.stringify(updated));
    setTimeElapsed(0);
    setIsRunning(false);
    setWorkoutName('');
  };

  const handleReset = () => {
    setTimeElapsed(0);
    setIsRunning(false);
  };

  const handleEditWorkout = (id: string, currentName: string) => {
    setEditingId(id);
    setEditingName(currentName);
  };

  const handleSaveEdit = (id: string) => {
    const updated = workouts.map(w => 
      w.id === id ? { ...w, name: editingName } : w
    );
    setWorkouts(updated);
    const today = new Date().toISOString().split('T')[0];
    localStorage.setItem(`workouts_${today}`, JSON.stringify(updated));
    setEditingId(null);
    setEditingName('');
  };

  const handleDeleteWorkout = (id: string) => {
    const updated = workouts.filter(w => w.id !== id);
    setWorkouts(updated);
    const today = new Date().toISOString().split('T')[0];
    localStorage.setItem(`workouts_${today}`, JSON.stringify(updated));
  };

  const minutes = Math.floor(timeElapsed / 60);
  const seconds = timeElapsed % 60;

  return (
    <div className="glass-panel rounded-2xl p-5 border-white/5 space-y-4">
      <div className="flex items-center gap-2">
        <Dumbbell size={20} className="text-green-500" />
        <h3 className="text-sm font-bold uppercase tracking-wider text-white font-syne">Treino</h3>
      </div>

      <div className="space-y-2">
        <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Nome do Treino</label>
        <input
          type="text"
          value={workoutName}
          onChange={(e) => setWorkoutName(e.target.value)}
          placeholder="Ex: Musculação, Corrida..."
          disabled={isRunning}
          className="w-full h-8 bg-neutral-900/40 border border-white/5 text-white rounded-lg px-2 text-xs focus:outline-none focus:border-green-500/50 disabled:opacity-50"
        />
      </div>

      <div className="bg-neutral-900/30 border border-white/5 rounded-lg p-4 text-center">
        <div className="text-4xl font-black text-green-500 font-syne tracking-wider">
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setIsRunning(!isRunning)}
          className="flex-1 h-9 bg-green-600/20 hover:bg-green-600/30 border border-green-500/40 text-green-500 font-bold rounded-lg transition-all text-xs uppercase tracking-wider flex items-center justify-center gap-1"
        >
          {isRunning ? <Pause size={14} /> : <Play size={14} />}
          {isRunning ? 'Pausar' : 'Iniciar'}
        </button>
        <button
          onClick={handleReset}
          className="h-9 px-3 bg-neutral-900/40 hover:bg-neutral-800/40 border border-white/5 text-neutral-400 font-bold rounded-lg transition-all"
        >
          <RotateCcw size={14} />
        </button>
        <button
          onClick={handleFinish}
          disabled={timeElapsed === 0}
          className="h-9 px-3 bg-green-600/20 hover:bg-green-600/30 disabled:opacity-50 border border-green-500/40 text-green-500 font-bold rounded-lg transition-all"
        >
          <Check size={14} />
        </button>
      </div>

      {workouts.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-white/5">
          <p className="text-xs font-bold text-neutral-400 uppercase">Treinos de Hoje</p>
          {workouts.map(w => (
            <div key={w.id} className="flex items-center justify-between bg-neutral-900/20 p-2 rounded-lg border border-white/5">
              {editingId === w.id ? (
                <input
                  type="text"
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  className="flex-1 h-6 bg-neutral-900/40 border border-white/5 text-white rounded px-1 text-xs focus:outline-none focus:border-green-500/50"
                  autoFocus
                />
              ) : (
                <div className="flex-1">
                  <p className="text-xs font-semibold text-white">{w.name}</p>
                  <p className="text-[9px] text-green-500">{Math.floor(w.duration / 60)}m {w.duration % 60}s</p>
                </div>
              )}
              <div className="flex gap-1">
                {editingId === w.id ? (
                  <button
                    onClick={() => handleSaveEdit(w.id)}
                    className="text-green-500 hover:text-green-400 transition-colors p-1"
                  >
                    <Check size={12} />
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => handleEditWorkout(w.id, w.name)}
                      className="text-neutral-500 hover:text-white transition-colors p-1"
                    >
                      <Pencil size={12} />
                    </button>
                    <button
                      onClick={() => handleDeleteWorkout(w.id)}
                      className="text-neutral-500 hover:text-red-500 transition-colors p-1"
                    >
                      <Trash2 size={12} />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
