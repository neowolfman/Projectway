/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useRef } from 'react';
import { Terminal, Shield, Check, Cpu, Server, Database } from 'lucide-react';

interface OnboardingConsoleProps {
  tenantData: { name: string; email: string; tier: 'starter' | 'enterprise' | 'vip'; company: string };
  onComplete: () => void;
}

export default function OnboardingConsole({ tenantData, onComplete }: OnboardingConsoleProps) {
  const [logs, setLogs] = useState<string[]>([]);
  const [progress, setProgress] = useState<number>(0);
  const [currentStep, setCurrentStep] = useState<string>('Validando requerimiento...');
  const logsEndRef = useRef<HTMLDivElement>(null);

  const tenantSlug = tenantData.company.toLowerCase().replace(/[^a-z0-9]/g, '-');

  const stepLogs = [
    `[INIT] Recibido evento de registro PLG para el usuario: ${tenantData.email}`,
    `[INIT] Solicitando aprovisionamiento en caliente para Tenant: [${tenantSlug}]`,
    `[INIT] Nivel de Servicio seleccionado: ${tenantData.tier.toUpperCase()} TIER`,
    `[INFRA] Validando cuotas de recursos en el namespace principal de Kubernetes...`,
    tenantData.tier === 'vip' 
      ? `[INFRA] [VIP EXCLUSIVE] Reservando nodos físicos exclusivos en el Node Pool 'vip-exclusive-nodes'...`
      : `[INFRA] Registrando inquilino lógico en el Shared Pod Pool...`,
    `[DB] Analizando estrategia de base de datos para [${tenantSlug}]...`,
    tenantData.tier === 'vip'
      ? `[DB] [VIP EXCLUSIVE] Provisionando Base de Datos física PostgreSQL dedicada de AWS RDS...`
      : `[DB] Creando esquema lógico en PostgreSQL central con Row-Level Security (RLS)...`,
    `[DB] Inicializando tablas estructurales de la base de datos...`,
    `[DB] Creando tabla 'tenants', 'users', 'projects' y 'time_logs'...`,
    `[DB] Configurando hyper-tablas de TimescaleDB para telemetría de metering...`,
    `[DB] Aplicando políticas de seguridad RLS: "CREATE POLICY tenant_isolation_policy ON time_logs FOR ALL USING (tenant_id = CURRENT_SETTING('app.current_tenant_id'))"`,
    `[DB] Pooling de conexiones dinámico precalentado: Connection Pool Manager (min: 5, max: 20)`,
    `[INFRA] Configurando broker de mensajería asíncrona RabbitMQ...`,
    `[INFRA] Creando Exchanges y colas dedicadas: '${tenantSlug}-git-events-queue'...`,
    `[INFRA] Vinculando claves de enrutamiento AMQP para el Outbox Poller...`,
    tenantData.tier === 'vip'
      ? `[INFRA] [VIP EXCLUSIVE] Desplegando workers dedicados orquestados por KEDA (Autoscaling habilitado)`
      : `[INFRA] Configurando Workers compartidos de la plataforma...`,
    `[SECURITY] Generando par de llaves asimétricas RSA-256 de 2048 bits para rotación de JWKS...`,
    `[SECURITY] Habilitando MFA obligatorio en el flujo de autenticación...`,
    `[AUDIT] Creando Ledger de Auditoría inmutable con firmas criptográficas Hash-chaining...`,
    tenantData.tier === 'vip'
      ? `[AUDIT] [VIP EXCLUSIVE] Vinculando bucket S3 con políticas WORM de retención SOC2 a 7 años`
      : `[AUDIT] Vinculando almacenamiento frío para logs de auditoría...`,
    `[SUCCESS] ¡Esquema de base de datos e infraestructura para ${tenantData.company} desplegada con éxito!`,
    `[FINOPS] Sincronizando medidores de uso (Metering) con Stripe Billing API...`,
    `[SUCCESS] Generando token JWT de autenticación para session de: ${tenantData.name}`,
    `[SYSTEM] Redireccionando al dashboard operativo del PM...`
  ];

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      if (index < stepLogs.length) {
        const log = stepLogs[index];
        setLogs(prev => [...prev, log]);
        
        // Update current step text
        if (log.startsWith('[INFRA]')) setCurrentStep('Aprovisionando Infraestructura de Red...');
        else if (log.startsWith('[DB]')) setCurrentStep('Configurando Postgres & RLS...');
        else if (log.startsWith('[SECURITY]')) setCurrentStep('Estableciendo Llaves de Seguridad...');
        else if (log.startsWith('[AUDIT]')) setCurrentStep('Creando Ledger de Auditoría SOC2...');
        else if (log.startsWith('[SUCCESS]')) setCurrentStep('¡Tenant Creado Exitosamente!');
        
        setProgress(Math.round(((index + 1) / stepLogs.length) * 100));
        index++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          onComplete();
        }, 1200); // Wait briefly before entering the app
      }
    }, 150); // Fast log animation (150ms per line)

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-slate-300 flex flex-col items-center justify-center p-4 sm:p-6 font-sans select-none">
      <div className="max-w-2xl w-full bg-[#16161A] border border-slate-800 rounded-xl shadow-2xl p-6 relative overflow-hidden">
        
        {/* Background glow based on tier */}
        <div className={`absolute top-0 right-0 h-40 w-40 rounded-full blur-3xl pointer-events-none opacity-20 ${tenantData.tier === 'vip' ? 'bg-emerald-500' : 'bg-indigo-500'}`}></div>

        {/* Console Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
          <div className="flex items-center space-x-3">
            <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${tenantData.tier === 'vip' ? 'bg-emerald-950 border border-emerald-800 text-emerald-400' : 'bg-indigo-950 border border-indigo-800 text-indigo-400'}`}>
              <Terminal className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white font-display uppercase tracking-wider">CONVERGE CLOUD RUNNER</h2>
              <p className="text-[10px] text-slate-500 font-mono">Deploying: {tenantSlug}.convergepm.com</p>
            </div>
          </div>
          
          <div className="flex space-x-1.5">
            <span className="h-2 w-2 rounded-full bg-red-500/80"></span>
            <span className="h-2 w-2 rounded-full bg-yellow-500/80"></span>
            <span className="h-2 w-2 rounded-full bg-green-500/80"></span>
          </div>
        </div>

        {/* Progress Tracker */}
        <div className="mb-6 bg-slate-950/60 border border-slate-850 rounded-xl p-4 font-mono">
          <div className="flex justify-between items-center text-xs text-slate-300 mb-2">
            <span className="font-sans text-[11px] font-semibold text-slate-400 uppercase tracking-wider">{currentStep}</span>
            <span className="font-bold text-white">{progress}%</span>
          </div>
          <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-850">
            <div 
              className={`h-full rounded-full transition-all duration-150 ${tenantData.tier === 'vip' ? 'bg-emerald-450' : 'bg-indigo-500'}`} 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Live Terminal Output */}
        <div className="bg-slate-950 rounded-xl p-4 h-80 overflow-y-auto border border-slate-850 text-xs flex flex-col space-y-1.5 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent font-mono">
          {logs.map((log, index) => {
            let textColor = 'text-slate-400';
            if (log.includes('[SUCCESS]')) textColor = 'text-emerald-400 font-bold';
            else if (log.includes('[DB]')) textColor = 'text-indigo-300';
            else if (log.includes('[VIP EXCLUSIVE]')) textColor = 'text-emerald-300 font-bold';
            else if (log.includes('[SECURITY]')) textColor = 'text-indigo-400';
            else if (log.includes('[AUDIT]')) textColor = 'text-amber-400';
            else if (log.includes('[INIT]')) textColor = 'text-slate-500';

            return (
              <div key={index} className={`leading-relaxed whitespace-pre-wrap ${textColor}`}>
                {log}
              </div>
            );
          })}
          <div ref={logsEndRef} />
        </div>

        {/* Footer info */}
        <div className="mt-4 flex items-center justify-between text-[10px] text-slate-500 font-mono">
          <span className="flex items-center space-x-1">
            <Shield className="h-3.5 w-3.5 text-emerald-500" />
            <span>Encrypted Tunnel TLS 1.3</span>
          </span>
          <span>Docker Engine: 24.0.7</span>
        </div>

      </div>
    </div>
  );
}
