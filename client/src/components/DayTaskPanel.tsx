/**
 * DayTaskPanel — Slide-in panel showing tasks for a selected day
 * Design: Soft Planner
 */

import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus, X, CheckCircle2, Circle } from "lucide-react";
import { format, parseISO } from "date-fns";
import { th } from "date-fns/locale";
import { useTodo } from "@/contexts/TodoContext";
import TodoCard from "./TodoCard";
import { cn } from "@/lib/utils";

interface DayTaskPanelProps {
  selectedDate: string | null;
  onClose: () => void;
  onAddTask: (date: string) => void;
}

export default function DayTaskPanel({ selectedDate, onClose, onAddTask }: DayTaskPanelProps) {
  const { allInstances } = useTodo();

  const dayTodos = useMemo(() => {
    if (!selectedDate) return [];
    return allInstances.filter((t) => t.dueDate === selectedDate);
  }, [allInstances, selectedDate]);

  const completed = dayTodos.filter((t) => t.completed);
  const pending = dayTodos.filter((t) => !t.completed);

  if (!selectedDate) return null;

  const dateLabel = format(parseISO(selectedDate), "EEEE d MMMM yyyy", { locale: th });

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <div>
          <h3 className="text-sm font-semibold text-gray-800">{dateLabel}</h3>
          <p className="text-xs text-gray-500 mt-0.5">
            {dayTodos.length} งาน · {completed.length} เสร็จแล้ว · {pending.length} รอดำเนินการ
          </p>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="w-7 h-7 text-teal-600 hover:bg-teal-50"
            onClick={() => onAddTask(selectedDate)}
          >
            <Plus className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="w-7 h-7" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1 px-3 py-2">
        {dayTodos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <div className="w-12 h-12 rounded-full bg-teal-50 flex items-center justify-center mb-3">
              <CheckCircle2 className="w-6 h-6 text-teal-400" />
            </div>
            <p className="text-sm text-gray-500">ไม่มีงานในวันนี้</p>
            <Button
              variant="ghost"
              size="sm"
              className="mt-2 text-teal-600 hover:bg-teal-50"
              onClick={() => onAddTask(selectedDate)}
            >
              <Plus className="w-4 h-4 mr-1" />
              เพิ่มงาน
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Pending */}
            {pending.length > 0 && (
              <div>
                <div className="flex items-center gap-1.5 mb-2">
                  <Circle className="w-3.5 h-3.5 text-amber-500" />
                  <span className="text-xs font-medium text-gray-600">รอดำเนินการ ({pending.length})</span>
                </div>
                <div className="space-y-2">
                  {pending.map((todo) => (
                    <TodoCard key={todo.id} todo={todo} />
                  ))}
                </div>
              </div>
            )}

            {/* Completed */}
            {completed.length > 0 && (
              <div>
                <div className="flex items-center gap-1.5 mb-2 mt-3">
                  <CheckCircle2 className="w-3.5 h-3.5 text-teal-500" />
                  <span className="text-xs font-medium text-gray-500">เสร็จแล้ว ({completed.length})</span>
                </div>
                <div className="space-y-2">
                  {completed.map((todo) => (
                    <TodoCard key={todo.id} todo={todo} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
