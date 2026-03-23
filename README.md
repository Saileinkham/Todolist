# Todo List App — จัดการงานของคุณ

Web App สำหรับจัดการงานแบบเต็มรูปแบบ พร้อม Calendar View, Discord Webhook, Recurring Tasks และ Firebase Firestore

## ฟีเจอร์หลัก

- **ปฏิทิน** — แสดงงานในรูปแบบปฏิทินรายเดือน คลิกวันที่เพื่อดูและจัดการงาน
- **งานซ้ำ** — ตั้งงานซ้ำแบบรายวัน รายสัปดาห์ รายเดือน หรือกำหนดวันเอง
- **Discord Webhook** — แจ้งเตือนเมื่อเพิ่มงาน งานครบกำหนด หรืองานค้าง
- **สรุปงาน** — Dashboard แสดงสถิติ กราฟ และงานค้างทั้งหมด
- **Firebase Firestore** — บันทึกข้อมูลแบบ real-time ออนไลน์ได้ไม่จำกัด
- **Offline Mode** — ใช้งานได้โดยไม่ต้องเชื่อมต่อ Firebase (บันทึกใน localStorage)

## การติดตั้ง

```bash
# Clone repository
git clone https://github.com/Saileinkham/Todolist.git
cd Todolist

# ติดตั้ง dependencies
pnpm install

# รัน development server
pnpm dev
```

## การตั้งค่า Firebase

1. ไปที่ [Firebase Console](https://console.firebase.google.com/)
2. สร้าง Project ใหม่
3. เพิ่ม Web App → คัดลอก config
4. เปิด **Firestore Database** (เลือก Test Mode)
5. สร้างไฟล์ `.env` ในโฟลเดอร์หลัก:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

## การ Deploy ขึ้น Firebase Hosting

```bash
# ติดตั้ง Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# เริ่มต้น Firebase ในโปรเจกต์
firebase init hosting

# Build
pnpm build

# Deploy
firebase deploy
```

## การ Deploy ขึ้น GitHub

```bash
# เพิ่ม remote (ถ้ายังไม่มี)
git remote add origin https://github.com/Saileinkham/Todolist.git

# Push
git add .
git commit -m "Initial commit"
git push -u origin main
```

## Discord Webhook

Webhook URL ถูกตั้งค่าไว้แล้วในโค้ด สามารถทดสอบได้ที่หน้า **ตั้งค่า** → **ส่งข้อความทดสอบ Discord**

## Stack

- **Frontend**: React 19 + TypeScript + Tailwind CSS 4
- **Database**: Firebase Firestore
- **Notifications**: Discord Webhook
- **Charts**: Recharts
- **Fonts**: Sora + Noto Sans Thai
- **Build**: Vite
- **Hosting**: Firebase Hosting
