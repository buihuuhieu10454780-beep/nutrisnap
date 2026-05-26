import type { ActivityLevel, Goal, MealType } from "@/types";

export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export const ACTIVITY_LABELS: Record<
  ActivityLevel,
  { label: string; desc: string }
> = {
  sedentary: { label: "Ít vận động", desc: "Văn phòng, ít đi lại" },
  light: { label: "Vận động nhẹ", desc: "Tập 1-3 ngày/tuần" },
  moderate: { label: "Trung bình", desc: "Tập 3-5 ngày/tuần" },
  active: { label: "Vận động nhiều", desc: "Tập 6-7 ngày/tuần" },
  very_active: { label: "Rất nhiều", desc: "Lao động nặng / VĐV" },
};

export const GOAL_LABELS: Record<Goal, { label: string; emoji: string }> = {
  lose: { label: "Giảm cân", emoji: "📉" },
  maintain: { label: "Duy trì cân", emoji: "⚖️" },
  gain: { label: "Tăng cân", emoji: "📈" },
};

export const MEAL_LABELS: Record<MealType, { label: string; emoji: string }> = {
  breakfast: { label: "Sáng", emoji: "🌅" },
  lunch: { label: "Trưa", emoji: "☀️" },
  dinner: { label: "Tối", emoji: "🌙" },
  snack: { label: "Bữa phụ", emoji: "🍎" },
};

export const MEAL_DISTRIBUTION: Record<MealType, number> = {
  breakfast: 0.25,
  lunch: 0.35,
  dinner: 0.3,
  snack: 0.1,
};

// Ngưỡng calo an toàn tối thiểu mỗi ngày
export const MIN_CALORIES = {
  female: 1200,
  male: 1500,
};

export const DISCLAIMER =
  "Thông tin calo là ước tính AI, có thể thay đổi tùy khẩu phần và cách chế biến.";

export const SAFETY_NOTE_MINOR =
  "Bạn dưới 18 tuổi. Hãy tham khảo ý kiến phụ huynh hoặc chuyên gia dinh dưỡng trước khi thay đổi chế độ ăn.";

export const COMMON_ALLERGIES = [
  "Hải sản",
  "Đậu phộng",
  "Sữa / Lactose",
  "Gluten",
  "Trứng",
  "Đậu nành",
  "Các loại hạt",
];
