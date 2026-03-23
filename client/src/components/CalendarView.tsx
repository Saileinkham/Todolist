/**
 * CalendarView — Monthly calendar with task chips
 * Design: Soft Planner — warm pastel, teal primary
 */

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  isToday,
  parseISO,
  isBefore,
  startOfDay,
} from "date-fns";
import { th } from "date-fns/locale";
import type { Todo } from "@/lib/types";
import { useTodo } from "@/contexts/TodoContext";
import { cn } from "@/lib/utils";

const WEEKDAYS_TH = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];

interface CalendarViewProps {
  onDayClick: (date: string) => void;
  onAddTask: (date: string) => void;
  selectedDate: string | null;
}

export default function CalendarView({ onDayClick, onAddTask, selectedDate }: CalendarViewProps) {
  const { allInstances } = useTodo();
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 0 });
    const days: Date[] = [];
    let cur = start;
    while (cur <= end) {
      days.push(cur);
      cur = addDays(cur, 1);
    }
    return days;
  }, [currentMonth]);

  const todosByDate = useMemo(() => {
    const map: Record<string, Todo[]> = {};
    for (const todo of allInstances) {
      if (!map[todo.dueDate]) map[todo.dueDate] = [];
      map[todo.dueDate].push(todo);
    }
    return map;
  }, [allInstances]);

  const prevMonth = () => setCurrentMonth((m) => subMonths(m, 1));
  const nextMonth = () => setCurrentMonth((m) => addMonths(m, 1));
  const goToday = () => setCurrentMonth(new Date());

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-gray-800">
            {format(currentMonth, "MMMM yyyy", { locale: th })}
          </h2>
          <Button
            variant="outline"
            size="sm"
            onClick={goToday}
            className="text-xs h-7 border-teal-200 text-teal-700 hover:bg-teal-50"
          >
            วันนี้
          </Button>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={prevMonth} className="w-8 h-8">
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={nextMonth} className="w-8 h-8">
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 border-b border-gray-100">
        {WEEKDAYS_TH.map((day, i) => (
          <div
            key={day}
            className={cn(
              "py-2 text-center text-xs font-medium",
              i === 0 ? "text-rose-400" : i === 6 ? "text-blue-400" : "text-gray-500"
            )}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7">
        {calendarDays.map((day, idx) => {
          const dateStr = format(day, "yyyy-MM-dd");
          const dayTodos = todosByDate[dateStr] || [];
          const isCurrentMonth = isSameMonth(day, currentMonth);
          const isSelected = selectedDate === dateStr;
          const isDayToday = isToday(day);
          const isOverdueDay =
            !isDayToday &&
            isBefore(day, startOfDay(new Date())) &&
            dayTodos.some((t) => !t.completed);

          const completedCount = dayTodos.filter((t) => t.completed).length;
          const pendingCount = dayTodos.filter((t) => !t.completed).length;

          return (
            <div
              key={idx}
              onClick={() => isCurrentMonth && onDayClick(dateStr)}
              className={cn(
                "relative min-h-[80px] p-1.5 border-b border-r border-gray-50 transition-colors",
                isCurrentMonth ? "cursor-pointer hover:bg-teal-50/50" : "opacity-30",
                isSelected && "bg-teal-50 ring-1 ring-inset ring-teal-300",
                isDayToday && !isSelected && "bg-amber-50/60",
                idx % 7 === 6 && "border-r-0"
              )}
            >
              {/* Day number */}
              <div className="flex items-center justify-between mb-1">
                <span
                  className={cn(
                    "w-6 h-6 flex items-center justify-center rounded-full text-xs font-medium",
                    isDayToday
                      ? "bg-teal-600 text-white"
                      : isSelected
                      ? "bg-teal-100 text-teal-700"
                      : isOverdueDay
                      ? "text-rose-600"
                      : idx % 7 === 0
                      ? "text-rose-400"
                      : idx % 7 === 6
                      ? "text-blue-400"
                      : "text-gray-700"
                  )}
                >
                  {format(day, "d")}
                </span>

                {/* Quick add button */}
                {isCurrentMonth && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddTask(dateStr);
                    }}
                    className="opacity-0 hover:opacity-100 group-hover:opacity-100 w-5 h-5 flex items-center justify-center rounded-full bg-teal-100 text-teal-600 hover:bg-teal-200 transition-opacity"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Task chips */}
              <div className="space-y-0.5">
                {dayTodos.slice(0, 3).map((todo) => (
                  <div
                    key={todo.id}
                    className={cn(
                      "text-[10px] px-1.5 py-0.5 rounded-md truncate leading-tight",
                      todo.completed
                        ? "bg-gray-100 text-gray-400 line-through"
                        : !isCurrentMonth || isBefore(parseISO(todo.dueDate), startOfDay(new Date()))
                        ? "bg-rose-100 text-rose-700"
                        : todo.priority === "high"
                        ? "bg-rose-50 text-rose-700 border border-rose-100"
                        : todo.priority === "medium"
                        ? "bg-amber-50 text-amber-700 border border-amber-100"
                        : "bg-teal-50 text-teal-700 border border-teal-100"
                    )}
                  >
                    {todo.title}
                  </div>
                ))}
                {dayTodos.length > 3 && (
                  <div className="text-[10px] text-gray-400 px-1">
                    +{dayTodos.length - 3} อื่นๆ
                  </div>
                )}
              </div>

              {/* Summary dots */}
              {dayTodos.length > 0 && (
                <div className="absolute bottom-1 right-1 flex gap-0.5">
                  {pendingCount > 0 && (
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  )}
                  {completedCount > 0 && (
                    <div className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 px-5 py-3 bg-gray-50 border-t border-gray-100">
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <div className="w-2 h-2 rounded-full bg-teal-400" />
          เสร็จแล้ว
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <div className="w-2 h-2 rounded-full bg-amber-400" />
          รอดำเนินการ
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <div className="w-3 h-3 rounded-full bg-teal-600" />
          วันนี้
        </div>
      </div>
    </div>
  );
}
