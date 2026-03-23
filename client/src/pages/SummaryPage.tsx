/**
 * SummaryPage — Task statistics and overview
 * Design: Soft Planner — warm pastel, teal primary
 */

import { useMemo } from "react";
import { useTodo } from "@/contexts/TodoContext";
import { getOverdueTodos } from "@/lib/todoService";
import { PRIORITY_CONFIG, CATEGORY_COLORS } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  RefreshCw,
  Bell,
  TrendingUp,
  ListTodo,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { format, subDays, parseISO } from "date-fns";
import { th } from "date-fns/locale";
import TodoCard from "@/components/TodoCard";

export default function SummaryPage() {
  const { todos, allInstances, sendOverdueAlert } = useTodo();

  const stats = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter((t) => t.completed).length;
    const pending = todos.filter((t) => !t.completed).length;
    const overdue = getOverdueTodos(todos).length;
    const recurring = todos.filter((t) => t.recurring.type !== "none").length;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, pending, overdue, recurring, rate };
  }, [todos]);

  // Category breakdown
  const categoryData = useMemo(() => {
    const map: Record<string, { total: number; completed: number }> = {};
    for (const t of todos) {
      if (!map[t.category]) map[t.category] = { total: 0, completed: 0 };
      map[t.category].total++;
      if (t.completed) map[t.category].completed++;
    }
    return Object.entries(map).map(([name, v]) => ({ name, ...v }));
  }, [todos]);

  // Priority breakdown
  const priorityData = useMemo(() => {
    return [
      { name: "สูง", value: todos.filter((t) => t.priority === "high").length, color: "#f43f5e" },
      { name: "กลาง", value: todos.filter((t) => t.priority === "medium").length, color: "#f59e0b" },
      { name: "ต่ำ", value: todos.filter((t) => t.priority === "low").length, color: "#10b981" },
    ].filter((d) => d.value > 0);
  }, [todos]);

  // Last 7 days completion
  const last7Days = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const date = format(subDays(new Date(), 6 - i), "yyyy-MM-dd");
      const dayLabel = format(subDays(new Date(), 6 - i), "d MMM", { locale: th });
      const dayTodos = todos.filter((t) => t.dueDate === date);
      return {
        date: dayLabel,
        เสร็จ: dayTodos.filter((t) => t.completed).length,
        ค้าง: dayTodos.filter((t) => !t.completed).length,
      };
    });
  }, [todos]);

  const overdueTodos = useMemo(() => getOverdueTodos(todos), [todos]);

  return (
    <div className="space-y-6">
      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <StatCard
          icon={<ListTodo className="w-5 h-5 text-teal-600" />}
          label="งานทั้งหมด"
          value={stats.total}
          bg="bg-teal-50"
        />
        <StatCard
          icon={<CheckCircle2 className="w-5 h-5 text-green-600" />}
          label="เสร็จแล้ว"
          value={stats.completed}
          bg="bg-green-50"
        />
        <StatCard
          icon={<Clock className="w-5 h-5 text-amber-600" />}
          label="รอดำเนินการ"
          value={stats.pending}
          bg="bg-amber-50"
        />
        <StatCard
          icon={<AlertTriangle className="w-5 h-5 text-rose-600" />}
          label="งานค้าง"
          value={stats.overdue}
          bg="bg-rose-50"
          highlight={stats.overdue > 0}
        />
        <StatCard
          icon={<RefreshCw className="w-5 h-5 text-violet-600" />}
          label="งานซ้ำ"
          value={stats.recurring}
          bg="bg-violet-50"
        />
      </div>

      {/* Completion rate */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-teal-600" />
            <h3 className="text-sm font-semibold text-gray-800">อัตราการทำงานสำเร็จ</h3>
          </div>
          <span className="text-2xl font-bold text-teal-700">{stats.rate}%</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-3">
          <div
            className="bg-gradient-to-r from-teal-400 to-teal-600 h-3 rounded-full transition-all duration-700"
            style={{ width: `${stats.rate}%` }}
          />
        </div>
        <p className="text-xs text-gray-400 mt-2">
          {stats.completed} จาก {stats.total} งาน
        </p>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Bar chart - last 7 days */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h3 className="text-sm font-semibold text-gray-800 mb-4">7 วันที่ผ่านมา</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={last7Days} barSize={14}>
              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="เสร็จ" fill="#0d9488" radius={[4, 4, 0, 0]} />
              <Bar dataKey="ค้าง" fill="#fbbf24" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart - priority */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h3 className="text-sm font-semibold text-gray-800 mb-4">ความสำคัญของงาน</h3>
          {priorityData.length > 0 ? (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="50%" height={160}>
                <PieChart>
                  <Pie
                    data={priorityData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={70}
                    dataKey="value"
                  >
                    {priorityData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2">
                {priorityData.map((d) => (
                  <div key={d.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ background: d.color }} />
                    <span className="text-xs text-gray-600">
                      {d.name}: {d.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-40 text-gray-400 text-sm">
              ยังไม่มีข้อมูล
            </div>
          )}
        </div>
      </div>

      {/* Category breakdown */}
      {categoryData.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h3 className="text-sm font-semibold text-gray-800 mb-4">งานตามหมวดหมู่</h3>
          <div className="space-y-3">
            {categoryData.map((cat) => {
              const rate = cat.total > 0 ? Math.round((cat.completed / cat.total) * 100) : 0;
              const colorClass = CATEGORY_COLORS[cat.name] || CATEGORY_COLORS["อื่นๆ"];
              return (
                <div key={cat.name} className="flex items-center gap-3">
                  <Badge variant="outline" className={`text-xs border ${colorClass} w-24 justify-center`}>
                    {cat.name}
                  </Badge>
                  <div className="flex-1 bg-gray-100 rounded-full h-2">
                    <div
                      className="bg-teal-500 h-2 rounded-full transition-all"
                      style={{ width: `${rate}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-500 w-16 text-right">
                    {cat.completed}/{cat.total} ({rate}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Overdue section */}
      {overdueTodos.length > 0 && (
        <div className="bg-rose-50 rounded-2xl border border-rose-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
              <h3 className="text-sm font-semibold text-rose-800">
                งานค้าง {overdueTodos.length} รายการ
              </h3>
            </div>
            <Button
              size="sm"
              variant="outline"
              className="border-rose-300 text-rose-700 hover:bg-rose-100 gap-1.5"
              onClick={sendOverdueAlert}
            >
              <Bell className="w-3.5 h-3.5" />
              แจ้งเตือน Discord
            </Button>
          </div>
          <div className="space-y-2">
            {overdueTodos.map((todo) => (
              <TodoCard key={todo.id} todo={todo} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  bg,
  highlight,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  bg: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl p-4 ${bg} border ${highlight ? "border-rose-200" : "border-transparent"}`}
    >
      <div className="flex items-center gap-2 mb-2">{icon}</div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      <p className="text-xs text-gray-500 mt-0.5">{label}</p>
    </div>
  );
}
