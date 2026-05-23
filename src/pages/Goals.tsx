import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase, Goal } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Check, 
  X,
  Target,
  Calendar,
  Sparkles
} from 'lucide-react';
import { toast } from 'sonner';

export default function Goals() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);

  // Estados para Criação/Edição
  const [isEditing, setIsEditing] = useState(false);
  const [currentGoalId, setCurrentGoalId] = useState<string | null>(null);
  
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState('');
  const [current, setCurrent] = useState('');
  const [unit, setUnit] = useState('');
  const [deadline, setDeadline] = useState('');

  const loadGoals = async () => {
    if (!user) return;
    try {
      const list = await supabase.db.goals.list(user.id);
      setGoals(list);
    } catch (err) {
      toast.error('Erro ao carregar metas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGoals();
  }, [user]);

  const handleOpenCreate = () => {
    setIsEditing(true);
    setCurrentGoalId(null);
    setTitle('');
    setTarget('');
    setCurrent('0');
    setUnit('R$');
    setDeadline('');
  };

  const handleOpenEdit = (goal: Goal) => {
    setIsEditing(true);
    setCurrentGoalId(goal.id);
    setTitle(goal.name || '');
    setTarget((goal.targetProgress || 0).toString());
    setCurrent((goal.currentProgress || 0).toString());
    setUnit(goal.description || '');
    setDeadline(goal.targetDate || '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !target || !user) return;

    try {
      if (currentGoalId) {
        // Atualizar
        await supabase.db.goals.update(
          currentGoalId,
          {
            name: title.trim(),
            targetProgress: parseFloat(target),
            currentProgress: parseFloat(current || '0'),
            description: unit.trim(),
            targetDate: deadline
          }
        );
        toast.success('Meta atualizada!');
      } else {
        // Criar
        await supabase.db.goals.create(
          user.id,
          title.trim(),
          deadline,
          parseFloat(target)
        );
        toast.success('Nova meta criada!');
      }
      setIsEditing(false);
      loadGoals();
    } catch (err) {
      toast.error('Erro ao salvar meta');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja realmente excluir esta meta?')) return;
    try {
      await supabase.db.goals.delete(id);
      toast.success('Meta excluída');
      loadGoals();
    } catch (err) {
      toast.error('Erro ao excluir meta');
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
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-widest text-red-500 font-bold">Visão de Longo Prazo</p>
          <h2 className="text-4xl font-black tracking-wider font-syne text-white">METAS</h2>
          <p className="text-xs text-neutral-400 mt-0.5">Defina seus objetivos macro e monitore sua evolução.</p>
        </div>

        {!isEditing && (
          <Button
            onClick={handleOpenCreate}
            className="bg-red-600 hover:bg-red-700 text-white font-bold h-10 px-4 rounded-xl border border-red-500/20 shadow-lg shadow-red-600/10 flex items-center gap-1.5"
          >
            <Plus size={16} /> Nova Meta
          </Button>
        )}
      </div>

      {/* Formulário de Criação/Edição (Inline Card) */}
      {isEditing && (
        <div className="glass-panel rounded-2xl p-5 border-red-500/20 glow-red relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-600 via-red-500 to-red-600" />
          
          <h3 className="text-sm font-bold uppercase tracking-wider text-white font-syne mb-4">
            {currentGoalId ? 'Editar Meta' : 'Nova Meta de Alta Performance'}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Título do Objetivo</label>
                <Input
                  type="text"
                  placeholder="Ex: Comprar apartamento, Atingir 10% de gordura..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="glass-input bg-neutral-900/40 text-white h-11"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Alvo (Target)</label>
                <Input
                  type="number"
                  step="any"
                  placeholder="Ex: 10000, 10, 80"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  className="glass-input bg-neutral-900/40 text-white h-11"
                  required
                />
              </div>

              {currentGoalId && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Progresso Atual</label>
                  <Input
                    type="number"
                    step="any"
                    placeholder="Ex: 4500"
                    value={current}
                    onChange={(e) => setCurrent(e.target.value)}
                    className="glass-input bg-neutral-900/40 text-white h-11"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Unidade de Medida</label>
                <Input
                  type="text"
                  placeholder="Ex: R$, %, kg, km"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="glass-input bg-neutral-900/40 text-white h-11"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Data Limite (Deadline)</label>
                <Input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="glass-input bg-neutral-900/40 text-white h-11"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                onClick={() => setIsEditing(false)}
                className="bg-neutral-900 hover:bg-neutral-800 text-neutral-400 font-bold h-10 px-4 rounded-xl border border-white/5"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="bg-red-600 hover:bg-red-700 text-white font-bold h-10 px-5 rounded-xl border border-red-500/20"
              >
                {currentGoalId ? 'Salvar Alterações' : 'Criar Meta'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de Metas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {goals.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center border-white/5 md:col-span-2">
            <p className="text-sm text-neutral-500">Nenhuma meta cadastrada ainda. Comece a traçar seus objetivos!</p>
          </div>
        ) : (
          goals.map((goal) => {
            // Calcular progresso
            const current = goal.currentProgress || 0;
            const target = goal.targetProgress || 1;
            const isCompleted = current >= target;
            const percentage = Math.min(Math.round((current / target) * 100), 100);

            return (
              <div 
                key={goal.id} 
                className={`glass-panel rounded-2xl p-5 border-white/5 flex flex-col justify-between h-48 relative overflow-hidden transition-all duration-300 ${
                  isCompleted ? 'bg-emerald-950/10 border-emerald-500/20' : ''
                }`}
              >
                {/* Background Decorativo */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-red-600/5 rounded-full blur-2xl pointer-events-none" />

                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
                        isCompleted 
                          ? 'bg-emerald-600/20 border-emerald-500/30 text-emerald-500' 
                          : 'bg-neutral-900 border-white/5 text-red-500'
                      }`}>
                        <Target size={16} />
                      </div>
                      <span className="text-sm font-bold tracking-wide text-white">{goal.name}</span>
                    </div>

                    {/* Ações */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleOpenEdit(goal)}
                        className="text-neutral-500 hover:text-white transition-colors p-1"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(goal.id)}
                        className="text-neutral-500 hover:text-red-500 transition-colors p-1"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Progresso Numérico */}
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black font-syne text-white">{goal.currentProgress}</span>
                    <span className="text-xs text-neutral-400">/ {goal.targetProgress}</span>
                  </div>
                </div>

                {/* Barra de Progresso e Deadline */}
                <div className="space-y-2">
                  <div className="w-full bg-neutral-900 h-2 rounded-full overflow-hidden border border-white/5">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        isCompleted ? 'bg-emerald-500' : 'bg-red-600'
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                    <span className={isCompleted ? 'text-emerald-500 flex items-center gap-0.5' : 'text-neutral-500'}>
                      {isCompleted ? <Sparkles size={10} /> : null}
                      {isCompleted ? 'Meta Concluída' : `${percentage}% concluído`}
                    </span>
                    <span className="text-neutral-400 flex items-center gap-1">
                      <Calendar size={10} /> Até {new Date(goal.targetDate || '').toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
