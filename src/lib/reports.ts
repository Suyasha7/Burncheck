import crypto from 'crypto';
import { CostBreakdown, WorkloadInput } from './cost-engine';

export interface SavedReport {
  id: string;
  createdAt: string;
  input: WorkloadInput;
  breakdown: CostBreakdown;
  email: string;
  company?: string;
  role?: string;
  spendBand?: string;
}

export type PublicReport = Omit<SavedReport, 'email' | 'company'>;

const globalForReports = globalThis as unknown as {
  __burncheckReports?: Map<string, SavedReport>;
};

const reportStore = globalForReports.__burncheckReports ?? new Map<string, SavedReport>();
globalForReports.__burncheckReports = reportStore;

export function saveReport(
  data: Omit<SavedReport, 'id' | 'createdAt'>
): SavedReport {
  const id = crypto.randomBytes(6).toString('hex');
  const report: SavedReport = {
    ...data,
    id,
    createdAt: new Date().toISOString(),
  };
  reportStore.set(id, report);
  return report;
}

export function getPublicReport(id: string): PublicReport | null {
  const report = reportStore.get(id);
  if (!report) return null;
  const { email: _email, company: _company, ...publicData } = report;
  return publicData;
}
