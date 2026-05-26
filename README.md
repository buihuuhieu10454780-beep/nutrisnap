# 🥗 NutriSnap

Ứng dụng theo dõi calo & dinh dưỡng bằng AI — *Ăn thông minh, sống khỏe hơn.*

Mobile-first PWA xây bằng **Next.js 14 + TypeScript + Tailwind CSS**, phân tích món ăn bằng **Claude AI**.

---

## 🚀 Cách chạy (lần đầu)

### 1. Cài Node.js (nếu chưa có)
```bash
brew install node      # macOS, cần Homebrew
node --version         # kiểm tra: nên >= 18
```

### 2. Cài thư viện
```bash
cd "nutrisnap"
npm install
```

### 3. Thêm API key
```bash
cp .env.local.example .env.local
```
Mở `.env.local`, điền `ANTHROPIC_API_KEY` (lấy tại https://console.anthropic.com).
> Không có key vẫn chạy được app — chỉ tính năng phân tích ảnh/giọng nói cần key.

### 4. Chạy dev server
```bash
npm run dev
```
Mở trình duyệt: **http://localhost:3000**

> Mẹo xem giống điện thoại: mở DevTools (F12) → bật chế độ mobile (Ctrl/Cmd + Shift + M).

---

## 📱 Các màn hình

| Đường dẫn | Màn hình |
|-----------|----------|
| `/onboarding` | Khảo sát ban đầu 6 bước → tính BMI + mục tiêu calo |
| `/` | Dashboard: calo hôm nay, macro, ghi nhanh, danh sách bữa ăn |
| `/log` | Ghi bữa ăn: 📷 Ảnh / 🎙️ Giọng nói / ✏️ Nhập tay |
| `/meal-plan` | Thực đơn gợi ý theo ngày |
| `/progress` | Biểu đồ calo, cân nặng, macro + huy hiệu |
| `/profile` | Hồ sơ và cài đặt |

---

## ✅ Trạng thái tính năng

| Tính năng | Trạng thái |
|-----------|-----------|
| Onboarding + tính BMI/TDEE/macro | ✅ Hoạt động thật |
| Dashboard + vòng tròn calo | 🚧 Mock data |
| Phân tích ảnh món ăn (Claude Vision) | ✅ Cần API key |
| Nhập giọng nói (Web Speech API) | ✅ Cần Chrome/Safari |
| Phân tích text → dinh dưỡng | ✅ Cần API key |
| Nhập tay + tìm kiếm món | ✅ 20 món Việt mẫu |
| Thực đơn AI | 🚧 Mock data |
| Biểu đồ tiến trình | 🚧 Mock data |
| Huy hiệu + chúc mừng | ✅ Demo (nút 🎉 trên dashboard) |
| Lưu trữ Supabase | ⬜ TODO (tìm `// TODO` trong code) |

---

## 🔌 Tích hợp Phase 2

Tìm các comment `// TODO` trong code để biết chỗ cắm:
- **Supabase**: lưu user, meal_logs, weight_logs, meal_plans
- **Meal plan AI**: tạo route `/api/meal-plan` gọi Claude
- **Nutrition DB**: thay `seed-foods.ts` bằng OpenFoodFacts API

---

## ⚠️ Lưu ý an toàn
App **không thay thế** tư vấn y tế/dinh dưỡng chuyên môn. Không khuyến khích ăn kiêng cực đoan. Người dùng dưới 18 tuổi được nhắc tham khảo phụ huynh/chuyên gia.
