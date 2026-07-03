/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  BookOpen, 
  Database, 
  ShieldCheck, 
  GitPullRequest, 
  Activity, 
  Terminal, 
  Layers, 
  ArrowRight,
  Sparkles,
  Award,
  AlertTriangle,
  Code
} from 'lucide-react';

export default function SADExplorer() {
  const [activeTab, setActiveTab] = useState<string>('intro');

  const adrs = [
    {
      id: "ADR-001",
      title: "Estrategia de Multi-Tenancy para Capa de Datos",
      status: "Aceptado",
      context: "El mercado SaaS requiere precios accesibles para Startups (bajo costo base) pero aislamiento físico absoluto para bancos y fintechs en el plan VIP.",
      options: "1) Shared DB + Logical RLS, 2) DB por Tenant para todos, 3) Estrategia Híbrida Dinámica.",
      decision: "Adoptar la Estrategia Híbrida Dinámica (Opción 3). Los inquilinos Starter conviven lógicamente protegidos por Postgres RLS; los clientes VIP obtienen aprovisionamiento dinámico de bases de datos físicas independientes.",
      consequences: "Positivas: Rentabilidad neta maximizada en tiers bajos y cumplimiento legal riguroso en tiers corporativos. Negativas: Mayor complejidad en la automatización del pipeline de migraciones."
    },
    {
      id: "ADR-002",
      title: "Procesamiento de Time Tracking vía GitHub Webhooks",
      status: "Aceptado",
      context: "Los ingenieros experimentan alta fricción al registrar horas manualmente, resultando en fugas de facturación mensuales significativas.",
      options: "1) Registro manual tradicional, 2) Integración por Webhooks Git asíncronos parsed por Regex, 3) Extensión propietaria del IDE.",
      decision: "Adoptar la integración asíncrona de Webhooks por Git (Opción 2), permitiendo registro directo de tiempo en mensajes de commit '[time: 3.5h]'.",
      consequences: "Positivas: Adopción del desarrollador del 100% con cero fricción, captura de tiempo automatizada. Negativas: Requiere consistencia eventual estricta e idempotencia en el consumidor para evitar dobles cobros."
    },
    {
      id: "ADR-003",
      title: "Selección del Broker de Mensajería para EDA",
      status: "Aceptado",
      context: "Se requiere un bus de comunicación de alta resiliencia para el Outbox Pattern y procesamiento asíncrono de eventos de facturación y logs de auditoría.",
      options: "1) Apache Kafka, 2) Redis Streams, 3) RabbitMQ (AMQP).",
      decision: "Seleccionar RabbitMQ (Opción 3). Ofrece enrutamiento avanzado por exchanges, ack estricto, resiliencia empresarial comprobada y bajo consumo de recursos en Docker Compose local en comparación con Kafka.",
      consequences: "Positivas: Operación local trivial y confiabilidad extrema en colas transaccionales. Negativas: Menor rendimiento absoluto comparado con Kafka bajo volúmenes de peticiones extremas (fuera de escala de nuestro SaaS actual)."
    }
  ];

  return (
    <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-2xl">
      
      {/* Header */}
      <div className="border-b border-slate-800 bg-slate-900/40 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Layers className="h-5 w-5 text-cyan-400" />
            <h2 className="text-lg font-bold text-white tracking-tight">Interactive Software Architecture Document (SAD)</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Plano de diseño técnico integral del sistema B2B Multi-tenant, FinOps Core y Microservicios.
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <span className="text-[10px] bg-cyan-950 border border-cyan-800/60 text-cyan-400 font-mono font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
            Arquitectura de Producción
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[500px]">
        
        {/* Navigation Sidebar */}
        <div className="lg:col-span-3 border-r border-slate-800 bg-slate-950/40 p-4 space-y-1">
          {[
            { id: 'intro', label: '1. Visión y Pilares', icon: BookOpen },
            { id: 'multi-tenant', label: '2. Multi-Tenancy Híbrido', icon: Database },
            { id: 'security', label: '3. IAM, RBAC & WORM', icon: ShieldCheck },
            { id: 'finops', label: '4. Canal FinOps & Git', icon: GitPullRequest },
            { id: 'eda', label: '5. Eventos & Resiliencia', icon: Activity },
            { id: 'adrs', label: '6. Decisiones (ADRs)', icon: Code },
            { id: 'deploy', label: '7. Docker & Kubernetes', icon: Terminal }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-2.5 px-3 py-2.5 text-xs font-semibold rounded-lg text-left transition-all cursor-pointer ${
                  activeTab === item.id 
                    ? 'bg-cyan-950/50 border border-cyan-800/40 text-cyan-400' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-900/40'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Viewer Panel */}
        <div className="lg:col-span-9 p-6 sm:p-8 bg-slate-900/10">
          
          {/* INTRO TAB */}
          {activeTab === 'intro' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center space-x-2 text-cyan-400 font-mono text-xs uppercase tracking-widest">
                <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                <span>Arquitectura de Próxima Generación</span>
              </div>
              <h3 className="text-xl font-bold text-white tracking-tight">Pilares de Negocio y Diferenciación</h3>
              
              <p className="text-xs text-slate-400 leading-relaxed">
                El sistema redefine la gestión de proyectos de TI al fusionar las operaciones de desarrollo de software con la realidad financiera de la empresa. Nuestra arquitectura elimina el seat-tax legacy permitiendo que usuarios clientes interactúen de forma gratuita, monetizando inteligentemente sobre recursos de infraestructura dedicados (VIP Tier) y optimización automatizada.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
                  <Award className="h-5 w-5 text-cyan-400 mb-2" />
                  <div className="text-sm font-semibold text-white">Convergencia PM + FinOps</div>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">Cada tarea asocia costos directos del rol del desarrollador por hora y calcula el impacto real del SLA de forma asíncrona.</p>
                </div>
                <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
                  <Activity className="h-5 w-5 text-emerald-400 mb-2" />
                  <div className="text-sm font-semibold text-white">Automatización Git</div>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">Fricción cero. Los logs de horas se extraen analizando sintácticamente los commits y PRs del desarrollador.</p>
                </div>
                <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
                  <ShieldCheck className="h-5 w-5 text-indigo-400 mb-2" />
                  <div className="text-sm font-semibold text-white">Aislamiento Híbrido</div>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">Soporta densidad de inquilinos lógicos para Startups y provisionamiento físico aislado de base de datos para VIPs.</p>
                </div>
              </div>
            </div>
          )}

          {/* MULTI TENANCY TAB */}
          {activeTab === 'multi-tenant' && (
            <div className="space-y-6 animate-fade-in">
              <h3 className="text-xl font-bold text-white tracking-tight">Estrategia Multi-Tenancy Híbrida de Datos</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                La plataforma implementa una base de datos híbrida dinámica. Los inquilinos Starter se aíslan lógicamente mediante políticas de Row-Level Security (RLS) en un clúster de base de datos compartido PostgreSQL. Los clientes VIP reciben una instancia física de base de datos independiente (AWS RDS / Cloud SQL) para cumplir con auditorías de datos exclusivas y erradicar el ruido vecinal (Noisy Neighbors).
              </p>

              {/* Styled CSS/SVG Diagram representing isolation schema */}
              <div className="border border-slate-800 rounded-xl p-4 bg-slate-950/60">
                <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-3">Diagrama de Aislamiento de Capa de Datos</div>
                <div className="grid grid-cols-2 gap-4">
                  
                  {/* Shared logical RLS pool */}
                  <div className="border border-cyan-800/30 bg-cyan-950/10 p-3 rounded-lg text-center">
                    <Database className="h-6 w-6 text-cyan-400 mx-auto mb-1.5" />
                    <span className="text-xs font-semibold text-slate-200 block">Shared Database Cluster</span>
                    <span className="text-[10px] text-slate-400 block mt-1 font-mono">Row-Level Security (RLS)</span>
                    <div className="flex justify-center gap-1.5 mt-2">
                      <span className="text-[9px] bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded text-cyan-400 font-mono">tenant_id: acme</span>
                      <span className="text-[9px] bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded text-cyan-400 font-mono">tenant_id: bobs</span>
                    </div>
                  </div>

                  {/* VIP Physically isolated DB */}
                  <div className="border border-emerald-500/30 bg-emerald-950/10 p-3 rounded-lg text-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 bg-emerald-500 text-slate-950 text-[8px] font-bold font-mono px-1.5 py-0.5 uppercase tracking-wider rounded-bl">VIP</div>
                    <Database className="h-6 w-6 text-emerald-400 mx-auto mb-1.5" />
                    <span className="text-xs font-semibold text-slate-200 block">Dedicated Physical DB</span>
                    <span className="text-[10px] text-slate-400 block mt-1 font-mono">Isolated AWS RDS Instance</span>
                    <div className="flex justify-center mt-2">
                      <span className="text-[9px] bg-slate-900 border border-emerald-500/20 px-2 py-0.5 rounded text-emerald-400 font-mono">tenant_id: space-x</span>
                    </div>
                  </div>

                </div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-4">
                <div className="text-xs font-bold text-white flex items-center space-x-1.5">
                  <Terminal className="h-3.5 w-3.5 text-cyan-400" />
                  <span>Dynamic Context Resolution</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
                  Utilizamos <strong className="text-white">AsyncLocalStorage (ALS)</strong> en Node.js para propagar de forma segura el contexto del inquilino (ID y cadena de conexión VIP) a través de la pila de microservicios sin acoplamiento a nivel de firma de métodos de dominio.
                </p>
              </div>
            </div>
          )}

          {/* IAM SECURITY TAB */}
          {activeTab === 'security' && (
            <div className="space-y-6 animate-fade-in">
              <h3 className="text-xl font-bold text-white tracking-tight">IAM, Seguridad de Identidad y WORM Ledger</h3>
              
              <p className="text-xs text-slate-400 leading-relaxed">
                La plataforma implementa un control de acceso granular de RBAC y ABAC dinámico. El inicio de sesión corporativo soporta MFA obligatorio y delegación de SSO de grado empresarial (SAML 2.0 y OIDC) respaldado por la rotación mensual automática de llaves públicas criptográficas en JWKS.
              </p>

              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
                <div className="text-xs font-bold text-white mb-2 flex items-center space-x-1.5">
                  <ShieldCheck className="h-4 w-4 text-cyan-400" />
                  <span>Ledger de Auditoría Inmutable (Compliance SOC2)</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Para cumplir con SOC2 Tipo II, cada transacción crítica genera un registro encadenado mediante hashing criptográfico (Hash-chaining). El payload de cada registro contiene el hash del registro anterior de forma idéntica a una blockchain privada. Estos logs se guardan en almacenamiento frío S3/MinIO bajo políticas **WORM (Write Once, Read Many)** impidiendo cualquier manipulación o borrado accidental.
                </p>
              </div>

              {/* Security parameters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-950 p-4 border border-slate-850 rounded-lg">
                  <div className="text-[11px] font-mono text-indigo-400 uppercase tracking-wider font-bold mb-1">Cifrado de Secretos</div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">Todas las contraseñas utilizan Argon2id. Los tokens de API externos se cifran con algoritmo AES-256-GCM y llaves rotadas en Vault.</p>
                </div>
                <div className="bg-slate-950 p-4 border border-slate-850 rounded-lg">
                  <div className="text-[11px] font-mono text-emerald-400 uppercase tracking-wider font-bold mb-1">Protección Edge</div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">Rate-limiting dinámico por IP e ID de Tenant conectado a Redis para repeler denegación de servicios (DDoS).</p>
                </div>
              </div>
            </div>
          )}

          {/* FINOPS PIPELINE TAB */}
          {activeTab === 'finops' && (
            <div className="space-y-6 animate-fade-in">
              <h3 className="text-xl font-bold text-white tracking-tight">FinOps Core Pipeline & Git Webhooks</h3>
              
              <p className="text-xs text-slate-400 leading-relaxed">
                El motor financiero calcula instantáneamente el impacto en el margen del contrato al multiplicar las horas de desarrollo por el costo interno de cada rol. Esto erradica las hojas de cálculo tradicionales al reportar el margen bruto proyectado en vivo en la pantalla de la gerencia.
              </p>

              <div className="bg-slate-950 border border-slate-850 rounded-xl p-4">
                <div className="text-[11px] font-mono text-cyan-400 uppercase tracking-widest mb-3">Flujo del Webhook de Git Asíncrono</div>
                
                {/* Visual flowchart step indicator */}
                <div className="flex flex-col space-y-3">
                  {[
                    { step: "1. Webhook HMAC-SHA256 Validation", desc: "Verificación de la firma secreta de GitHub en el endpoint." },
                    { step: "2. Regular Expression Parsing", desc: "El motor parsea el commit buscando logs de tiempo: `[time: 3.5h]` y de tarea `[resolves #102]`." },
                    { step: "3. Direct Cost Cost Injection", desc: "Se calculan las horas registradas multiplicadas por el costo de hora del rol del desarrollador (ej: $45/hr)." },
                    { step: "4. Outbox Broker Dispatch", desc: "El evento de cambio financiero se distribuye en cola prioritario de RabbitMQ." }
                  ].map((s, i) => (
                    <div key={i} className="flex items-start space-x-3 text-xs">
                      <span className="h-5 w-5 bg-cyan-950 border border-cyan-800 text-cyan-400 font-mono rounded flex items-center justify-center shrink-0 font-bold">{i+1}</span>
                      <div>
                        <span className="font-semibold text-slate-200 block">{s.step}</span>
                        <span className="text-[11px] text-slate-500 block">{s.desc}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* EVENTS & RESILIENCE TAB */}
          {activeTab === 'eda' && (
            <div className="space-y-6 animate-fade-in">
              <h3 className="text-xl font-bold text-white tracking-tight">Arquitectura Orientada a Eventos (EDA) y Patrones de Resiliencia</h3>
              
              <p className="text-xs text-slate-400 leading-relaxed">
                Para garantizar la consistencia en el ecosistema distribuido y soportar ráfagas masivas de telemetría de metering sin colapsar el backend core, implementamos un ecosistema desacoplado mediante el bus de mensajería asíncrona **RabbitMQ**.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-4">
                  <div className="text-xs font-bold text-white flex items-center space-x-1.5 mb-1">
                    <Activity className="h-4 w-4 text-emerald-400" />
                    <span>Transactional Outbox Pattern</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Evita la inconsistencia de doble escritura. El evento financiero se escribe en la misma transacción transaccional local SQL del inquilino en la tabla `outbox_events`. Un poller independiente lee y publica en RabbitMQ de forma confiable.
                  </p>
                </div>

                <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-4">
                  <div className="text-xs font-bold text-white flex items-center space-x-1.5 mb-1">
                    <ShieldCheck className="h-4 w-4 text-indigo-400" />
                    <span>Consumer Idempotency</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Cada mensaje viaja firmado con un UUIDv7 único. Los workers financieros comprueban la tabla de deduplicación antes de procesar el cálculo, bloqueando dobles cargos accidentales en facturas.
                  </p>
                </div>
              </div>

              <div className="bg-slate-950 p-4 border border-slate-850 rounded-lg flex items-start space-x-3">
                <AlertTriangle className="h-4 w-4 text-yellow-500 shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs font-semibold text-white block">Saga Pattern Orchestration</span>
                  <span className="text-[11px] text-slate-500 leading-relaxed">
                    Utilizado en la automatización del aprovisionamiento VIP. Si la provisión del worker exclusivo falla tras cobrar en Stripe, un controlador orquestador ejecuta compensaciones revertiendo esquemas y reembolsando dinero asíncronamente.
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* ADRS TAB */}
          {activeTab === 'adrs' && (
            <div className="space-y-6 animate-fade-in">
              <h3 className="text-xl font-bold text-white tracking-tight">Architectural Decision Records (ADRs)</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Bitácora histórica de decisiones de diseño tecnológico clave tomadas bajo el formato estructurado estándar de Nygard.
              </p>

              <div className="space-y-4">
                {adrs.map((adr, i) => (
                  <div key={i} className="bg-slate-900/40 border border-slate-800 rounded-xl p-5 relative overflow-hidden">
                    <div className="absolute top-4 right-4 bg-emerald-950 border border-emerald-800 text-emerald-400 font-mono font-bold text-[9px] px-2 py-0.5 rounded uppercase">
                      {adr.status}
                    </div>
                    <div className="text-xs font-bold text-cyan-400 font-mono mb-1">{adr.id}</div>
                    <h4 className="text-sm font-bold text-white mb-2">{adr.title}</h4>
                    
                    <div className="space-y-2 text-[11px] text-slate-400 mt-3 border-t border-slate-800/60 pt-3">
                      <div>
                        <strong className="text-slate-300">Contexto:</strong> {adr.context}
                      </div>
                      <div>
                        <strong className="text-slate-300">Opciones Consideradas:</strong> {adr.options}
                      </div>
                      <div>
                        <strong className="text-emerald-400">Decisión Tomada:</strong> {adr.decision}
                      </div>
                      <div>
                        <strong className="text-yellow-400">Consecuencias & Trade-offs:</strong> {adr.consequences}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DEPLOY TAB */}
          {activeTab === 'deploy' && (
            <div className="space-y-6 animate-fade-in">
              <h3 className="text-xl font-bold text-white tracking-tight">Infraestructura, Docker Compose & Kubernetes</h3>
              
              <p className="text-xs text-slate-400 leading-relaxed">
                El sistema opera inicialmente de forma local bajo Docker Compose con límites físicos de CPU y memoria simulados. La migración a clústeres elásticos productivos se realiza sobre servicios de Kubernetes de nube administrados.
              </p>

              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
                <div className="text-xs font-bold text-white mb-2 flex items-center space-x-1.5">
                  <Terminal className="h-4 w-4 text-cyan-400" />
                  <span>K8s Node Affinities & Tolerations (VIP Resource Allocation)</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Para los workers y bases de datos dedicadas de los clientes del plan VIP, la orquestación en producción utiliza <strong className="text-white">Node Selector Pools</strong> y <strong className="text-white">Tolerations/Affinity rules</strong>. Esto garantiza que las pesadas integraciones ERP de cuentas VIP se ejecuten de forma física aislada en nodos de alto rendimiento exclusivos, previniendo ruidos o bloqueos por inquilinos estándar de bajo costo.
                </p>
              </div>

              <div className="bg-slate-950 p-4 border border-slate-850 rounded-lg">
                <div className="text-[11px] font-mono text-emerald-400 uppercase tracking-widest mb-1.5 font-bold">Mapeo de Producción</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[10px] text-slate-400 font-mono">
                  <div className="bg-slate-900 p-2 border border-slate-800 rounded text-center">
                    <span className="text-slate-500 block">DOCKER SERVICE</span>
                    <span className="text-white block mt-0.5">postgres-shared</span>
                    <span className="text-cyan-400 block mt-1">→ StatefulSet K8s</span>
                  </div>
                  <div className="bg-slate-900 p-2 border border-slate-800 rounded text-center">
                    <span className="text-slate-500 block">DOCKER SERVICE</span>
                    <span className="text-white block mt-0.5">backend-service</span>
                    <span className="text-cyan-400 block mt-1">→ Deployment HPA</span>
                  </div>
                  <div className="bg-slate-900 p-2 border border-slate-800 rounded text-center">
                    <span className="text-slate-500 block">DOCKER SERVICE</span>
                    <span className="text-white block mt-0.5">api-gateway</span>
                    <span className="text-cyan-400 block mt-1">→ Kong Ingress Controller</span>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
