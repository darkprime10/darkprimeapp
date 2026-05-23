import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase, Habit, Task, Transaction } from '@/lib/supabase';
import { DisciplineQuote } from '@/components/DisciplineQuote';
import { usePWANotifications } from '@/hooks/usePWANotifications';
import { WaterTracker } from '@/components/WaterTracker';
import { PomodoroTimer } from '@/components/PomodoroTimer';
import { SleepTracker } from '@/components/SleepTracker';
import { 
  Flame, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  CheckCircle2, 
  Calendar,
  Zap,
  Target
} from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  // Ativar notificações PWA
  usePWANotifications();

  // Debug: Log do status de isMaster
  console.log('[Dashboard] Usuario carregado:', {
    id: user?.id,
    email: user?.email,
    isMaster: user?.isMaster,
    name: user?.name
  });

  useEffect(() => {
    if (!user) return;

    const loadDashboardData = async () => {
      try {
        console.log('[Dashboard] Carregando dados para usuario:', user.id);
        const todayStr = new Date().toISOString().split('T')[0];
        
        const [habitsList, tasksList, transactionsList] = await Promise.all([
          supabase.db.habits.list(user.id),
          supabase.db.tasks.list(user.id, todayStr),
          supabase.db.transactions.list(user.id)
        ]);
        console.log('[Dashboard] Dados carregados:', { habitsCount: habitsList.length, tasksCount: tasksList.length, transactionsCount: transactionsList.length });

        setHabits(habitsList);
        setTasks(tasksList);
        setTransactions(transactionsList);
      } catch (err) {
        console.error('Erro ao carregar dados do dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Cálculos de Resumo
  const totalStreak = habits.reduce((acc, h) => acc + h.streak, 0);
  const maxStreak = habits.length > 0 ? Math.max(...habits.map(h => h.streak)) : 0;
  
  const completedTasks = tasks.filter(t => t.completed).length;
  const totalTasks = tasks.length;
  const taskProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Cálculos Financeiros
  const income = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const balance = income - expense;

  const today = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="space-y-8">
      {/* Frase de Disciplina */}
      <DisciplineQuote />
      {/* Saudação de Impacto */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-widest text-red-500 font-bold flex items-center gap-1.5">
            <Zap size={14} className="animate-pulse" /> Foco Total Ativado
          </p>
          <h2 className="text-4xl font-black tracking-wider font-syne text-white">
            FORÇA, {user?.name.split(' ')[0].toUpperCase()}!
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5 flex items-center gap-1">
            <Calendar size={12} /> {today}
          </p>
        </div>

        {/* Streak Total */}
        <div className="flex items-center gap-3 bg-red-950/20 border border-red-500/20 px-4 py-2.5 rounded-2xl self-start md:self-auto glow-red">
          <div className="w-10 h-10 bg-red-600/20 rounded-xl flex items-center justify-center text-red-500">
            <Flame size={22} className="fill-red-500 animate-bounce" />
          </div>
          <div>
            <div className="text-2xl font-black font-syne leading-none text-white">{maxStreak}</div>
            <div className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold">Maior Streak</div>
          </div>
        </div>
      </div>

      {/* Grid de Cards de Vidro (Métricas Rápidas) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Card Hábitos */}
        <div className="glass-panel rounded-2xl p-5 border-white/5 flex flex-col justify-between h-40 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-red-600/5 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-widest text-neutral-400 font-bold">Hábitos Ativos</span>
            <div className="w-8 h-8 bg-neutral-900 rounded-lg flex items-center justify-center text-red-500 border border-white/5">
              <Flame size={16} />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black font-syne text-white">{habits.length}</div>
            <p className="text-xs text-neutral-400 mt-1">
              Soma total de streaks: <strong className="text-red-500">{totalStreak} dias</strong>
            </p>
          </div>
        </div>

        {/* Card Tarefas do Dia */}
        <div className="glass-panel rounded-2xl p-5 border-white/5 flex flex-col justify-between h-40 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-red-600/5 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-widest text-neutral-400 font-bold">Tarefas de Hoje</span>
            <div className="w-8 h-8 bg-neutral-900 rounded-lg flex items-center justify-center text-red-500 border border-white/5">
              <CheckCircle2 size={16} />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black font-syne text-white">{completedTasks}/{totalTasks}</div>
            <div className="w-full bg-neutral-900 h-1.5 rounded-full mt-2 overflow-hidden border border-white/5">
              <div 
                className="bg-red-600 h-full rounded-full transition-all duration-500" 
                style={{ width: `${taskProgress}%` }}
              />
            </div>
            <p className="text-[10px] text-neutral-400 mt-1.5 font-medium">
              {taskProgress}% das tarefas concluídas hoje
            </p>
          </div>
        </div>

        {/* Card Finanças */}
        <div className="glass-panel rounded-2xl p-5 border-white/5 flex flex-col justify-between h-40 relative overflow-hidden sm:col-span-2 lg:col-span-1">
          <div className="absolute top-0 right-0 w-24 h-24 bg-red-600/5 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-widest text-neutral-400 font-bold">Saldo do Mês</span>
            <div className="w-8 h-8 bg-neutral-900 rounded-lg flex items-center justify-center text-red-500 border border-white/5">
              <DollarSign size={16} />
            </div>
          </div>
          <div>
            <div className={`text-2xl font-black font-syne ${balance >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
              {balance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </div>
            <div className="flex items-center gap-3 mt-2 text-[10px] font-bold uppercase tracking-wider">
              <span className="flex items-center gap-0.5 text-emerald-500">
                <TrendingUp size={12} /> {income.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </span>
              <span className="flex items-center gap-0.5 text-red-500">
                <TrendingDown size={12} /> {expense.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bem-estar e Produtividade */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <WaterTracker />
        <PomodoroTimer />
        <SleepTracker />
      </div>

      {/* Hábitos Rápidos & Foco */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Hábitos de Hoje */}
        <div className="glass-panel rounded-2xl p-5 border-white/5 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white font-syne">Hábitos Diários</h3>
            <span className="text-[10px] bg-red-950/40 border border-red-500/20 text-red-500 font-bold px-2 py-0.5 rounded-full">Streaks Ativos</span>
          </div>

          <div className="space-y-3.5">
            {habits.length === 0 ? (
              <p className="text-xs text-neutral-500 text-center py-4">Nenhum hábito cadastrado ainda.</p>
            ) : (
              habits.slice(0, 3).map((habit) => (
                <div key={habit.id} className="flex items-center justify-between bg-neutral-900/30 border border-white/5 p-4 rounded-xl">
                  <span className="text-xs font-semibold text-neutral-200">{habit.name}</span>
                  <div className="flex items-center gap-1 text-red-500">
                    <Flame size={14} className="fill-red-500" />
                    <span className="text-xs font-bold">{habit.streak}d</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>


      </div>
    </div>
  );
}
