import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase, Workout } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Check, 
  X,
  Dumbbell,
  Play,
  Square,
  CheckSquare2,
  ListPlus
} from 'lucide-react';
import { toast } from 'sonner';
import { WorkoutTimer } from '@/components/WorkoutTimer';

export default function Workouts() {
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);

  // Estados para Edição/Criação de Treino
  const [editingWorkoutId, setEditingWorkoutId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  
  // Criação rápida de treino
  const [newWorkoutTitle, setNewWorkoutTitle] = useState('');

  // Estados para Exercícios de um Treino específico
  const [newExerciseName, setNewExerciseName] = useState('');
  const [newExerciseSets, setNewExerciseSets] = useState('4x10');
  const [activeExerciseWorkoutId, setActiveExerciseWorkoutId] = useState<string | null>(null);

  const loadWorkouts = async () => {
    if (!user) return;
    try {
      const list = await supabase.db.workouts.list(user.id);
      setWorkouts(list);
    } catch (err) {
      toast.error('Erro ao carregar treinos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkouts();
  }, [user]);

  const handleCreateWorkout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkoutTitle.trim() || !user) return;

    try {
      await supabase.db.workouts.create(user.id, newWorkoutTitle.trim());
      setNewWorkoutTitle('');
      toast.success('Treino criado com sucesso!');
      loadWorkouts();
    } catch (err) {
      toast.error('Erro ao criar treino');
    }
  };

  const handleUpdateTitle = async (id: string) => {
    if (!editingTitle.trim()) return;
    const workout = workouts.find(w => w.id === id);
    if (!workout) return;

    try {
      await supabase.db.workouts.update(id, { title: editingTitle.trim(), exercises: workout.exercises });
      setEditingWorkoutId(null);
      toast.success('Nome do treino atualizado!');
      loadWorkouts();
    } catch (err) {
      toast.error('Erro ao atualizar nome do treino');
    }
  };

  const handleDeleteWorkout = async (id: string) => {
    if (!confirm('Deseja realmente excluir este treino? Todos os exercícios associados serão apagados.')) return;
    try {
      await supabase.db.workouts.delete(id);
      toast.success('Treino excluído');
      loadWorkouts();
    } catch (err) {
      toast.error('Erro ao excluir treino');
    }
  };

  // Toggle do checkbox do exercício (conclusão em tempo real)
  const handleToggleExercise = async (workoutId: string, exerciseId: string) => {
    const workout = workouts.find(w => w.id === workoutId);
    if (!workout) return;

    const updatedExercises = workout.exercises.map(ex => {
      if (ex.id === exerciseId) {
        return { ...ex, completed: !ex.completed };
      }
      return ex;
    });

    try {
      await supabase.db.workouts.update(workoutId, { title: workout.title, exercises: updatedExercises });
      loadWorkouts();
    } catch (err) {
      toast.error('Erro ao marcar exercício');
    }
  };

  // Adicionar exercício a um treino
  const handleAddExercise = async (workoutId: string) => {
    if (!newExerciseName.trim()) return;
    const workout = workouts.find(w => w.id === workoutId);
    if (!workout) return;

    const newExercise = {
      id: 'ex-' + Math.random().toString(36).substr(2, 9),
      name: newExerciseName.trim(),
      sets: newExerciseSets.trim() || '4x10',
      completed: false
    };

    const updatedExercises = [...workout.exercises, newExercise];

    try {
      await supabase.db.workouts.update(workoutId, { title: workout.title, exercises: updatedExercises });
      setNewExerciseName('');
      setNewExerciseSets('4x10');
      setActiveExerciseWorkoutId(null);
      toast.success('Exercício adicionado!');
      loadWorkouts();
    } catch (err) {
      toast.error('Erro ao adicionar exercício');
    }
  };

  // Excluir exercício de um treino
  const handleDeleteExercise = async (workoutId: string, exerciseId: string) => {
    const workout = workouts.find(w => w.id === workoutId);
    if (!workout) return;

    const updatedExercises = workout.exercises.filter(ex => ex.id !== exerciseId);

    try {
      await supabase.db.workouts.update(workoutId, { title: workout.title, exercises: updatedExercises });
      toast.success('Exercício removido');
      loadWorkouts();
    } catch (err) {
      toast.error('Erro ao remover exercício');
    }
  };

  // Resetar todos os exercícios de um treino para "não completados" (reiniciar treino)
  const handleResetWorkout = async (workoutId: string) => {
    const workout = workouts.find(w => w.id === workoutId);
    if (!workout) return;

    const updatedExercises = workout.exercises.map(ex => ({ ...ex, completed: false }));

    try {
      await supabase.db.workouts.update(workoutId, { title: workout.title, exercises: updatedExercises });
      toast.success('Treino reiniciado! Bom treino.');
      loadWorkouts();
    } catch (err) {
      toast.error('Erro ao reiniciar treino');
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
      {/* Cronômetro de Treino */}
      <WorkoutTimer />

      {/* Header */}
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-widest text-red-500 font-bold">Treinamento e Força</p>
        <h2 className="text-4xl font-black tracking-wider font-syne text-white">TREINOS</h2>
        <p className="text-xs text-neutral-400 mt-0.5">Monte suas rotinas, marque suas séries em tempo real e vença o cansaço.</p>
      </div>

      {/* Criar Treino */}
      <form onSubmit={handleCreateWorkout} className="flex gap-2">
        <Input
          type="text"
          placeholder="Nome da rotina (Ex: Treino A - Peito, Pernas...)"
          value={newWorkoutTitle}
          onChange={(e) => setNewWorkoutTitle(e.target.value)}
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

      {/* Lista de Treinos */}
      <div className="space-y-8">
        {workouts.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center border-white/5">
            <p className="text-sm text-neutral-500">Nenhum treino cadastrado. Comece criando sua primeira rotina!</p>
          </div>
        ) : (
          workouts.map((workout) => {
            const isEditingTitle = editingWorkoutId === workout.id;
            const completedExercises = workout.exercises.filter(ex => ex.completed).length;
            const totalExercises = workout.exercises.length;
            const isWorkoutCompleted = totalExercises > 0 && completedExercises === totalExercises;

            return (
              <div 
                key={workout.id} 
                className={`glass-panel rounded-2xl p-5 border-white/5 space-y-4 transition-all duration-300 ${
                  isWorkoutCompleted ? 'border-emerald-500/20 bg-emerald-950/5' : ''
                }`}
              >
                {/* Cabeçalho do Treino */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-3">
                  <div className="flex-1">
                    {isEditingTitle ? (
                      <div className="flex items-center gap-1.5 max-w-md">
                        <Input
                          type="text"
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          className="glass-input bg-neutral-900/60 text-white h-9 py-0 text-sm"
                          autoFocus
                        />
                        <button 
                          onClick={() => handleUpdateTitle(workout.id)}
                          className="w-8 h-8 bg-emerald-600/20 border border-emerald-500/30 text-emerald-500 rounded-lg flex items-center justify-center hover:bg-emerald-600/40"
                        >
                          <Check size={16} />
                        </button>
                        <button 
                          onClick={() => setEditingWorkoutId(null)}
                          className="w-8 h-8 bg-red-600/20 border border-red-500/30 text-red-500 rounded-lg flex items-center justify-center hover:bg-red-600/40"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Dumbbell size={18} className="text-red-500 shrink-0" />
                        <h3 className="text-base font-bold text-white tracking-wide">{workout.title}</h3>
                        <button
                          onClick={() => {
                            setEditingWorkoutId(workout.id);
                            setEditingTitle(workout.title);
                          }}
                          className="text-neutral-500 hover:text-white transition-colors"
                        >
                          <Pencil size={13} />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Ações do Treino */}
                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    {totalExercises > 0 && (
                      <Button
                        onClick={() => handleResetWorkout(workout.id)}
                        className="h-8 bg-neutral-900 hover:bg-neutral-800 text-neutral-400 text-xs font-bold px-3 rounded-lg border border-white/5"
                      >
                        Reiniciar
                      </Button>
                    )}
                    <button
                      onClick={() => handleDeleteWorkout(workout.id)}
                      className="text-neutral-600 hover:text-red-500 transition-colors p-1"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* Lista de Exercícios */}
                <div className="space-y-3.5">
                  {workout.exercises.length === 0 ? (
                    <p className="text-xs text-neutral-500 py-2">Nenhum exercício neste treino.</p>
                  ) : (
                    workout.exercises.map((exercise) => (
                      <div 
                        key={exercise.id}
                        className={`flex items-center justify-between p-3.5 rounded-xl bg-neutral-900/20 border border-white/5 transition-all ${
                          exercise.completed ? 'opacity-50 bg-neutral-950/40' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          {/* Checkbox Exercício */}
                          <button
                            onClick={() => handleToggleExercise(workout.id, exercise.id)}
                            className="text-neutral-500 hover:text-red-500 transition-colors shrink-0"
                          >
                            {exercise.completed ? (
                              <CheckSquare2 size={18} className="text-red-500" />
                            ) : (
                              <Square size={18} />
                            )}
                          </button>
                          <div>
                            <span className={`text-sm font-semibold tracking-wide ${exercise.completed ? 'line-through text-neutral-500' : 'text-neutral-200'}`}>
                              {exercise.name}
                            </span>
                            <span className="text-[10px] text-red-500 font-bold ml-2 bg-red-950/20 px-1.5 py-0.5 rounded-md border border-red-500/10">
                              {exercise.sets}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleDeleteExercise(workout.id, exercise.id)}
                          className="text-neutral-600 hover:text-red-500 transition-colors p-1"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* Formulário para Adicionar Exercício */}
                {activeExerciseWorkoutId === workout.id ? (
                  <div className="bg-neutral-950/60 p-3.5 rounded-xl border border-white/5 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <Input
                        type="text"
                        placeholder="Nome do exercício (Ex: Supino Reto)"
                        value={newExerciseName}
                        onChange={(e) => setNewExerciseName(e.target.value)}
                        className="glass-input bg-neutral-900/40 text-white h-9 text-xs"
                      />
                      <Input
                        type="text"
                        placeholder="Séries/Reps (Ex: 4x10, 3x12-15)"
                        value={newExerciseSets}
                        onChange={(e) => setNewExerciseSets(e.target.value)}
                        className="glass-input bg-neutral-900/40 text-white h-9 text-xs"
                      />
                    </div>
                    <div className="flex justify-end gap-1.5">
                      <Button
                        onClick={() => setActiveExerciseWorkoutId(null)}
                        className="h-8 bg-neutral-900 hover:bg-neutral-800 text-neutral-400 text-xs font-bold px-3 rounded-lg border border-white/5"
                      >
                        Cancelar
                      </Button>
                      <Button
                        onClick={() => handleAddExercise(workout.id)}
                        className="h-8 bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 rounded-lg border border-red-500/20"
                      >
                        Salvar Exercício
                      </Button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setActiveExerciseWorkoutId(workout.id);
                      setNewExerciseName('');
                      setNewExerciseSets('4x10');
                    }}
                    className="w-full h-9 border border-dashed border-white/5 hover:border-red-500/30 text-neutral-500 hover:text-white rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold transition-all duration-300"
                  >
                    <ListPlus size={14} /> Adicionar Exercício
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
