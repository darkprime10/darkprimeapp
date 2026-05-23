import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase, Task } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Check, 
  X,
  Square,
  CheckSquare2,
  Calendar
} from 'lucide-react';
import { toast } from 'sonner';

export default function Tasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Estados para Criação
  const [newTaskTitle, setNewTaskTitle] = useState('');

  // Estados para Edição
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingName] = useState('');

  const loadTasks = async () => {
    if (!user) return;
    try {
      const list = await supabase.db.tasks.list(user.id, selectedDate);
      setTasks(list);
    } catch (err) {
      toast.error('Erro ao carregar tarefas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, [user, selectedDate]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !user) return;

    try {
      await supabase.db.tasks.create(user.id, selectedDate, newTaskTitle.trim());
      setNewTaskTitle('');
      toast.success('Tarefa criada!');
      loadTasks();
    } catch (err) {
      toast.error('Erro ao criar tarefa');
    }
  };

  const handleUpdate = async (id: string) => {
    if (!editingTitle.trim()) return;

    try {
      await supabase.db.tasks.update(id, editingTitle.trim());
      setEditingId(null);
      toast.success('Tarefa atualizada!');
      loadTasks();
    } catch (err) {
      toast.error('Erro ao atualizar tarefa');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await supabase.db.tasks.delete(id);
      toast.success('Tarefa excluída');
      loadTasks();
    } catch (err) {
      toast.error('Erro ao excluir tarefa');
    }
  };

  const handleToggle = async (id: string) => {
    try {
      const task = tasks.find(t => t.id === id);
      if (task) {
        await supabase.db.tasks.toggle(id, !task.completed);
        loadTasks();
      }
    } catch (err) {
      toast.error('Erro ao alterar status');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const completedCount = tasks.filter(t => t.completed).length;
  const progress = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-widest text-red-500 font-bold">Execução Impecável</p>
          <h2 className="text-4xl font-black tracking-wider font-syne text-white">TAREFAS</h2>
          <p className="text-xs text-neutral-400 mt-0.5">Elimine as distrações e foque na execução das tarefas diárias.</p>
        </div>

        {/* Date Selector */}
        <div className="flex items-center gap-2 bg-neutral-950 border border-white/5 px-3 py-1.5 rounded-xl self-start sm:self-auto">
          <Calendar size={14} className="text-red-500" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-transparent text-xs font-bold text-white focus:outline-none cursor-pointer"
          />
        </div>
      </div>

      {/* Barra de Progresso */}
      {tasks.length > 0 && (
        <div className="glass-panel rounded-2xl p-4 border-white/5">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider mb-2">
            <span className="text-neutral-400">Progresso do Dia</span>
            <span className="text-red-500">{progress}% ({completedCount}/{tasks.length})</span>
          </div>
          <div className="w-full bg-neutral-900 h-2 rounded-full overflow-hidden border border-white/5">
            <div 
              className="bg-red-600 h-full rounded-full transition-all duration-500" 
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Formulário de Criação */}
      <form onSubmit={handleCreate} className="flex gap-2">
        <Input
          type="text"
          placeholder="Adicione uma nova tarefa para hoje..."
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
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

      {/* Lista de Tarefas */}
      <div className="space-y-3.5">
        {tasks.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center border-white/5">
            <p className="text-sm text-neutral-500">Sem tarefas para este dia. Aproveite ou planeje novas tarefas!</p>
          </div>
        ) : (
          tasks.map((task) => {
            const isEditing = editingId === task.id;

            return (
              <div 
                key={task.id} 
                className={`glass-panel rounded-xl p-4 border-white/5 flex items-center justify-between gap-3 transition-all duration-300 ${
                  task.completed ? 'bg-neutral-950/40 opacity-60' : ''
                }`}
              >
                <div className="flex items-center gap-3 flex-1">
                  {/* Checkbox */}
                  <button
                    onClick={() => handleToggle(task.id)}
                    className={`text-neutral-500 hover:text-red-500 transition-colors shrink-0`}
                  >
                    {task.completed ? (
                      <CheckSquare2 size={20} className="text-red-500" />
                    ) : (
                      <Square size={20} />
                    )}
                  </button>

                  {/* Título / Input Edição */}
                  {isEditing ? (
                    <div className="flex items-center gap-1.5 flex-1">
                      <Input
                        type="text"
                        value={editingTitle}
                        onChange={(e) => setEditingName(e.target.value)}
                        className="glass-input bg-neutral-900/60 text-white h-9 py-0 flex-1 text-sm"
                        autoFocus
                      />
                      <button 
                        onClick={() => handleUpdate(task.id)}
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
                      <span className={`text-sm font-semibold tracking-wide ${task.completed ? 'line-through text-neutral-500' : 'text-neutral-200'}`}>
                        {task.name}
                      </span>
                      <button
                        onClick={() => {
                          setEditingId(task.id);
                          setEditingName(task.name || '');
                        }}
                        className="text-neutral-500 hover:text-white transition-colors"
                      >
                        <Pencil size={13} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Botão Excluir */}
                {!isEditing && (
                  <button
                    onClick={() => handleDelete(task.id)}
                    className="text-neutral-600 hover:text-red-500 transition-colors shrink-0"
                  >
                    <Trash2 size={16} />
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
