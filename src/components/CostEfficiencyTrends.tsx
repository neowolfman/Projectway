import React, { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { TrendingUp, DollarSign, Calendar, BarChart2 } from 'lucide-react';

interface CostEfficiencyTrendsProps {
  hours: number;
  rate: number;
  tradOverhead: number;
  convOverhead: number;
}

export default function CostEfficiencyTrends({
  hours,
  rate,
  tradOverhead,
  convOverhead
}: CostEfficiencyTrendsProps) {
  const [chartType, setChartType] = useState<'timeline' | 'scale'>('timeline');

  // 1. Generate Timeline Data (6 Sprints/Months)
  const timelineData = Array.from({ length: 6 }).map((_, index) => {
    const sprintNum = index + 1;
    const progressRatio = sprintNum / 6;
    const currentHours = Math.round(hours * progressRatio);
    
    const directCost = currentHours * rate;
    const traditionalCost = Math.round(directCost * (1 + tradOverhead / 100));
    const optimizedCost = Math.round(directCost * (1 + convOverhead / 100));
    const savings = traditionalCost - optimizedCost;

    return {
      name: `Sprint ${sprintNum}`,
      horas: currentHours,
      'Costo Tradicional': traditionalCost,
      'Costo Optimizado (Converge)': optimizedCost,
      Ahorro: savings,
    };
  });

  // 2. Generate Scale Data (Different project sizes at current rates)
  const scalePoints = [500, 1500, 3000, 5000, 7500, 10000];
  const scaleData = scalePoints.map((h) => {
    const directCost = h * rate;
    const traditionalCost = Math.round(directCost * (1 + tradOverhead / 100));
    const optimizedCost = Math.round(directCost * (1 + convOverhead / 100));
    const savings = traditionalCost - optimizedCost;

    return {
      name: `${h.toLocaleString()}h`,
      'Costo Tradicional': traditionalCost,
      'Costo Optimizado (Converge)': optimizedCost,
      Ahorro: savings,
    };
  });

  const activeData = chartType === 'timeline' ? timelineData : scaleData;
  const totalSavings = (hours * rate * (tradOverhead - convOverhead)) / 100;

  // Custom tooltips to match the premium dark theme
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#121214] border border-slate-800 p-3.5 rounded-xl shadow-2xl font-mono text-xs">
          <p className="text-slate-400 font-bold mb-2 border-b border-slate-800 pb-1.5">{label}</p>
          <div className="space-y-1">
            <p className="text-rose-400 flex justify-between gap-6">
              <span>Tradicional:</span>
              <span className="font-bold">${payload[0].value?.toLocaleString()} USD</span>
            </p>
            <p className="text-emerald-400 flex justify-between gap-6">
              <span>Optimizado:</span>
              <span className="font-bold">${payload[1].value?.toLocaleString()} USD</span>
            </p>
            <p className="text-indigo-400 flex justify-between gap-6 border-t border-slate-850 pt-1.5 mt-1.5">
              <span>Ahorro Acumulado:</span>
              <span className="font-bold">${payload[2].value?.toLocaleString()} USD</span>
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-[#101012] border border-slate-850 rounded-xl p-4 sm:p-5 shadow-lg">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
        <div>
          <h4 className="text-xs font-bold text-slate-400 font-mono tracking-wider uppercase flex items-center gap-1.5">
            <TrendingUp className="h-3.5 w-3.5 text-indigo-400" />
            <span>Tendencias de Eficiencia en Costos</span>
          </h4>
          <h3 className="text-sm font-bold text-white mt-1">
            Visualización Comparativa de Ahorros
          </h3>
        </div>

        {/* View toggles */}
        <div className="flex bg-slate-950 border border-slate-850 rounded-lg p-0.5">
          <button
            onClick={() => setChartType('timeline')}
            className={`px-3 py-1.5 rounded-md text-[11px] font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
              chartType === 'timeline'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Calendar className="h-3 w-3" />
            <span>Progreso Temporal</span>
          </button>
          <button
            onClick={() => setChartType('scale')}
            className={`px-3 py-1.5 rounded-md text-[11px] font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
              chartType === 'scale'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart2 className="h-3 w-3" />
            <span>Escala de Proyecto</span>
          </button>
        </div>
      </div>

      {/* Main Chart Container */}
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={activeData}
            margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorTrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#F43F5E" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorOpt" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.25}/>
                <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorSavings" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366F1" stopOpacity={0.15}/>
                <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" opacity={0.3} />
            <XAxis 
              dataKey="name" 
              stroke="#64748B" 
              fontSize={10}
              tickLine={false}
              axisLine={false}
              dy={10}
            />
            <YAxis 
              stroke="#64748B" 
              fontSize={10}
              tickLine={false}
              axisLine={false}
              tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
              dx={-5}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              verticalAlign="top" 
              height={36} 
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace', color: '#94A3B8' }}
            />
            <Area 
              name="Costo Tradicional" 
              type="monotone" 
              dataKey="Costo Tradicional" 
              stroke="#F43F5E" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorTrad)" 
            />
            <Area 
              name="Costo Optimizado" 
              type="monotone" 
              dataKey="Costo Optimizado (Converge)" 
              stroke="#10B981" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorOpt)" 
            />
            <Area 
              name="Ahorro Neto" 
              type="monotone" 
              dataKey="Ahorro" 
              stroke="#6366F1" 
              strokeWidth={1.5}
              strokeDasharray="4 4"
              fillOpacity={1} 
              fill="url(#colorSavings)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-850 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
        <p className="text-[10px] text-slate-500 font-mono leading-relaxed">
          {chartType === 'timeline' 
            ? '* Visualización del devengo acumulado a lo largo de 6 sprints.' 
            : '* Proyección de la brecha de costos al aumentar el tamaño del proyecto.'
          }
        </p>
        <span className="text-[11px] font-mono text-indigo-400 font-semibold bg-indigo-950/40 border border-indigo-900/30 px-2 py-0.5 rounded flex items-center gap-1 shrink-0">
          <DollarSign className="h-3 w-3" />
          <span>Ahorro Final: ${Math.round(totalSavings).toLocaleString()} USD</span>
        </span>
      </div>
    </div>
  );
}
