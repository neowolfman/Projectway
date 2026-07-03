/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Calculator, 
  Layers, 
  ArrowRight, 
  Cpu, 
  GitBranch, 
  ShieldCheck, 
  Zap, 
  CheckCircle2, 
  Database, 
  Sparkles, 
  RefreshCw, 
  BarChart3,
  DollarSign,
  Users
} from 'lucide-react';

interface LandingPageProps {
  onStartOnboarding: (data: { name: string; email: string; tier: 'starter' | 'enterprise' | 'vip'; company: string }) => void;
}

export default function LandingPage({ onStartOnboarding }: LandingPageProps) {
  // ROI Calculator State
  const [teamSize, setTeamSize] = useState<number>(12);
  const [hourlyRate, setHourlyRate] = useState<number>(45); // internal cost rate
  const [billingRate, setBillingRate] = useState<number>(110); // client billing rate
  const [lostHours, setLostHours] = useState<number>(3.5); // lost hours per dev per week

  // Onboarding Form State
  const [showForm, setShowForm] = useState<boolean>(false);
  const [selectedTier, setSelectedTier] = useState<'starter' | 'enterprise' | 'vip'>('vip');
  const [formName, setFormName] = useState<string>('');
  const [formEmail, setFormEmail] = useState<string>('cristiant@gmail.com');
  const [formCompany, setFormCompany] = useState<string>('Acme Tech Solutions');

  // ROI Calculations
  const weeklyLostHoursTotal = teamSize * lostHours;
  const monthlyLostRevenue = Math.round(weeklyLostHoursTotal * 4.33 * billingRate);
  const annualLostRevenue = Math.round(monthlyLostRevenue * 12);
  const recoveryRate = 0.94; // 94% recovery rate using Git webhooks & automation
  const annualSavings = Math.round(annualLostRevenue * recoveryRate);
  const marginImprovement = 15.4; // % estimated margin improvement

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formEmail || !formCompany) return;
    onStartOnboarding({
      name: formName,
      email: formEmail,
      tier: selectedTier,
      company: formCompany
    });
  };

  const triggerOnboarding = (tier: 'starter' | 'enterprise' | 'vip') => {
    setSelectedTier(tier);
    setShowForm(true);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-slate-300 font-sans selection:bg-indigo-500 selection:text-white">
      
      {/* Top Header */}
      <header className="border-b border-slate-800 bg-[#0F0F12]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Layers className="h-5 w-5 text-white stroke-[2.5]" />
            </div>
            <div>
              <span className="font-bold tracking-tight text-lg text-white font-display">CONVERGE</span>
              <span className="text-[10px] block font-mono text-indigo-400 -mt-1 tracking-widest uppercase">PM & FINOPS CORE</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <span className="inline-flex items-center space-x-2 text-xs bg-slate-900 border border-slate-800 rounded-full px-3 py-1 text-slate-400">
              <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
              <span className="font-mono">SaaS Core: Online v1.0</span>
            </span>
            <button 
              onClick={() => triggerOnboarding('vip')}
              className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer text-white"
            >
              Probar Demo
            </button>
            <button 
              onClick={() => triggerOnboarding('vip')}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2 rounded-lg transition-all shadow-md shadow-indigo-500/15 cursor-pointer"
            >
              Desplegar Sandbox
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pb-24">
        
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-20 pb-16 border-b border-slate-900">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950/25 via-transparent to-transparent"></div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            
            <div className="inline-flex items-center space-x-2 bg-indigo-950/40 border border-indigo-800/40 rounded-full px-4 py-1.5 text-indigo-400 text-xs mb-8">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Convergencia Nativa de Proyectos + FinOps Corporativo</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-[1.1] font-display">
              La única plataforma de TI donde el tiempo de desarrollo <br className="hidden md:block" />
              <span className="bg-gradient-to-r from-indigo-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
                se convierte en dinero en tiempo real
              </span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
              Deje de gestionar tareas pasivas. Vincula roles, costos internos y tarifas de SLA directamente con cada commit en GitHub para erradicar la fuga financiera con fricción cero.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button 
                onClick={() => triggerOnboarding('vip')}
                className="w-full sm:w-auto px-8 py-4 bg-indigo-600 text-white hover:bg-indigo-500 font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all flex items-center justify-center space-x-2 group cursor-pointer"
              >
                <span>Desplegar Entorno VIP de Pruebas</span>
                <ArrowRight className="h-4 w-4 stroke-[2.5] transition-transform group-hover:translate-x-1" />
              </button>
              <a 
                href="#roi-calculator" 
                className="w-full sm:w-auto px-8 py-4 bg-slate-900/80 hover:bg-slate-800/80 border border-slate-800 font-semibold rounded-xl transition-all flex items-center justify-center space-x-2 cursor-pointer text-white"
              >
                <Calculator className="h-4 w-4 text-indigo-400" />
                <span>Calcular Fuga de ROI</span>
              </a>
            </div>

            {/* Micro Metrics Panel */}
            <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto text-left">
              {[
                { label: "Tiempo Recuperado", value: "+14.8h", desc: "Por dev al mes", icon: Zap, color: "text-indigo-400" },
                { label: "Mejora de Margen", value: "+15.4%", desc: "Rentabilidad neta", icon: BarChart3, color: "text-emerald-400" },
                { label: "Onboarding PLG", value: "< 2 min", desc: "Aprovisionamiento", icon: Cpu, color: "text-indigo-400" },
                { label: "Cumplimiento SOC2", value: "100%", desc: "Ledger de Auditoría", icon: ShieldCheck, color: "text-cyan-400" }
              ].map((m, i) => (
                <div key={i} className="bg-[#16161A] border border-slate-800 rounded-xl p-5 flex flex-col justify-center">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">{m.label}</span>
                    <m.icon className={`h-4 w-4 ${m.color}`} />
                  </div>
                  <div className="text-2xl font-bold text-white font-display">{m.value}</div>
                  <div className="text-[10px] text-slate-400 mt-1 font-mono">{m.desc}</div>
                </div>
              ))}
            </div>

          </div>
        </section>

        {/* Interactive ROI Calculator Section */}
        <section id="roi-calculator" className="py-20 border-b border-slate-900 relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-white tracking-tight font-display">
                Interactive ROI Leakage Calculator
              </h2>
              <p className="mt-2 text-slate-400 max-w-2xl mx-auto text-sm">
                ¿Cuánto dinero pierde tu organización de software cada mes debido a horas de ingeniería no registradas o mal imputadas a contratos?
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              
              {/* Inputs Panel */}
              <div className="lg:col-span-5 bg-[#16161A] border border-slate-800 rounded-xl p-6 lg:p-8 flex flex-col justify-between shadow-xl">
                <div>
                  <h3 className="text-sm font-bold text-white mb-6 flex items-center space-x-2 font-display uppercase tracking-wider">
                    <Calculator className="h-5 w-5 text-indigo-400" />
                    <span>Métricas de tu Organización</span>
                  </h3>

                  {/* Team Size Slider */}
                  <div className="mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-xs text-slate-400 font-medium font-mono uppercase tracking-wider flex items-center space-x-1.5">
                        <Users className="h-4 w-4 text-slate-500" />
                        <span>Tamaño del Equipo (Devs)</span>
                      </label>
                      <span className="text-indigo-400 font-mono font-bold text-xs bg-indigo-950/50 border border-indigo-800/30 px-2.5 py-0.5 rounded">
                        {teamSize} devs
                      </span>
                    </div>
                    <input 
                      type="range" 
                      min="5" 
                      max="150" 
                      value={teamSize}
                      onChange={(e) => setTeamSize(parseInt(e.target.value))}
                      className="w-full accent-indigo-500 bg-slate-950 h-1.5 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Billing Rate Input */}
                  <div className="mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-xs text-slate-400 font-medium font-mono uppercase tracking-wider flex items-center space-x-1.5">
                        <DollarSign className="h-4 w-4 text-slate-500" />
                        <span>Tarifa de Cobro Clientes ($/h)</span>
                      </label>
                      <span className="text-indigo-400 font-mono font-bold text-xs bg-indigo-950/50 border border-indigo-800/30 px-2.5 py-0.5 rounded">
                        ${billingRate}/h
                      </span>
                    </div>
                    <input 
                      type="range" 
                      min="30" 
                      max="300" 
                      value={billingRate}
                      onChange={(e) => setBillingRate(parseInt(e.target.value))}
                      className="w-full accent-indigo-500 bg-slate-950 h-1.5 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Lost Hours Slider */}
                  <div className="mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-xs text-slate-400 font-medium font-mono uppercase tracking-wider flex items-center space-x-1.5">
                        <RefreshCw className="h-4 w-4 text-slate-500 animate-spin" style={{ animationDuration: '8s' }} />
                        <span>Horas perdidas / dev / semana</span>
                      </label>
                      <span className="text-emerald-400 font-mono font-bold text-xs bg-emerald-950/50 border border-emerald-800/30 px-2.5 py-0.5 rounded">
                        {lostHours} hrs/semana
                      </span>
                    </div>
                    <input 
                      type="range" 
                      min="1.0" 
                      max="15.0" 
                      step="0.5"
                      value={lostHours}
                      onChange={(e) => setLostHours(parseFloat(e.target.value))}
                      className="w-full accent-emerald-450 bg-slate-950 h-1.5 rounded-lg cursor-pointer"
                    />
                  </div>
                </div>

                <div className="text-[10px] text-slate-500 border-t border-slate-800 pt-4 font-mono leading-relaxed mt-6">
                  * Basado en estudios promedio de IT: un desarrollador promedio pierde de 3 a 5 horas semanales de tracking debido al "overhead" administrativo de herramientas legacy.
                </div>
              </div>

              {/* Outputs Panel */}
              <div className="lg:col-span-7 bg-[#16161A] border border-slate-800 rounded-xl p-6 lg:p-8 flex flex-col justify-between relative overflow-hidden shadow-xl">
                <div className="absolute top-0 right-0 h-40 w-40 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>
                
                <div>
                  <h3 className="text-sm font-bold text-white mb-6 font-display uppercase tracking-wider">Resultados del Análisis de Fuga Financiera</h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                    
                    {/* Lost revenue monthly */}
                    <div className="bg-rose-950/20 border border-rose-900/40 rounded-xl p-5">
                      <span className="text-[10px] text-rose-400 font-semibold font-mono tracking-wider uppercase block mb-1">Pérdida Mensual Estimada</span>
                      <div className="text-3xl font-extrabold text-rose-400 font-mono">
                        ${monthlyLostRevenue.toLocaleString()}
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono mt-1 block">Por {weeklyLostHoursTotal.toFixed(0)} horas perdidas</span>
                    </div>

                    {/* Lost revenue annual */}
                    <div className="bg-rose-950/40 border border-rose-900/60 rounded-xl p-5">
                      <span className="text-[10px] text-rose-300 font-semibold font-mono tracking-wider uppercase block mb-1">Pérdida Anual Acumulada</span>
                      <div className="text-3xl font-extrabold text-rose-300 font-mono">
                        ${annualLostRevenue.toLocaleString()}
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono mt-1 block">Fuga neta directa</span>
                    </div>

                  </div>

                  {/* Impact of Converge Platform */}
                  <div className="bg-emerald-950/30 border border-emerald-800/40 rounded-xl p-5 flex items-start space-x-4 mb-6">
                    <div className="p-3 bg-emerald-950 border border-emerald-800/60 rounded-lg text-emerald-400">
                      <Zap className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="text-xs text-emerald-400 font-bold uppercase tracking-wider block">Recuperación con Converge (Zero-Friction GitHub Webhooks)</span>
                      <div className="text-2xl sm:text-3xl font-extrabold text-emerald-300 font-mono mt-0.5 font-display">
                        ${annualSavings.toLocaleString()} / año
                      </div>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        Nuestra integración asíncrona de commits recupera en promedio el 94% de las fugas de tiempo, incrementando el margen neto general en un <strong className="text-emerald-400">+{marginImprovement}%</strong>.
                      </p>
                    </div>
                  </div>

                  {/* Pure CSS Visual Comparison Chart */}
                  <div className="space-y-3 bg-slate-950/50 p-4 border border-slate-800/60 rounded-xl">
                    <div className="text-xs font-semibold text-slate-400 flex justify-between font-mono uppercase tracking-wider">
                      <span>Proyección de Captura Financiera Anual</span>
                      <span className="text-slate-500">Límite de Contrato</span>
                    </div>
                    
                    {/* Bar Legacy */}
                    <div>
                      <div className="flex justify-between text-[11px] text-slate-450 mb-1 font-mono">
                        <span>Gestión Tradicional (Jira/Overhead)</span>
                        <span className="text-rose-400">{(100 - (lostHours * 52 / 1800) * 100).toFixed(0)}% eficiencia</span>
                      </div>
                      <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-800">
                        <div className="bg-rose-500 h-full rounded-full transition-all" style={{ width: `${100 - (lostHours / 10) * 30}%` }}></div>
                      </div>
                    </div>

                    {/* Bar Converge */}
                    <div>
                      <div className="flex justify-between text-[11px] text-slate-455 mb-1 font-mono">
                        <span>Plataforma Converge (Zero-Friction Core)</span>
                        <span className="text-emerald-400">98% eficiencia</span>
                      </div>
                      <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-800">
                        <div className="bg-emerald-400 h-full rounded-full" style={{ width: '98%' }}></div>
                      </div>
                    </div>
                  </div>

                </div>

                <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-800/60">
                  <div className="text-xs text-slate-400 text-center sm:text-left">
                    ¿Listo para erradicar esta pérdida en tu empresa?
                  </div>
                  <button 
                    onClick={() => triggerOnboarding('vip')}
                    className="w-full sm:w-auto px-5 py-2.5 bg-indigo-600 text-white hover:bg-indigo-500 font-bold text-xs rounded-lg transition-colors cursor-pointer font-mono uppercase tracking-wider"
                  >
                    Desplegar Sandbox Gratuito
                  </button>
                </div>

              </div>

            </div>

          </div>
        </section>

        {/* Pricing & Custom VIP Tiers Grid */}
        <section id="pricing" className="py-20 border-b border-slate-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-white tracking-tight font-display">Planes y Tiers de Infraestructura SaaS</h2>
              <p className="mt-2 text-slate-400 max-w-2xl mx-auto text-sm">
                Modelos flexibles adaptados a tu escala. Zero seat-tax para tus clientes externos en todos los planes.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
              
              {/* Starter Plan */}
              <div className="bg-[#16161A] border border-slate-800 rounded-xl p-6 lg:p-8 flex flex-col justify-between hover:border-slate-700 transition-all shadow-xl">
                <div>
                  <div className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-widest mb-2">Starter / Growth</div>
                  <div className="flex items-baseline text-white">
                    <span className="text-4xl font-extrabold tracking-tight font-display">$49</span>
                    <span className="ml-1 text-sm font-semibold text-slate-500 font-mono">/mes</span>
                  </div>
                  <p className="mt-4 text-xs text-slate-400 leading-relaxed">
                    Ideal para equipos pequeños y startups que desean visibilidad de costos instantánea sin sobrecarga.
                  </p>

                  <div className="mt-8 border-t border-slate-800/80 pt-6 space-y-4">
                    {[
                      "Hasta 15 desarrolladores",
                      "Clientes externos ilimitados GRATIS",
                      "PostgreSQL RLS (Aislamiento Lógico)",
                      "Git Webhooks (500 llamadas/mes)",
                      "Audit Trail simple (Retención 30 días)",
                      "SLA de 99.0% (Best Effort)"
                    ].map((feat, i) => (
                      <div key={i} className="flex items-center space-x-2 text-xs text-slate-300">
                        <CheckCircle2 className="h-4 w-4 text-indigo-500 shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button 
                  onClick={() => triggerOnboarding('starter')}
                  className="mt-8 w-full py-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-bold rounded-lg transition-colors cursor-pointer text-white font-mono uppercase tracking-wider"
                >
                  Inicializar Starter Demo
                </button>
              </div>

              {/* Enterprise Plan */}
              <div className="bg-[#16161A] border-2 border-indigo-500/60 rounded-xl p-6 lg:p-8 flex flex-col justify-between hover:border-indigo-500 transition-all relative shadow-2xl">
                <div className="absolute top-0 right-6 -translate-y-1/2 bg-indigo-600 text-white font-mono font-bold text-[10px] tracking-wider uppercase px-3 py-1 rounded-full shadow-lg">
                  Recomendado para TI
                </div>
                
                <div>
                  <div className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-widest mb-2">Enterprise Plus</div>
                  <div className="flex items-baseline text-white">
                    <span className="text-4xl font-extrabold tracking-tight font-display">$149</span>
                    <span className="ml-1 text-sm font-semibold text-slate-500 font-mono">/mes</span>
                  </div>
                  <p className="mt-4 text-xs text-slate-400 leading-relaxed">
                    Para agencias e integradores que necesitan automatización de git avanzada y análisis predictivo de SLAs.
                  </p>

                  <div className="mt-8 border-t border-slate-800/80 pt-6 space-y-4">
                    {[
                      "Hasta 100 desarrolladores",
                      "Clientes externos ilimitados GRATIS",
                      "PostgreSQL RLS (Shared Base)",
                      "Git Webhooks (10,000 llamadas/mes)",
                      "Motor Predictivo SLA (50 queries/mes)",
                      "Audit Trail SOC2 (Retención 1 año)",
                      "SLA de 99.9% con Soporte"
                    ].map((feat, i) => (
                      <div key={i} className="flex items-center space-x-2 text-xs text-slate-300">
                        <CheckCircle2 className="h-4 w-4 text-indigo-400 shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button 
                  onClick={() => triggerOnboarding('enterprise')}
                  className="mt-8 w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition-colors cursor-pointer text-xs font-mono uppercase tracking-wider"
                >
                  Inicializar Enterprise Demo
                </button>
              </div>

              {/* VIP Dedicated Plan */}
              <div className="bg-[#16161A]/90 border border-emerald-500/50 rounded-xl p-6 lg:p-8 flex flex-col justify-between hover:border-emerald-500 transition-all relative shadow-xl">
                <div className="absolute top-0 right-6 -translate-y-1/2 bg-emerald-950 border border-emerald-800 text-emerald-400 font-mono font-bold text-[10px] tracking-wider uppercase px-3 py-1 rounded-full">
                  Recursos VIP Exclusivos
                </div>
                
                <div>
                  <div className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-widest mb-2">VIP Dedicated Isolated</div>
                  <div className="flex items-baseline text-white">
                    <span className="text-3xl font-extrabold tracking-tight font-display">$1,499</span>
                    <span className="ml-1 text-sm font-semibold text-slate-500 font-mono">/mes o Uso</span>
                  </div>
                  <p className="mt-4 text-xs text-slate-400 leading-relaxed">
                    Aislamiento físico completo y cómputo dedicado para corporativos que exigen absoluto compliance SOC2 y cero ruido vecinal.
                  </p>

                  <div className="mt-8 border-t border-slate-800/80 pt-6 space-y-4">
                    {[
                      "Despliegue Dinámico de Base de Datos Dedicada",
                      "Workers Exclusivos con Colas RabbitMQ Dedicadas",
                      "Clientes externos gratis e ilimitados",
                      "Git Webhooks ilimitados",
                      "SLA Predictivo Proactivo Ilimitado (AI)",
                      "Audit Trail WORM SOC2 (7 años inmutable)",
                      "Tolerations & Affinity en Nodes VIP Kubernetes",
                      "SLA 99.99% garantizado por contrato"
                    ].map((feat, i) => (
                      <div key={i} className="flex items-center space-x-2 text-xs text-emerald-300">
                        <Database className="h-4 w-4 text-emerald-400 shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button 
                  onClick={() => triggerOnboarding('vip')}
                  className="mt-8 w-full py-3 bg-slate-950 hover:bg-slate-900 border border-emerald-500 text-emerald-400 hover:text-emerald-300 text-xs font-bold rounded-lg transition-colors cursor-pointer font-mono uppercase tracking-wider"
                >
                  Proveer Entorno VIP (Hot-Standby)
                </button>
              </div>

            </div>

          </div>
        </section>

      </main>

      {/* Onboarding Dialog Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A0A0B]/85 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#16161A] border border-slate-800 rounded-xl max-w-md w-full p-6 relative shadow-2xl">
            
            <button 
              onClick={() => setShowForm(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-white font-mono text-sm cursor-pointer"
            >
              [Cerrar]
            </button>

            <div className="flex items-center space-x-2 mb-4">
              <Zap className={`h-5 w-5 ${selectedTier === 'vip' ? 'text-emerald-400' : selectedTier === 'enterprise' ? 'text-indigo-400' : 'text-indigo-400'}`} />
              <h3 className="text-lg font-bold text-white font-display">Desplegar Sandbox de Prueba</h3>
            </div>
            
            <p className="text-xs text-slate-400 mb-6 leading-relaxed">
              Estás a un paso de inicializar un entorno simulado interactivo para el tier <strong className="text-white uppercase">{selectedTier}</strong>. Completaremos la creación del Tenant y te daremos acceso inmediato a las métricas del PM Dashboard.
            </p>

            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 font-mono uppercase tracking-wider">Tu Nombre Completo</label>
                <input 
                  type="text" 
                  required
                  placeholder="Cristian Toledo" 
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3.5 py-2 text-xs focus:outline-none focus:border-indigo-500 text-white font-sans"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 font-mono uppercase tracking-wider">Correo Corporativo</label>
                <input 
                  type="email" 
                  required
                  placeholder="cristian@empresa.com" 
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3.5 py-2 text-xs focus:outline-none focus:border-indigo-500 text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 font-mono uppercase tracking-wider">Nombre de la Empresa (Tenant)</label>
                <input 
                  type="text" 
                  required
                  placeholder="Acme S.A." 
                  value={formCompany}
                  onChange={(e) => setFormCompany(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3.5 py-2 text-xs focus:outline-none focus:border-indigo-500 text-white font-sans"
                />
              </div>

              <div className="bg-slate-950 p-3 rounded-lg border border-slate-850 text-[10px] text-slate-500 font-mono leading-relaxed">
                <span className="text-emerald-500 font-bold">● Simulación en Caliente:</span> Al hacer clic en Iniciar, se inicializará el middleware de enrutamiento y se creará una base de datos para <strong className="text-slate-300">{formCompany.toLowerCase().replace(/\s+/g, '-')}</strong>.
              </div>

              <button 
                type="submit"
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg transition-all flex items-center justify-center space-x-2 cursor-pointer font-mono uppercase tracking-wider"
              >
                <span>Aprovisionar e Ingresar</span>
                <ArrowRight className="h-3.5 w-3.5 stroke-[2.5]" />
              </button>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
