import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Calendar } from 'lucide-react';

interface HistoryData {
  date: string;
  water: number;
  sleep: number;
  pomodoro: number;
}

export const PerformanceCharts: React.FC = () => {
  const [historyData, setHistoryData] = useState<HistoryData[]>([]);
  const [days, setDays] = useState(7);

  useEffect(() => {
    loadHistoryData();
  }, [days]);

  const loadHistoryData = () => {
    const data: HistoryData[] = [];
    const today = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      const waterData = localStorage.getItem(`waterTracker_${dateStr}`);
      const sleepData = localStorage.getItem(`sleepTracker_${dateStr}`);
      const pomodoroData = localStorage.getItem(`pomodoroTracker_${dateStr}`);

      data.push({
        date: dateStr.split('-')[2],
        water: waterData ? Math.round(JSON.parse(waterData).amount / 100) : 0,
        sleep: sleepData ? JSON.parse(sleepData).hours : 0,
        pomodoro: pomodoroData ? JSON.parse(pomodoroData).sessions : 0,
      });
    }

    setHistoryData(data);
  };

  const waterGoal = parseInt(localStorage.getItem('waterSettings')?.split('"goal":')[1]?.split('}')[0] || '2000') / 100;
  const sleepGoal = parseInt(localStorage.getItem('sleepSettings')?.split('"goal":')[1]?.split('}')[0] || '8');

  return (
    <div className="space-y-6 mt-8">
      <div className="flex items-center gap-2 border-b border-white/5 pb-4">
        <Calendar size={20} className="text-red-500" />
        <h3 className="text-sm font-bold uppercase tracking-wider text-white font-syne">Histórico e Evolução</h3>
      </div>

      <div className="flex gap-2 mb-4">
        {[7, 14, 30].map((d) => (
          <button
            key={d}
            onClick={() => setDays(d)}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
              days === d
                ? 'bg-red-600 text-white'
                : 'bg-neutral-900/30 border border-white/5 text-neutral-400 hover:text-white'
            }`}
          >
            {d} dias
          </button>
        ))}
      </div>

      {/* Gráfico de Água */}
      <div className="glass-panel rounded-2xl p-5 border-white/5">
        <h4 className="text-xs font-bold uppercase tracking-wider text-blue-500 mb-4">Ingestão de Água (100ml)</h4>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={historyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
            <XAxis dataKey="date" stroke="#666" />
            <YAxis stroke="#666" />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333' }}
              formatter={(value) => `${value}00ml`}
            />
            <Line 
              type="monotone" 
              dataKey="water" 
              stroke="#3b82f6" 
              strokeWidth={2}
              dot={{ fill: '#3b82f6', r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
        <p className="text-xs text-neutral-500 mt-2">Meta: {waterGoal}00ml/dia</p>
      </div>

      {/* Gráfico de Sono */}
      <div className="glass-panel rounded-2xl p-5 border-white/5">
        <h4 className="text-xs font-bold uppercase tracking-wider text-purple-500 mb-4">Horas de Sono</h4>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={historyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
            <XAxis dataKey="date" stroke="#666" />
            <YAxis stroke="#666" />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333' }}
              formatter={(value) => `${value}h`}
            />
            <Bar 
              dataKey="sleep" 
              fill="#a855f7" 
              radius={[8, 8, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
        <p className="text-xs text-neutral-500 mt-2">Meta: {sleepGoal}h/dia</p>
      </div>

      {/* Gráfico de Pomodoro */}
      <div className="glass-panel rounded-2xl p-5 border-white/5">
        <h4 className="text-xs font-bold uppercase tracking-wider text-orange-500 mb-4">Sessões Pomodoro Completadas</h4>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={historyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
            <XAxis dataKey="date" stroke="#666" />
            <YAxis stroke="#666" />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333' }}
              formatter={(value) => `${value} sessões`}
            />
            <Bar 
              dataKey="pomodoro" 
              fill="#f97316" 
              radius={[8, 8, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
        <p className="text-xs text-neutral-500 mt-2">Evolução de produtividade</p>
      </div>
    </div>
  );
};
