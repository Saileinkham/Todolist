/**
 * TodoCard — Individual task card component
 * Design: Soft Planner — warm pastel, teal primary
 */

import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  MoreVertical,
  Trash2,
  Bell,
  RefreshCw,
  Clock,
  AlertTriangle,
} from "lucide-react";
import type { Todo } from "@/lib/types";
import { CATEGORY_COLORS, PRIORITY_CONFIG } from "@/lib/types";
import { useTodo } from "@/contexts/TodoContext";
import { sendDiscordNotification } from "@/lib/discord";
import { format, parseISO, isBefore, startOfDay } from "date-fns";
import { th } from "date-fns/locale";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface TodoCardProps {
  todo: Todo;
  compact?: boolean;
}

export default function TodoCard({ todo, compact = false }: TodoCardProps) {
  const { toggleTodoComplete, deleteTodoItem } = useTodo();
  const [showDelete, setShowDelete] = useState(false);

  const isOverdue =
    !todo.completed && isBefore(parseISO(todo.dueDate), startOfDay(new Date()));

  const priorityConf = PRIORITY_CONFIG[todo.priority];
  const categoryColor = CATEGORY_COLORS[todo.category] || CATEGORY_COLORS["อื่นๆ"];

  const handleNotify = async () => {
    const success = await sendDiscordNotification(todo, "reminder");
    if (success) toast.success("ส่งแจ้งเตือน Discord แล้ว");
    else toast.error("ส่งแจ้งเตือนไม่สำเร็จ");
  };

  const dueDateLabel = format(parseISO(todo.dueDate), "d MMM", { locale: th });

  return (
    <>
      <div
        className={cn(
          "group relative flex items-start gap-3 p-3 rounded-xl border transition-all duration-200",
          "hover:shadow-sm",
          todo.completed
            ? "bg-gray-50 border-gray-100 opacity-70"
            : isOverdue
            ? "bg-rose-50 border-rose-200"
            : "bg-white border-gray-100 hover:border-teal-200"
        )}
      >
        {/* Checkbox */}
        <div className="pt-0.5">
          <Checkbox
            checked={todo.completed}
            onCheckedChange={() => toggleTodoComplete(todo)}
            className={cn(
              "w-5 h-5 rounded-full border-2 transition-colors",
              todo.completed
                ? "border-teal-400 bg-teal-400"
                : isOverdue
                ? "border-rose-400"
                : "border-gray-300 group-hover:border-teal-400"
            )}
          />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p
              className={cn(
                "text-sm font-medium leading-snug",
                todo.completed ? "line-through text-gray-400" : "text-gray-800"
              )}
            >
              {todo.title}
            </p>

            {/* Actions */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                >
                  <MoreVertical className="w-3.5 h-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem onClick={handleNotify} className="gap-2">
                  <Bell className="w-4 h-4 text-indigo-500" />
                  แจ้งเตือน Discord
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setShowDelete(true)}
                  className="gap-2 text-rose-600 focus:text-rose-600"
                >
                  <Trash2 className="w-4 h-4" />
                  ลบงาน
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Description */}
          {!compact && todo.description && (
            <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{todo.description}</p>
          )}

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
            {/* Priority dot */}
            <span className={cn("w-2 h-2 rounded-full shrink-0", priorityConf.dot)} />

            {/* Category */}
            <Badge
              variant="outline"
              className={cn("text-[10px] px-1.5 py-0 h-4 border", categoryColor)}
            >
              {todo.category}
            </Badge>

            {/* Due date */}
            {!compact && (
              <span
                className={cn(
                  "flex items-center gap-0.5 text-[10px]",
                  isOverdue ? "text-rose-600 font-medium" : "text-gray-400"
                )}
              >
                {isOverdue ? (
                  <AlertTriangle className="w-3 h-3" />
                ) : (
                  <Clock className="w-3 h-3" />
                )}
                {dueDateLabel}
                {todo.dueTime && ` ${todo.dueTime}`}
              </span>
            )}

            {/* Recurring badge */}
            {todo.recurring.type !== "none" && (
              <span className="flex items-center gap-0.5 text-[10px] text-violet-600">
                <RefreshCw className="w-3 h-3" />
                {todo.recurring.type === "daily"
                  ? "ทุกวัน"
                  : todo.recurring.type === "weekly"
                  ? "ทุกสัปดาห์"
                  : "ทุกเดือน"}
              </span>
            )}

            {/* Tags */}
            {!compact &&
              todo.tags.slice(0, 2).map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="text-[10px] px-1.5 py-0 h-4 bg-teal-50 text-teal-700"
                >
                  {tag}
                </Badge>
              ))}
          </div>
        </div>
      </div>

      {/* Delete Confirm */}
      <AlertDialog open={showDelete} onOpenChange={setShowDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>ยืนยันการลบงาน</AlertDialogTitle>
            <AlertDialogDescription>
              คุณต้องการลบ "{todo.title}" ใช่ไหม? การกระทำนี้ไม่สามารถย้อนกลับได้
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
            <AlertDialogAction
              className="bg-rose-600 hover:bg-rose-700"
              onClick={() => deleteTodoItem(todo.id)}
            >
              ลบงาน
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
