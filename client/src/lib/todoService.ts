/**
 * Todo Service — Firestore CRUD + Local Storage fallback
 * Design: Soft Planner
 *
 * Uses Firebase Firestore when configured, falls back to localStorage for demo mode.
 */

import { nanoid } from "nanoid";
import { addDays, addWeeks, addMonths, format, parseISO, isBefore, startOfDay } from "date-fns";
import type { Todo, TodoFormData, RecurringConfig } from "./types";
import { sendDiscordNotification } from "./discord";

// ── Local Storage helpers (demo/offline mode) ──────────────────────────────
const LS_KEY = "todolist_tasks";

function loadFromLS(): Todo[] {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveToLS(todos: Todo[]): void {
  localStorage.setItem(LS_KEY, JSON.stringify(todos));
}

// ── Firebase helpers ────────────────────────────────────────────────────────
let firebaseAvailable = false;

async function checkFirebase(): Promise<boolean> {
  try {
    const { db, collection, getDocs, query, orderBy } = await import("./firebase");
    const q = query(collection(db, "todos"), orderBy("createdAt", "desc"));
    await getDocs(q);
    firebaseAvailable = true;
    return true;
  } catch {
    firebaseAvailable = false;
    return false;
  }
}

// ── Public API ──────────────────────────────────────────────────────────────

export async function getTodos(): Promise<Todo[]> {
  // If Firebase is not configured, immediately return localStorage data
  if (!isFirebaseConfigured()) {
    return loadFromLS();
  }

  const useFirebase = await checkFirebase();

  if (useFirebase) {
    try {
      const { db, collection, getDocs, query, orderBy } = await import("./firebase");
      const q = query(collection(db, "todos"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Todo));
    } catch {
      // fall through to localStorage
    }
  }

  return loadFromLS();
}

export async function addTodo(formData: TodoFormData): Promise<Todo> {
  const now = new Date().toISOString();
  const todo: Todo = {
    id: nanoid(),
    title: formData.title,
    description: formData.description,
    dueDate: formData.dueDate,
    dueTime: formData.dueTime,
    completed: false,
    priority: formData.priority,
    category: formData.category,
    tags: formData.tags,
    recurring: formData.recurring,
    notifyDiscord: formData.notifyDiscord,
    createdAt: now,
    updatedAt: now,
  };

  if (isFirebaseConfigured()) {
    const useFirebase = await checkFirebase();
    if (useFirebase) {
      try {
        const { db, collection, addDoc } = await import("./firebase");
        const docRef = await addDoc(collection(db, "todos"), todo);
        todo.id = docRef.id;
      } catch {
        const todos = loadFromLS();
        todos.unshift(todo);
        saveToLS(todos);
      }
    } else {
      const todos = loadFromLS();
      todos.unshift(todo);
      saveToLS(todos);
    }
  } else {
    const todos = loadFromLS();
    todos.unshift(todo);
    saveToLS(todos);
  }

  if (formData.notifyDiscord) {
    sendDiscordNotification(todo, "new");
  }

  return todo;
}

export async function updateTodo(id: string, updates: Partial<Todo>): Promise<void> {
  const now = new Date().toISOString();
  const updatedFields = { ...updates, updatedAt: now };

  if (isFirebaseConfigured()) {
    const useFirebase = await checkFirebase();
    if (useFirebase) {
      try {
        const { db, doc, updateDoc } = await import("./firebase");
        await updateDoc(doc(db, "todos", id), updatedFields);
        return;
      } catch {
        // fall through to localStorage
      }
    }
  }

  const todos = loadFromLS();
  const idx = todos.findIndex((t) => t.id === id);
  if (idx !== -1) {
    todos[idx] = { ...todos[idx], ...updatedFields };
    saveToLS(todos);
  }
}

export async function deleteTodo(id: string): Promise<void> {
  if (isFirebaseConfigured()) {
    const useFirebase = await checkFirebase();
    if (useFirebase) {
      try {
        const { db, doc, deleteDoc } = await import("./firebase");
        await deleteDoc(doc(db, "todos", id));
        return;
      } catch {
        // fall through
      }
    }
  }

  const todos = loadFromLS();
  saveToLS(todos.filter((t) => t.id !== id));
}

export async function toggleComplete(todo: Todo): Promise<void> {
  const completed = !todo.completed;
  await updateTodo(todo.id, {
    completed,
    completedAt: completed ? new Date().toISOString() : undefined,
  });

  if (completed && todo.notifyDiscord) {
    sendDiscordNotification({ ...todo, completed }, "completed");
  }
}

// ── Recurring task generation ───────────────────────────────────────────────

export function generateRecurringInstances(parent: Todo, upToDate: Date): Todo[] {
  if (parent.recurring.type === "none") return [];

  const instances: Todo[] = [];
  const startDate = parseISO(parent.dueDate);
  const endDate = parent.recurring.endDate
    ? parseISO(parent.recurring.endDate)
    : addMonths(new Date(), 3);

  let current = startDate;
  let count = 0;
  const MAX = 365;

  while (isBefore(current, endDate) && isBefore(current, upToDate) && count < MAX) {
    count++;
    const dateStr = format(current, "yyyy-MM-dd");

    if (dateStr !== parent.dueDate) {
      instances.push({
        ...parent,
        id: `${parent.id}_${dateStr}`,
        dueDate: dateStr,
        completed: false,
        completedAt: undefined,
        parentId: parent.id,
        createdAt: parent.createdAt,
        updatedAt: parent.updatedAt,
      });
    }

    switch (parent.recurring.type) {
      case "daily":
        current = addDays(current, 1);
        break;
      case "weekly":
        if (parent.recurring.daysOfWeek && parent.recurring.daysOfWeek.length > 0) {
          current = addDays(current, 1);
          while (!parent.recurring.daysOfWeek.includes(current.getDay())) {
            current = addDays(current, 1);
          }
        } else {
          current = addWeeks(current, 1);
        }
        break;
      case "monthly":
        current = addMonths(current, 1);
        break;
      default:
        break;
    }
  }

  return instances;
}

// ── Overdue checker ─────────────────────────────────────────────────────────

export function getOverdueTodos(todos: Todo[]): Todo[] {
  const today = startOfDay(new Date());
  return todos.filter(
    (t) => !t.completed && isBefore(parseISO(t.dueDate), today)
  );
}

export function getTodayTodos(todos: Todo[]): Todo[] {
  const today = format(new Date(), "yyyy-MM-dd");
  return todos.filter((t) => t.dueDate === today);
}

export function isFirebaseConfigured(): boolean {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  return !!apiKey && apiKey !== "YOUR_API_KEY";
}
