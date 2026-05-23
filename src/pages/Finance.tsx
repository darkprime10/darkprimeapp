import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase, Transaction } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FinanceCharts } from '@/components/FinanceCharts';
import { 
  Plus, 
  Trash2, 
  TrendingUp, 
  TrendingDown, 
  DollarSign,
  Calendar,
  Sparkles
} from 'lucide-react';
import { toast } from 'sonner';

export default function Finance() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  // Estados para Criação
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const loadTransactions = async () => {
    if (!user) return;
    try {
      const list = await supabase.db.transactions.list(user.id);
      // Ordenar por data mais recente
      list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setTransactions(list);
    } catch (err) {
      toast.error('Erro ao carregar transações');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, [user]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !amount || !user) return;

    try {
      await supabase.db.transactions.create(
        user.id,
        type as 'income' | 'expense',
        description.trim(),
        parseFloat(amount),
        date
      );
      setDescription('');
      setAmount('');
      toast.success('Transação registrada com sucesso!');
      loadTransactions();
    } catch (err) {
      toast.error('Erro ao registrar transação');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja realmente excluir esta transação?')) return;
    try {
      await supabase.db.transactions.delete(id);
      toast.success('Transação excluída');
      loadTransactions();
    } catch (err) {
      toast.error('Erro ao excluir transação');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Cálculos Financeiros
  const income = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const balance = income - expense;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-widest text-red-500 font-bold">Gestão de Recursos</p>
        <h2 className="text-4xl font-black tracking-wider font-syne text-white">FINANÇAS</h2>
        <p className="text-xs text-neutral-400 mt-0.5">Controle suas receitas e despesas com precisão cirúrgica.</p>
      </div>

      {/* Cards de Métricas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {/* Receitas */}
        <div className="glass-panel rounded-2xl p-5 border-white/5 flex flex-col justify-between h-32 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-neutral-400">
            <span>Receitas</span>
            <div className="w-7 h-7 bg-emerald-950/20 border border-emerald-500/20 text-emerald-500 rounded-lg flex items-center justify-center">
              <TrendingUp size={14} />
            </div>
          </div>
          <div className="text-xl font-black font-syne text-emerald-500">
            {income.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </div>
        </div>

        {/* Despesas */}
        <div className="glass-panel rounded-2xl p-5 border-white/5 flex flex-col justify-between h-32 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-red-500/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-neutral-400">
            <span>Despesas</span>
            <div className="w-7 h-7 bg-red-950/20 border border-red-500/20 text-red-500 rounded-lg flex items-center justify-center">
              <TrendingDown size={14} />
            </div>
          </div>
          <div className="text-xl font-black font-syne text-red-500">
            {expense.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </div>
        </div>

        {/* Saldo Acumulado */}
        <div className="glass-panel rounded-2xl p-5 border-white/5 flex flex-col justify-between h-32 relative overflow-hidden sm:col-span-1">
          <div className="absolute top-0 right-0 w-16 h-16 bg-red-600/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-neutral-400">
            <span>Saldo Líquido</span>
            <div className="w-7 h-7 bg-neutral-900 border border-white/5 text-red-500 rounded-lg flex items-center justify-center">
              <DollarSign size={14} />
            </div>
          </div>
          <div className={`text-xl font-black font-syne ${balance >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
            {balance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </div>
        </div>
      </div>

      {/* Gráficos de Análise */}
      <FinanceCharts transactions={transactions} />

      {/* Grid: Adicionar Lançamento & Extrato */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Formulário de Cadastro */}
        <div className="glass-panel rounded-2xl p-5 border-white/5 space-y-4 lg:col-span-2 self-start">
          <h3 className="text-sm font-bold uppercase tracking-wider text-white font-syne border-b border-white/5 pb-3">
            Novo Lançamento
          </h3>

          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Tipo</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setType('expense')}
                  className={`h-10 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all duration-200 ${
                    type === 'expense'
                      ? 'bg-red-600 border-red-500 text-white shadow-lg shadow-red-600/10'
                      : 'bg-neutral-900 border-white/5 text-neutral-400 hover:text-white'
                  }`}
                >
                  Despesa
                </button>
                <button
                  type="button"
                  onClick={() => setType('income')}
                  className={`h-10 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all duration-200 ${
                    type === 'income'
                      ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-600/10'
                      : 'bg-neutral-900 border-white/5 text-neutral-400 hover:text-white'
                  }`}
                >
                  Receita
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Descrição</label>
              <Input
                type="text"
                placeholder="Ex: Supermercado, Consultoria..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="glass-input bg-neutral-900/40 text-white h-11"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Valor (R$)</label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0,00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="glass-input bg-neutral-900/40 text-white h-11"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Data</label>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="glass-input bg-neutral-900/40 text-white h-11"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-11 bg-red-600 hover:bg-red-700 text-white font-bold tracking-wider uppercase rounded-xl transition-all duration-300 shadow-lg border border-red-500/20"
            >
              Registrar Lançamento
            </Button>
          </form>
        </div>

        {/* Extrato de Transações */}
        <div className="glass-panel rounded-2xl p-5 border-white/5 space-y-4 lg:col-span-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-white font-syne border-b border-white/5 pb-3">
            Histórico de Lançamentos
          </h3>

          <div className="space-y-3.5 max-h-[360px] overflow-y-auto pr-1">
            {transactions.length === 0 ? (
              <p className="text-xs text-neutral-500 text-center py-8">Nenhuma transação registrada ainda.</p>
            ) : (
              transactions.map((t) => (
                <div 
                  key={t.id} 
                  className="flex items-center justify-between p-3 rounded-xl bg-neutral-900/20 border border-white/5 hover:border-white/10 transition-all duration-200"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
                      t.type === 'income' 
                        ? 'bg-emerald-600/10 border-emerald-500/20 text-emerald-500' 
                        : 'bg-red-600/10 border-red-500/20 text-red-500'
                    }`}>
                      {t.type === 'income' ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white block">{t.description}</span>
                      <span className="text-[10px] text-neutral-400 flex items-center gap-1 mt-0.5">
                        <Calendar size={10} /> {new Date(t.date).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-black font-syne ${t.type === 'income' ? 'text-emerald-500' : 'text-red-500'}`}>
                      {t.type === 'income' ? '+' : '-'} {t.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </span>
                    <button
                      onClick={() => handleDelete(t.id)}
                      className="text-neutral-600 hover:text-red-500 transition-colors p-1"
                    >
                      <Trash2 size={14} />
                    </button>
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
