/**
 * Home — Calendar view page
 * Design: Soft Planner — warm pastel, teal primary, Sora + Noto Sans Thai
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { format } from "date-fns";
import CalendarView from "@/components/CalendarView";
import DayTaskPanel from "@/components/DayTaskPanel";
import AddTodoDialog from "@/components/AddTodoDialog";
import { useTodo } from "@/contexts/TodoContext";

export default function Home() {
  const { loading } = useTodo();
  const [selectedDate, setSelectedDate] = useState<string | null>(
    format(new Date(), "yyyy-MM-dd")
  );
  const [showAdd, setShowAdd] = useState(false);
  const [addDate, setAddDate] = useState<string>(format(new Date(), "yyyy-MM-dd"));

  const handleAddTask = (date: string) => {
    setAddDate(date);
    setShowAdd(true);
  };

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">ปฏิทินงาน</h2>
          <p className="text-sm text-gray-500 mt-0.5">คลิกวันที่เพื่อดูและจัดการงาน</p>
        </div>
        <Button
          className="bg-teal-600 hover:bg-teal-700 text-white gap-2 shadow-sm"
          onClick={() => handleAddTask(format(new Date(), "yyyy-MM-dd"))}
        >
          <Plus className="w-4 h-4" />
          เพิ่มงาน
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-gray-400">
          <div className="animate-spin w-6 h-6 border-2 border-teal-400 border-t-transparent rounded-full mr-2" />
          กำลังโหลดข้อมูล...
        </div>
      ) : (
        <div className="flex gap-4 flex-1 min-h-0">
          {/* Calendar — main area */}
          <div className={selectedDate ? "flex-1 min-w-0" : "w-full"}>
            <CalendarView
              selectedDate={selectedDate}
              onDayClick={(date) =>
                setSelectedDate((prev) => (prev === date ? null : date))
              }
              onAddTask={handleAddTask}
            />
          </div>

          {/* Day panel — slides in when date selected */}
          {selectedDate && (
            <div className="w-80 shrink-0">
              <DayTaskPanel
                selectedDate={selectedDate}
                onClose={() => setSelectedDate(null)}
                onAddTask={handleAddTask}
              />
            </div>
          )}
        </div>
      )}

      <AddTodoDialog
        open={showAdd}
        onClose={() => setShowAdd(false)}
        defaultDate={addDate}
      />
    </div>
  );
}
