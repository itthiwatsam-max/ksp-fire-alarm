# KSP Fire Alarm Dashboard (Honeywell Notifier ONYXWorks)

Web Application Dashboard สำหรับติดตามและวิเคราะห์ข้อมูลระบบแจ้งเหตุเพลิงไหม้ **Honeywell Notifier ONYXWorks** โรงงาน KSP อุดรธานี

## ฟีเจอร์หลัก
- **ภาพรวม & วิเคราะห์ (Overview & Maintenance Analytics):** แสดงสถานะปัจจุบัน (Fire / Supervisory / Trouble / Disabled / Advise) พร้อมกรองแนวโน้ม **วัน / เดือน / ปี** และจัดอันดับจุดเกิดปัญหาซ้ำซ้อน (Top Noisy Devices)
- **สถานะอุปกรณ์ทั้งหมด (Device Health Dashboard):** แสดงจำนวน ปกติ ชำรุด/ปิดใช้งาน และเปอร์เซ็นต์ความพร้อมใช้งานของ Smoke Detector, Beam Detector, Speaker, Strobe Light, Manual Pull Station, Gas Detector, PSU/Battery ฯลฯ
- **ผังโรงงาน & แปลนอาคาร (Interactive CAD & Monitoring):** แสดงผัง Site Plan, แปลนแต่ละอาคาร 46 โซน, โหมดจัดวางหมุด (Pin Editor) และโหมดจำลองเหตุการณ์พร้อมเสียงแจ้งเตือน ONYXWorks
- **ประวัติเหตุการณ์ & Operator Audit:** ค้นหา กรองตามวัน/เดือน/ปี และ Export CSV
- **อัปเดตข้อมูลได้ทันที:** รองรับการอัปโหลด **รูปถ่ายรายงาน (Photo OCR)**, **PDF (`ACKED EVENT REPORT`)**, **CSV**, หรือซิงก์ไฟล์ **`History.mdb`** แบบ Read-Only

## การรันบนเครื่อง (Local Development)
```bash
npm install
npm run dev
```

## การซิงก์ข้อมูลจาก `History.mdb` ล่าสุด (Read-Only)
```powershell
powershell -ExecutionPolicy Bypass -File ./scripts/sync-history-mdb.ps1 -MdbPath "C:\Facilities Monitoring\Data\Workstation\History.mdb"
```

## การ Deploy ขึ้น GitHub + Vercel
1. สร้าง Repository บน GitHub (แนะนำตั้งเป็น **Private**)
2. เชื่อม Remote และ Push โค้ด:
   ```bash
   git remote add origin https://github.com/<USERNAME>/<REPO_NAME>.git
   git push -u origin main
   ```
3. เข้า https://vercel.com/new → เลือก **Import Git Repository** → เลือกโปรเจกต์นี้ → กด **Deploy** (ระบบตรวจจับ `Vite` และ `vercel.json` ให้อัตโนมัติ)
