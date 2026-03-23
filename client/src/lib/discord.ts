/**
 * Discord Webhook Notification Service
 * Design: Soft Planner
 */

import type { Todo } from "./types";
import { format } from "date-fns";
import { th } from "date-fns/locale";

const DISCORD_WEBHOOK_URL =
  "https://discord.com/api/webhooks/1485696898747859155/cUq2-L-EVIRm4YydkNPpzWomZT3oyyf_f75_JuoyAcB81kgaUxE6hiLPI05oomB_ybgz";

const PRIORITY_EMOJI: Record<string, string> = {
  low: "🟢",
  medium: "🟡",
  high: "🔴",
};

const PRIORITY_COLOR: Record<string, number> = {
  low: 0x10b981,
  medium: 0xf59e0b,
  high: 0xf43f5e,
};

export async function sendDiscordNotification(
  todo: Todo,
  type: "new" | "overdue" | "reminder" | "completed"
): Promise<boolean> {
  try {
    const priorityEmoji = PRIORITY_EMOJI[todo.priority] || "⚪";
    const dueDateFormatted = format(new Date(todo.dueDate), "EEEE d MMMM yyyy", { locale: th });

    let title = "";
    let description = "";
    let color = PRIORITY_COLOR[todo.priority] || 0x6b7280;

    switch (type) {
      case "new":
        title = `📋 งานใหม่: ${todo.title}`;
        description = `มีงานใหม่ถูกเพิ่มในระบบ`;
        color = 0x0d9488;
        break;
      case "overdue":
        title = `⚠️ งานค้าง: ${todo.title}`;
        description = `งานนี้เลยกำหนดแล้ว! กรุณาตรวจสอบ`;
        color = 0xf43f5e;
        break;
      case "reminder":
        title = `🔔 แจ้งเตือนงาน: ${todo.title}`;
        description = `งานนี้ครบกำหนดในวันนี้`;
        color = 0xf59e0b;
        break;
      case "completed":
        title = `✅ งานเสร็จแล้ว: ${todo.title}`;
        description = `ยินดีด้วย! คุณทำงานนี้สำเร็จแล้ว 🎉`;
        color = 0x10b981;
        break;
    }

    const embed = {
      title,
      description,
      color,
      fields: [
        {
          name: "📅 กำหนดส่ง",
          value: dueDateFormatted + (todo.dueTime ? ` เวลา ${todo.dueTime}` : ""),
          inline: true,
        },
        {
          name: `${priorityEmoji} ความสำคัญ`,
          value: todo.priority === "high" ? "สูง" : todo.priority === "medium" ? "กลาง" : "ต่ำ",
          inline: true,
        },
        {
          name: "📁 หมวดหมู่",
          value: todo.category || "ทั่วไป",
          inline: true,
        },
        ...(todo.description
          ? [{ name: "📝 รายละเอียด", value: todo.description, inline: false }]
          : []),
        ...(todo.recurring.type !== "none"
          ? [
              {
                name: "🔄 งานซ้ำ",
                value:
                  todo.recurring.type === "daily"
                    ? "ทุกวัน"
                    : todo.recurring.type === "weekly"
                    ? "ทุกสัปดาห์"
                    : todo.recurring.type === "monthly"
                    ? "ทุกเดือน"
                    : "กำหนดเอง",
                inline: true,
              },
            ]
          : []),
      ],
      footer: {
        text: "Todo List App • ระบบจัดการงาน",
      },
      timestamp: new Date().toISOString(),
    };

    const response = await fetch(DISCORD_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ embeds: [embed] }),
    });

    return response.ok;
  } catch (error) {
    console.error("Discord notification failed:", error);
    return false;
  }
}

export async function sendOverdueDigest(todos: Todo[]): Promise<boolean> {
  if (todos.length === 0) return true;

  try {
    const taskList = todos
      .map((t, i) => {
        const due = format(new Date(t.dueDate), "d MMM", { locale: th });
        return `${i + 1}. **${t.title}** — ครบกำหนด ${due}`;
      })
      .join("\n");

    const embed = {
      title: `⚠️ สรุปงานค้าง ${todos.length} รายการ`,
      description: taskList,
      color: 0xf43f5e,
      footer: { text: "Todo List App • กรุณาตรวจสอบงานที่ค้างอยู่" },
      timestamp: new Date().toISOString(),
    };

    const response = await fetch(DISCORD_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ embeds: [embed] }),
    });

    return response.ok;
  } catch {
    return false;
  }
}
