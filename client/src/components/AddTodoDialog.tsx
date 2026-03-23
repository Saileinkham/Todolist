/**
 * AddTodoDialog — Form for creating/editing todos
 * Design: Soft Planner — warm pastel, teal primary, Sora font
 */

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, Plus, Bell, RefreshCw } from "lucide-react";
import type { TodoFormData, Priority, RecurringType } from "@/lib/types";
import { DEFAULT_CATEGORIES } from "@/lib/types";
import { useTodo } from "@/contexts/TodoContext";
import { format } from "date-fns";

interface AddTodoDialogProps {
  open: boolean;
  onClose: () => void;
  defaultDate?: string;
}

const DAYS_TH = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];

export default function AddTodoDialog({ open, onClose, defaultDate }: AddTodoDialogProps) {
  const { addTodoItem } = useTodo();
  const today = format(new Date(), "yyyy-MM-dd");

  const [form, setForm] = useState<TodoFormData>({
    title: "",
    description: "",
    dueDate: defaultDate || today,
    dueTime: "",
    priority: "medium",
    category: "งานทั่วไป",
    tags: [],
    recurring: { type: "none" },
    notifyDiscord: true,
  });

  const [tagInput, setTagInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setLoading(true);
    await addTodoItem(form);
    setLoading(false);
    setForm({
      title: "",
      description: "",
      dueDate: defaultDate || today,
      dueTime: "",
      priority: "medium",
      category: "งานทั่วไป",
      tags: [],
      recurring: { type: "none" },
      notifyDiscord: true,
    });
    setTagInput("");
    onClose();
  };

  const addTag = () => {
    const tag = tagInput.trim();
    if (tag && !form.tags.includes(tag)) {
      setForm((f) => ({ ...f, tags: [...f.tags, tag] }));
    }
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    setForm((f) => ({ ...f, tags: f.tags.filter((t) => t !== tag) }));
  };

  const toggleDayOfWeek = (day: number) => {
    const days = form.recurring.daysOfWeek || [];
    const next = days.includes(day) ? days.filter((d) => d !== day) : [...days, day];
    setForm((f) => ({ ...f, recurring: { ...f.recurring, daysOfWeek: next } }));
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-teal-800 flex items-center gap-2">
            <Plus className="w-5 h-5 text-teal-600" />
            เพิ่มงานใหม่
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="title" className="text-sm font-medium text-gray-700">
              ชื่องาน <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="title"
              placeholder="ระบุชื่องาน..."
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="border-teal-200 focus:border-teal-400"
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="desc" className="text-sm font-medium text-gray-700">
              รายละเอียด
            </Label>
            <Textarea
              id="desc"
              placeholder="รายละเอียดเพิ่มเติม..."
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="border-teal-200 focus:border-teal-400 resize-none"
              rows={2}
            />
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-700">วันที่ครบกำหนด</Label>
              <Input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
                className="border-teal-200 focus:border-teal-400"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-700">เวลา (ไม่บังคับ)</Label>
              <Input
                type="time"
                value={form.dueTime}
                onChange={(e) => setForm((f) => ({ ...f, dueTime: e.target.value }))}
                className="border-teal-200 focus:border-teal-400"
              />
            </div>
          </div>

          {/* Priority & Category */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-700">ความสำคัญ</Label>
              <Select
                value={form.priority}
                onValueChange={(v) => setForm((f) => ({ ...f, priority: v as Priority }))}
              >
                <SelectTrigger className="border-teal-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">🟢 ต่ำ</SelectItem>
                  <SelectItem value="medium">🟡 กลาง</SelectItem>
                  <SelectItem value="high">🔴 สูง</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-700">หมวดหมู่</Label>
              <Select
                value={form.category}
                onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}
              >
                <SelectTrigger className="border-teal-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DEFAULT_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-gray-700">แท็ก</Label>
            <div className="flex gap-2">
              <Input
                placeholder="พิมพ์แท็ก แล้วกด Enter"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
                className="border-teal-200 focus:border-teal-400"
              />
              <Button type="button" variant="outline" size="sm" onClick={addTag} className="border-teal-200">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {form.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {form.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className="bg-teal-50 text-teal-700 border border-teal-200 gap-1"
                  >
                    {tag}
                    <button type="button" onClick={() => removeTag(tag)}>
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Recurring */}
          <div className="space-y-2 p-3 bg-violet-50 rounded-lg border border-violet-100">
            <div className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-violet-600" />
              <Label className="text-sm font-medium text-violet-800">งานซ้ำ</Label>
            </div>
            <Select
              value={form.recurring.type}
              onValueChange={(v) =>
                setForm((f) => ({ ...f, recurring: { type: v as RecurringType } }))
              }
            >
              <SelectTrigger className="border-violet-200 bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">ไม่ซ้ำ</SelectItem>
                <SelectItem value="daily">ทุกวัน</SelectItem>
                <SelectItem value="weekly">ทุกสัปดาห์</SelectItem>
                <SelectItem value="monthly">ทุกเดือน</SelectItem>
              </SelectContent>
            </Select>

            {form.recurring.type === "weekly" && (
              <div className="space-y-1">
                <Label className="text-xs text-violet-700">เลือกวัน</Label>
                <div className="flex gap-1.5">
                  {DAYS_TH.map((day, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => toggleDayOfWeek(i)}
                      className={`w-8 h-8 rounded-full text-xs font-medium transition-colors ${
                        (form.recurring.daysOfWeek || []).includes(i)
                          ? "bg-violet-600 text-white"
                          : "bg-white text-violet-700 border border-violet-200"
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {form.recurring.type !== "none" && (
              <div className="space-y-1">
                <Label className="text-xs text-violet-700">วันสิ้นสุด (ไม่บังคับ)</Label>
                <Input
                  type="date"
                  value={form.recurring.endDate || ""}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      recurring: { ...f.recurring, endDate: e.target.value },
                    }))
                  }
                  className="border-violet-200 bg-white text-sm"
                />
              </div>
            )}
          </div>

          {/* Discord Notification */}
          <div className="flex items-center justify-between p-3 bg-indigo-50 rounded-lg border border-indigo-100">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-indigo-600" />
              <div>
                <p className="text-sm font-medium text-indigo-800">แจ้งเตือน Discord</p>
                <p className="text-xs text-indigo-500">ส่งข้อความไปยัง Discord channel</p>
              </div>
            </div>
            <Switch
              checked={form.notifyDiscord}
              onCheckedChange={(v) => setForm((f) => ({ ...f, notifyDiscord: v }))}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1 border-gray-200"
              onClick={onClose}
            >
              ยกเลิก
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-teal-600 hover:bg-teal-700 text-white"
              disabled={loading || !form.title.trim()}
            >
              {loading ? "กำลังบันทึก..." : "บันทึกงาน"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
