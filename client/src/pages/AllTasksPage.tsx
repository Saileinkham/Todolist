/**
 * AllTasksPage — Full task list with filters
 * Design: Soft Planner
 */

import { useState, useMemo } from "react";
import { useTodo } from "@/contexts/TodoContext";
import { getOverdueTodos } from "@/lib/todoService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Search, Filter, AlertTriangle, RefreshCw } from "lucide-react";
import TodoCard from "@/components/TodoCard";
import AddTodoDialog from "@/components/AddTodoDialog";
import { DEFAULT_CATEGORIES } from "@/lib/types";
import { format } from "date-fns";

type FilterStatus = "all" | "pending" | "completed" | "overdue" | "recurring";

export default function AllTasksPage() {
  const { todos, loading } = useTodo();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [showAdd, setShowAdd] = useState(false);

  const overdueTodos = useMemo(() => getOverdueTodos(todos), [todos]);

  const filtered = useMemo(() => {
    let list = [...todos];

    // Search
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description?.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    }

    // Status
    if (statusFilter === "pending") list = list.filter((t) => !t.completed);
    else if (statusFilter === "completed") list = list.filter((t) => t.completed);
    else if (statusFilter === "overdue") list = list.filter((t) => overdueTodos.some((o) => o.id === t.id));
    else if (statusFilter === "recurring") list = list.filter((t) => t.recurring.type !== "none");

    // Category
    if (categoryFilter !== "all") list = list.filter((t) => t.category === categoryFilter);

    // Priority
    if (priorityFilter !== "all") list = list.filter((t) => t.priority === priorityFilter);

    // Sort: overdue first, then by date
    list.sort((a, b) => {
      const aOverdue = overdueTodos.some((o) => o.id === a.id);
      const bOverdue = overdueTodos.some((o) => o.id === b.id);
      if (aOverdue && !bOverdue) return -1;
      if (!aOverdue && bOverdue) return 1;
      return a.dueDate.localeCompare(b.dueDate);
    });

    return list;
  }, [todos, search, statusFilter, categoryFilter, priorityFilter, overdueTodos]);

  const today = format(new Date(), "yyyy-MM-dd");

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">งานทั้งหมด</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {todos.length} งาน · {overdueTodos.length > 0 && (
              <span className="text-rose-600 font-medium">{overdueTodos.length} ค้าง</span>
            )}
          </p>
        </div>
        <Button
          className="bg-teal-600 hover:bg-teal-700 text-white gap-2"
          onClick={() => setShowAdd(true)}
        >
          <Plus className="w-4 h-4" />
          เพิ่มงาน
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="ค้นหางาน..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 border-gray-200"
          />
        </div>

        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as FilterStatus)}>
          <SelectTrigger className="w-36 border-gray-200">
            <SelectValue placeholder="สถานะ" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">ทั้งหมด</SelectItem>
            <SelectItem value="pending">รอดำเนินการ</SelectItem>
            <SelectItem value="completed">เสร็จแล้ว</SelectItem>
            <SelectItem value="overdue">
              <span className="flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                งานค้าง
              </span>
            </SelectItem>
            <SelectItem value="recurring">
              <span className="flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 text-violet-500" />
                งานซ้ำ
              </span>
            </SelectItem>
          </SelectContent>
        </Select>

        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-36 border-gray-200">
            <SelectValue placeholder="หมวดหมู่" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">ทุกหมวด</SelectItem>
            {DEFAULT_CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={priorityFilter} onValueChange={setPriorityFilter}>
          <SelectTrigger className="w-32 border-gray-200">
            <SelectValue placeholder="ความสำคัญ" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">ทุกระดับ</SelectItem>
            <SelectItem value="high">🔴 สูง</SelectItem>
            <SelectItem value="medium">🟡 กลาง</SelectItem>
            <SelectItem value="low">🟢 ต่ำ</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Active filters badges */}
      {(statusFilter !== "all" || categoryFilter !== "all" || priorityFilter !== "all") && (
        <div className="flex flex-wrap gap-1.5">
          {statusFilter !== "all" && (
            <Badge
              variant="secondary"
              className="bg-teal-50 text-teal-700 gap-1 cursor-pointer"
              onClick={() => setStatusFilter("all")}
            >
              {statusFilter} ×
            </Badge>
          )}
          {categoryFilter !== "all" && (
            <Badge
              variant="secondary"
              className="bg-teal-50 text-teal-700 gap-1 cursor-pointer"
              onClick={() => setCategoryFilter("all")}
            >
              {categoryFilter} ×
            </Badge>
          )}
          {priorityFilter !== "all" && (
            <Badge
              variant="secondary"
              className="bg-teal-50 text-teal-700 gap-1 cursor-pointer"
              onClick={() => setPriorityFilter("all")}
            >
              {priorityFilter} ×
            </Badge>
          )}
        </div>
      )}

      {/* Task list */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-gray-400">
          <div className="animate-spin w-6 h-6 border-2 border-teal-400 border-t-transparent rounded-full mr-2" />
          กำลังโหลด...
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-full bg-teal-50 flex items-center justify-center mb-4">
            <Filter className="w-8 h-8 text-teal-300" />
          </div>
          <p className="text-gray-500 font-medium">ไม่พบงานที่ตรงกัน</p>
          <p className="text-sm text-gray-400 mt-1">ลองเปลี่ยนตัวกรองหรือเพิ่มงานใหม่</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((todo) => (
            <TodoCard key={todo.id} todo={todo} />
          ))}
        </div>
      )}

      <AddTodoDialog open={showAdd} onClose={() => setShowAdd(false)} defaultDate={today} />
    </div>
  );
}
