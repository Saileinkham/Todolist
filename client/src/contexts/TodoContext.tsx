/**
 * Todo Context — Global state management
 * Design: Soft Planner
 */

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { Todo, TodoFormData } from "@/lib/types";
import {
  getTodos,
  addTodo,
  updateTodo,
  deleteTodo,
  toggleComplete,
  generateRecurringInstances,
  getOverdueTodos,
  isFirebaseConfigured,
} from "@/lib/todoService";
import { sendOverdueDigest } from "@/lib/discord";
import { addMonths } from "date-fns";
import { toast } from "sonner";

interface TodoContextType {
  todos: Todo[];
  allInstances: Todo[]; // includes recurring instances
  loading: boolean;
  isFirebase: boolean;
  addTodoItem: (data: TodoFormData) => Promise<void>;
  updateTodoItem: (id: string, updates: Partial<Todo>) => Promise<void>;
  deleteTodoItem: (id: string) => Promise<void>;
  toggleTodoComplete: (todo: Todo) => Promise<void>;
  refresh: () => Promise<void>;
  sendOverdueAlert: () => Promise<void>;
}

const TodoContext = createContext<TodoContextType | null>(null);

export function TodoProvider({ children }: { children: React.ReactNode }) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const isFirebase = isFirebaseConfigured();

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getTodos();
      setTodos(data);
    } catch (err) {
      console.error(err);
      toast.error("ไม่สามารถโหลดข้อมูลได้");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Compute all instances including recurring
  const allInstances = React.useMemo(() => {
    const upTo = addMonths(new Date(), 3);
    const instances: Todo[] = [];
    for (const todo of todos) {
      instances.push(todo);
      if (todo.recurring.type !== "none" && !todo.parentId) {
        instances.push(...generateRecurringInstances(todo, upTo));
      }
    }
    return instances;
  }, [todos]);

  const addTodoItem = useCallback(async (data: TodoFormData) => {
    try {
      const newTodo = await addTodo(data);
      setTodos((prev) => [newTodo, ...prev]);
      toast.success("เพิ่มงานสำเร็จ! ✅");
    } catch {
      toast.error("เพิ่มงานไม่สำเร็จ กรุณาลองใหม่");
    }
  }, []);

  const updateTodoItem = useCallback(async (id: string, updates: Partial<Todo>) => {
    try {
      await updateTodo(id, updates);
      setTodos((prev) =>
        prev.map((t) => (t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t))
      );
    } catch {
      toast.error("อัปเดตงานไม่สำเร็จ");
    }
  }, []);

  const deleteTodoItem = useCallback(async (id: string) => {
    try {
      await deleteTodo(id);
      setTodos((prev) => prev.filter((t) => t.id !== id));
      toast.success("ลบงานแล้ว");
    } catch {
      toast.error("ลบงานไม่สำเร็จ");
    }
  }, []);

  const toggleTodoComplete = useCallback(async (todo: Todo) => {
    try {
      await toggleComplete(todo);
      setTodos((prev) =>
        prev.map((t) =>
          t.id === todo.id
            ? { ...t, completed: !t.completed, completedAt: !t.completed ? new Date().toISOString() : undefined }
            : t
        )
      );
    } catch {
      toast.error("อัปเดตสถานะไม่สำเร็จ");
    }
  }, []);

  const sendOverdueAlert = useCallback(async () => {
    const overdue = getOverdueTodos(todos);
    if (overdue.length === 0) {
      toast.info("ไม่มีงานค้าง 🎉");
      return;
    }
    const success = await sendOverdueDigest(overdue);
    if (success) {
      toast.success(`ส่งแจ้งเตือน Discord แล้ว (${overdue.length} งาน)`);
    } else {
      toast.error("ส่งแจ้งเตือน Discord ไม่สำเร็จ");
    }
  }, [todos]);

  return (
    <TodoContext.Provider
      value={{
        todos,
        allInstances,
        loading,
        isFirebase,
        addTodoItem,
        updateTodoItem,
        deleteTodoItem,
        toggleTodoComplete,
        refresh,
        sendOverdueAlert,
      }}
    >
      {children}
    </TodoContext.Provider>
  );
}

export function useTodo() {
  const ctx = useContext(TodoContext);
  if (!ctx) throw new Error("useTodo must be used within TodoProvider");
  return ctx;
}
