/**
 * Todo List App — Data Types
 * Design: Soft Planner
 */

export type Priority = "low" | "medium" | "high";
export type RecurringType = "none" | "daily" | "weekly" | "monthly" | "custom";

export interface RecurringConfig {
  type: RecurringType;
  /** For 'weekly': array of day numbers 0=Sun..6=Sat */
  daysOfWeek?: number[];
  /** For 'monthly': day of month 1-31 */
  dayOfMonth?: number;
  /** For 'custom': specific dates ISO strings */
  customDates?: string[];
  /** End date for recurrence */
  endDate?: string;
}

export interface Todo {
  id: string;
  title: string;
  description?: string;
  dueDate: string; // ISO date string YYYY-MM-DD
  dueTime?: string; // HH:mm
  completed: boolean;
  completedAt?: string;
  priority: Priority;
  category: string;
  tags: string[];
  recurring: RecurringConfig;
  /** Parent todo ID if this is a generated recurring instance */
  parentId?: string;
  notifyDiscord: boolean;
  notifiedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TodoFormData {
  title: string;
  description?: string;
  dueDate: string;
  dueTime?: string;
  priority: Priority;
  category: string;
  tags: string[];
  recurring: RecurringConfig;
  notifyDiscord: boolean;
}

export const DEFAULT_CATEGORIES = [
  "งานทั่วไป",
  "งานบ้าน",
  "การเงิน",
  "สุขภาพ",
  "การเรียน",
  "ธุรกิจ",
  "ส่วนตัว",
  "อื่นๆ",
];

export const CATEGORY_COLORS: Record<string, string> = {
  "งานทั่วไป": "bg-teal-100 text-teal-800 border-teal-200",
  "งานบ้าน": "bg-amber-100 text-amber-800 border-amber-200",
  "การเงิน": "bg-green-100 text-green-800 border-green-200",
  "สุขภาพ": "bg-rose-100 text-rose-800 border-rose-200",
  "การเรียน": "bg-blue-100 text-blue-800 border-blue-200",
  "ธุรกิจ": "bg-indigo-100 text-indigo-800 border-indigo-200",
  "ส่วนตัว": "bg-purple-100 text-purple-800 border-purple-200",
  "อื่นๆ": "bg-gray-100 text-gray-800 border-gray-200",
};

export const PRIORITY_CONFIG = {
  low: { label: "ต่ำ", color: "text-green-600", bg: "bg-green-50", dot: "bg-green-400" },
  medium: { label: "กลาง", color: "text-amber-600", bg: "bg-amber-50", dot: "bg-amber-400" },
  high: { label: "สูง", color: "text-rose-600", bg: "bg-rose-50", dot: "bg-rose-400" },
};
