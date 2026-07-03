/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Layers, 
  Users, 
  Database, 
  Cpu, 
  GitBranch, 
  Play, 
  CheckCircle2, 
  Plus, 
  Clock, 
  Coins, 
  AlertTriangle, 
  TrendingUp, 
  Sparkles, 
  DollarSign, 
  Activity, 
  FileText, 
  Lock, 
  LogOut, 
  ArrowUpRight, 
  BarChart3,
  Check,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { 
  User, 
  Task, 
  TimeLog, 
  Project, 
  AuditLog, 
  UsageMeter, 
  TenantTier, 
  RoleType 
} from '../types';
import SADExplorer from './SADExplorer';
import ROICalculator from './ROICalculator';

interface DashboardProps {
  tenantData: { name: string; email: string; tier: TenantTier; company: string };
  onLogout: () => void;
}

export default function Dashboard({ tenantData, onLogout }: DashboardProps) {
  // Current Tenant Tier State
  const [tier, setTier] = useState<TenantTier>(tenantData.tier);
  const [activeSubTab, setActiveSubTab] = useState<string>('metrics');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // 1. PROJECT & FINANCIAL CONTRACT STATE
  const [project, setProject] = useState<Project>({
    id: 'proj-1',
    name: 'Plataforma Core Banking SaaS',
    billingType: 'fixed_price',
    allocatedBudget: 45000, // Budget in USD
    slaRevenue: 58000, // SLA Contract Value
    clientVisible: true,
    createdAt: '2026-06-01'
  });

  // 2. TEAM MEMBERS (Cost Rate & Billing Rate per role)
  const [members, setMembers] = useState<User[]>([
    { id: 'usr-1', name: tenantData.name, email: tenantData.email, role: 'TenantAdmin', hourlyRate: 50, billingRate: 120, avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80' },
    { id: 'usr-2', name: 'Maria Gomez', email: 'maria.g@empresa.com', role: 'ProjectManager', hourlyRate: 40, billingRate: 95, avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80' },
    { id: 'usr-3', name: 'Lucas Silva', email: 'lucas.s@empresa.com', role: 'Developer', hourlyRate: 35, billingRate: 85, avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80' },
    { id: 'usr-4', name: 'Ana Martinez', email: 'ana.m@empresa.com', role: 'QA', hourlyRate: 30, billingRate: 75, avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80' }
  ]);

  // 3. TASKS
  const [tasks, setTasks] = useState<Task[]>([
    { id: '101', title: 'Implementar Validación de mTLS en Gateway', status: 'closed', assigneeId: 'usr-3', projectId: 'proj-1', createdAt: '2026-07-01' },
    { id: '102', title: 'Crear Rotación Automática de JWKS', status: 'in_qa', assigneeId: 'usr-3', projectId: 'proj-1', createdAt: '2026-07-02' },
    { id: '103', title: 'Integración de Ledger SOC2 con S3 WORM', status: 'active', assigneeId: 'usr-1', projectId: 'proj-1', createdAt: '2026-07-02' },
    { id: '104', title: 'Optimización de Consultas a TimescaleDB', status: 'backlog', assigneeId: 'usr-3', projectId: 'proj-1', createdAt: '2026-07-03' },
    { id: '105', title: 'Pruebas de Carga en Conexiones PgBouncer', status: 'backlog', assigneeId: 'usr-4', projectId: 'proj-1', createdAt: '2026-07-03' }
  ]);

  // 4. TIMELOGS (Linking tasks, users, and money)
  const [timeLogs, setTimeLogs] = useState<TimeLog[]>([
    { id: 'log-1', taskId: '101', userId: 'usr-3', hoursLogged: 8.5, source: 'git_webhook', recordedAt: '2026-07-01T15:20:00', costImpact: 8.5 * 35, revenueImpact: 8.5 * 85 },
    { id: 'log-2', taskId: '102', userId: 'usr-3', hoursLogged: 4, source: 'manual', recordedAt: '2026-07-02T11:00:00', costImpact: 4 * 35, revenueImpact: 4 * 85 },
    { id: 'log-3', taskId: '103', userId: 'usr-1', hoursLogged: 6, source: 'manual', recordedAt: '2026-07-02T17:45:00', costImpact: 6 * 50, revenueImpact: 6 * 120 }
  ]);

  // 5. INFRASTRUCTURE METERING
  const [meters, setMeters] = useState<UsageMeter>({
    apiCalls: 4320,
    apiCallsLimit: tier === 'vip' ? 100000 : tier === 'enterprise' ? 10000 : 1000,
    dbQueries: 12040,
    dbQueriesLimit: tier === 'vip' ? 500000 : tier === 'enterprise' ? 50000 : 5000,
    aiRequests: 18,
    aiRequestsLimit: tier === 'vip' ? 5000 : tier === 'enterprise' ? 50 : 0,
    auditRetentionDays: tier === 'vip' ? 2555 : tier === 'enterprise' ? 365 : 30
  });

  // 6. LEDGER AUDIT LOGS (SOC2 Hash Chained)
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([
    {
      id: 'aud-1',
      tenantId: 'tenant-acme',
      userId: 'usr-1',
      userName: tenantData.name,
      userRole: 'TenantAdmin',
      action: 'TENANT_PROVISION_HOT_STANDBY',
      payloadHash: '4a8b23c93d7f...',
      previousRecordHash: '000000000000...',
      signature: '0x3F2A1E89',
      createdAt: '2026-07-03T11:14:15'
    }
  ]);

  // SLA MITIGATION SIMULATOR STATE
  const [headcountModifier, setHeadcountModifier] = useState<number>(0);
  const [slaRiskRate, setSlaRiskRate] = useState<number>(68); // Simulated Risk Percentage

  // GIT SIMULATOR STATE
  const [gitDevId, setGitDevId] = useState<string>('usr-3');
  const [gitTaskId, setGitTaskId] = useState<string>('103');
  const [gitHours, setGitHours] = useState<number>(4.5);
  const [gitCustomCommit, setGitCustomCommit] = useState<string>('feat(ledger): cryptographically seal SOC2 audit chunks');
  const [isSimulatingGit, setIsSimulatingGit] = useState<boolean>(false);
  const [gitLogs, setGitLogs] = useState<string[]>([]);

  // UPGRADE VIP SIMULATION STATE
  const [isUpgradingVip, setIsUpgradingVip] = useState<boolean>(false);
  const [vipLogs, setVipLogs] = useState<string[]>([]);

  // MANUAL LOG TIME STATE
  const [showManualLogModal, setShowManualLogModal] = useState<boolean>(false);
  const [manualTaskId, setManualTaskId] = useState<string>('104');
  const [manualUserId, setManualUserId] = useState<string>('usr-3');
  const [manualHours, setManualHours] = useState<number>(4);

  // TRIGGER PUSH MESSAGE TOAST Helper
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // FINANCIAL FORMULAS CALCULATIONS (REACTIVE)
  const totalHoursLogged = timeLogs.reduce((acc, log) => acc + log.hoursLogged, 0);
  const totalDirectCost = timeLogs.reduce((acc, log) => acc + log.costImpact, 0);
  const totalBilledValue = timeLogs.reduce((acc, log) => acc + log.revenueImpact, 0);
  
  // Margen %
  const currentMarginPercent = totalBilledValue > 0 
    ? Math.round(((totalBilledValue - totalDirectCost) / totalBilledValue) * 100) 
    : 0;

  const budgetBurnRatePercent = Math.min(Math.round((totalDirectCost / project.allocatedBudget) * 100), 100);

  // HELPER FUNCTION TO APPEND AUDIT LOG
  const appendAuditLog = (action: string, metadata: string) => {
    const prevLog = auditLogs[auditLogs.length - 1];
    const prevHash = prevLog ? prevLog.payloadHash : '000000000000...';
    const newHash = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const newSignature = '0x' + Math.floor(Math.random() * 4294967295).toString(16).toUpperCase();
    
    const newLog: AuditLog = {
      id: `aud-${Date.now()}`,
      tenantId: 'tenant-acme',
      userId: 'usr-1',
      userName: tenantData.name,
      userRole: 'TenantAdmin',
      action: `${action} (${metadata})`,
      payloadHash: newHash,
      previousRecordHash: prevHash,
      signature: newSignature,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };

    setAuditLogs(prev => [...prev, newLog]);
  };

  // EFFECT TO SCALE SLA RISK BASED ON PARAMETERS (SLA Risk Simulator)
  useEffect(() => {
    let baseRisk = 72;
    // Adding dev headcount reduces task risk of delay
    baseRisk -= headcountModifier * 15;
    // Deduct risk if budget utilization is high but under SLA revenue
    if (currentMarginPercent > 55) baseRisk -= 10;
    else baseRisk += 8;

    if (tier === 'vip') baseRisk -= 18; // Dedicated physical infra lowers environment latency risk

    setSlaRiskRate(Math.max(Math.min(baseRisk, 95), 8));
  }, [headcountModifier, currentMarginPercent, tier]);

  // LOG HOURS MANUALLY HANDLER
  const handleManualTimeLog = (e: React.FormEvent) => {
    e.preventDefault();
    const user = members.find(m => m.id === manualUserId);
    if (!user) return;

    const logId = `log-${Date.now()}`;
    const cost = manualHours * user.hourlyRate;
    const revenue = manualHours * user.billingRate;

    const newLog: TimeLog = {
      id: logId,
      taskId: manualTaskId,
      userId: manualUserId,
      hoursLogged: manualHours,
      source: 'manual',
      recordedAt: new Date().toISOString(),
      costImpact: cost,
      revenueImpact: revenue
    };

    setTimeLogs(prev => [...prev, newLog]);
    
    // Update target task status
    setTasks(prev => prev.map(t => t.id === manualTaskId ? { ...t, status: 'active' } : t));
    
    // Increase meters
    setMeters(prev => ({
      ...prev,
      apiCalls: prev.apiCalls + 3,
      dbQueries: prev.dbQueries + 8
    }));

    appendAuditLog('MANUAL_TIMELOG_ADDED', `Task ID: ${manualTaskId}, User: ${user.name}, Hours: ${manualHours}`);
    triggerToast(`💰 Horas registradas con éxito: +${manualHours}h registradas para ${user.name}. Costo directo: +$${cost}.`);
    setShowManualLogModal(false);
  };

  // SIMULATE GIT WEBHOOK WEBHOOK PROCESSOR
  const runGitWebhookSimulation = () => {
    setIsSimulatingGit(true);
    setGitLogs([]);
    const dev = members.find(m => m.id === gitDevId);
    const task = tasks.find(t => t.id === gitTaskId);
    if (!dev || !task) return;

    const commitMsg = `${gitCustomCommit} [time: ${gitHours}h] [resolves #${task.id}]`;

    const steps = [
      `[GIT] Webhook recibido de GitHub. Commit: "${commitMsg}"`,
      `[GATEWAY] Validando firma criptográfica HMAC-SHA256... ¡Válido!`,
      `[ROUTER] Resolviendo contexto de Tenant para [${tenantData.company.toLowerCase().replace(/\s+/g, '-')}]...`,
      `[ROUTER] Resolviendo esquema de base de datos para Tier: ${tier.toUpperCase()}`,
      `[PARSER] Analizando mensaje de commit...`,
      `[PARSER] -> Detectado log de horas: ${gitHours} horas`,
      `[PARSER] -> Detectado ticket resuelto: #${task.id}`,
      `[DB] Evaluando reglas ABAC para el desarrollador: ${dev.name}`,
      `[DB] Guardando registro inmutable en 'time_logs' en la BD del Tenant...`,
      `[DB] Transicionando estado de tarea #${task.id} de '${task.status}' a 'closed'`,
      `[FINOPS] Recalculando margen financiero directo del proyecto...`,
      `[FINOPS] Costo Directo: ${gitHours}h * $${dev.hourlyRate}/h = $${gitHours * dev.hourlyRate}`,
      `[FINOPS] Valor Facturado: ${gitHours}h * $${dev.billingRate}/h = $${gitHours * dev.billingRate}`,
      `[LEDGER] Registrando transacción firmada en el Ledger de Auditoría SOC2...`,
      `[MQ] Despachando evento 'git.webhook.processed' en cola AMQP...`,
      `[SUCCESS] ¡Webhook de Git procesado con éxito en 180ms! Dashboards actualizados.`
    ];

    let stepIndex = 0;
    const interval = setInterval(() => {
      if (stepIndex < steps.length) {
        setGitLogs(prev => [...prev, steps[stepIndex]]);
        stepIndex++;
      } else {
        clearInterval(interval);
        
        // APPLY STATE CHANGES ON COMPLETE
        const cost = gitHours * dev.hourlyRate;
        const revenue = gitHours * dev.billingRate;
        
        const newLog: TimeLog = {
          id: `log-git-${Date.now()}`,
          taskId: task.id,
          userId: dev.id,
          hoursLogged: gitHours,
          source: 'git_webhook',
          recordedAt: new Date().toISOString(),
          costImpact: cost,
          revenueImpact: revenue
        };

        setTimeLogs(prev => [...prev, newLog]);
        setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: 'closed' } : t));
        
        // Increment meters
        setMeters(prev => ({
          ...prev,
          apiCalls: prev.apiCalls + 15,
          dbQueries: prev.dbQueries + 42
        }));

        appendAuditLog('GIT_WEBHOOK_PROCESSED', `Task #${task.id}, Msg: "${gitCustomCommit}", Hours: ${gitHours}`);
        triggerToast(`🚀 Git Webhook Procesado: Tarea #${task.id} cerrada por ${dev.name}. Registrado: +${gitHours}h.`);
        setIsSimulatingGit(false);
      }
    }, 120); // Fast console log animation
  };

  // UPGRADE TO VIP INFRASTRUCTURE PROCESSOR
  const triggerUpgradeToVip = () => {
    setIsUpgradingVip(true);
    setVipLogs([]);

    const steps = [
      `[VIP_PROVISION] Iniciando migración a infraestructura VIP para [${tenantData.company.toLowerCase().replace(/\s+/g, '-')}]`,
      `[VIP_PROVISION] Solicitando des-suscripción de base de datos compartida Postgres RLS...`,
      `[VIP_PROVISION] Realizando Dump lógico seguro de datos del Tenant...`,
      `[VIP_PROVISION] Creando Pod de Base de Datos física PostgreSQL aislada en AWS RDS...`,
      `[VIP_PROVISION] Configurando IP de subred física exclusiva: 10.142.1.84`,
      `[VIP_PROVISION] Restaurando tablas e índices estructurados...`,
      `[VIP_PROVISION] Estableciendo políticas de seguridad a nivel físico...`,
      `[VIP_PROVISION] Creando cola de RabbitMQ dedicada: 'spacex-exclusive-priority-queue'`,
      `[VIP_PROVISION] Registrando tolerancias y afinidades en clúster Kubernetes...`,
      `[VIP_PROVISION] Enlazando Ledger WORM con bucket S3 dedicado 'spacex-soc2-audit-trail-worm'`,
      `[VIP_PROVISION] Actualizando metadatos de routing y connection strings del Tenant en caché Redis L2...`,
      `[VIP_PROVISION] Sincronizando nuevo plan VIP en Stripe Billing API...`,
      `[SUCCESS] ¡Inquilino migrado con éxito a Infraestructura VIP Dedicada en 2.4 segundos!`
    ];

    let idx = 0;
    const interval = setInterval(() => {
      if (idx < steps.length) {
        setVipLogs(prev => [...prev, steps[idx]]);
        idx++;
      } else {
        clearInterval(interval);
        setTier('vip');
        setMeters(prev => ({
          ...prev,
          apiCallsLimit: 100000,
          dbQueriesLimit: 500000,
          aiRequestsLimit: 5000,
          auditRetentionDays: 2555
        }));
        appendAuditLog('TENANT_UPGRADE_VIP', `Migrated to physical dedicated infrastructure`);
        triggerToast(`🌟 ¡Felicidades! Tu organización ha migrado con éxito a Infraestructura VIP Dedicada.`);
        setIsUpgradingVip(false);
      }
    }, 180);
  };

  const handleTaskMove = (taskId: string, targetStatus: 'backlog' | 'active' | 'in_qa' | 'closed') => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: targetStatus } : t));
    appendAuditLog('TASK_STATUS_CHANGED', `Task ID: ${taskId}, New Status: ${targetStatus}`);
    triggerToast(`🔄 Estado de tarea #${taskId} modificado a: ${targetStatus.toUpperCase()}`);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-slate-300 flex flex-col font-sans selection:bg-indigo-600 selection:text-white">
      
      {/* Toast Notification popup */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#16161A] border border-indigo-500/50 rounded-xl px-5 py-4 shadow-2xl flex items-center space-x-3 text-sm text-white animate-slide-in max-w-md">
          <Sparkles className="h-5 w-5 text-indigo-450 shrink-0 animate-pulse" />
          <span className="font-sans text-xs font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Primary Dashboard Navbar */}
      <header className="border-b border-slate-800 bg-[#0F0F12]/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          <div className="flex items-center space-x-3">
            <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg">
              <Layers className="h-4.5 w-4.5 text-white stroke-[2.5]" />
            </div>
            <div>
              <span className="font-bold tracking-tight text-white font-display uppercase">{tenantData.company}</span>
              <span className="text-[9px] block font-mono text-indigo-400 uppercase tracking-widest -mt-1 font-bold">
                PLATAFORMA CONVERGE CONSOLE
              </span>
            </div>
            
            {/* Tier Badge */}
            <span className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-mono font-bold border uppercase tracking-wider ${
              tier === 'vip' 
                ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-400' 
                : tier === 'enterprise' 
                  ? 'bg-indigo-950/80 border-indigo-500/40 text-indigo-400' 
                  : 'bg-indigo-950/30 border-indigo-900/30 text-indigo-400'
            }`}>
              {tier === 'vip' ? '👑 VIP Dedicated' : tier === 'enterprise' ? '👔 Enterprise' : '👶 Starter'}
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center space-x-1 text-xs text-slate-500 font-mono">
              <Database className="h-3.5 w-3.5 text-slate-600" />
              <span>DB Host: </span>
              <span className="text-white font-bold">
                {tier === 'vip' ? '10.142.1.84 [DEDICADA]' : 'Shared Cluster [RLS]'}
              </span>
            </div>
            
            <button 
              onClick={onLogout}
              className="flex items-center space-x-1 text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>

        </div>
      </header>

      {/* Workspace Inner App Header Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-6 flex-1 flex flex-col pb-20">
        
        {/* Secondary Tabs Navigation */}
        <div className="border-b border-slate-800 flex overflow-x-auto gap-2 pb-px scrollbar-none mb-6">
          {[
            { id: 'metrics', label: 'Dashboard FinOps', icon: BarChart3 },
            { id: 'workspace', label: 'Kanban PM Board', icon: CheckCircle2 },
            { id: 'git-webhook', label: 'Git Webhook Simulator', icon: GitBranch },
            { id: 'sla-predictive', label: 'Early SLA Alerts', icon: ShieldAlert },
            { id: 'billing', label: 'Infra & Metering', icon: Cpu },
            { id: 'ledger', label: 'Audit Trail (SOC2)', icon: Lock },
            { id: 'sad-doc', label: 'Architecture Doc (SAD)', icon: FileText }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-3 text-xs font-semibold border-b-2 transition-all cursor-pointer shrink-0 ${
                  activeSubTab === tab.id 
                    ? 'border-indigo-500 text-indigo-400 bg-indigo-950/20' 
                    : 'border-transparent text-slate-400 hover:text-white hover:border-slate-800'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ======================= METRICS / FINOPS DASHBOARD SUBVIEW ======================= */}
        {activeSubTab === 'metrics' && (
          <div className="animate-fade-in space-y-6">
            
            {/* Bento Grid Container */}
            <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-6 auto-rows-auto">
              
              {/* CELL 1: Hours tracked Scorecard */}
              <div className="col-span-1 md:col-span-3 lg:col-span-3 bg-[#16161A]/80 border border-slate-800 rounded-2xl p-5 shadow-lg relative overflow-hidden group hover:border-slate-700 transition-all flex flex-col justify-between">
                <div className="absolute top-0 right-0 p-3 opacity-5 pointer-events-none">
                  <Clock className="h-24 w-24 text-indigo-400 -mr-6 -mt-6 group-hover:scale-110 transition-transform" />
                </div>
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-[10px] font-bold text-slate-500 font-mono tracking-widest uppercase">Horas Trackeadas</span>
                    <Clock className="h-4 w-4 text-indigo-400" />
                  </div>
                  <div className="text-3xl font-bold text-white font-display tracking-tight">{totalHoursLogged} hrs</div>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-800/40 flex justify-between items-center text-[10px] font-mono text-slate-500">
                  <span>Sincronizado vía Git Webhooks</span>
                  <span className="text-indigo-400 font-bold">Activo</span>
                </div>
              </div>

              {/* CELL 2: Cost burned Scorecard */}
              <div className="col-span-1 md:col-span-3 lg:col-span-3 bg-[#16161A]/80 border border-slate-800 rounded-2xl p-5 shadow-lg relative overflow-hidden group hover:border-slate-700 transition-all flex flex-col justify-between">
                <div className="absolute top-0 right-0 p-3 opacity-5 pointer-events-none">
                  <Coins className="h-24 w-24 text-rose-500 -mr-6 -mt-6 group-hover:scale-110 transition-transform" />
                </div>
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-[10px] font-bold text-slate-500 font-mono tracking-widest uppercase">Costo Interno (Burn)</span>
                    <Coins className="h-4 w-4 text-rose-450" />
                  </div>
                  <div className="text-3xl font-bold text-white font-display tracking-tight">${totalDirectCost.toLocaleString()}</div>
                  <div className="w-full bg-slate-950 h-1.5 rounded-full mt-3 overflow-hidden border border-slate-850">
                    <div className="bg-rose-500 h-full rounded-full transition-all duration-500" style={{ width: `${budgetBurnRatePercent}%` }}></div>
                  </div>
                </div>
                <div className="mt-3 flex justify-between items-center text-[10px] font-mono text-slate-500">
                  <span>Presupuesto gastado</span>
                  <span className="text-rose-400 font-bold">{budgetBurnRatePercent}%</span>
                </div>
              </div>

              {/* CELL 3: Billed SLA Contract Scorecard */}
              <div className="col-span-1 md:col-span-3 lg:col-span-3 bg-[#16161A]/80 border border-slate-800 rounded-2xl p-5 shadow-lg relative overflow-hidden group hover:border-slate-700 transition-all flex flex-col justify-between">
                <div className="absolute top-0 right-0 p-3 opacity-5 pointer-events-none">
                  <DollarSign className="h-24 w-24 text-emerald-400 -mr-6 -mt-6 group-hover:scale-110 transition-transform" />
                </div>
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-[10px] font-bold text-slate-500 font-mono tracking-widest uppercase">Valor Contrato SLA</span>
                    <DollarSign className="h-4 w-4 text-emerald-400" />
                  </div>
                  <div className="text-3xl font-bold text-white font-display tracking-tight">${project.slaRevenue.toLocaleString()}</div>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-800/40 flex justify-between items-center text-[10px] font-mono text-slate-500">
                  <span>Tarifa Fija de Contrato</span>
                  <span className="text-emerald-400 font-bold">Fixed Hito</span>
                </div>
              </div>

              {/* CELL 4: Gross Margin % Scorecard */}
              <div className="col-span-1 md:col-span-3 lg:col-span-3 bg-gradient-to-br from-[#16161A] via-[#16161A] to-indigo-950/20 border border-indigo-500/20 rounded-2xl p-5 shadow-lg relative overflow-hidden group hover:border-indigo-500/40 transition-all flex flex-col justify-between">
                <div className="absolute top-0 right-0 p-3 opacity-5 pointer-events-none">
                  <TrendingUp className="h-24 w-24 text-indigo-400 -mr-6 -mt-6 group-hover:scale-110 transition-transform" />
                </div>
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-[10px] font-bold text-indigo-400 font-mono tracking-widest uppercase">Margen Bruto</span>
                    <TrendingUp className="h-4 w-4 text-indigo-400" />
                  </div>
                  <div className="text-3xl font-bold text-indigo-400 font-display tracking-tight">{currentMarginPercent}%</div>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-800/40 flex justify-between items-center text-[10px] font-mono text-slate-500">
                  <span>Salud de Proyecto</span>
                  <span className={`font-bold ${currentMarginPercent > 40 ? 'text-emerald-400' : 'text-yellow-400'}`}>
                    {currentMarginPercent > 40 ? 'Excelente' : 'Aceptable'}
                  </span>
                </div>
              </div>

              {/* CELL 5: SLA Risk Status Bento Box */}
              <div className={`col-span-1 md:col-span-6 lg:col-span-4 rounded-2xl p-5 sm:p-6 shadow-xl border flex flex-col justify-between relative overflow-hidden group transition-all hover:brightness-[1.02] ${
                slaRiskRate > 60 
                  ? 'bg-rose-950/10 border-rose-900/30 text-rose-450' 
                  : 'bg-emerald-950/10 border-emerald-900/20 text-emerald-400'
              }`}>
                {/* Background flare */}
                <div className={`absolute -right-10 -bottom-10 h-40 w-40 rounded-full blur-3xl opacity-20 pointer-events-none transition-all duration-500 group-hover:scale-125 ${
                  slaRiskRate > 60 ? 'bg-rose-500' : 'bg-emerald-500'
                }`}></div>

                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span className={`text-[10px] font-bold font-mono tracking-widest uppercase ${
                        slaRiskRate > 60 ? 'text-rose-450' : 'text-emerald-400'
                      }`}>
                        Predicción de Riesgo SLA
                      </span>
                      <h4 className="text-base font-bold text-white mt-1 font-display uppercase tracking-wide">
                        FinOps Risk Meter
                      </h4>
                    </div>
                    <div className={`p-2 rounded-lg ${
                      slaRiskRate > 60 ? 'bg-rose-950/40 border border-rose-800/40' : 'bg-emerald-950/40 border border-emerald-800/40'
                    }`}>
                      <AlertTriangle className={`h-4 w-4 ${slaRiskRate > 60 ? 'text-rose-400 animate-pulse' : 'text-emerald-400'}`} />
                    </div>
                  </div>

                  {/* High Density Score representation */}
                  <div className="my-5 flex items-baseline space-x-2">
                    <span className="text-4xl font-extrabold font-mono text-white">{slaRiskRate}%</span>
                    <span className={`text-xs font-mono uppercase ${
                      slaRiskRate > 60 ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'
                    }`}>
                      {slaRiskRate > 60 ? 'Riesgo Crítico' : 'Zonas Seguras'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed font-sans mt-2">
                    {slaRiskRate > 60 
                      ? 'El costo del personal progresa más rápido que la facturación del contrato pactado. Se requiere intervención.'
                      : 'El margen de ganancia y la velocidad de entrega se mantienen bajo márgenes financieros estables.'
                    }
                  </p>

                  {/* Micro-Details/Factors (High information density) */}
                  <div className="mt-4 space-y-2 border-t border-slate-800/40 pt-4">
                    <div className="flex justify-between text-[10px] font-mono text-slate-400">
                      <span>Proyección Burn Rate:</span>
                      <span className={slaRiskRate > 60 ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                        {slaRiskRate > 60 ? 'Acelerado ⚠️' : 'Estable ✓'}
                      </span>
                    </div>
                    <div className="flex justify-between text-[10px] font-mono text-slate-400">
                      <span>Estrategia Recomendada:</span>
                      <span className="text-white font-medium">
                        {slaRiskRate > 60 ? 'Ajustar Headcount' : 'Mantener Sprints'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Interactive tab redirection link button */}
                <button
                  onClick={() => setActiveSubTab('sla-predictive')}
                  className={`mt-6 w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
                    slaRiskRate > 60 
                      ? 'bg-rose-950/55 border border-rose-800/40 text-rose-300 hover:bg-rose-900/45' 
                      : 'bg-emerald-950/60 border border-emerald-800/30 text-emerald-300 hover:bg-emerald-900/45'
                  }`}
                >
                  <span>Analizar en Simulador</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* CELL 6: Curva de Consumo de Presupuesto vs. Tiempo */}
              <div className="col-span-1 md:col-span-6 lg:col-span-8 bg-[#16161A]/80 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl relative overflow-hidden group hover:border-slate-700 transition-all flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 font-mono tracking-widest uppercase block">Proyección Financiera</span>
                      <h3 className="text-sm font-bold text-white font-display uppercase tracking-wider mt-0.5">Curva de Consumo de Presupuesto vs. Tiempo</h3>
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 bg-slate-950 border border-slate-850 px-2 py-1 rounded">
                      Semanal (Real-Time)
                    </div>
                  </div>
                  
                  {/* Simulated Chart Container */}
                  <div className="h-60 flex items-end justify-between gap-3 border-b border-l border-slate-800 pb-2 pl-2 font-mono text-[10px] text-slate-500 relative">
                    
                    {/* Grid Lines */}
                    <div className="absolute left-0 right-0 top-1/4 border-t border-slate-850/40 pointer-events-none"></div>
                    <div className="absolute left-0 right-0 top-2/4 border-t border-slate-850/40 pointer-events-none"></div>
                    <div className="absolute left-0 right-0 top-3/4 border-t border-slate-850/40 pointer-events-none"></div>

                    {/* Bars */}
                    {[
                      { label: 'Semana 1', cost: 1200, revenue: 3000 },
                      { label: 'Semana 2', cost: 2400, revenue: 6000 },
                      { label: 'Semana 3', cost: totalDirectCost, revenue: totalBilledValue },
                      { label: 'Semana 4 (Proj)', cost: totalDirectCost * 1.3, revenue: totalBilledValue * 1.3 }
                    ].map((bar, i) => {
                      const maxVal = 20000;
                      const costHeight = Math.min((bar.cost / maxVal) * 100, 100);
                      const revHeight = Math.min((bar.revenue / maxVal) * 100, 100);

                      return (
                        <div key={i} className="flex-1 flex flex-col items-center group relative z-10">
                          <div className="w-full flex justify-center gap-2 h-44 items-end">
                            {/* Cost direct */}
                            <div 
                              className="w-4 sm:w-6 bg-rose-500/85 rounded-t transition-all group-hover:brightness-110 shadow-sm" 
                              style={{ height: `${costHeight}%` }}
                              title={`Costo: $${Math.round(bar.cost)}`}
                            ></div>
                            {/* Revenue generated */}
                            <div 
                              className="w-4 sm:w-6 bg-emerald-500/85 rounded-t transition-all group-hover:brightness-110 shadow-sm" 
                              style={{ height: `${revHeight}%` }}
                              title={`Billed: $${Math.round(bar.revenue)}`}
                            ></div>
                          </div>
                          <span className="mt-2 text-[10px] text-slate-400 font-medium">{bar.label}</span>
                        </div>
                      );
                    })}

                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between mt-5 pt-3 border-t border-slate-800/40 gap-3">
                  <div className="flex items-center space-x-6 text-xs font-mono">
                    <div className="flex items-center space-x-1.5">
                      <span className="h-2.5 w-2.5 bg-rose-500 rounded-sm"></span>
                      <span className="text-slate-500 text-[10px]">Costo Interno (Burn)</span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <span className="h-2.5 w-2.5 bg-emerald-500 rounded-sm"></span>
                      <span className="text-slate-500 text-[10px]">Ingresos Proyectados (Revenue)</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">
                    * Proyecciones basadas en velocidad de commits actuales
                  </span>
                </div>
              </div>

              {/* CELL 7: Estructura del Equipo y Costos */}
              <div className="col-span-1 md:col-span-6 lg:col-span-4 bg-[#16161A]/80 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl relative overflow-hidden group hover:border-slate-700 transition-all flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-5">
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 font-mono tracking-widest uppercase block">Asignación de Recursos</span>
                      <h3 className="text-sm font-bold text-white font-display uppercase tracking-wider mt-0.5">Estructura del Equipo</h3>
                    </div>
                    <span className="text-[10px] font-mono bg-indigo-950/40 border border-indigo-900/30 text-indigo-400 px-2 py-0.5 rounded">
                      {members.length} Devs
                    </span>
                  </div>
                  
                  <div className="space-y-3.5 max-h-[290px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-850">
                    {members.map((u, i) => {
                      const userHours = timeLogs.filter(log => log.userId === u.id).reduce((sum, log) => sum + log.hoursLogged, 0);
                      return (
                        <div key={i} className="flex items-center justify-between border-b border-slate-800/30 pb-2.5 last:border-0 last:pb-0">
                           <div className="flex items-center space-x-3">
                             <img src={u.avatar} alt={u.name} className="h-8 w-8 rounded-full border border-slate-750 shrink-0" />
                             <div className="min-w-0">
                               <span className="text-xs font-semibold text-white block truncate">{u.name}</span>
                               <span className="text-[10px] text-slate-500 font-mono block truncate">{u.role}</span>
                             </div>
                           </div>
                           <div className="text-right font-mono text-[11px] shrink-0">
                             <div className="text-slate-200 font-bold">{userHours} hrs</div>
                             <div className="text-rose-400">${userHours * u.hourlyRate} cost</div>
                           </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="text-[10px] text-slate-500 border-t border-slate-800/40 pt-4 mt-4 leading-relaxed font-mono">
                  * Computado según tasa directa pactada contractualmente.
                </div>
              </div>

              {/* CELL 8: Interactive ROI Calculator */}
              <div className="col-span-1 md:col-span-6 lg:col-span-8 flex flex-col justify-between">
                <ROICalculator />
              </div>

            </div>

          </div>
        )}

        {/* ======================= KANBAN PM BOARD SUBVIEW ======================= */}
        {activeSubTab === 'workspace' && (
          <div className="space-y-6 animate-fade-in">
            
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display">Panel Kanban de Tareas</h3>
                <p className="text-xs text-slate-400 mt-1">Imputación directa de costos financieros en cada tarjeta.</p>
              </div>
              <button 
                onClick={() => setShowManualLogModal(true)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-4 py-2 rounded-lg transition-colors flex items-center space-x-1 cursor-pointer font-mono uppercase tracking-wider"
              >
                <Plus className="h-4 w-4" />
                <span>Registrar Horas</span>
              </button>
            </div>

            {/* Kanban Columns Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-stretch">
              
              {/* Build Columns map */}
              {(['backlog', 'active', 'in_qa', 'closed'] as const).map((status) => {
                const columnTasks = tasks.filter(t => t.status === status);
                const colTitle = status === 'backlog' ? 'Backlog / To Do' : status === 'active' ? 'En Progreso' : status === 'in_qa' ? 'En Pruebas (QA)' : 'Terminado (Closed)';
                const colBg = status === 'backlog' ? 'border-slate-800 bg-[#16161A]/40' : status === 'active' ? 'border-indigo-500/20 bg-[#16161A]/60' : status === 'in_qa' ? 'border-indigo-500/20 bg-[#16161A]/60' : 'border-emerald-500/20 bg-emerald-950/5';
                const dotColor = status === 'backlog' ? 'bg-slate-500' : status === 'active' ? 'bg-indigo-400' : status === 'in_qa' ? 'bg-indigo-400' : 'bg-emerald-400';

                return (
                  <div key={status} className={`border rounded-xl p-4 flex flex-col space-y-4 min-h-[400px] ${colBg}`}>
                    
                    {/* Column Header */}
                    <div className="flex justify-between items-center border-b border-slate-800/60 pb-2">
                      <div className="flex items-center space-x-2">
                        <span className={`h-2 w-2 rounded-full ${dotColor}`}></span>
                        <span className="text-xs font-bold text-white font-display uppercase tracking-wider">{colTitle}</span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 bg-slate-950 px-2 py-0.5 rounded border border-slate-850">
                        {columnTasks.length}
                      </span>
                    </div>

                    {/* Column Cards */}
                    <div className="flex-1 flex flex-col space-y-3">
                      {columnTasks.length === 0 ? (
                        <div className="text-center py-8 text-[11px] text-slate-500 font-mono italic">Sin tareas</div>
                      ) : (
                        columnTasks.map((t) => {
                          const assignee = members.find(m => m.id === t.assigneeId);
                          const taskLogs = timeLogs.filter(log => log.taskId === t.id);
                          const taskHours = taskLogs.reduce((sum, log) => sum + log.hoursLogged, 0);
                          const taskCost = taskLogs.reduce((sum, log) => sum + log.costImpact, 0);

                          return (
                            <div key={t.id} className="bg-slate-950 border border-slate-850 rounded-lg p-4 hover:border-slate-700 transition-all shadow-md flex flex-col justify-between">
                              <div>
                                <span className="text-[10px] font-mono text-indigo-400 block mb-1">Task #{t.id}</span>
                                <h4 className="text-xs font-semibold text-slate-200 leading-relaxed mb-3">{t.title}</h4>
                              </div>

                              <div className="border-t border-slate-850 pt-3 flex items-center justify-between mt-2">
                                <div className="flex items-center space-x-1.5">
                                  {assignee && (
                                    <>
                                      <img src={assignee.avatar} alt={assignee.name} className="h-5 w-5 rounded-full border border-slate-750" />
                                      <span className="text-[10px] text-slate-400 font-sans">{assignee.name}</span>
                                    </>
                                  )}
                                </div>
                                <div className="text-right font-mono text-[9px]">
                                  <div className="text-slate-500">{taskHours} hrs tracked</div>
                                  <div className="text-emerald-450 font-bold">${taskCost} cost</div>
                                </div>
                              </div>

                              {/* Quick Move Trigger Controls */}
                              <div className="mt-3 grid grid-cols-2 gap-1.5 pt-3 border-t border-slate-850">
                                {status !== 'backlog' && (
                                  <button 
                                    onClick={() => handleTaskMove(t.id, status === 'closed' ? 'in_qa' : status === 'in_qa' ? 'active' : 'backlog')}
                                    className="text-[9px] bg-[#16161A] border border-slate-800 py-1.5 rounded text-slate-400 hover:text-white hover:border-slate-700 cursor-pointer text-center font-mono"
                                  >
                                    ← Volver
                                  </button>
                                )}
                                {status !== 'closed' && (
                                  <button 
                                    onClick={() => handleTaskMove(t.id, status === 'backlog' ? 'active' : status === 'active' ? 'in_qa' : 'closed')}
                                    className="text-[9px] bg-indigo-950 border border-indigo-900/40 py-1.5 rounded text-indigo-400 hover:text-indigo-350 cursor-pointer text-center col-start-2 font-mono"
                                  >
                                    Avanzar →
                                  </button>
                                )}
                              </div>

                            </div>
                          );
                        })
                      )}
                    </div>

                  </div>
                );
              })}

            </div>

          </div>
        )}

        {/* ======================= DEVELOPER GIT WEBHOOK SIMULATOR SUBVIEW ======================= */}
        {activeSubTab === 'git-webhook' && (
          <div className="space-y-6 animate-fade-in">
            
            <div className="bg-[#16161A] border border-slate-800 rounded-xl p-5 sm:p-6 shadow-xl">
              <h3 className="text-sm font-bold text-white mb-2 font-display uppercase tracking-wider">Simulador de Eventos de Webhooks Git (Zero-Friction Engine)</h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-6 font-sans">
                Este playground emula cómo los ingenieros interactúan con la plataforma Converge asíncronamente desde su terminal habitual. Al realizar un Push en GitHub/GitLab, un webhook golpea el backend, procesa las horas imputadas, cierra la tarea asociada y recalcula el balance de inmediato.
              </p>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Simulator Inputs Form */}
                <div className="lg:col-span-5 space-y-4 font-mono">
                  
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wider">1. Seleccionar Desarrollador</label>
                    <select 
                      value={gitDevId}
                      onChange={(e) => setGitDevId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-sans"
                    >
                      {members.map(m => (
                        <option key={m.id} value={m.id}>{m.name} ({m.role}) - Costo: ${m.hourlyRate}/h</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wider">2. Seleccionar Tarea Asociada</label>
                    <select 
                      value={gitTaskId}
                      onChange={(e) => setGitTaskId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-sans"
                    >
                      {tasks.map(t => (
                        <option key={t.id} value={t.id}>Task #{t.id} - {t.title} ({t.status.toUpperCase()})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wider">3. Horas a Registrar (Time Tag)</label>
                    <input 
                      type="number" 
                      min="1" 
                      max="24" 
                      step="0.5"
                      value={gitHours}
                      onChange={(e) => setGitHours(parseFloat(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wider">4. Descripción de Commit</label>
                    <input 
                      type="text" 
                      value={gitCustomCommit}
                      onChange={(e) => setGitCustomCommit(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>

                  {/* Terminal preview command */}
                  <div className="bg-slate-950 rounded-lg p-3 border border-slate-850">
                    <span className="text-[10px] text-slate-500 font-mono uppercase font-bold block mb-1">Comando Git en la Terminal del Ingeniero</span>
                    <code className="text-xs text-indigo-400 font-mono whitespace-pre-wrap">
                      $ git commit -m "{gitCustomCommit} [time: {gitHours}h] [resolves #{gitTaskId}]"
                    </code>
                  </div>

                  <button 
                    onClick={runGitWebhookSimulation}
                    disabled={isSimulatingGit}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg transition-all flex items-center justify-center space-x-2 disabled:opacity-55 cursor-pointer font-mono uppercase tracking-wider"
                  >
                    <Play className="h-4 w-4 fill-white text-white" />
                    <span>Emitir Webhook Git (Simulado)</span>
                  </button>

                </div>

                {/* Animated Console Logging output */}
                <div className="lg:col-span-7">
                  <div className="border border-slate-850 rounded-xl overflow-hidden shadow-2xl">
                    <div className="bg-slate-950 border-b border-slate-850 px-4 py-2 flex justify-between items-center text-[10px] text-slate-500 font-mono">
                      <span>TERMINAL DE LOGS: WEBHOOK DISPATCHER</span>
                      <span className="flex items-center space-x-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span className="text-slate-400 font-bold">Listener Activo</span>
                      </span>
                    </div>

                    <div className="bg-slate-950 p-4 h-80 overflow-y-auto text-xs font-mono flex flex-col space-y-1.5 text-slate-300">
                      {gitLogs.length === 0 ? (
                        <div className="text-slate-500 italic text-center py-24">Esperando envío de webhook... Haz clic en el botón de la izquierda para emitir commit.</div>
                      ) : (
                        gitLogs.map((log, i) => {
                          let color = 'text-slate-400';
                          if (log.includes('[SUCCESS]')) color = 'text-emerald-400 font-bold';
                          else if (log.includes('[PARSER]')) color = 'text-indigo-350';
                          else if (log.includes('[FINOPS]')) color = 'text-amber-400';
                          else if (log.includes('[DB]')) color = 'text-purple-300';
                          else if (log.includes('[GIT]')) color = 'text-white font-semibold';
                          
                          return <div key={i} className={color}>{log}</div>;
                        })
                      )}
                    </div>
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* ======================= SLA RISK PREDICTIVE ENGINE ======================= */}
        {activeSubTab === 'sla-predictive' && (
          <div className="space-y-6 animate-fade-in">
            
            <div className="bg-[#16161A] border border-slate-800 rounded-xl p-5 sm:p-6 shadow-xl">
              
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-800 pb-4 mb-6 gap-4">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display">Motor de Simulación Predictiva SLA</h3>
                  <p className="text-xs text-slate-400 mt-1 font-sans">Estimación probabilística de riesgo basada en simulaciones Monte Carlo.</p>
                </div>
                
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-850 text-right">
                  <span className="text-[10px] text-slate-500 font-mono block">Riesgo SLA Estimado</span>
                  <span className={`text-2xl font-bold font-mono ${slaRiskRate > 60 ? 'text-rose-450' : 'text-emerald-400'}`}>
                    {slaRiskRate}%
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Mitigation inputs panel */}
                <div className="lg:col-span-5 space-y-6">
                  
                  <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl">
                    <h4 className="text-xs font-bold text-white mb-4 flex items-center space-x-1.5 font-display uppercase tracking-wider">
                      <Sparkles className="h-4 w-4 text-indigo-400" />
                      <span>Simulador de Mitigación (Escenarios)</span>
                    </h4>

                    {/* Headcount slider */}
                    <div className="mb-6 font-mono">
                      <div className="flex justify-between items-center text-xs text-slate-300 mb-2 font-mono">
                        <span>Aumentar Headcount Devs</span>
                        <span className="text-indigo-400 font-bold">+{headcountModifier} devs</span>
                      </div>
                      <input 
                        type="range" 
                        min="0" 
                        max="4" 
                        value={headcountModifier}
                        onChange={(e) => setHeadcountModifier(parseInt(e.target.value))}
                        className="w-full accent-indigo-500 bg-slate-800 h-1 rounded cursor-pointer"
                      />
                      <span className="text-[10px] text-slate-500 block mt-1 leading-relaxed">Aumentar desarrolladores incrementa la velocidad pero reduce el presupuesto remanente.</span>
                    </div>

                    {/* Simulation logs parameters */}
                    <div className="text-[11px] text-slate-400 space-y-2 border-t border-slate-850 pt-4 font-mono">
                      <div className="flex justify-between">
                        <span>Velocidad de Sprint Estimada:</span>
                        <span className="text-white">{(12 + headcountModifier * 4).toFixed(1)} story points</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Carga Operativa Promedio:</span>
                        <span className="text-white">32 horas / sprint</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Proyección de Burn Financiero:</span>
                        <span className={slaRiskRate > 60 ? 'text-rose-450' : 'text-emerald-400'}>
                          {slaRiskRate > 60 ? 'Sobre Costo SLA Proyectado' : 'Bajo Límites Seguros'}
                        </span>
                      </div>
                    </div>

                  </div>

                  <div className="text-[10px] text-slate-500 leading-relaxed font-mono">
                    * El software predictivo itera 5,000 escenarios simulados basándose en las desviaciones de tiempo de cada desarrollador registradas en commits históricos para estimar el riesgo.
                  </div>

                </div>

                {/* Montecarlo simulation area graph illustration */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="border border-slate-850 rounded-xl p-5 bg-slate-950/60">
                    <span className="text-[10px] text-slate-500 font-mono uppercase block mb-3">Distribución Probabilística de Entrega de Sprint</span>
                    
                    {/* CSS curve illustration for Monte Carlo */}
                    <div className="h-44 flex items-end justify-between border-b border-slate-800 pb-1 relative">
                      
                      <div className="absolute inset-0 flex justify-center items-center pointer-events-none">
                        <span className="text-[10px] bg-rose-950/80 border border-rose-900/50 text-rose-400 px-3 py-1.5 rounded-lg font-mono font-bold">
                          Zona de Quiebre de SLA
                        </span>
                      </div>

                      {[5, 12, 28, 54, 82, 92, 74, 42, 18, 6].map((h, i) => {
                        const isRiskArea = i > 6;
                        const barBg = isRiskArea ? 'bg-rose-500/60' : 'bg-indigo-500/40';
                        return (
                          <div 
                            key={i} 
                            className={`w-full rounded-t transition-all ${barBg}`} 
                            style={{ height: `${h}%` }}
                          ></div>
                        );
                      })}

                    </div>

                    <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-2">
                      <span>Día 5 (Sprint)</span>
                      <span className="text-slate-400 font-bold">Fecha Límite SLA</span>
                      <span>Día 15 (Sprint)</span>
                    </div>

                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* ======================= BILLING, METERING & INFRASTRUCTURE SUBVIEW ======================= */}
        {activeSubTab === 'billing' && (
          <div className="space-y-6 animate-fade-in">
            
            {/* Upgrade banner if not VIP */}
            {tier !== 'vip' && (
              <div className="bg-gradient-to-r from-emerald-950/30 via-[#16161A] to-indigo-950/20 border border-emerald-500/30 rounded-xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-6 shadow-xl">
                <div className="space-y-1">
                  <div className="inline-flex items-center space-x-1.5 bg-emerald-950 border border-emerald-800 rounded px-2 py-0.5 text-emerald-400 text-[10px] font-mono font-bold uppercase tracking-wider">
                    <Database className="h-3 w-3" />
                    <span>Aislamiento Físico Disponible</span>
                  </div>
                  <h3 className="text-base font-bold text-white tracking-tight font-display uppercase">Migrar a Infraestructura VIP Dedicada</h3>
                  <p className="text-xs text-slate-400 max-w-2xl font-sans">
                    Desbloquea bases de datos físicas independientes, colas RabbitMQ prioritarias de alta velocidad, y auditorías inmutables SOC2 retenidas por 7 años.
                  </p>
                </div>
                <button 
                  onClick={triggerUpgradeToVip}
                  disabled={isUpgradingVip}
                  className="px-6 py-3 bg-emerald-500 text-white hover:bg-emerald-450 font-bold font-mono uppercase tracking-wider text-xs rounded-lg transition-colors shrink-0 disabled:opacity-50 cursor-pointer text-center"
                >
                  {isUpgradingVip ? 'Provisionando...' : 'Actualizar a VIP (Hot Standby)'}
                </button>
              </div>
            )}

            {/* Simulated Live VIP Provision Logs */}
            {isUpgradingVip && (
              <div className="border border-emerald-500/30 bg-slate-950 p-4 rounded-xl font-mono text-xs text-emerald-400 max-h-60 overflow-y-auto space-y-1 shadow-2xl">
                {vipLogs.map((log, i) => (
                  <div key={i}>{log}</div>
                ))}
              </div>
            )}

            {/* Metering metrics usage trackers */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-white font-display uppercase tracking-wider">Métricas de Consumo Real-Time (Metering)</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* Meter 1: API calls */}
                <div className="bg-slate-950 border border-slate-850 rounded-xl p-5">
                  <div className="flex justify-between text-xs text-slate-400 mb-2">
                    <span>Llamadas API de Webhooks</span>
                    <span className="font-mono text-indigo-400">{meters.apiCalls} / {meters.apiCallsLimit}</span>
                  </div>
                  <div className="w-full bg-[#16161A] h-2 rounded-full overflow-hidden border border-slate-800/60">
                    <div className="bg-indigo-500 h-full" style={{ width: `${Math.min((meters.apiCalls / meters.apiCallsLimit) * 100, 100)}%` }}></div>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono mt-1.5 block">Sincronizado con Stripe Billing</span>
                </div>

                {/* Meter 2: DB Queries */}
                <div className="bg-slate-950 border border-slate-850 rounded-xl p-5">
                  <div className="flex justify-between text-xs text-slate-400 mb-2">
                    <span>Queries Base de Datos (I/O)</span>
                    <span className="font-mono text-indigo-400">{meters.dbQueries} / {meters.dbQueriesLimit}</span>
                  </div>
                  <div className="w-full bg-[#16161A] h-2 rounded-full overflow-hidden border border-slate-800/60">
                    <div className="bg-indigo-400 h-full" style={{ width: `${Math.min((meters.dbQueries / meters.dbQueriesLimit) * 100, 100)}%` }}></div>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono mt-1.5 block">Imputado por tenant_id</span>
                </div>

                {/* Meter 3: AI SLA Queries */}
                <div className="bg-slate-950 border border-slate-850 rounded-xl p-5">
                  <div className="flex justify-between text-xs text-slate-400 mb-2">
                    <span>Consultas de Motor de IA Predictivo</span>
                    <span className="font-mono text-indigo-400">{meters.aiRequests} / {meters.aiRequestsLimit}</span>
                  </div>
                  <div className="w-full bg-[#16161A] h-2 rounded-full overflow-hidden border border-slate-800/60">
                    <div className="bg-emerald-500 h-full" style={{ width: `${meters.aiRequestsLimit > 0 ? (meters.aiRequests / meters.aiRequestsLimit) * 100 : 0}%` }}></div>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono mt-1.5 block">Velocidades e históricos</span>
                </div>

              </div>
            </div>

            {/* VIP Isolation Stats logs */}
            {tier === 'vip' && (
              <div className="bg-slate-950 border border-emerald-500/20 rounded-xl p-5 sm:p-6 shadow-xl">
                <h4 className="text-xs font-bold text-white mb-4 uppercase tracking-wider font-display flex items-center space-x-1.5">
                  <Database className="h-4 w-4 text-emerald-400" />
                  <span>Telemetry de Infraestructura VIP Aislada</span>
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
                  <div className="bg-[#16161A] border border-slate-800 p-4 rounded-lg">
                    <span className="text-slate-500 block">PGPOOL / PGBOUNCER SESSIONS</span>
                    <span className="text-emerald-400 font-bold block mt-1">Active: 4 | Sockets: 20 max</span>
                  </div>
                  <div className="bg-[#16161A] border border-slate-800 p-4 rounded-lg">
                    <span className="text-slate-500 block">KEDA EXCLUSIVE WORKERS</span>
                    <span className="text-emerald-400 font-bold block mt-1">Replicas: 2 | Status: Healthy</span>
                  </div>
                  <div className="bg-[#16161A] border border-slate-800 p-4 rounded-lg">
                    <span className="text-slate-500 block">S3 WORM RETENTION PERIOD</span>
                    <span className="text-emerald-400 font-bold block mt-1">7 Years (2555 Days) Immutable</span>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

        {/* ======================= AUDIT LEDGER SUBVIEW ======================= */}
        {activeSubTab === 'ledger' && (
          <div className="space-y-6 animate-fade-in">
            
            <div className="bg-[#16161A] border border-slate-800 rounded-xl p-5 sm:p-6 shadow-xl">
              <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-4">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display">SOC2 Ledger de Auditoría Criptográfica</h3>
                  <p className="text-xs text-slate-400 mt-1 font-sans">Bloques encadenados inmutables por firma criptográfica.</p>
                </div>
                <span className="text-xs bg-slate-950 border border-slate-850 rounded px-2.5 py-1 text-slate-300 font-mono flex items-center space-x-1.5">
                  <Lock className="h-3.5 w-3.5 text-indigo-400" />
                  <span>Sealed WORM Chain</span>
                </span>
              </div>

              {/* Ledger list */}
              <div className="space-y-3 max-h-[450px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-800">
                {auditLogs.map((log, i) => (
                  <div key={log.id} className="bg-slate-950 border border-slate-850 rounded-lg p-4 font-mono text-[11px] text-slate-300 space-y-2 relative overflow-hidden">
                    <div className="absolute top-4 right-4 bg-emerald-950/80 border border-emerald-900/30 text-emerald-450 font-bold text-[9px] px-2 py-0.5 rounded flex items-center space-x-1">
                      <Check className="h-3 w-3" />
                      <span>{log.signature}</span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 border-b border-slate-900 pb-2 text-slate-550">
                      <div>
                        <span className="text-slate-600 block">TIMESTAMP</span>
                        <span className="text-slate-400">{log.createdAt}</span>
                      </div>
                      <div>
                        <span className="text-slate-600 block">ACTOR</span>
                        <span className="text-slate-400">{log.userName}</span>
                      </div>
                      <div>
                        <span className="text-slate-600 block">ROLE</span>
                        <span className="text-slate-400">{log.userRole}</span>
                      </div>
                      <div>
                        <span className="text-slate-600 block">ACTION</span>
                        <span className="text-white font-bold">{log.action}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-slate-550 text-[10px]">
                      <div>
                        <span>CURRENT CHUNK SHA-256 HASH: </span>
                        <span className="text-indigo-400">{log.payloadHash}</span>
                      </div>
                      <div>
                        <span>PREVIOUS CHUNK SHA-256 HASH: </span>
                        <span className="text-slate-400">{log.previousRecordHash}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

            </div>

          </div>
        )}

        {/* ======================= TECHNICAL DOCUMENT EXPLORER ======================= */}
        {activeSubTab === 'sad-doc' && (
          <div className="animate-fade-in">
            <SADExplorer />
          </div>
        )}

      </div>

      {/* Manual Time Log Modal */}
      {showManualLogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm">
          <div className="bg-[#16161A] border border-slate-800 rounded-xl max-w-sm w-full p-6 relative shadow-2xl">
            
            <button 
              onClick={() => setShowManualLogModal(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-white font-mono text-xs cursor-pointer"
            >
              [Cerrar]
            </button>

            <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider font-display">Registrar Horas Manuales</h3>
            
            <form onSubmit={handleManualTimeLog} className="space-y-4">
              
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono">Asociar a Tarea</label>
                <select 
                  value={manualTaskId}
                  onChange={(e) => setManualTaskId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  {tasks.map(t => (
                    <option key={t.id} value={t.id}>Task #{t.id} - {t.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono">Miembro que trabajó</label>
                <select 
                  value={manualUserId}
                  onChange={(e) => setManualUserId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  {members.map(m => (
                    <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono">Horas Trabajadas</label>
                <input 
                  type="number" 
                  min="0.5" 
                  max="12" 
                  step="0.5"
                  required
                  value={manualHours}
                  onChange={(e) => setManualHours(parseFloat(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button 
                type="submit"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer font-mono uppercase tracking-wider"
              >
                Guardar Log y Actualizar FinOps
              </button>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
