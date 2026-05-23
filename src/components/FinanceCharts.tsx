import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Card } from '@/components/ui/card';

interface FinanceChartsProps {
  transactions: any[];
}

export function FinanceCharts({ transactions }: FinanceChartsProps) {
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  // Filtrar transações do mês atual
  const monthTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const date = new Date(t.date);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    });
  }, [transactions, currentMonth, currentYear]);

  // Dados por categoria
  const categoryData = useMemo(() => {
    const grouped: Record<string, number> = {};
    monthTransactions.forEach((t) => {
      grouped[t.category] = (grouped[t.category] || 0) + t.amount;
    });
    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  }, [monthTransactions]);

  // Dados diários
  const dailyData = useMemo(() => {
    const days: Record<string, number> = {};
    monthTransactions.forEach((t) => {
      const date = new Date(t.date).getDate();
      days[date] = (days[date] || 0) + t.amount;
    });
    return Array.from({ length: 31 }, (_, i) => ({
      day: i + 1,
      amount: days[i + 1] || 0,
    })).filter((d) => d.amount > 0);
  }, [monthTransactions]);

  const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899'];

  return (
    <div className="space-y-6">
      {/* Gráfico de Pizza - Despesas por Categoria */}
      <Card className="bg-neutral-900/40 border-neutral-800 p-6 rounded-2xl">
        <h3 className="text-lg font-bold text-white mb-4">Despesas por Categoria</h3>
        {categoryData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: R$ ${value.toFixed(2)}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: any) => `R$ ${Number(value).toFixed(2)}`} />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-80 flex items-center justify-center text-neutral-500">
            Nenhuma despesa registrada este mês
          </div>
        )}
      </Card>

      {/* Gráfico de Barras - Evolução Diária */}
      <Card className="bg-neutral-900/40 border-neutral-800 p-6 rounded-2xl">
        <h3 className="text-lg font-bold text-white mb-4">Evolução Diária</h3>
        {dailyData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#404040" />
              <XAxis dataKey="day" stroke="#737373" />
              <YAxis stroke="#737373" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #404040' }}
                formatter={(value: any) => `R$ ${Number(value).toFixed(2)}`}
              />
              <Bar dataKey="amount" fill="#ef4444" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-80 flex items-center justify-center text-neutral-500">
            Nenhuma despesa registrada este mês
          </div>
        )}
      </Card>

      {/* Resumo do Mês */}
      <Card className="bg-neutral-900/40 border-neutral-800 p-6 rounded-2xl">
        <h3 className="text-lg font-bold text-white mb-4">Resumo do Mês</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-neutral-800/50 rounded-lg p-4">
            <p className="text-neutral-400 text-sm mb-2">Total de Despesas</p>
            <p className="text-2xl font-bold text-red-500">
              R$ {monthTransactions.reduce((sum, t) => sum + t.amount, 0).toFixed(2)}
            </p>
          </div>
          <div className="bg-neutral-800/50 rounded-lg p-4">
            <p className="text-neutral-400 text-sm mb-2">Transações</p>
            <p className="text-2xl font-bold text-white">{monthTransactions.length}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
