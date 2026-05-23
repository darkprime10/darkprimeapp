import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase, Habit } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { WeeklyHabitsView } from '@/components/WeeklyHabitsView';
import { 
  Plus, 
  Flame, 
  Pencil, 
  Trash2, 
  Check, 
  X,
  CalendarDays
} from 'lucide-react';
import { toast } from 'sonner';

export default function Habits() {
  const { user } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Estados para Criação
  const [newHabitName, setNewHabitName] = useState('');
  
  // Estados para Edição
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [selectedDate, setSelectedDate] = useState(0); // 0 = hoje, 1 = ontem, etc

  const getDateStr = (offset: number) => {
    const d = new Date();
    d.setDate(d.getDate() - offset);
    return d.toISOString().split('T')[0];
  };

  const todayStr = getDateStr(0);
  const selectedDateStr = getDateStr(selectedDate);

  const loadHabits = async () => {
    if (!user) return;
    try {
      const list = await supabase.db.habits.list(user.id);
      setHabits(list);
    } catch (err) {
      toast.error('Erro ao carregar hábitos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHabits();
  }, [user]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitName.trim() || !user) return;

    try {
      console.log('[Habits] Tentando criar habito:', { userId: user.id, name: newHabitName.trim() });
      await supabase.db.habits.create(user.id, newHabitName.trim());
      setNewHabitName('');
      console.log('[Habits] Habito criado com sucesso!');
      toast.success('Habito criado com sucesso!');
      loadHabits();
    } catch (err: any) {
      console.error('[Habits] Erro ao criar habito:', err.message);
      toast.error('Erro ao criar habito: ' + err.message);
    }
  };

  const handleUpdate = async (id: string) => {
    if (!editingName.trim()) return;

    try {
      await supabase.db.habits.update(id, editingName.trim());
      setEditingId(null);
      toast.success('Hábito atualizado!');
      loadHabits();
    } catch (err) {
      toast.error('Erro ao atualizar hábito');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja realmente excluir este hábito? Todo o histórico será perdido.')) return;

    try {
      await supabase.db.habits.delete(id);
      toast.success('Hábito excluído');
      loadHabits();
    } catch (err) {
      toast.error('Erro ao excluir hábito');
    }
  };

  const handleToggleDay = async (id: string, dateStr: string = todayStr) => {
    try {
      await supabase.db.habits.toggleDay(id, dateStr);
      loadHabits();
    } catch (err) {
      toast.error('Erro ao marcar hábito');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-widest text-red-500 font-bold">Consistência Diária</p>
        <h2 className="text-4xl font-black tracking-wider font-syne text-white">HÁBITOS</h2>
        <p className="text-xs text-neutral-400 mt-0.5">Mantenha a disciplina diária e eleve seus streaks ao máximo.</p>
      </div>

      {/* Seletor de Data */}
      <div className="flex items-center gap-2 border-b border-white/5 pb-4">
        <CalendarDays size={16} className="text-neutral-500" />
        <button
          onClick={() => setSelectedDate(Math.min(30, selectedDate + 1))}
          className="px-3 py-1.5 text-xs font-bold text-neutral-400 hover:text-white transition-colors"
        >
          ← Anterior
        </button>
        <span className="text-xs font-bold text-neutral-400 mx-2">
          {selectedDate === 0 ? 'Hoje' : `${selectedDate}d atrás`}
        </span>
        <button
          onClick={() => setSelectedDate(Math.max(0, selectedDate - 1))}
          className="px-3 py-1.5 text-xs font-bold text-neutral-400 hover:text-white transition-colors"
        >
          Próximo →
        </button>
      </div>

      {/* Formulário de Criação (apenas para hoje) */}
      {selectedDate === 0 && (
        <form onSubmit={handleCreate} className="flex gap-2">
          <Input
            type="text"
            placeholder="Ex: Treinar em jejum, Ler 20 págs..."
            value={newHabitName}
            onChange={(e) => setNewHabitName(e.target.value)}
            className="glass-input bg-neutral-900/40 border-neutral-800 text-white h-11 flex-1"
            required
          />
          <Button
            type="submit"
            className="h-11 bg-red-600 hover:bg-red-700 text-white font-bold px-5 rounded-xl border border-red-500/20 shadow-lg shadow-red-600/10"
          >
            <Plus size={20} />
          </Button>
        </form>
      )}

      {/* Visão Semanal */}
      <WeeklyHabitsView habits={habits} />

      {/* Lista de Hábitos */}
      <div className="space-y-4">
        {habits.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center border-white/5">
            <p className="text-sm text-neutral-500">Nenhum hábito cadastrado. Comece criando um acima!</p>
          </div>
        ) : (
          habits.map((habit) => {
            const isCompletedToday = habit.completedDays.includes(selectedDateStr);
            const isEditing = editingId === habit.id;

            return (
              <div 
                key={habit.id} 
                className={`glass-panel rounded-2xl p-5 border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-300 ${
                  isCompletedToday ? 'bg-red-950/10 border-red-500/20' : ''
                }`}
              >
                {/* Nome do Hábito / Edição */}
                <div className="flex-1 flex items-center gap-3">
                  <button
                    onClick={() => handleToggleDay(habit.id, selectedDateStr)}
                    className={`w-8 h-8 rounded-xl flex items-center justify-center border transition-all duration-300 ${
                      isCompletedToday 
                        ? 'bg-red-600 border-red-500 text-white shadow-lg shadow-red-600/30' 
                        : 'border-white/10 text-transparent hover:border-red-500/50'
                    }`}
                  >
                    <Check size={18} className={isCompletedToday ? 'block' : 'hover:text-neutral-500'} />
                  </button>

                  {isEditing ? (
                    <div className="flex items-center gap-1.5 flex-1">
                      <Input
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        className="glass-input bg-neutral-900/60 text-white h-9 py-0 flex-1 text-sm"
                        autoFocus
                      />
                      <button 
                        onClick={() => handleUpdate(habit.id)}
                        className="w-8 h-8 bg-emerald-600/20 border border-emerald-500/30 text-emerald-500 rounded-lg flex items-center justify-center hover:bg-emerald-600/40"
                      >
                        <Check size={16} />
                      </button>
                      <button 
                        onClick={() => setEditingId(null)}
                        className="w-8 h-8 bg-red-600/20 border border-red-500/30 text-red-500 rounded-lg flex items-center justify-center hover:bg-red-600/40"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-semibold tracking-wide ${isCompletedToday ? 'text-white line-through opacity-70' : 'text-neutral-200'}`}>
                        {habit.name}
                      </span>
                      <button
                        onClick={() => {
                          setEditingId(habit.id);
                          setEditingName(habit.name);
                        }}
                        className="text-neutral-500 hover:text-white transition-colors"
                      >
                        <Pencil size={14} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Métricas do Hábito (Streak e Dias Completados) */}
                <div className="flex items-center justify-between sm:justify-end gap-6 border-t border-white/5 pt-3 sm:border-0 sm:pt-0">
                  {/* Streak */}
                  <div className="flex items-center gap-1.5">
                    <Flame size={18} className={`fill-red-500 ${habit.streak > 0 ? 'text-red-500 animate-pulse' : 'text-neutral-600'}`} />
                    <div className="text-right">
                      <div className="text-sm font-black leading-none text-white">{habit.streak}d</div>
                      <div className="text-[9px] uppercase tracking-widest text-neutral-500 font-bold">Streak</div>
                    </div>
                  </div>

                  {/* Histórico Simples (Últimos 5 dias) */}
                  <div className="flex gap-1">
                    {[4, 3, 2, 1, 0].map((offset) => {
                      const d = new Date();
                      d.setDate(d.getDate() - offset);
                      const dStr = d.toISOString().split('T')[0];
                      const completed = habit.completedDays.includes(dStr);
                      const isToday = offset === 0;

                      return (
                        <div 
                          key={offset}
                          title={d.toLocaleDateString('pt-BR')}
                          className={`w-5 h-5 rounded-md flex items-center justify-center text-[9px] font-black border transition-all ${
                            completed 
                              ? 'bg-red-600/30 border-red-500/40 text-red-500' 
                              : isToday 
                                ? 'border-red-500/20 text-neutral-600' 
                                : 'border-white/5 text-neutral-700'
                          }`}
                        >
                          {d.getDate()}
                        </div>
                      );
                    })}
                  </div>

                  {/* Botão Excluir */}
                  <button
                    onClick={() => handleDelete(habit.id)}
                    className="text-neutral-600 hover:text-red-500 transition-colors self-end sm:self-auto"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
