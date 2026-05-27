/**
 * @file types.ts
 * @description Global TypeScript definitions and interfaces for UraiNote application.
 * @module lib/types
 */

export type CategoryType = 'coding' | 'belajar' | 'istirahat' | 'meeting' | 'lainnya';

export interface Task {
  id: string;
  session_id: string;
  name: string;
  duration_minutes: number;
  start_time: string; // "HH:MM"
  end_time: string;   // "HH:MM", computed or assigned
  category: CategoryType;
  is_rest: boolean;
  order_index: number;
  notes?: string | null;
  is_completed?: boolean;
}

export interface UraiSession {
  id: string;
  title: string;
  brain_dump_text: string;
  session_date: string; // "YYYY-MM-DD"
  created_at: string;
  tasks?: Task[];
}

export interface DailyStat {
  user_id?: string;
  session_id: string;
  session_date: string;
  total_tasks: number;
  completed_tasks: number;
  completion_rate: number;
}

export interface SetupConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  googleClientId: string;
  geminiApiKey: string;
  isConfigured: boolean;
  geminiModel?: string;
}
