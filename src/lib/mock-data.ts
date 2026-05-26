import type { Achievement, MealLog, MealPlanItem } from "@/types";

// TODO: Thay toàn bộ mock bằng dữ liệu thật từ Supabase.

export const MOCK_USER = {
  nickname: "Minh",
  targetCalories: 1850,
  targetMacros: { protein_g: 138, carb_g: 231, fat_g: 62 },
};

export const MOCK_TODAY_LOGS: MealLog[] = [
  {
    id: "m1",
    loggedAt: new Date().toISOString(),
    mealType: "breakfast",
    foodName: "Cơm trứng + sữa",
    quantityG: 250,
    calories: 480,
    protein_g: 22,
    carb_g: 60,
    fat_g: 16,
    logMethod: "manual",
  },
  {
    id: "m2",
    loggedAt: new Date().toISOString(),
    mealType: "lunch",
    foodName: "Phở bò lớn",
    quantityG: 500,
    calories: 760,
    protein_g: 60,
    carb_g: 85,
    fat_g: 22,
    logMethod: "photo",
    aiConfidence: 0.94,
  },
];

export const MOCK_WEEKLY_CALORIES = [
  { day: "T2", actual: 1780, target: 1850 },
  { day: "T3", actual: 1920, target: 1850 },
  { day: "T4", actual: 1650, target: 1850 },
  { day: "T5", actual: 1850, target: 1850 },
  { day: "T6", actual: 1240, target: 1850 },
  { day: "T7", actual: 0, target: 1850 },
  { day: "CN", actual: 0, target: 1850 },
];

export const MOCK_WEIGHT = [
  { week: "Tuần 1", weight: 72.0 },
  { week: "Tuần 2", weight: 71.4 },
  { week: "Tuần 3", weight: 71.0 },
  { week: "Tuần 4", weight: 70.5 },
  { week: "Tuần 5", weight: 70.2 },
];

export const MOCK_ACHIEVEMENTS: Achievement[] = [
  { code: "first_log", name: "Khởi đầu", description: "Ghi bữa ăn đầu tiên", icon: "🌱", earned: true },
  { code: "streak_3", name: "3 ngày liên tiếp", description: "Hoàn thành mục tiêu 3 ngày liền", icon: "🥉", earned: true },
  { code: "protein_goal", name: "Vua Protein", description: "Đạt mục tiêu protein", icon: "💪", earned: true },
  { code: "streak_7", name: "7 ngày bền bỉ", description: "Theo dõi liên tục 7 ngày", icon: "🏆", earned: false },
  { code: "weight_log", name: "Đều đặn", description: "Cập nhật cân nặng mỗi tuần", icon: "⚖️", earned: false },
];

export const MOCK_MEAL_PLAN: MealPlanItem[] = [
  {
    mealType: "breakfast",
    name: "Cháo yến mạch + chuối",
    description: "Yến mạch nấu với sữa, thêm chuối và hạt chia",
    calories: 450,
    protein_g: 18,
    carb_g: 65,
    fat_g: 12,
    reason: "Giàu chất xơ, no lâu, phù hợp buổi sáng bận rộn",
    prepTimeMin: 10,
  },
  {
    mealType: "lunch",
    name: "Cơm gà luộc + rau",
    description: "Ức gà luộc, cơm gạo lứt, rau cải luộc",
    calories: 650,
    protein_g: 45,
    carb_g: 70,
    fat_g: 15,
    reason: "Protein cao giữ cơ, dễ tìm ở quán cơm văn phòng",
    prepTimeMin: 0,
  },
  {
    mealType: "dinner",
    name: "Salad cá hồi + lúa mạch",
    description: "Cá hồi áp chảo, salad rau trộn, lúa mạch",
    calories: 600,
    protein_g: 40,
    carb_g: 45,
    fat_g: 22,
    reason: "Omega-3 tốt cho tim mạch, nhẹ bụng buổi tối",
    prepTimeMin: 20,
  },
  {
    mealType: "snack",
    name: "Sữa chua Hy Lạp",
    description: "Sữa chua không đường + ít hạt óc chó",
    calories: 150,
    protein_g: 15,
    carb_g: 10,
    fat_g: 6,
    reason: "Bổ sung protein giữa các bữa, hỗ trợ tiêu hóa",
    prepTimeMin: 0,
  },
];
