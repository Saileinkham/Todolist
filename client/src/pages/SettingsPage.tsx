/**
 * SettingsPage — Firebase config, Discord test, app settings
 * Design: Soft Planner
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  Database,
  Bell,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Copy,
  RefreshCw,
} from "lucide-react";
import { useTodo } from "@/contexts/TodoContext";
import { sendDiscordNotification } from "@/lib/discord";
import { toast } from "sonner";

export default function SettingsPage() {
  const { isFirebase, todos, refresh } = useTodo();
  const [testingDiscord, setTestingDiscord] = useState(false);
  const [autoNotify, setAutoNotify] = useState(
    localStorage.getItem("autoNotify") === "true"
  );

  const handleTestDiscord = async () => {
    setTestingDiscord(true);
    const testTodo = {
      id: "test",
      title: "ทดสอบการแจ้งเตือน Discord",
      description: "นี่คือข้อความทดสอบจาก Todo List App",
      dueDate: new Date().toISOString().split("T")[0],
      completed: false,
      priority: "medium" as const,
      category: "ทดสอบ",
      tags: ["test"],
      recurring: { type: "none" as const },
      notifyDiscord: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const success = await sendDiscordNotification(testTodo, "reminder");
    if (success) {
      toast.success("ส่งข้อความทดสอบไปยัง Discord แล้ว! ✅");
    } else {
      toast.error("ไม่สามารถส่งข้อความไปยัง Discord ได้");
    }
    setTestingDiscord(false);
  };

  const handleAutoNotifyChange = (v: boolean) => {
    setAutoNotify(v);
    localStorage.setItem("autoNotify", String(v));
    toast.success(v ? "เปิดการแจ้งเตือนอัตโนมัติแล้ว" : "ปิดการแจ้งเตือนอัตโนมัติแล้ว");
  };

  const copyEnvTemplate = () => {
    const template = `VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id`;
    navigator.clipboard.writeText(template);
    toast.success("คัดลอก .env template แล้ว");
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-800">ตั้งค่า</h2>
        <p className="text-sm text-gray-500 mt-0.5">จัดการการเชื่อมต่อและการแจ้งเตือน</p>
      </div>

      {/* Firebase Status */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-teal-600" />
          <h3 className="font-semibold text-gray-800">Firebase Firestore</h3>
          <Badge
            className={
              isFirebase
                ? "bg-green-100 text-green-700 border-green-200"
                : "bg-amber-100 text-amber-700 border-amber-200"
            }
            variant="outline"
          >
            {isFirebase ? "เชื่อมต่อแล้ว" : "โหมดออฟไลน์"}
          </Badge>
        </div>

        {!isFirebase && (
          <div className="bg-amber-50 rounded-xl p-4 border border-amber-100 space-y-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
              <div className="text-sm text-amber-800">
                <p className="font-medium">ยังไม่ได้เชื่อมต่อ Firebase</p>
                <p className="text-xs mt-1 text-amber-700">
                  ข้อมูลถูกบันทึกใน localStorage เท่านั้น ข้อมูลจะหายเมื่อล้างเบราว์เซอร์
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-amber-800">วิธีเชื่อมต่อ Firebase:</p>
              <ol className="text-xs text-amber-700 space-y-1 list-decimal list-inside">
                <li>
                  ไปที่{" "}
                  <a
                    href="https://console.firebase.google.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline inline-flex items-center gap-0.5"
                  >
                    Firebase Console <ExternalLink className="w-3 h-3" />
                  </a>
                </li>
                <li>สร้าง Project ใหม่ → เพิ่ม Web App</li>
                <li>เปิด Firestore Database (ใน Test Mode)</li>
                <li>คัดลอก config ไปใส่ในไฟล์ .env</li>
              </ol>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-amber-800">ไฟล์ .env template:</p>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 text-xs text-amber-700 hover:bg-amber-100 gap-1"
                  onClick={copyEnvTemplate}
                >
                  <Copy className="w-3 h-3" />
                  คัดลอก
                </Button>
              </div>
              <pre className="text-[10px] bg-amber-100 rounded-lg p-2 text-amber-800 overflow-x-auto">
{`VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...`}
              </pre>
            </div>
          </div>
        )}

        {isFirebase && (
          <div className="flex items-center gap-2 text-sm text-green-700">
            <CheckCircle2 className="w-4 h-4" />
            เชื่อมต่อ Firebase Firestore สำเร็จ — ข้อมูลถูกบันทึกแบบ real-time
          </div>
        )}

        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 border-teal-200 text-teal-700"
          onClick={refresh}
        >
          <RefreshCw className="w-3.5 h-3.5" />
          รีเฟรชข้อมูล
        </Button>
      </div>

      {/* Discord Settings */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-indigo-600" />
          <h3 className="font-semibold text-gray-800">Discord Webhook</h3>
          <Badge className="bg-green-100 text-green-700 border-green-200" variant="outline">
            ตั้งค่าแล้ว
          </Badge>
        </div>

        <div className="bg-indigo-50 rounded-xl p-3 border border-indigo-100">
          <p className="text-xs text-indigo-700 font-medium mb-1">Webhook URL ที่ใช้งาน:</p>
          <p className="text-[10px] text-indigo-600 font-mono break-all">
            https://discord.com/api/webhooks/1485696898747859155/***
          </p>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-700">แจ้งเตือนงานค้างอัตโนมัติ</p>
            <p className="text-xs text-gray-500">ส่งสรุปงานค้างไปยัง Discord ทุกวัน</p>
          </div>
          <Switch checked={autoNotify} onCheckedChange={handleAutoNotifyChange} />
        </div>

        <Separator />

        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-700">ทดสอบการแจ้งเตือน</p>
          <Button
            variant="outline"
            className="gap-2 border-indigo-200 text-indigo-700 hover:bg-indigo-50"
            onClick={handleTestDiscord}
            disabled={testingDiscord}
          >
            <Bell className="w-4 h-4" />
            {testingDiscord ? "กำลังส่ง..." : "ส่งข้อความทดสอบ Discord"}
          </Button>
        </div>
      </div>

      {/* Data stats */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3">
        <h3 className="font-semibold text-gray-800">ข้อมูลในระบบ</h3>
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center p-3 bg-gray-50 rounded-xl">
            <p className="text-2xl font-bold text-gray-800">{todos.length}</p>
            <p className="text-xs text-gray-500">งานทั้งหมด</p>
          </div>
          <div className="text-center p-3 bg-teal-50 rounded-xl">
            <p className="text-2xl font-bold text-teal-700">
              {todos.filter((t) => t.completed).length}
            </p>
            <p className="text-xs text-gray-500">เสร็จแล้ว</p>
          </div>
          <div className="text-center p-3 bg-violet-50 rounded-xl">
            <p className="text-2xl font-bold text-violet-700">
              {todos.filter((t) => t.recurring.type !== "none").length}
            </p>
            <p className="text-xs text-gray-500">งานซ้ำ</p>
          </div>
        </div>
      </div>

      {/* GitHub & Firebase Deploy info */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3">
        <h3 className="font-semibold text-gray-800">การ Deploy</h3>
        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-teal-400" />
            <span>GitHub Repository:</span>
            <a
              href="https://github.com/Saileinkham/Todolist"
              target="_blank"
              rel="noopener noreferrer"
              className="text-teal-600 underline flex items-center gap-1"
            >
              Saileinkham/Todolist <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-amber-400" />
            <span>Firebase Hosting: รันคำสั่ง</span>
            <code className="text-xs bg-gray-100 px-1.5 py-0.5 rounded font-mono">
              firebase deploy
            </code>
          </div>
        </div>
      </div>
    </div>
  );
}
