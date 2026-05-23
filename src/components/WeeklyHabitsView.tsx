import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';

interface WeeklyHabit {
  id: string;
  name: string;
  completed: boolean[];
}

interface WeeklyHabitsViewProps {
  habits: any[];
}

export function WeeklyHabitsView({ habits }: WeeklyHabitsViewProps) {
  const [weekStart, setWeekStart] = useState<Date>(getMonday(new Date()));
  const [weeklyData, setWeeklyData] = useState<WeeklyHabit[]>([]);

  useEffect(() => {
    const processed = habits.map((habit) => {
      const completed = Array(7).fill(false);
      const dates = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(weekStart);
        d.setDate(d.getDate() + i);
        return d.toISOString().split('T')[0];
      });

      dates.forEach((dateStr, idx) => {
        if (habit.completedDays?.includes(dateStr)) {
          completed[idx] = true;
        }
      });

      return {
        id: habit.id,
        name: habit.name,
        completed,
      };
    });
    setWeeklyData(processed);
  }, [habits, weekStart]);

  const days = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab', 'Dom'];
  const dates = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(weekStart);
    date.setDate(date.getDate() + i);
    return date;
  });

  const handleDayClick = async (habitId: string, dayIdx: number) => {
    const dateStr = dates[dayIdx].toISOString().split('T')[0];
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;

    try {
      // Importar supabase dinamicamente para toggle
      const { supabase } = await import('@/lib/supabase');
      await supabase.db.habits.toggleDay(habitId, dateStr);
      
      // Atualizar estado local
      setWeeklyData(prev => prev.map(h => {
        if (h.id === habitId) {
          const newCompleted = [...h.completed];
          newCompleted[dayIdx] = !newCompleted[dayIdx];
          return { ...h, completed: newCompleted };
        }
        return h;
      }));
    } catch (err) {
      console.error('Erro ao alternar dia:', err);
    }
  };

  return (
    <Card className="bg-neutral-900/40 border-neutral-800 p-6 rounded-2xl">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-white">Visão Semanal</h3>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setWeekStart(new Date(weekStart.getTime() - 7 * 24 * 60 * 60 * 1000))}
            className="border-neutral-700"
          >
            <ChevronLeft size={16} />
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setWeekStart(new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000))}
            className="border-neutral-700"
          >
            <ChevronRight size={16} />
          </Button>
        </div>
      </div>

      {/* Header com dias da semana */}
      <div className="grid grid-cols-7 gap-2 mb-4">
        {days.map((day, idx) => (
          <div key={day} className="text-center">
            <p className="text-xs text-neutral-500 font-semibold mb-1">{day}</p>
            <p className="text-xs text-neutral-400">{dates[idx].getDate()}</p>
          </div>
        ))}
      </div>

      {/* Hábitos */}
      <div className="space-y-3">
        {weeklyData.map((habit) => (
          <div key={habit.id} className="space-y-2">
            <p className="text-sm text-neutral-300 font-medium">{habit.name}</p>
            <div className="grid grid-cols-7 gap-2">
              {habit.completed.map((isCompleted, dayIdx) => (
                <button
                  key={dayIdx}
                  onClick={() => handleDayClick(habit.id, dayIdx)}
                  className={`aspect-square rounded-lg flex items-center justify-center cursor-pointer transition-all border ${
                    isCompleted
                      ? 'bg-red-600 border-red-500 shadow-lg shadow-red-600/20'
                      : 'bg-neutral-800 border-neutral-700 hover:border-red-600/50 hover:bg-neutral-700'
                  }`}
                >
                  {isCompleted && <Check size={16} className="text-white" />}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function getMonday(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff));
}
