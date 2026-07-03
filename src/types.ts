/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TenantTier = 'starter' | 'enterprise' | 'vip';

export interface Tenant {
  id: string;
  name: string;
  subdomain: string;
  tier: TenantTier;
  createdAt: string;
}

export type RoleType = 'SuperAdmin' | 'TenantAdmin' | 'ProjectManager' | 'Developer' | 'QA' | 'Client' | 'Auditor';

export interface User {
  id: string;
  email: string;
  name: string;
  role: RoleType;
  hourlyRate: number; // Cost rate (what the team member costs)
  billingRate: number; // Billing rate (what we charge the client)
  avatar: string;
}

export interface Task {
  id: string;
  title: string;
  status: 'backlog' | 'active' | 'in_qa' | 'closed';
  assigneeId: string;
  projectId: string;
  createdAt: string;
}

export interface TimeLog {
  id: string;
  taskId: string;
  userId: string;
  hoursLogged: number;
  source: 'manual' | 'git_webhook' | 'ide';
  recordedAt: string;
  costImpact: number; // hours * user.hourlyRate
  revenueImpact: number; // hours * user.billingRate
}

export interface Project {
  id: string;
  name: string;
  billingType: 'fixed_price' | 'time_and_materials';
  allocatedBudget: number; // In currency (USD)
  slaRevenue: number; // Expected SLA contract value
  clientVisible: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  tenantId: string;
  userId: string;
  userName: string;
  userRole: string;
  action: string;
  payloadHash: string;
  previousRecordHash: string;
  signature: string;
  createdAt: string;
}

export interface UsageMeter {
  apiCalls: number;
  apiCallsLimit: number;
  dbQueries: number;
  dbQueriesLimit: number;
  aiRequests: number;
  aiRequestsLimit: number;
  auditRetentionDays: number;
}
