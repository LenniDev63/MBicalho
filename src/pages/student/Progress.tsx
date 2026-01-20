import { useState } from 'react';
import { MobileLayout } from '@/components/layout/MobileLayout';
import { PageHeader } from '@/components/ui/PageHeader';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { TrendingDown, TrendingUp, Plus, Calendar } from 'lucide-react';

interface ProgressData {
  month: string;
  value: number;
}

const weightData: ProgressData[] = [
  { month: 'SET', value: 81.1 },
  { month: 'OUT', value: 80.4 },
  { month: 'OUT', value: 79.2 },
  { month: 'NOV', value: 78.5 },
];

const fatData: ProgressData[] = [
  { month: 'SET', value: 19.8 },
  { month: 'OUT', value: 19.2 },
  { month: 'OUT', value: 18.6 },
  { month: 'NOV', value: 18.4 },
];

const mockHistory = [
  { date: '12 Nov, 2023', note: 'Registrado pelo Trainer Mike', weight: 78.5, fat: 18.4 },
  { date: '28 Out, 2023', note: 'Check-in quinzenal', weight: 79.2, fat: 18.6 },
  { date: '14 Out, 2023', note: 'Avaliação mensal', weight: 80.4, fat: 19.2 },
  { date: '30 Set, 2023', note: 'Base inicial', weight: 81.1, fat: 19.8 },
];

type TimeRange = '1M' | '3M' | '6M' | 'Tudo';

export default function StudentProgress() {
  const [timeRange, setTimeRange] = useState<TimeRange>('3M');

  const currentWeight = weightData[weightData.length - 1].value;
  const previousWeight = weightData[0].value;
  const weightChange = ((currentWeight - previousWeight) / previousWeight * 100).toFixed(1);

  const currentFat = fatData[fatData.length - 1].value;
  const previousFat = fatData[0].value;
  const fatChange = ((currentFat - previousFat) / previousFat * 100).toFixed(1);

  return (
    <MobileLayout role="student">
      <PageHeader 
        title="Progresso do Aluno" 
        showBack 
        rightAction={
          <button className="p-2 rounded-full hover:bg-secondary">
            <Calendar className="w-5 h-5" />
          </button>
        }
      />

      <div className="px-4 py-4 space-y-6">
        {/* Time Range Selector */}
        <div className="bg-secondary rounded-full p-1 flex">
          {(['1M', '3M', '6M', 'Tudo'] as TimeRange[]).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`flex-1 py-2 px-4 rounded-full text-sm font-medium transition-all ${
                timeRange === range 
                  ? 'bg-card shadow-sm text-foreground' 
                  : 'text-muted-foreground'
              }`}
            >
              {range}
            </button>
          ))}
        </div>

        {/* Weight Chart */}
        <div className="card-fitness">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Evolução do Peso
              </p>
              <p className="text-3xl font-display font-bold">{currentWeight} <span className="text-lg font-normal">kg</span></p>
            </div>
            <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold ${
              parseFloat(weightChange) < 0 
                ? 'bg-primary/10 text-primary' 
                : 'bg-destructive/10 text-destructive'
            }`}>
              {parseFloat(weightChange) < 0 ? <TrendingDown className="w-4 h-4" /> : <TrendingUp className="w-4 h-4" />}
              {weightChange}%
            </div>
          </div>

          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weightData}>
                <defs>
                  <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="hsl(var(--foreground))"
                  strokeWidth={3}
                  fill="url(#weightGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fat Percentage Chart */}
        <div className="card-fitness">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Percentual de Gordura
              </p>
              <p className="text-3xl font-display font-bold">{currentFat} <span className="text-lg font-normal">%</span></p>
            </div>
            <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold ${
              parseFloat(fatChange) < 0 
                ? 'bg-primary/10 text-primary' 
                : 'bg-destructive/10 text-destructive'
            }`}>
              <TrendingDown className="w-4 h-4" />
              {fatChange}%
            </div>
          </div>

          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={fatData}>
                <defs>
                  <linearGradient id="fatGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="hsl(var(--foreground))"
                  strokeWidth={3}
                  fill="url(#fatGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="card-fitness">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">IMC (BMI)</p>
            <p className="text-2xl font-display font-bold mt-1">24.2</p>
            <p className="text-sm text-primary font-medium">NORMAL</p>
            <p className="text-xs text-primary flex items-center gap-1 mt-1">
              <TrendingDown className="w-3 h-3" /> -0.5%
            </p>
          </div>

          <div className="card-fitness">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">RCQ (WHR)</p>
            <p className="text-2xl font-display font-bold mt-1">0.85</p>
            <p className="text-sm text-primary font-medium">BAIXO RISCO</p>
            <p className="text-xs text-primary flex items-center gap-1 mt-1">
              <TrendingDown className="w-3 h-3" /> -0.02%
            </p>
          </div>
        </div>

        {/* History */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-bold">Histórico de Medidas</h3>
            <button className="text-sm text-primary font-medium">VER TUDO</button>
          </div>

          <div className="space-y-3">
            {mockHistory.map((item, index) => (
              <div key={index} className="card-fitness flex items-center justify-between">
                <div>
                  <p className="font-semibold">{item.date}</p>
                  <p className="text-sm text-muted-foreground">{item.note}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{item.weight} kg</p>
                  <p className="text-sm text-primary">{item.fat}% BF</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FAB */}
      <button className="fixed bottom-24 right-4 w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-lg flex items-center justify-center">
        <Plus className="w-6 h-6" />
      </button>
    </MobileLayout>
  );
}
