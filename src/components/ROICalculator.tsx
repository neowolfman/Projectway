import React, { useState } from 'react';
import { 
  Calculator, 
  Clock, 
  TrendingUp, 
  Sparkles, 
  DollarSign, 
  Check, 
  HelpCircle, 
  Briefcase, 
  ShieldCheck, 
  Zap, 
  ArrowRight,
  Info
} from 'lucide-react';
import CostEfficiencyTrends from './CostEfficiencyTrends';

interface ScenarioPreset {
  name: string;
  hours: number;
  rate: number;
  tradOverhead: number;
  convOverhead: number;
  description: string;
  icon: React.ReactNode;
}

export default function ROICalculator() {
  // Input states
  const [hours, setHours] = useState<number>(1500);
  const [rate, setRate] = useState<number>(60);
  const [tradOverhead, setTradOverhead] = useState<number>(22); // traditional PM overhead percentage
  const [convOverhead, setConvOverhead] = useState<number>(5);  // Converge frictionless overhead percentage
  const [showTooltip, setShowTooltip] = useState<string | null>(null);

  // Scenario Presets
  const presets: ScenarioPreset[] = [
    {
      name: 'Sprint de Core Feature',
      hours: 400,
      rate: 45,
      tradOverhead: 18,
      convOverhead: 4,
      description: 'Feature aislada para equipo pequeño en sprint rápido.',
      icon: <Briefcase className="h-4 w-4 text-indigo-400" />
    },
    {
      name: 'Lanzamiento SaaS Mediano',
      hours: 1800,
      rate: 65,
      tradOverhead: 25,
      convOverhead: 5,
      description: 'Estructura típica de desarrollo con múltiples roles.',
      icon: <Zap className="h-4 w-4 text-amber-400" />
    },
    {
      name: 'Migración Enterprise Core',
      hours: 4500,
      rate: 85,
      tradOverhead: 30,
      convOverhead: 6,
      description: 'Proyecto de alta complejidad, estrictos requerimientos SLA.',
      icon: <ShieldCheck className="h-4 w-4 text-emerald-400" />
    }
  ];

  // Calculations
  const directDevCost = hours * rate;
  const traditionalOverheadCost = directDevCost * (tradOverhead / 100);
  const convergeOverheadCost = directDevCost * (convOverhead / 100);
  
  const traditionalTotal = directDevCost + traditionalOverheadCost;
  const convergeTotal = directDevCost + convergeOverheadCost;
  
  const netSavings = traditionalOverheadCost - convergeOverheadCost;
  const savingsPercent = (netSavings / traditionalTotal) * 100;
  const hoursSaved = Math.round(hours * ((tradOverhead - convOverhead) / 100));
  const roiPercent = convergeOverheadCost > 0 ? (netSavings / convergeOverheadCost) * 100 : 0;

  // Breakdown items for explanation
  const breakdownSavings = [
    { 
      title: 'Automatización de Timesheets', 
      desc: 'Imputación de horas directa vía Git Hooks elimina reportes de fin de mes.', 
      tradHours: Math.round(hours * 0.08), 
      convHours: Math.round(hours * 0.01),
      metric: '90% menos fricción'
    },
    { 
      title: 'Auditoría Continua Ledger SOC2', 
      desc: 'La cadena inmutable WORM elimina el tiempo de preparación manual de compliance.', 
      tradHours: Math.round(hours * 0.05), 
      convHours: Math.round(hours * 0.005),
      metric: 'Logs auditables al instante'
    },
    { 
      title: 'Monitoreo de SLA Predictivo', 
      desc: 'Detección proactiva de quiebre de presupuesto reduce horas en mitigar desviaciones críticas.', 
      tradHours: Math.round(hours * 0.09), 
      convHours: Math.round(hours * 0.035),
      metric: 'Monte Carlo preventivo'
    }
  ];

  const applyPreset = (preset: ScenarioPreset) => {
    setHours(preset.hours);
    setRate(preset.rate);
    setTradOverhead(preset.tradOverhead);
    setConvOverhead(preset.convOverhead);
  };

  return (
    <div className="bg-[#16161A] border border-slate-800 rounded-xl p-5 sm:p-6 shadow-xl w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-800 pb-4 mb-6 gap-3">
        <div className="flex items-center space-x-3">
          <div className="h-9 w-9 rounded-lg bg-indigo-950 border border-indigo-800 text-indigo-400 flex items-center justify-center">
            <Calculator className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display">Calculadora Interactiva de ROI de Gestión</h3>
            <p className="text-xs text-slate-400 mt-0.5">Analiza el ahorro de costos eliminando las reuniones manuales de status sync.</p>
          </div>
        </div>
        <div className="flex items-center space-x-1.5 bg-indigo-950/40 border border-indigo-900/30 rounded px-2.5 py-1 text-indigo-400 font-mono text-[10px]">
          <Sparkles className="h-3 w-3 animate-pulse" />
          <span>Frictionless Engine v1.2</span>
        </div>
      </div>

      {/* Scenario Presets Quick Selection */}
      <div className="mb-6">
        <span className="text-[10px] font-bold text-slate-500 font-mono tracking-widest uppercase block mb-3">Preajustes Rápidos de Escenarios</span>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {presets.map((p, idx) => (
            <button
              key={idx}
              onClick={() => applyPreset(p)}
              className="bg-slate-950/60 hover:bg-slate-950 border border-slate-850 hover:border-indigo-500/50 p-3 rounded-lg text-left transition-all group cursor-pointer flex items-start gap-3"
            >
              <div className="p-1.5 rounded bg-slate-900 border border-slate-800 group-hover:border-indigo-500/30">
                {p.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200 group-hover:text-white truncate">{p.name}</span>
                  <ArrowRight className="h-3 w-3 text-slate-600 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all" />
                </div>
                <p className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">{p.description}</p>
                <div className="text-[9px] text-slate-400 font-mono mt-1.5 flex gap-2">
                  <span>{p.hours} hrs</span>
                  <span className="text-slate-600">|</span>
                  <span>${p.rate}/h</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Sliders and Visual Output Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Sliders Input Panel */}
        <div className="lg:col-span-5 space-y-5 bg-slate-950/40 border border-slate-850 p-4 sm:p-5 rounded-xl">
          <span className="text-[10px] font-bold text-slate-500 font-mono tracking-widest uppercase block border-b border-slate-900 pb-2 mb-4">
            Parámetros del Proyecto
          </span>

          {/* Slider 1: Estimated Hours */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-300 font-semibold flex items-center space-x-1">
                <span>Horas Estimadas de Dev</span>
                <button 
                  onClick={() => setShowTooltip(showTooltip === 'hours' ? null : 'hours')} 
                  className="text-slate-500 hover:text-slate-300 focus:outline-none"
                  type="button"
                >
                  <Info className="h-3 w-3" />
                </button>
              </span>
              <span className="text-indigo-400 font-bold font-mono bg-indigo-950/50 border border-indigo-900/30 px-2 py-0.5 rounded text-[11px]">
                {hours.toLocaleString()} hrs
              </span>
            </div>
            {showTooltip === 'hours' && (
              <p className="text-[10px] text-slate-400 bg-slate-950 p-2 rounded border border-slate-850 font-sans leading-relaxed">
                El total de horas estimadas de desarrollo directo de ingeniería de software requeridas para construir el alcance acordado.
              </p>
            )}
            <input 
              type="range" 
              min="100" 
              max="10000" 
              step="50"
              value={hours}
              onChange={(e) => setHours(parseInt(e.target.value))}
              className="w-full accent-indigo-500 bg-slate-800 h-1.5 rounded cursor-pointer"
            />
            <div className="flex justify-between text-[9px] text-slate-600 font-mono">
              <span>100 h</span>
              <span>5,000 h</span>
              <span>10,000 h</span>
            </div>
          </div>

          {/* Slider 2: Average Rate */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-300 font-semibold flex items-center space-x-1">
                <span>Costo Hora Promedio</span>
                <button 
                  onClick={() => setShowTooltip(showTooltip === 'rate' ? null : 'rate')} 
                  className="text-slate-500 hover:text-slate-300 focus:outline-none"
                  type="button"
                >
                  <Info className="h-3 w-3" />
                </button>
              </span>
              <span className="text-indigo-400 font-bold font-mono bg-indigo-950/50 border border-indigo-900/30 px-2 py-0.5 rounded text-[11px]">
                ${rate} USD/hr
              </span>
            </div>
            {showTooltip === 'rate' && (
              <p className="text-[10px] text-slate-400 bg-slate-950 p-2 rounded border border-slate-850 font-sans leading-relaxed">
                El costo de personal promedio por hora de todos los ingenieros (Seniors, QA, etc.) imputados en el proyecto.
              </p>
            )}
            <input 
              type="range" 
              min="20" 
              max="200" 
              step="5"
              value={rate}
              onChange={(e) => setRate(parseInt(e.target.value))}
              className="w-full accent-indigo-500 bg-slate-800 h-1.5 rounded cursor-pointer"
            />
            <div className="flex justify-between text-[9px] text-slate-600 font-mono">
              <span>$20</span>
              <span>$110</span>
              <span>$200</span>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-slate-900 my-4"></div>

          <span className="text-[10px] font-bold text-slate-500 font-mono tracking-widest uppercase block mb-3">
            Tasas de Overhead de Gestión (%)
          </span>

          {/* Slider 3: Traditional Management Overhead */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-300 font-semibold flex items-center space-x-1">
                <span>Overhead Tradicional PM</span>
                <button 
                  onClick={() => setShowTooltip(showTooltip === 'trad' ? null : 'trad')} 
                  className="text-slate-500 hover:text-slate-300 focus:outline-none"
                  type="button"
                >
                  <Info className="h-3 w-3" />
                </button>
              </span>
              <span className="text-rose-400 font-bold font-mono bg-rose-950/40 border border-rose-900/30 px-2 py-0.5 rounded text-[11px]">
                {tradOverhead}%
              </span>
            </div>
            {showTooltip === 'trad' && (
              <p className="text-[10px] text-slate-400 bg-slate-950 p-2 rounded border border-slate-850 font-sans leading-relaxed">
                Porcentaje de horas adicionales invertidas en tareas administrativas de gestión de proyectos, timesheets manuales, reuniones de status sync redundantes y coordinación telefónica o vía email.
              </p>
            )}
            <input 
              type="range" 
              min="10" 
              max="40" 
              step="1"
              value={tradOverhead}
              onChange={(e) => setTradOverhead(parseInt(e.target.value))}
              className="w-full accent-rose-500 bg-slate-800 h-1.5 rounded cursor-pointer"
            />
            <div className="flex justify-between text-[9px] text-slate-600 font-mono">
              <span>10% (Favorable)</span>
              <span>25%</span>
              <span>40% (Alto)</span>
            </div>
          </div>

          {/* Slider 4: Converge PM Overhead */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-300 font-semibold flex items-center space-x-1">
                <span>Overhead en Converge PM</span>
                <button 
                  onClick={() => setShowTooltip(showTooltip === 'conv' ? null : 'conv')} 
                  className="text-slate-500 hover:text-slate-300 focus:outline-none"
                  type="button"
                >
                  <Info className="h-3 w-3" />
                </button>
              </span>
              <span className="text-emerald-400 font-bold font-mono bg-emerald-950/50 border border-emerald-900/30 px-2 py-0.5 rounded text-[11px]">
                {convOverhead}%
              </span>
            </div>
            {showTooltip === 'conv' && (
              <p className="text-[10px] text-slate-400 bg-slate-950 p-2 rounded border border-slate-850 font-sans leading-relaxed">
                Overhead optimizado por la automatización de la plataforma Converge. Los commits de código actualizan el presupuesto en tiempo real y eliminan procesos manuales.
              </p>
            )}
            <input 
              type="range" 
              min="2" 
              max="15" 
              step="1"
              value={convOverhead}
              onChange={(e) => setConvOverhead(parseInt(e.target.value))}
              className="w-full accent-emerald-500 bg-slate-800 h-1.5 rounded cursor-pointer"
            />
            <div className="flex justify-between text-[9px] text-slate-600 font-mono">
              <span>2% (Extremo)</span>
              <span>8%</span>
              <span>15% (Máx)</span>
            </div>
          </div>

        </div>

        {/* Calculations Visual Comparison Panel */}
        <div className="lg:col-span-7 space-y-6 flex flex-col justify-between">
          
          {/* Savings Highlight Hero Scoreboard */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            
            {/* Total Reclaimed Money Card */}
            <div className="bg-gradient-to-br from-[#1E1B4B]/30 to-[#1e1b4b]/10 border border-indigo-500/30 rounded-xl p-4 relative overflow-hidden shadow-lg flex flex-col justify-between min-h-[110px]">
              <div>
                <span className="text-[9px] font-bold text-indigo-400 font-mono tracking-widest uppercase block">Ahorro Financiero Neto</span>
                <span className="text-2xl font-bold text-white font-display block mt-1">${netSavings.toLocaleString()}</span>
              </div>
              <p className="text-[9px] text-slate-400 font-mono mt-2">Dólares recuperados por eficiencia</p>
            </div>

            {/* Total Saved Hours Card */}
            <div className="bg-gradient-to-br from-[#064E3B]/20 to-[#064E3B]/5 border border-emerald-500/20 rounded-xl p-4 relative overflow-hidden shadow-lg flex flex-col justify-between min-h-[110px]">
              <div>
                <span className="text-[9px] font-bold text-emerald-400 font-mono tracking-widest uppercase block">Horas de Status Reclamadas</span>
                <span className="text-2xl font-bold text-emerald-400 font-display block mt-1">{hoursSaved} hrs</span>
              </div>
              <p className="text-[9px] text-slate-500 font-mono mt-2">Reducción directa de reuniones sync</p>
            </div>

            {/* Platform Efficiency Score (ROI %) */}
            <div className="bg-gradient-to-br from-slate-900 to-[#16161A] border border-slate-800 rounded-xl p-4 relative overflow-hidden shadow-lg flex flex-col justify-between min-h-[110px]">
              <div>
                <span className="text-[9px] font-bold text-slate-400 font-mono tracking-widest uppercase block">Retorno en Eficiencia PM</span>
                <span className="text-2xl font-bold text-white font-display block mt-1">+{roiPercent.toFixed(0)}%</span>
              </div>
              <p className="text-[9px] text-slate-500 font-mono mt-2">Retorno vs. costo de gestión Converge</p>
            </div>

          </div>

          {/* Visual Cost Comparison Progress Graph */}
          <div className="bg-slate-950/50 border border-slate-850 rounded-xl p-4 sm:p-5">
            <span className="text-[10px] text-slate-500 font-mono uppercase block mb-4 tracking-wider font-bold">Distribución Comparativa de Costos</span>
            
            <div className="space-y-4">
              
              {/* Traditional PM Cost Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[11px] font-mono">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-rose-500"></span>
                    <span>Gestión Tradicional (Silos de PM)</span>
                  </span>
                  <span className="text-white font-bold">${traditionalTotal.toLocaleString()} USD</span>
                </div>
                
                <div className="w-full bg-slate-900 h-6 rounded overflow-hidden flex text-[10px] font-mono border border-slate-800">
                  {/* Direct Dev Bar Portion */}
                  <div 
                    className="bg-indigo-900/60 flex items-center justify-center text-slate-300 font-semibold border-r border-slate-950/40 transition-all duration-300"
                    style={{ width: `${(directDevCost / traditionalTotal) * 100}%` }}
                    title={`Desarrollo Directo: $${directDevCost}`}
                  >
                    {(directDevCost / traditionalTotal) * 100 > 25 && 'Desarrollo Directo'}
                  </div>
                  {/* Overhead Portion */}
                  <div 
                    className="bg-rose-500/80 flex items-center justify-center text-white font-bold transition-all duration-300"
                    style={{ width: `${(traditionalOverheadCost / traditionalTotal) * 100}%` }}
                    title={`Overhead Administrativo: $${traditionalOverheadCost}`}
                  >
                    {(traditionalOverheadCost / traditionalTotal) * 100 > 15 && `+${tradOverhead}% Overhead`}
                  </div>
                </div>
              </div>

              {/* Converge Automated Cost Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[11px] font-mono">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                    <span>Optimizado con Converge Console</span>
                  </span>
                  <span className="text-emerald-400 font-bold">${convergeTotal.toLocaleString()} USD</span>
                </div>
                
                <div className="w-full bg-slate-900 h-6 rounded overflow-hidden flex text-[10px] font-mono border border-slate-800">
                  {/* Direct Dev Bar Portion */}
                  <div 
                    className="bg-indigo-900/60 flex items-center justify-center text-slate-300 font-semibold border-r border-slate-950/40 transition-all duration-300"
                    style={{ width: `${(directDevCost / convergeTotal) * 100}%` }}
                    title={`Desarrollo Directo: $${directDevCost}`}
                  >
                    {(directDevCost / convergeTotal) * 100 > 25 && 'Desarrollo Directo'}
                  </div>
                  {/* Overhead Portion */}
                  <div 
                    className="bg-emerald-500/80 flex items-center justify-center text-white font-bold transition-all duration-300"
                    style={{ width: `${(convergeOverheadCost / convergeTotal) * 100}%` }}
                    title={`Overhead Optimizado: $${convergeOverheadCost}`}
                  >
                    {(convergeOverheadCost / convergeTotal) * 100 > 8 && `+${convOverhead}%`}
                  </div>
                </div>
              </div>

            </div>

            <div className="flex justify-between text-[9px] text-slate-500 font-mono mt-3 border-t border-slate-900 pt-2.5">
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-4 bg-indigo-900/60 inline-block rounded-sm"></span>
                <span>Costo Core de Desarrollo Dev ({((directDevCost / traditionalTotal) * 100).toFixed(0)}% de base)</span>
              </span>
              <span className="text-emerald-400 font-bold">
                Ahorro Neto: {savingsPercent.toFixed(1)}% del costo total tradicional
              </span>
            </div>

          </div>

          {/* Breakdown items */}
          <div className="bg-slate-950/30 border border-slate-850 rounded-xl p-4 space-y-3">
            <span className="text-[10px] font-bold text-slate-500 font-mono tracking-widest uppercase block">
              Dónde se Recupera el Tiempo de Ingeniería
            </span>
            
            <div className="space-y-3.5">
              {breakdownSavings.map((item, idx) => {
                const itemSavingsHours = item.tradHours - item.convHours;
                const savingsDollars = itemSavingsHours * rate;
                return (
                  <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-900 pb-2.5 last:border-0 last:pb-0">
                    <div>
                      <div className="flex items-center space-x-2">
                        <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                        <span className="text-xs font-semibold text-slate-200">{item.title}</span>
                        <span className="text-[9px] bg-indigo-950/60 border border-indigo-900/30 text-indigo-400 px-1.5 py-0.2 rounded font-mono font-medium">
                          {item.metric}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-0.5 ml-5 leading-relaxed">{item.desc}</p>
                    </div>
                    <div className="text-right font-mono text-[10px] ml-5 sm:ml-0">
                      <span className="text-emerald-400 font-bold">+{itemSavingsHours} hrs</span>
                      <span className="text-slate-600 mx-1">/</span>
                      <span className="text-slate-400 font-bold">${savingsDollars.toLocaleString()} saved</span>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>

        </div>

      </div>

      {/* Dynamic Recharts Trends Visualization */}
      <div className="border-t border-slate-800/80 mt-6 pt-6">
        <CostEfficiencyTrends 
          hours={hours} 
          rate={rate} 
          tradOverhead={tradOverhead} 
          convOverhead={convOverhead} 
        />
      </div>

    </div>
  );
}
