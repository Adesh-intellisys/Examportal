import { apiRequest } from './apiClient';

export type AdminExam = {
  id: number | string;
  code: string;
  name: string;
  active: boolean;
  modes: Array<'timed' | 'sectional'>;
  availability: 'always' | 'dateRange' | 'weekly';
  startDate: string;
  endDate: string;
  duration: number;
  totalMarks: number;
  negativeMarking: number;
};

export const getAdminExams = () => apiRequest<AdminExam[]>('/api/exams');
export const createAdminExam = (exam: Omit<AdminExam, 'id'>) => apiRequest<AdminExam>('/api/exams', { method: 'POST', body: JSON.stringify(exam) });
export const updateAdminExam = (id: AdminExam['id'], exam: Partial<AdminExam>) => apiRequest<AdminExam>(`/api/exams/${encodeURIComponent(String(id))}`, { method: 'PUT', body: JSON.stringify(exam) });
export const deleteAdminExam = (id: AdminExam['id']) => apiRequest<void>(`/api/exams/${encodeURIComponent(String(id))}`, { method: 'DELETE' });
