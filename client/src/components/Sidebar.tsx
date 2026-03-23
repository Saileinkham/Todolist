/**
 * Sidebar — Left navigation panel
 * Design: Soft Planner — sage green sidebar, teal primary
 */

import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CalendarDays,
  LayoutDashboard,
  ListTodo,
  Settings,
  Bell,
  AlertTriangle,
  CheckCircle2,
  Database,
} from "lucide-react";
import { useTodo } from "@/contexts/TodoContext";
import { getOverdueTodos, getTodayTodos } from "@/lib/todoService";
import { useMemo } from "react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", icon: CalendarDays, label: "ปฏิทิน" },
  { href: "/tasks", icon: ListTodo, label: "งานทั้งหมด" },
  { href: "/summary", icon: LayoutDashboard, label: "สรุปงาน" },
  { href: "/settings", icon: Settings, label: "ตั้งค่า" },
];

export default function Sidebar() {
  const [location] = useLocation();
  const { todos, isFirebase, sendOverdueAlert } = useTodo();

  const overdue = useMemo(() => getOverdueTodos(todos), [todos]);
  const todayTasks = useMemo(() => getTodayTodos(todos), [todos]);
  const todayPending = todayTasks.filter((t) => !t.completed);

  return (
    <aside className="w-56 shrink-0 flex flex-col bg-gradient-to-b from-teal-50 to-sage-50 border-r border-teal-100 h-full">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-teal-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-teal-600 flex items-center justify-center">
            <CheckCircle2 className="w-4.5 h-4.5 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-teal-900 leading-tight">Todo List</h1>
            <p className="text-[10px] text-teal-600">จัดการงานของคุณ</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const isActive = location === href;
          return (
            <Link key={href} href={href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                  isActive
                    ? "bg-teal-600 text-white shadow-sm"
                    : "text-teal-800 hover:bg-teal-100"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {label}
                {label === "งานทั้งหมด" && overdue.length > 0 && (
                  <Badge className="ml-auto bg-rose-500 text-white text-[10px] px-1.5 py-0 h-4">
                    {overdue.length}
                  </Badge>
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Quick stats */}
      <div className="px-4 py-3 mx-3 mb-3 bg-white/70 rounded-xl border border-teal-100 space-y-2">
        <p className="text-[10px] font-semibold text-teal-700 uppercase tracking-wide">วันนี้</p>
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-600">งานที่รอ</span>
          <span className="text-xs font-bold text-amber-600">{todayPending.length}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-600">งานค้าง</span>
          <span className={cn("text-xs font-bold", overdue.length > 0 ? "text-rose-600" : "text-gray-400")}>
            {overdue.length}
          </span>
        </div>
      </div>

      {/* Discord alert button */}
      {overdue.length > 0 && (
        <div className="px-3 mb-3">
          <Button
            size="sm"
            variant="outline"
            className="w-full border-rose-200 text-rose-700 hover:bg-rose-50 gap-1.5 text-xs"
            onClick={sendOverdueAlert}
          >
            <Bell className="w-3.5 h-3.5" />
            แจ้งเตือนงานค้าง ({overdue.length})
          </Button>
        </div>
      )}

      {/* Firebase status */}
      <div className="px-4 py-3 border-t border-teal-100">
        <div className="flex items-center gap-2">
          <Database className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-[10px] text-gray-500">
            {isFirebase ? (
              <span className="text-teal-600 font-medium">Firebase เชื่อมต่อแล้ว</span>
            ) : (
              <span className="text-amber-600">โหมดออฟไลน์</span>
            )}
          </span>
        </div>
      </div>
    </aside>
  );
}
