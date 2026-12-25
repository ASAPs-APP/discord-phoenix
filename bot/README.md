# ASAPs Discord Bot

บอท Discord อย่างเป็นทางการของ **ASAPs / Discord Phoenix** รองรับ:
- แจ้งเตือนอัปเดตเวอร์ชันใหม่อัตโนมัติพร้อมปุ่มดาวน์โหลด
- Slash Commands: `/download`, `/version`, `/status`, `/help`
- ระบบต้อนรับสมาชิกใหม่ (`WELCOME_CHANNEL_ID`)
- ปุ่มกดรับยศด้วยตัวเอง (`/setup-roles`)
- ระบบเปิด Ticket แจ้งปัญหา (`/setup-ticket`)

## วิธีติดตั้งและเปิดใช้งาน (Node.js 18+)

1. เข้า [Discord Developer Portal](https://discord.com/developers/applications) → สร้าง Application → เปิดแท็บ **Bot**
2. กด **Reset Token** เพื่อคัดลอก `DISCORD_TOKEN` และเปิด **Server Members Intent**
3. คัดลอก **Application ID** (`CLIENT_ID`) จากแท็บ General Information
4. คัดลอกไฟล์ `.env.example` เป็น `.env` แล้วใส่ค่าให้ครบ:
   ```bash
   cp .env.example .env
   ```
5. ติดตั้งแพ็กเกจและรันบอท:
   ```bash
   npm install
   npm start
   ```
