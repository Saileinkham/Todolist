/**
 * MobileNav — Bottom tab bar for mobile
 * Design: Soft Planner
 */

import { Link, useLocation } from "wouter";
import { CalendarDays, ListTodo, LayoutDashboard, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTodo } from "@/contexts/TodoContext";
import { getOverdueTodos } from "@/lib/todoService";
import { useMemo } from "react";

const TABS = [
  { href: "/", icon: CalendarDays, label: "ปฏิทิน" },
  { href: "/tasks", icon: ListTodo, label: "งาน" },
  { href: "/summary", icon: LayoutDashboard, label: "สรุป" },
  { href: "/settings", icon: Settings, label: "ตั้งค่า" },
];

export default function MobileNav() {
  const [location] = useLocation();
  const { todos } = useTodo();
  const overdue = useMemo(() => getOverdueTodos(todos), [todos]);

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex md:hidden z-50">
      {TABS.map(({ href, icon: Icon, label }) => {
        const isActive = location === href;
        return (
          <Link key={href} href={href} className="flex-1">
            <div
              className={cn(
                "flex flex-col items-center gap-1 py-2.5 relative",
                isActive ? "text-teal-600" : "text-gray-400"
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{label}</span>
              {label === "งาน" && overdue.length > 0 && (
                <span className="absolute top-1.5 right-1/4 w-2 h-2 bg-rose-500 rounded-full" />
              )}
            </div>
          </Link>
        );
      })}
    </nav>
  );
}
