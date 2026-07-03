# SOFTWARE ARCHITECTURE DOCUMENT (SAD)
## Enterprise B2B Multi-Tenant PM + FinOps Platform
**Document Version:** 1.0.0  
**Authors:** Principal Software Architect, UI/UX Systems Designer & CTO  
**Target Audience:** Engineering, SecOps, DevOps, and Product Teams  

---

## 1. OBJETIVO DEL PRODUCTO Y COMPORTAMIENTO SAAS (MERCADO Y DIFERENCIACIÓN)

El software de gestión de proyectos tradicional (Jira, ClickUp, Asana) ha operado históricamente bajo un paradigma pasivo: actúan como repositorios de tickets donde los humanos registran manualmente el trabajo realizado. Para las organizaciones de tecnología, esto genera tres problemas críticos:
1. **Desconexión con la Realidad Financiera (FinOps):** El costo real de desarrollo está completamente divorciado del estado de las tareas. Calcular los márgenes de contratos, tasas de quemado (burn rates) y desviaciones de presupuesto requiere hojas de cálculo manuales y propensas a errores.
2. **Impuesto de Asiento Absurdo (Seat-Tax):** El modelo tradicional cobra el mismo costo de licencia para un desarrollador activo que para un cliente externo que solo ingresa una vez al mes para aprobar una fase o revisar un reporte de horas. Esto limita la colaboración transparente.
3. **Fricción del Desarrollador:** Los ingenieros odian registrar horas. Las herramientas de seguimiento tradicionales exigen abrir pestañas adicionales, rellenar formularios redundantes y detener su flujo creativo.

Nuestra plataforma disrumpe este mercado mediante tres pilares operativos y de diseño técnico:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    PILAR 1: CONVERGENCIA PM + FINOPS                    │
│      El tiempo se convierte automáticamente en dinero en tiempo real.   │
│      Cada ticket vincula roles, salarios y márgenes de SLA nativos.     │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
┌────────────────────────────────────┴────────────────────────────────────┐
│                  PILAR 2: INTEGRACIÓN ZERO-FRICTION                    │
│      El tracking se deduce de manera asíncrona mediante telemetría      │
│      git, mensajes de commit, pull requests y eventos del IDE.          │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
┌────────────────────────────────────┴────────────────────────────────────┐
│                    PILAR 3: FINOPS SEAT-LESS EXPERIMENT                 │
│      Acceso de lectura y aprobación gratuito para clientes finales.     │
│      Monetización inteligente indexada al consumo de recursos VIP.      │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. REQUISITOS FUNCIONALES Y ARQUITECTURA CORE

### 2.1 Estrategia Multi-Tenancy Híbrida (Capa de Datos y Aislamiento Enterprise)

#### Matriz Comparativa de Estrategias Multi-Tenancy
| Criterio | Estrategia 1: Base de Datos Única / Esquema Único (Shared Lógico) | Estrategia 2: Base de Datos Única / Múltiples Esquemas | Estrategia 3: Base de Datos por Tenant (Tenant Isolation Físico) | Estrategia 4: Arquitectura Híbrida Dynamic-Tier (Seleccionada) |
| :--- | :--- | :--- | :--- | :--- |
| **Aislamiento de Datos** | Bajo (Filtros WHERE lógicos). Riesgo de fuga de datos por bug en código. | Medio (Esquemas de Postgres separados en la misma instancia). | Máximo (Instancias o DBs físicas dedicadas). Cero ruido vecinal. | **Dinámico / Adaptativo** (Lógico para Startups; Físico para Enterprise/VIP). |
| **Costo de Infraestructura** | Mínimo (Excelente empaquetamiento y pooling de conexiones). | Bajo-Medio (La base de datos única sufre de límites de memoria globales). | Alto (Multiplicación de instancias, pooling fragmentado y recursos ociosos). | **Optimizado (FinOps)** (Alta densidad para tiers bajos; costo imputado directamente a tenants VIP). |
| **Mantenibilidad (Migraciones)** | Muy alta (Se ejecuta una única migración centralizada). | Compleja (Se debe iterar y aplicar migraciones a cada esquema individual). | Muy compleja (Gestión coordinada de cientos de instancias y esquemas). | **Híbrida y Orquestada** (Esquema compartido centralizado + pipeline automatizado para DBs dedicadas). |
| **Noisy Neighbor Effect** | Crítico. Un tenant pesado consume recursos y degrada el servicio de todos. | Alto. La CPU, RAM y disco de la instancia son un único cuello de botella. | Cero. Recursos físicos o dedicados independientes. | **Mitigación Activa** (Límites de contenedores, colas prioritarias y DBs exclusivas para VIPs). |

#### Diseño de la Arquitectura Híbrida Seleccionada
Para resolver las necesidades de cumplimiento legal en sectores regulados (Fintech, Healthcare) sin comprometer el margen bruto del SaaS en clientes de volumen bajo, se implementa una **estrategia de enrutamiento dinámico y aprovisionamiento híbrido**:
1. **Shared Pool (Planes Starter/Growth):** Múltiples tenants conviven en una base de datos Postgres centralizada. Cada tabla crítica está particionada de forma lógica mediante una columna `tenant_id` y resguardada por políticas de seguridad a nivel de fila (**PostgreSQL Row-Level Security - RLS**).
2. **Dedicated Pool (Planes VIP/Enterprise):** Un pipeline de aprovisionamiento en caliente orquestado por Terraform/Kubernetes y gatillado por un webhook del procesador de pagos crea un contenedor de base de datos dedicada Postgres (o base de datos lógica en un clúster Postgres dedicado) para el nuevo tenant VIP.

```
                  ┌────────────────────────────────────────┐
                  │          PETICIÓN DEL USUARIO          │
                  │   Subdominio: tenant-a.saas.com        │
                  │   Header: X-Tenant-ID: tenant-a        │
                  └───────────────────┬────────────────────┘
                                      │
                                      ▼
                  ┌────────────────────────────────────────┐
                  │             REVERSE PROXY              │
                  │          (Traefik/Nginx Entry)         │
                  └───────────────────┬────────────────────┘
                                      │
                                      ▼
                  ┌────────────────────────────────────────┐
                  │          TENANT ROUTER MIDDLEWARE      │
                  │       (NestJS Interceptor / Express)   │
                  └───────────────────┬────────────────────┘
                                      │
               ┌──────────────────────┴──────────────────────┐
               │                                             │
      [Shared Lógico (RLS)]                         [Dedicated VIP DB]
               │                                             │
               ▼                                             ▼
┌──────────────────────────────┐              ┌──────────────────────────────┐
│  PostgreSQL Central Pool     │              │  Dedicated DB Postgres (VIP) │
│  WHERE tenant_id = 'tenant-a'│              │  Exclusive Connection Pool   │
└──────────────────────────────┘              └──────────────────────────────┘
```

#### Mecanismo de Routing e Inyección de Contexto en Tiempo de Ejecución
Para resolver la conexión de manera eficiente en el backend (ej. NestJS), se utiliza un middleware de resolución de contexto respaldado por **Asynchronous Local Storage (ALS)** de Node.js:

```typescript
// tenant.context.ts
import { AsyncLocalStorage } from 'async_hooks';
export interface TenantContext {
  tenantId: string;
  tier: 'starter' | 'enterprise' | 'vip';
  connectionString?: string;
}
export const tenantStorage = new AsyncLocalStorage<TenantContext>();
```

El middleware intercepta cada request entrante para extraer el identificador de Tenant:
1. Inspecciona el subdominio de la URL (ej. `acme.convergepm.com` -> `acme`).
2. Inspecciona el header `X-Tenant-ID` (utilizado para API tokens o webhooks).
3. Resuelve el Metadata del Tenant desde una caché ultrarrápida L1/L2 (Redis).
4. Si el Tenant pertenece al Tier VIP, obtiene la cadena de conexión cifrada correspondiente.
5. Inyecta el contexto en el almacenamiento asíncrono para que los pools de conexión dinámica (`Dynamic Connection Pooling Manager`) adquieran la sesión correcta sin acoplamiento en la capa de servicios de dominio.

#### Estrategia de Base de Datos Dinámica y Connection Pooling
Para evitar el desborde de memoria y límites de sockets en el servidor de base de datos debido a múltiples pools inactivos, el `ConnectionPoolManager` implementa una política de recolección de basura de conexiones:
- Mantiene un caché en memoria (`Map<string, Pool>`) de conexiones activas.
- Cada pool inactivo por más de 10 minutos es destruido automáticamente.
- Los pools para inquilinos compartidos (RLS) se dimensionan con límites generosos (ej: `max: 50`, `idleTimeoutMillis: 30000`).
- Los pools para inquilinos VIP dedicados se pre-calientan y se configuran con un tamaño de conexión dedicado óptimo (ej: `max: 20`, `min: 5`).

#### Estrategia de Migraciones Zero-Downtime
Para garantizar que las actualizaciones de esquemas no degraden el servicio se utiliza el patrón **Expand and Contract (Expandir y Contraer)** mediante Drizzle ORM o Flyway:
1. **Fase 1 (Expandir):** Se agrega la nueva columna o tabla (debe ser nullable o tener un valor default). El código nuevo es capaz de leer de la estructura antigua o de la nueva.
2. **Fase 2 (Migrar):** Un worker en segundo plano migra los datos del esquema antiguo al nuevo en lotes pequeños (para evitar bloqueos de tablas pesadas).
3. **Fase 3 (Contraer):** Una vez verificado que el 100% del tráfico interactúa con la nueva estructura, se despliega una migración de limpieza para remover las columnas viejas de la base de datos.
4. **Orquestación Multi-Tenant:** Las migraciones se aplican primero al clúster compartido y posteriormente se recorren secuencialmente los tenants con bases de datos dedicadas mediante un runner de migraciones concurrente con semáforo de límite de paralelismo de 5 hilos.

---

### 2.2 Autenticación, Control de Acceso (RBAC/ABAC) e Identidad

La plataforma utiliza un modelo de identidad unificado pero federado por tenant.

#### Flujo de Autenticación y Rotación JWKS
Para inquilinos del tier Starter/Enterprise, la plataforma actúa como Proveedor de Identidad (IdP) utilizando un servicio de Auth con soporte para MFA TOTP obligatorio. Para clientes VIP, se delega la autenticación a su propio IdP (Okta, Azure AD, Ping Identity) mediante SAML 2.0 o OpenID Connect (OIDC).

El JWT generado contiene el contexto de tenant y claims de control de acceso:
```json
{
  "iss": "https://auth.saas-platform.com",
  "sub": "usr_948210385",
  "tenant_id": "tenant_vip_spacex",
  "tier": "vip",
  "roles": ["developer"],
  "permissions": ["project:write", "timelog:write"],
  "iat": 1782993600,
  "exp": 1782997200
}
```
Para verificar tokens en un entorno distribuido de microservicios sin latencia de red, se expone un endpoint de **JSON Web Key Sets (JWKS)** con rotación automática de claves RSA-256 de 2048 bits cada 30 días, conservando las claves anteriores por 24 horas para evitar la invalidación de sesiones activas.

#### Matriz de Roles y Permisos (RBAC + ABAC)

| Rol | Contexto Funcional | Permisos Principales | Regla ABAC Dinámica |
| :--- | :--- | :--- | :--- |
| **SuperAdmin** | Operador Global del SaaS | `*` en todos los tenants y configuraciones globales. | Ninguna (Bypass de seguridad total). |
| **Tenant Admin** | Administrador de la Organización | `tenant:update`, `user:invite`, `billing:manage` | Restringido al `tenant_id` del token JWT. |
| **Project Manager** | Gestión Operativa e Impacto Financiero | `project:write`, `milestone:write`, `financials:read` | `request.tenant_id == resource.tenant_id` |
| **Scrum Master** | Facilitación del Equipo | `sprint:manage`, `task:write`, `board:config` | `resource.project_id` asignado al usuario. |
| **Product Owner** | Priorización y Negocio | `backlog:write`, `milestone:read`, `financials:read` | `resource.project_id` asignado al usuario. |
| **Developer** | Ejecución de Código y Tareas | `task:update`, `timelog:write`, `git:link` | Solo puede modificar o registrar horas en tareas asignadas a su persona (`resource.assignee_id == user.id`). |
| **QA** | Control de Calidad | `task:update`, `bug:report` | Solo puede cambiar estados a "Ready for QA" o reabrir bugs. |
| **Cliente (Externo)**| Transparencia Sin Costo de Licencia | `project:read`, `milestone:read`, `report:export` | **Filtro ABAC Estricto:** Solo ve proyectos marcados explícitamente como `client_visible = true`. No puede editar nada. |
| **Auditor** | Cumplimiento y Seguridad | `audit:read`, `report:export` | Acceso de solo lectura al Ledger de Auditoría inmutable de su Tenant. |

#### Ledger de Auditoría Inmutable (SOC2 / GDPR Audit Trail)
Para garantizar el cumplimiento de normativas SOC2 Tipo II, todas las operaciones críticas (mutaciones de datos financieros, invitaciones de usuarios, accesos a logs de auditoría) se graban en un log inmutable estructurado bajo una cadena de bloques hash criptográfica (Hash-chaining):
- Cada registro contiene: `timestamp`, `tenant_id`, `user_id`, `action`, `payload_hash`, `previous_record_hash`, y `signature` generada mediante la clave privada de auditoría HSM del inquilino.
- Los logs son persistidos en almacenamiento frío S3/MinIO configurado con **WORM (Write Once, Read Many)** y políticas de retención estricta de 7 años.

---

### 2.3 Motor de Time Tracking y Finanzas en Tiempo Real (FinOps)

El núcleo diferenciador de la plataforma es la conversión instantánea del esfuerzo de ingeniería en telemetría de costo y rendimiento financiero.

#### Fórmula de Impacto Directo de Márgenes
Para cada entrada de tiempo (`TimeLog`), el motor de procesamiento financiero calcula de forma síncrona/asíncrona el costo interno y el margen del contrato del cliente sobre el proyecto:

$$\text{Costo Interno Directo} = \text{Horas Trabajadas} \times \text{Costo por Hora del Rol del Usuario}$$

$$\text{Margen Bruto de Proyecto} = \text{Ingresos SLA Contratados} - \sum (\text{Costo Interno Directo del Equipo}) - \text{Costos Operativos de Infraestructura Imputados}$$

#### Procesamiento de Webhooks de Git Asíncronos sin Fricción (Developer Zero-Friction)
Los desarrolladores no necesitan abrir la interfaz del SaaS. El flujo de trabajo se automatiza directamente mediante su terminal habitual:

```bash
git commit -m "feat(auth): dynamic jwks resolver implemented [time: 3.5h] [resolves #102]"
```

Cuando este commit llega a GitHub/GitLab, un webhook encriptado golpea nuestro endpoint `/api/v1/webhooks/git`. El motor de procesamiento de eventos realiza el siguiente flujo:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    RECEPCIÓN DE WEBHOOK DESDE GITHUB                     │
│               Firma criptográfica HMAC-SHA256 validada                  │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    EXTRACCIÓN Y PARSEO DEL COMMIT                       │
│    RegEx: /\[time:\s*(\d+(\.\d+)?)h\]/i   ->  Detecta "3.5h"            │
│    RegEx: /(?:resolves|fixes)\s+#(\d+)/i  ->  Detecta ticket ID "102"   │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                 BÚSQUEDA DEL USUARIO POR EMAIL EN GIT                   │
│   Email: dev@empresa.com -> Resuelve TenantContext & Permisos ABAC      │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                  ACTUALIZACIÓN SÍNCRONA DE CAPA DE DATOS                 │
│   1. Crea registro en 'time_logs' con 3.5 horas asociadas al ticket.    │
│   2. Transiciona estado del ticket #102 a "In Review" o "Closed".       │
│   3. Despacha evento 'timelog.created' a la cola de mensajería.         │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│              CONSUMIDOR EVENTO: RECALCULAR FINANZAS (SAGA)               │
│   Costo = 3.5h * $45/h = $157.50. Actualiza margen acumulado en caché  │
│   Redis de Dashboard del PM de manera instantánea vía Server-Sent Events│
└─────────────────────────────────────────────────────────────────────────┘
```

---

### 2.4 Analítica Predictiva y Alertas de SLA (Early Warning System)

La plataforma incorpora un motor predictivo que analiza de forma constante la velocidad histórica de los equipos (Sprints anteriores) y la compara con la capacidad contratada en el SLA del cliente:
- **Modelo de Análisis:** Regresión lineal ponderada por recencia y simulaciones de Montecarlo ejecutadas en segundo plano para estimar la fecha de finalización probable del hito.
- **Detección de Desviación de Presupuesto:** Si el "burn rate" de costo de personal proyectado cruza la línea de tendencia de ingresos pactados en el contrato del cliente, el sistema gatilla alertas en tiempo real.
- **Alertas Proactivas (Early Warning):** Alertas enviadas de forma instantánea al canal de Slack, Microsoft Teams o canal push móvil del Project Manager, notificando: *"ALERTA SLA: El proyecto 'Alfa' tiene un 87% de probabilidad de quiebre de SLA financiero en el Sprint 3 debido al aumento del 22% en horas de Testing QA no planificadas. Margen proyectado caerá de 35% a 12%."*

---

## 3. ARQUITECTURA DE DISEÑO UI/UX, DESIGN SYSTEM Y LANDING PAGE PÚBLICA

### 3.1 Arquitectura del Frontend y Design System (Sitio Completo)

#### Estrategia del Design System (Cosmic Slate Dark Theme)
La plataforma implementa una interfaz minimalista, sobria, elegante y ultra-rápida basada en:
- **CSS Framework:** Tailwind CSS v4 para compilación instantánea y tokens optimizados.
- **Interactive Foundations:** Radix UI para componentes accesibles sin estilo predefinido.
- **Animations:** Motion (Framer Motion) para micro-transiciones suaves de estado.
- **White-Labeling Dinámico (VIP):** Si el Tenant autenticado tiene habilitado White-Labeling, se inyecta en caliente un mapa de tokens CSS personalizados desde la base de datos al elemento raíz `<html>` mediante variables de CSS CSS Variables de Tailwind:

```css
:root {
  --color-primary: #0f172a; /* Slate 900 por defecto */
  --color-accent: #06b6d4;  /* Cyan 500 por defecto */
  --font-display: 'Space Grotesk', sans-serif;
}
```

#### SPA (Single Page Application) vs. Landing Page (Separación Arquitectónica)
Para equilibrar los requisitos de experiencia hiper-interactiva del backend operativo con la optimización extrema para motores de búsqueda (SEO) y velocidad de carga de la Landing, la arquitectura del frontend se divide en:
1. **La Landing Page Pública (Server-Side Rendered / Static):** Una experiencia enfocada puramente en la velocidad de carga (Puntajes Lighthouse > 98/100) y optimización SEO, estructurada con recursos SSG estáticos e interactivos ligeros (ROI Calculator).
2. **La App Operativa (SPA / Dynamic Dashboard):** Una consola interactiva montada bajo la ruta `/app`, protegida por guards de autenticación JWT. Utiliza **Zustand** para la gestión de estado ultra-rápido, evitando re-renders innecesarios en el tablero Kanban interactivo, y **TanStack Query** para la sincronización de caché de red y refetching asíncrono.

---

### 3.2 Estructura de la Landing Page de Publicidad Inicial

La Landing Page actúa como el principal imán de captura de leads empresariales mediante un flujo de Onboarding automatizado **Product-Led Growth (PLG)**.

#### Componentes Clave de la Landing Page
- **Hero Section:** Mensaje centralizado de impacto: *"La única plataforma de proyectos que transforma las horas de tus desarrolladores en balance financiero en tiempo real. Deja de perder dinero con herramientas de tickets del siglo pasado."*
- **ROI Calculator Interactivo:** El visitante ingresa el tamaño de su equipo de ingeniería, su tarifa de cobro por hora promedio, y las estimaciones de horas mal registradas al mes. El componente muestra en tiempo real el dinero que la empresa pierde mensualmente y proyecta la recuperación de margen usando Converge.
- **Pricing Matrix Transparente:** Muestra detalladamente los tiers comercializados, enfatizando la política de **"External Client Workspace Gratuito"** (sin costo por asientos para clientes del tier VIP).
- **Interactive Onboarding Pipeline (PLG):** Cuando un CTO/Gerente decide probar el sistema:
  1. Rellena el formulario de Registro Rápido.
  2. Un pipeline automatizado crea el inquilino en caliente (Simulado o real).
  3. Despliega un modal interactivo que muestra en vivo la inicialización del Tenant, simulando la creación de esquemas, inyección de tokens de API y aprovisionamiento de recursos.
  4. Redirecciona de forma instantánea al usuario al entorno de pruebas pre-poblado con datos interactivos de ejemplo.

---

## 4. ESTRATEGIA DE MONETIZACIÓN, MODELO DE PRECIOS Y RECURSOS VIP

### 4.1 Arquitectura de Facturación por Uso y Tiers de Acceso (Metering)

El SaaS moderno demanda modelos de precios transparentes indexados al consumo real de la plataforma. Diseñamos un **Motor de Metering (Medición)** basado en eventos:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                      OPERACIONES DENTRO DEL SAAS                        │
│   (Webhooks procesados, consultas de IA predictiva, gigabytes de logs)  │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    CAPTURA DE EVENTOS DE METRICAS                       │
│    Un agente de telemetría captura la métrica y emite un evento         │
│    estructurado JSON: 'usage.event' con tenant_id y resource_metric     │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                   INGESTA EN COLA DE EVENTOS DE METERING                │
│    Evento encolado en cola Redis Streams o Kafka para consistencia      │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                 MOTOR DE AGREGACIÓN DE CONSUMO (WORKER)                 │
│    Suma consumo por ventana horaria y escribe en TimescaleDB (Meters)   │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│              SINCRONIZACIÓN CON STRIPE BILLING / OPENMETER              │
│    Sincroniza el contador de uso para facturar de manera precisa al     │
│    finalizar el ciclo de facturación mensual del inquilino              │
└─────────────────────────────────────────────────────────────────────────┘
```

---

### 4.2 Definición de Tiers y Valores de Acceso a Recursos VIP

#### Matriz de Tiers y Límites Técnicos

| Feature / Recurso | Plan Starter ($49 USD/Mes) | Plan Enterprise ($149 USD/Mes) | Plan VIP Custom Dedicated ($1,499+ USD/Mes) |
| :--- | :--- | :--- | :--- |
| **Aislamiento de Datos** | Lógico Compartido (Postgres RLS) | Lógico Compartido (Postgres RLS) | **Aislamiento Físico Dedicado** (BD dedicada). |
| **Límite de Usuarios Internos**| Hasta 15 desarrolladores. | Hasta 100 desarrolladores. | **Ilimitado / Basado en Cómputo**. |
| **Usuarios Clientes Externos**| Ilimitados (Acceso lectura gratis). | Ilimitados (Acceso lectura gratis). | **Ilimitados (Acceso lectura/firma gratis)**. |
| **Git Webhooks / Automatización**| 500 llamadas/mes. | 10,000 llamadas/mes. | **Ilimitado (Workers dedicados exclusivos)**. |
| **Consultas de SLA Predictivo** | Deshabilitado. | 50 análisis predictivos/mes. | **Análisis Proactivo Continuo en Tiempo Real**. |
| **Ledger de Auditoría SOC2** | Retención de 30 días. | Retención de 1 año. | **Retención de 7 Años inmutable WORM**. |
| **SLA de Disponibilidad** | 99.0% (Best Effort). | 99.9% (Respuesta en 12h). | **99.99% (Acuerdo firmado penalizado, soporte 24/7/365 en menos de 15min)**. |
| **Ejecución de AI Engine** | Shared Nodes (Con cola de espera). | Prioridad Standard. | **Infraestructura Dedicada Prioritaria (Zero Noisy Neighbor)**. |

---

## 5. DISEÑO DE ARQUITECTURA TÉCNICA (PATRONES AVANZADOS)

### 5.1 Arquitectura de Software y Domain-Driven Design (DDD)

El sistema se divide en **Contextos Acotados (Bounded Contexts)** autónomos, organizados bajo una estructura de **Arquitectura Hexagonal (Puertos y Adaptadores)** para proteger la lógica del negocio de acoplamientos tecnológicos:

```
┌────────────────────────────────────────────────────────────────────────────────┐
│                           BOUNDED CONTEXTS DEL SISTEMA                         │
│                                                                                │
│  ┌───────────────────────┐   ┌───────────────────────┐   ┌──────────────────┐  │
│  │   Tenant Management   │   │  Identity & Access    │   │Project Execution │  │
│  │   (Aprovisionamiento) │   │  (SAML/OIDC/MFA/RBAC) │   │ (Kanban/Sprints) │  │
│  └───────────────────────┘   └───────────────────────┘   └──────────────────┘  │
│                                                                                │
│  ┌───────────────────────┐   ┌───────────────────────┐   ┌──────────────────┐  │
│  │   Financial Engine    │   │   Billing & Metering  │   │  Predictive SLA  │  │
│  │  (Cost/Margin Tracker)│   │ (Stripe/Usage Tracker)│   │  (Montecarlo AI) │  │
│  └───────────────────────┘   └───────────────────────┘   └──────────────────┘  │
└────────────────────────────────────────────────────────────────────────────────┘
```

#### Análisis Crítico de CQRS y Event Sourcing
- **Event Sourcing:** Se **descarta** para el estado de las tareas operativas cotidianas (cambios de nombre, descripción de tickets) por agregar una complejidad accidental excesiva a nivel de consistencia eventual y depuración. Sin embargo, se **aplica estrictamente en el Módulo Financiero (Ledger)** y en el de **Metering**: cada entrada de tiempo y evento de consumo de recursos VIP se escribe de forma inmutable como un Evento en la base de datos (AuditTrail/TimescaleDB), garantizando que los balances financieros se puedan recalcular con precisión forense desde el origen del tiempo.
- **CQRS (Command Query Responsibility Segregation):** Se **implementa de forma pragmática**. El backend utiliza una capa de lecturas optimizada mediante vistas materializadas de Postgres o cachés agregados en Redis para alimentar los dashboards de alto rendimiento financiero (Read Model), mientras que las escrituras (Command Model) atraviesan validaciones rígidas de DDD en el backend core.

---

### 5.2 Arquitectura Orientada a Eventos (EDA) y Resiliencia

#### Análisis del Message Broker para Entornos Híbridos
Evaluamos 4 opciones de mensajería con foco en escalabilidad y consistencia:
1. **Kafka:** Excelente para streams masivos de telemetría de metering. Trade-off: Sobrecarga extrema de configuración y consumo de recursos (Zookeeper/KRaft, JVM), inviable para un desarrollo local rápido en Docker Compose con recursos de RAM acotados.
2. **NATS:** Extremadamente rápido, ligero y fácil de operar. Trade-off: Soporte de persistencia a través de JetStream un poco más complejo de configurar que otras opciones corporativas estándar.
3. **RabbitMQ (Seleccionado):** Excelente soporte para colas AMQP estructuradas, enrutamiento complejo mediante exchanges avanzados, garantía estricta de entrega de mensajes (Acknowledgment) y alta resiliencia empresarial. Consumo moderado de recursos y completamente funcional tanto en desarrollo local como listo para producción en Kubernetes.
4. **Redis Streams:** Muy ligero y rápido. Excelente para flujos simples dentro de la aplicación. Se utiliza como broker secundario rápido de telemetría en memoria.

#### Patrones de Resiliencia Distribuidos Implementados
- **Transactional Outbox Pattern:** Para evitar inconsistencias de doble escritura (ej: escribir una tarea en la BD y fallar al enviar el evento a RabbitMQ para calcular el costo), el backend realiza ambas escrituras dentro de una única transacción SQL en la base de datos del Tenant: la tarea se actualiza y un registro con el mensaje del evento se guarda en una tabla `outbox_events`. Un worker en segundo plano (Outbox Poller/Debezium CDC) lee de forma constante esta tabla y publica los mensajes en RabbitMQ garantizando entrega **at-least-once**.
- **Saga Pattern (Orquestación de Cobros y Aprovisionamiento VIP):** El flujo de aprovisionamiento de un cliente VIP involucra múltiples servicios distribuidos: Cobro en Stripe -> Creación de la BD dedicada en Postgres -> Inicialización de esquemas -> Despliegue de workers dedicados -> Envío de email de bienvenida. Si el despliegue del worker falla, un orquestador ejecuta los pasos de compensación revertiendo la creación de la BD y reembolsando el cobro en Stripe de manera asíncrona.
- **Idempotencia de Consumo (Crucial para FinOps):** Cada mensaje despachado a la cola contiene un identificador único global `event_id` (UUIDv7 estructurado por tiempo). Los consumidores de eventos financieros verifican contra una tabla centralizada de deduplicación antes de procesar el cálculo. Si el `event_id` ya fue procesado, el mensaje se descarta inmediatamente, previniendo duplicados catastróficos en las facturas y saldos de los clientes.

---

## 6. STACK TECNOLÓGICO SELECCIONADO Y MATRIZ DE DECISIÓN

| Componente | Opción Seleccionada | Ventajas Competitivas | Alternativas Descartadas |
| :--- | :--- | :--- | :--- |
| **Backend Core** | **NestJS / TypeScript (v10+)** | Tipado fuerte, excelente soporte para arquitectura hexagonal, inyección de dependencias modular y compatibilidad nativa con TypeORM / Drizzle. | FastAPI (Python: carece de estructuras de inyección sólidas de nivel empresarial), Go (Estructura de paquetes verbosa y lenta para desarrollo iterativo de un equipo mediano). |
| **Frontend Platform** | **Next.js (v14+ App Router)** | Permite combinar la Landing Page ultrarrápida (SSG/ISR para SEO óptimo) y el Dashboard dinámico interconectado `/app` (SPA) en un único repositorio con un solo lenguaje. | React SPA puro (Terrible para SEO y tiempo de carga de landing), Nuxt.js (Vue: menor adopción de mercado en el ecosistema B2B Enterprise). |
| **Base de Datos Relacional**| **PostgreSQL + TimescaleDB** | Robustez relacional ACID garantizada para contratos y proyectos, combinada con capacidades óptimas de almacenamiento de series de tiempo para métricas de Metering e histórico de logs mediante hyper-tablas eficientes. | MongoDB (Inviable para datos financieros complejos con relaciones estrictas), MySQL (Carece de soporte avanzado de RLS nativo y tipos de datos JSON complejos de grado Postgres). |
| **Caché y Broker de CPU** | **Redis (v7+)** | Latencias sub-milisegundo para cachés L2, sesiones de usuario de alta velocidad y colas de telemetría internas ligeras. | Memcached (Limitado a simples claves-valor, sin estructuras complejas o persistencia). |
| **Motor de Búsqueda** | **OpenSearch** | Motor enterprise para búsqueda difusa ultrarrápida de tickets e indexación masiva de logs de auditoría SOC2 con seguridad granular integrada. | Algolia (SaaS de costo exorbitante e inviable para logs locales), Postgres Text Search (Lento para millones de registros de texto completo). |
| **Object Storage** | **AWS S3 / MinIO** | Cumplimiento del estándar WORM API. Permite almacenar evidencias de auditoría y contratos de forma segura y consistente. | Servidor de archivos tradicional (Problemas de escalabilidad y falta de redundancia ante desastres). |

---

## 7. DIAGRAMAS ARQUITECTÓNICOS COMO CÓDIGO (MERMAID)

### 7.1 Diagrama C4 - Contexto del Sistema

Este diagrama muestra los actores que interactúan con la plataforma SaaS y los sistemas externos con los que se conecta para operar.

```mermaid
graph TD
    %% Actors
    Dev[Developer / Engineer]
    PM[Project Manager / PO]
    Client[Client / External Auditor]
    
    %% Main System
    SaaS[IT PM & FinOps Platform]
    
    %% External Systems
    Git[Git Provider: GitHub / GitLab]
    Stripe[Stripe Billing Gateway]
    IdP[Enterprise Identity Provider: SAML/OIDC]
    
    %% Relationships
    Dev -->|1. Commits, pushes code, registers time via IDE| Git
    Dev -->|2. Web interaction with boards & tasks| SaaS
    PM -->|3. Controls budgets, schedules, SLA metrics| SaaS
    Client -->|4. Checks project progress, signs contracts gratis| SaaS
    
    Git -->|5. Sends real-time Webhook events| SaaS
    SaaS -->|6. Provisions billing subscriptions, meters consumption| Stripe
    SaaS -->|7. Resolves authentication metadata & SSO tickets| IdP
    
    style SaaS fill:#0ea5e9,stroke:#0284c7,stroke-width:3px,color:#fff
    style Dev fill:#1e293b,stroke:#0f172a,color:#fff
    style PM fill:#1e293b,stroke:#0f172a,color:#fff
    style Client fill:#1e293b,stroke:#0f172a,color:#fff
```

---

### 7.2 Diagrama C4 - Contenedores

Este diagrama desglosa el sistema SaaS en sus componentes lógicos de infraestructura, exponiendo el aislamiento de datos y de procesamiento.

```mermaid
graph TD
    %% Entrance
    User([Browser / Client IDE]) -->|HTTPS / TLS 1.3| Gateway[API Gateway & Reverse Proxy: Nginx/Traefik]
    
    %% Gateways to Frontend / Backend
    Gateway -->|Ruta: /| Landing[Frontend: Landing Page & ROI Calculator - Next.js SSG]
    Gateway -->|Ruta: /app| AppSPA[Frontend App: Interactive Dashboard - Next.js SPA]
    Gateway -->|Ruta: /api/*| Backend[Backend Core: NestJS Application Services]
    
    %% Queue & Workers
    Backend -->|Outbox Events| MQ[Message Broker: RabbitMQ]
    MQ -->|Dispatch Events| PMWorker[Worker Node: Time Tracking & FinOps Engine]
    MQ -->|Heavy calculations| VIPWorker[Exclusive VIP Worker Cluster]
    
    %% Storage tier
    Backend & PMWorker -->|Query & Write| Cache[(Distributed Cache L2: Redis)]
    
    %% Tenant Isolation Databases
    PMWorker -->|Write standard tenants| CentralDB[(Postgres Shared DB: Row-Level Security RLS)]
    VIPWorker -->|Write dedicated tenants| VIPDB[(Postgres Dedicated Database VIP Instance)]
    
    %% Telemetry & Logs
    Backend -->|Ingest logs / audit| AuditStorage[(Object Storage WORM: AWS S3 / MinIO)]
    
    style Gateway fill:#64748b,stroke:#475569,color:#fff
    style CentralDB fill:#0284c7,stroke:#0369a1,color:#fff
    style VIPDB fill:#16a34a,stroke:#15803d,color:#fff,stroke-width:3px
    style VIPWorker fill:#16a34a,stroke:#15803d,color:#fff,stroke-width:1px
    style AuditStorage fill:#d97706,stroke:#b45309,color:#fff
```

---

### 7.3 Diagrama de Entidad-Relación (ERD) - Core de Datos

El siguiente modelo de datos relacional define las restricciones necesarias para garantizar el aislamiento físico y lógico, así como el seguimiento de la telemetría FinOps.

```mermaid
erDiagram
    TENANTS {
        uuid id PK
        varchar name
        varchar subdomain UNIQUE
        varchar tier_level "starter | enterprise | vip"
        varchar connection_string "Crypted (null for shared)"
        timestamp created_at
    }

    USERS {
        uuid id PK
        uuid tenant_id FK
        varchar email
        varchar password_hash
        varchar sso_provider_id
        varchar first_name
        varchar last_name
        boolean mfa_enabled
        timestamp created_at
    }

    ROLES_PERMISSIONS {
        uuid id PK
        uuid user_id FK
        varchar role "SuperAdmin | TenantAdmin | ProjectManager | Developer | QA | Client | Auditor"
        jsonb permissions_matrix
    }

    PROJECTS {
        uuid id PK
        uuid tenant_id FK
        varchar name
        varchar billing_type "fixed_price | time_and_materials"
        decimal budget_allocated
        decimal external_sla_revenue
        boolean client_visible
        timestamp created_at
    }

    TASKS {
        uuid id PK
        uuid project_id FK
        varchar title
        varchar status "backlog | active | in_qa | closed"
        uuid assignee_id FK
        timestamp created_at
    }

    TIME_LOGS {
        uuid id PK
        uuid task_id FK
        uuid user_id FK
        decimal hours_logged
        varchar source "manual | git_webhook | ide"
        timestamp recorded_at
    }

    FINANCIAL_CONTRACTS {
        uuid id PK
        uuid project_id FK
        uuid tenant_id FK
        decimal default_role_hourly_rate
        decimal internal_cost_rate
        timestamp effective_from
    }

    AUDIT_LOG_LEDGER {
        uuid id PK
        uuid tenant_id FK
        uuid user_id FK
        varchar action
        jsonb payload_hash
        varchar previous_record_hash
        varchar signature
        timestamp created_at
    }

    USAGE_METERS {
        uuid id PK
        uuid tenant_id FK
        varchar metric_name "api_calls | db_writes | ai_requests | audit_retention"
        bigint units_consumed
        timestamp recorded_at
    }

    TENANTS ||--o{ USERS : "has"
    TENANTS ||--o{ PROJECTS : "owns"
    TENANTS ||--o{ FINANCIAL_CONTRACTS : "governs"
    TENANTS ||--o{ AUDIT_LOG_LEDGER : "audits"
    TENANTS ||--o{ USAGE_METERS : "meters"
    
    USERS ||--|| ROLES_PERMISSIONS : "assigned"
    USERS ||--o{ TIME_LOGS : "logs"
    
    PROJECTS ||--o{ TASKS : "contains"
    PROJECTS ||--o| FINANCIAL_CONTRACTS : "defines"
    
    TASKS ||--o{ TIME_LOGS : "receives"
    TASKS ||--o{ USERS : "assigned_to"
```

---

## 8. INFRAESTRUCTURA DE DESPLIEGUE Y ESTRATEGIA CLOUD-NATIVE

### 8.1 Docker Compose de Desarrollo-Local (Fully Functional)

Este archivo configura la base de datos relacional Postgres con soporte para RLS y series de tiempo, el broker RabbitMQ con sus exchanges listos, una instancia de almacenamiento en caché Redis, y proxies para simular el direccionamiento y routing dinámico de subdominios.

```yaml
version: '3.8'

networks:
  frontend-net:
    driver: bridge
  backend-net:
    driver: bridge
  data-net:
    driver: bridge

volumes:
  postgres_shared_data:
    driver: local
  redis_data:
    driver: local
  rabbitmq_data:
    driver: local
  minio_data:
    driver: local

services:
  # REVERSE PROXY / API GATEWAY & ROUTER SIMULATION
  api-gateway:
    image: nginx:alpine
    container_name: converge-api-gateway
    ports:
      - "3000:3000"
    volumes:
      - ./infra/nginx.conf:/etc/nginx/nginx.conf:ro
    networks:
      - frontend-net
      - backend-net
    depends_on:
      backend-service:
        condition: service_healthy
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 256M

  # CENTRAL SHARED DATABASE WITH TIMESCALEDB ENGINE
  postgres-shared:
    image: timescale/timescaledb:latest-pg15
    container_name: converge-postgres-shared
    environment:
      POSTGRES_USER: converge_admin
      POSTGRES_PASSWORD: SecretSuperSecurePassword2026
      POSTGRES_DB: converge_shared_db
    ports:
      - "5432:5432"
    volumes:
      - postgres_shared_data:/var/lib/postgresql/data
    networks:
      - data-net
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U converge_admin -d converge_shared_db"]
      interval: 10s
      timeout: 5s
      retries: 5
    deploy:
      resources:
        limits:
          cpus: '1.0'
          memory: 1024M

  # HIGH SPEED DISTRIBUTED CACHE (REDIS)
  redis-cache:
    image: redis:7.2-alpine
    container_name: converge-redis-cache
    command: redis-server --appendonly yes --requirepass StrongRedisPassword2026
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    networks:
      - data-net
    healthcheck:
      test: ["CMD", "redis-cli", "-a", "StrongRedisPassword2026", "ping"]
      interval: 5s
      timeout: 3s
      retries: 5
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M

  # MESSAGE BROKER (RABBITMQ)
  rabbitmq-broker:
    image: rabbitmq:3.12-management-alpine
    container_name: converge-rabbitmq-broker
    environment:
      RABBITMQ_DEFAULT_USER: converge_broker_admin
      RABBITMQ_DEFAULT_PASS: BrokerSecretSecurePassword2026
    ports:
      - "5672:5672"
      - "15672:15672" # Management UI
    volumes:
      - rabbitmq_data:/var/lib/rabbitmq
    networks:
      - data-net
      - backend-net
    healthcheck:
      test: ["CMD", "rabbitmq-diagnostics", "-q", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5
    deploy:
      resources:
        limits:
          cpus: '0.8'
          memory: 768M

  # OBJECT STORAGE WORM / SOC2 LEDGER (MINIO)
  minio-ledger:
    image: minio/minio:latest
    container_name: converge-minio-ledger
    command: server /data --console-address ":9001"
    environment:
      MINIO_ROOT_USER: converge_storage_admin
      MINIO_ROOT_PASSWORD: StorageSecretSecurePassword2026
    ports:
      - "9000:9000"
      - "9001:9001"
    volumes:
      - minio_data:/data
    networks:
      - data-net
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:9000/minio/health/live"]
      interval: 10s
      timeout: 5s
      retries: 5
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M

  # BACKEND SERVICE (NESTJS / EXPRESS SIMULATOR)
  backend-service:
    image: node:20-alpine
    container_name: converge-backend-service
    working_dir: /usr/src/app
    command: npm run dev
    environment:
      NODE_ENV: development
      PORT: 3000
      DATABASE_URL: postgres://converge_admin:SecretSuperSecurePassword2026@postgres-shared:5432/converge_shared_db
      REDIS_HOST: redis-cache
      REDIS_PORT: 6379
      REDIS_PASSWORD: StrongRedisPassword2026
      RABBITMQ_URL: amqp://converge_broker_admin:BrokerSecretSecurePassword2026@rabbitmq-broker:5672
      MINIO_ENDPOINT: minio-ledger
      MINIO_ACCESS_KEY: converge_storage_admin
      MINIO_SECRET_KEY: StorageSecretSecurePassword2026
    networks:
      - backend-net
      - data-net
    healthcheck:
      test: ["CMD", "wget", "--no-verbose", "--tries=1", "--spider", "http://localhost:3000/api/health"]
      interval: 15s
      timeout: 5s
      retries: 3
    depends_on:
      postgres-shared:
        condition: service_healthy
      redis-cache:
        condition: service_healthy
      rabbitmq-broker:
        condition: service_healthy
```

---

### 8.2 Plan de Migración y Arquitectura de Destino en Kubernetes

#### Mapeo de Componentes a Primitivas de Kubernetes
Para migrar el entorno a producción con alta disponibilidad geográfica y tolerancia a fallos cataclísmicos:
1. **API Gateway / Ingress Controller:** Se sustituye Nginx por **Kong Enterprise** o **Traefik Custom Ingress** con integraciones de plugins para descargas mTLS y rate-limiting dinámico por subdominio.
2. **Backend Core & Workers:** Se despliegan como un **Deployment** de Kubernetes sin estado (Stateless), con políticas de afinidad de nodos de cómputo.
3. **VIP Dedicated Workers:** Se orquestan mediante colas dinámicas usando **KEDA (Kubernetes Event-driven Autoscaling)**, escalando a cero si no hay eventos en tránsito en los canales de mensajería AMQP de los inquilinos VIP.
4. **Bases de Datos (Postgres & Redis):** Migrados de contenedores simples a operadores cloud administrados (**StatefulSets** orquestados por el operador **CloudNativePG** de PostgreSQL para backups PITR continuos hacia S3, o bases de datos de nube administradas como **Amazon RDS Aurora Multi-AZ / Cloud SQL**).

#### Aislamiento Físico de Clientes VIP en Kubernetes
Para garantizar que un cliente VIP no sufra interferencia ni riesgo de fuga de RAM o sobrecarga de red debido a otros inquilinos (Noisy Neighbor), se configuran políticas de orquestación física usando etiquetas, afinidades, y tolerancias:

```yaml
# vip-worker-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: converge-vip-worker-acme
  namespace: converge-prod
spec:
  replicas: 2
  template:
    metadata:
      labels:
        app: converge-vip-worker
        tenant: acme
        tier: vip
    spec:
      affinity:
        nodeAffinity:
          requiredDuringSchedulingIgnoredDuringExecution:
            nodeSelectorTerms:
            - matchExpressions:
              - key: topology.kubernetes.io/node-pool
                operator: In
                values:
                - vip-exclusive-nodes # Nodos físicos optimizados con CPU dedicada
      tolerations:
      - key: "vip-only"
        operator: "Equal"
        value: "true"
        effect: "NoSchedule" # Impide que pods estándar se desplieguen aquí
      containers:
      - name: worker
        image: converge-backend-worker:1.2.0
        resources:
          limits:
            cpu: "2000m"
            memory: "4Gi"
          requests:
            cpu: "1000m"
            memory: "2Gi"
```

#### Estrategia de Copias de Seguridad PITR y Disaster Recovery (DR)
- **PITR (Point-in-Time Recovery):** El operador de base de datos escribe continuamente los archivos WAL (Write-Ahead Logs) a un bucket de almacenamiento frío S3 de forma cifrada cada 60 segundos. Esto permite restaurar la base de datos a cualquier segundo exacto del pasado, minimizando la pérdida de datos ante un ransomware o error catastrófico.
- **RPO (Recovery Point Objective):** Menor a 5 minutos para transacciones financieras y de PM.
- **RTO (Recovery Time Objective):** Menor a 15 minutos en escenario multizona mediante redireccionamiento de DNS dinámico por fallover automatizado de Route53/Cloudflare hacia regiones secundarias activas-pasivas.

---

## 9. ESTRATEGIA DE CACHÉ MULTINIVEL Y RENDIMIENTO

Para reducir los tiempos de respuesta del sistema y optimizar costos de consulta a la base de datos se implementa una topología de caché estructurada en dos niveles:

```
┌────────────────────────────────────────────────────────┐
│               NIVEL 1: MEMORIA DE LA APP               │
│  En-memoria local en la instancia Node.js (LRU Cache)  │
│  TTL: 30 segundos (Rápido, 0 latencia de red).         │
│  Contenido: Feature Flags y Metadata de Tenant.        │
└──────────────────────────┬─────────────────────────────┘
                           │ (Si expira / Miss)
                           ▼
┌────────────────────────────────────────────────────────┐
│               NIVEL 2: CACHÉ DISTRIBUIDA               │
│  Redis Cluster con replicación activa-pasiva.          │
│  TTL: 1 hora a 1 día (Latencia < 2ms).                 │
│  Contenido: Sesiones de usuario, Matrices RBAC,        │
│  dashboards financieros agregados de PM.               │
└──────────────────────────┬─────────────────────────────┘
                           │ (Si expira / Miss)
                           ▼
┌────────────────────────────────────────────────────────┐
│                 CAPA DE PERSISTENCIA DB                │
│  PostgreSQL / TimescaleDB                              │
└────────────────────────────────────────────────────────┘
```

#### Mitigación de Vulnerabilidades de Caché
1. **Cache Stampede (Consulta Concurrente Masiva tras Expiración):** Resuelto mediante el uso de **Muted Locks / Mutex Semaphores** distribuidos usando Redlock en Redis. Si la caché de un reporte financiero masivo expira, solo la primera llamada HTTP adquiere el bloqueo para consultar la base de datos y reconstruir la caché; las demás llamadas se suspenden por milisegundos y leen el valor fresco recién calculado.
2. **Cache Avalanche (Expiración simultánea de millones de claves):** Se implementa una **entropía de expiración aleatoria (Jitter)** para todos los TTLs. Al guardar un elemento, el backend calcula el TTL de forma dinámica: `TTL = Base_TTL + Random_Range(-300s, 300s)`, evitando descargas en masa sobre la base de datos en intervalos recurrentes.

#### Estrategia de Invalidación de Caché de Tenant
La invalidación de caché está completamente acoplada al ciclo de vida de los eventos de negocio:
- Cuando el Tenant Admin modifica una matriz de permisos, el backend emite un evento `tenant.permissions.updated`.
- Los suscriptores de caché consumen este evento y purgan de forma instantánea el patrón de claves en Redis: `DEL tenant:permissions:tenant_id:*`, obligando a los microservicios a reconstruir los permisos en el próximo request sin esperar a que finalice el TTL.

---

## 10. INGENIERÍA DE OBSERVABILIDAD Y TELEMETRÍA CONTEMPORÁNEA

Configuramos una solución nativa basada en los estándares globales de la industria para auditoría y diagnóstico de alta performance:

```
              ┌─────────────────────────────────────────────────┐
              │                  OPEN-TELEMETRY                 │
              │   Inyectado a nivel de SDK en Node.js y React   │
              └────────────────────────┬────────────────────────┘
                                       │
            ┌──────────────────────────┼──────────────────────────┐
            │                          │                          │
            ▼                          ▼                          ▼
┌───────────────────────┐  ┌───────────────────────┐  ┌───────────────────────┐
│     PROMETHEUS        │  │         LOKI          │  │         TEMPO         │
│   (Metrics Ingest)    │  │     (Log Aggreg)      │  │    (Distrib Trace)    │
│  Operaciones/segundo, │  │ Logs estructurados    │  │ Trazabilidad de red  │
│  CPU, memoria, logs   │  │ JSON indexando ID de  │  │ HTTP, RabbitMQ y DB   │
│  de queries SQL       │  │ Tenant, User, Tier.   │  │ con W3C Traceparent.  │
└───────────────────────┘  └───────────────────────┘  └───────────────────────┘
```

#### Inyección de Middleware de Correlación (Traceparent W3C)
Para trazar una solicitud desde que el usuario hace click en la UI de React hasta que el worker financiero procesa el cambio de base de datos se inyecta la cabecera `traceparent` siguiendo el estándar oficial del W3C:

```typescript
// tracing.middleware.ts
import { Request, Response, NextFunction } from 'express';
import { context, propagation } from '@opentelemetry/api';

export function traceCorrelationMiddleware(req: Request, res: Response, next: NextFunction) {
  // Extrae el contexto traceparent existente de las cabeceras HTTP si viene del frontend
  const activeContext = propagation.extract(context.active(), req.headers);
  
  context.with(activeContext, () => {
    // Los logs estructurados inyectarán automáticamente el trace_id actual en cada mensaje
    const currentSpan = req.headers['traceparent'] || 'new-trace-id';
    res.setHeader('X-Trace-Id', currentSpan.toString());
    next();
  });
}
```

---

## 11. SEGURIDAD AVANZADA (HARDENING & DEVSECOPS)

### 11.1 OWASP Top 10 y Defensa en Profundidad
1. **Inyección SQL:** Bloqueado por completo al exigir el uso exclusivo del query-builder tipado y parametrizado de Drizzle ORM. Se prohíbe el uso de interpolación de cadenas de texto crudas en sentencias SQL.
2. **Exposición de Datos Sensibles (Cryptographic Failures):** Los tokens de API de los desarrolladores e integraciones se almacenan cifrados con algoritmo AES-256-GCM utilizando una clave secreta (Data Encryption Key - DEK) rotada anualmente. Las contraseñas de usuarios utilizan el algoritmo de hash adaptativo **Argon2id**.
3. **Control de Acceso Quebrado (Broken Object Level Authorization - BOLA):** Resuelto mediante interceptores globales de NestJS que validan la propiedad de cada recurso en la base de datos contra el `tenant_id` y el `user_id` decodificados del JWT en cada transacción.

### 11.2 Rate Limiting Avanzado por Tier (Rate-Limiter Context-Aware)
El sistema utiliza un middleware interconectado con Redis para calcular cuotas dinámicas según el tipo de cliente autenticado:
- **IP No Autenticada (Público):** 60 peticiones por minuto.
- **Tenant Starter:** 1,000 peticiones por hora por usuario.
- **Tenant Enterprise:** 10,000 peticiones por hora por usuario.
- **Tenant VIP:** 100,000 peticiones por hora con prioridad en la cola de enrutamiento (Zero Throttling ante picos repentinos de tráfico de integraciones ERP).

---

## 12. ESTRUCTURA DE CÓDIGO (MONOREPO)

Para facilitar el desarrollo concurrente y la reutilización de código entre el frontend, backend y workers de telemetría, se define un Monorepo corporativo basado en **Turborepo**:

```
/
├── .github/                     # Pipelines de CI/CD (GitHub Actions)
│   ├── workflows/
│   │   ├── ci-backend.yml       # Ejecuta linter, tests unitarios, y escaneo Snyk
│   │   └── cd-kubernetes.yml    # Compilación de imágenes Docker y despliegue helm
├── apps/                        # Aplicaciones desplegables de manera independiente
│   ├── landing-page/            # Landing page pública de conversión (Next.js SSG)
│   ├── app-dashboard/           # Panel interactivo SPA (Next.js SPA React)
│   ├── backend-core/            # NestJS API Gateway & Servicios de Dominio
│   └── event-workers/           # Node.js Lightweight Workers (RabbitMQ Consumers)
├── packages/                    # Librerías compartidas con control de versiones
│   ├── design-system/           # Componentes UI de marca, botones, modals (React + Tailwind)
│   ├── ddd-core/                # Interfaces de DDD: Entidades, Value Objects, Puertos
│   ├── db-client/               # Cliente Drizzle configurado con pooling híbrido y RLS
│   ├── security-utils/          # Helpers de criptografía, JWT, rotación JWKS y validación HMAC
│   └── shared-types/            # DTOs comunes, esquemas de metering, y tipos de TypeScript
├── infra/                       # Infraestructura como código y archivos de despliegue
│   ├── docker-compose.yml       # Orquestador funcional para desarrollo local
│   ├── nginx.conf               # Configuración del reverse proxy local / Gateway
│   └── helm-charts/             # Archivos de empaquetamiento para despliegue en Kubernetes
├── package.json                 # Orquestación de dependencias del Monorepo
└── SAD.md                       # Documento de Arquitectura de Software (Este archivo)
```

---

## 13. ROADMAP DE INGENIERÍA, ESTIMACIONES Y FINOPS

### 13.1 Roadmap Evolutivo (Plan de Despliegue de 4 Fases)

```
FASE 1: MVP & CONVERSIÓN (Meses 1-2)
├─ Implementar Landing Page interactiva con Calculadora de ROI de alto impacto.
├─ Implementar Core PM Dinámico con Kanban básico y Time-Tracking lógico local.
└─ Docker Compose funcional con contenedores Postgres, Redis y Nginx listos.

FASE 2: MULTI-TENANCY & METERING (Meses 3-4)
├─ Implementar seguridad Row-Level Security (RLS) en Postgres compartido para Startups.
├─ Construir el motor de Metering asíncrono y la integración con Stripe Billing.
└─ Implementar Webhooks de Git interactivos para automatización Zero-Friction.

FASE 3: ISOLATION ENTERPRISE & VIP INFRA (Meses 5-6)
├─ Desplegar orquestador dinámico para aprovisionar Bases de Datos dedicadas VIP en caliente.
├─ Migrar infraestructura local a Kubernetes (EKS / GKE) con orquestación KEDA.
└─ Implementar colas prioritarias en RabbitMQ e inyectar workers de cómputo dedicados.

FASE 4: MULTI-REGION & AI PREDICTIVE (Meses 7-8)
├─ Lanzamiento del motor predictivo de SLA financiero (Simulaciones Montecarlo).
└─ Replicación de bases de datos activa-pasiva inter-región para resiliencia y DR.
```

---

### 13.2 Estimación FinOps y Tenant Cost Attribution

Para sostener una infraestructura base que atienda de forma segura a **100 Tenants mixtos** (85 Starter, 10 Enterprise, 5 VIP) con **5,000 usuarios concurrentes**, proyectamos el siguiente presupuesto de costos de infraestructura Cloud (AWS/GCP):

| Recurso Cloud | Cantidad / Configuración | Costo Unitario Estimado | Costo Mensual Total | Justificación Técnica |
| :--- | :--- | :--- | :--- | :--- |
| **Cómputo Kubernetes (EKS)** | 6 Instancias `m6i.xlarge` (4 vCPU, 16GB RAM) | $140 USD / Mes | $840 USD | Aloja el Gateway, APIs NestJS, Landing Next.js, y workers distribuidos estándar. |
| **Cómputo VIP Dedicado** | 5 Instancias `m6i.large` (Reservadas exclusivamente para hilos VIP) | $70 USD / Mes | $350 USD | Nodos reservados para Workers y procesamiento aislado de los 5 clientes VIP. |
| **Base de Datos Compartida** | Amazon RDS Postgres Multi-AZ (db.r6g.xlarge - 32GB RAM) | $350 USD / Mes | $350 USD | Base de datos ACID robusta con réplica pasiva automática para Startups y Enterprise. |
| **Bases de Datos VIP** | 5 Amazon RDS Postgres Dedicadas (db.t4g.medium - 4GB RAM) | $45 USD / Mes | $225 USD | Instancias físicas totalmente aisladas para los 5 clientes del plan VIP. |
| **Caché Distribuida** | ElastiCache Redis Cluster (2 Nodos t4g.medium) | $60 USD / Mes | $120 USD | Sesiones y almacenamiento de tokens dinámicos con conmutación por error. |
| **Mensajería (RabbitMQ)** | CloudAMQP Dedicado (Tier Standard) | $99 USD / Mes | $99 USD | Broker administrado de alta disponibilidad para transporte de outbox events. |
| **Almacenamiento de Auditoría**| Amazon S3 (2 TB Standard + Archivo de Retención Fría Glacier) | $0.023 / GB | $60 USD | Almacén WORM inmutable de contratos y logs de auditoría SOC2 a 7 años. |
| **Observabilidad Telemetría**| Grafana Cloud (Plan Pro - Métricas y Trazas) | $49 USD / base | $150 USD | Centralización de logs (Loki), métricas (Prometheus) y trazas de diagnóstico. |
| **TOTAL GENERAL INFRA** | | | **$2,194 USD / Mes**| **Excelente rentabilidad:** Con 100 Tenants que facturan en promedio $18,500 USD, el costo de infraestructura representa solo el 11.8% del ingreso mensual directo. |

#### Mecanismo de Tenant Cost Attribution (Imputación de Costo de Infraestructura)
Para calcular el margen neto real que genera cada cliente VIP, la plataforma inyecta de manera automática etiquetas de costo (`cost-allocation-tags`) en cada recurso dinámico provisto en la nube:
- Cada base de datos RDS dedicada se crea etiquetada con `TenantID: SpaceX` y `Tier: VIP`.
- El uso de CPU y memoria de los pods de workers dedicados en Kubernetes se reporta al sistema de facturación mediante **Kubecost**.
- Al final de cada mes, el Financial Engine consolida estos consumos y calcula la rentabilidad exacta del inquilino: `Margen = Ingreso_Stripe - Costo_Equipo_PM - Costo_Directo_Infraestructura`. Si el costo directo de nube supera el 20% de su tarifa plana, el sistema sugiere automáticamente al ejecutivo comercial una migración hacia un modelo de pago por uso premium personalizado.

---

### 13.3 Riesgos, Supuestos y Mitigaciones

1. **Riesgo 1: Consistencia Eventual Financiera Quebrada (Error de Double-Spending de Horas):**
   - *Gravedad:* Alta. Duplicar el registro de horas en un contrato por fallos en reintentos de red destruye la confianza empresarial.
   - *Mitigación:* Implementación rigurosa de claves de idempotencia en todos los endpoints financieros y procesamiento transaccional deduplicado en la tabla de base de datos Postgres del ledger mediante restricciones únicas basadas en UUIDv7.
2. **Riesgo 2: Pérdida de Aislamiento de Datos (Fuga de Información entre Inquilinos Compartidos):**
   - *Gravedad:* Crítica. Que una Startup vea tickets de otra Startup por un bug en las consultas SQL.
   - *Mitigación:* Validación exhaustiva de las políticas de Row-Level Security (RLS) en Postgres. Cada test automatizado de integración de base de datos se ejecuta simulando un rol sin privilegios para forzar el filtrado por `tenant_id` y certificar que la base de datos rechace consultas cruzadas.
3. **Riesgo 3: Desborde de Sockets de Conexiones por Clientes VIP Dinámicos (Noisy Neighbor Lógico):**
   - *Gravedad:* Media-Alta. Cientos de clientes VIP con bases de datos dedicadas colapsando el servidor de base de datos central.
   - *Mitigación:* Algoritmo inteligente de reciclaje y pooling de conexiones dinámicas. Uso estricto de **PgBouncer** como proxy de pooling frente a cada base de datos Postgres para reutilizar hilos del sistema operativo eficientemente.
4. **Riesgo 4: Fricción de Adopción de Webhooks Git por Desarrolladores:**
   - *Gravedad:* Media. Desarrolladores ignorando el formato de commit y registrando horas de forma manual tradicional, perdiendo el beneficio de velocidad.
   - *Mitigación:* Proporcionar plugins instalables de un solo click para VSCode, IntelliJ y herramientas CLI que autocompleten y sugieran el tagging de horas de forma automática de acuerdo a la rama git activa en el IDE del ingeniero.

---

## 14. EVALUACIÓN FINAL Y CONCLUSIÓN

Este Documento de Arquitectura de Software consolida una plataforma SaaS de alto rendimiento, diseñada no solo para solucionar la gestión de tareas de ingeniería, sino para unificar las operaciones de entrega de proyectos con la telemetría financiera FinOps corporativa. 

A través del uso estratégico de patrones probados de diseño distribuido (Transactional Outbox, Sagas, RLS multi-tenant, caches distribuidos) y una sólida separación arquitectónica (Next.js SSG para SEO y conversión, NestJS modular para microservicios operativos), este plano técnico garantiza la máxima escalabilidad operativa, seguridad hermética, control inteligente de costos, y un onboarding automatizado sin fricciones preparado para el crecimiento empresarial masivo.
